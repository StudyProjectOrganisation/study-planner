"""HTTP bridge between the NestJS server and the local Ollama pipeline.

Run (from app/ai, with the venv from requirements.txt active):

    uvicorn planner_service:app --host 127.0.0.1 --port 8001

In Docker, docker-entrypoint.sh starts this automatically on AI_PORT
(default 8001) — no manual step needed.

Endpoints:
  GET  /health  -> {"ok": true, "model": "llama3.2"}
  POST /plan    -> {reply, title, topics[{title,minutes}], blocks[...]}
  POST /answer  -> {reply}

PDFs are read from UPLOADS_DIR (same folder the server uploads to) and
processed with the existing TopicExtractor/RAGPipeline helpers. Nothing
here writes to the database — persistence is the server's job.
"""

import os
from pathlib import Path

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from blocks import pack_into_blocks, split_long
from planner_text import (
    CHAT_MODEL,
    answer_question,
    estimate_minutes,
    get_topics_from_text,
)

app = FastAPI(title="Study Planner AI service")

BREAK_MINUTES = 15
UPLOADS_DIR = Path(os.environ.get("UPLOADS_DIR", "uploads"))


class HistoryTurn(BaseModel):
    role: str
    content: str


class PlanRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    mode: str = Field(pattern="^(exam-plan|pdf-plan|qa)$")
    history: list[HistoryTurn] = Field(default_factory=list, max_length=20)
    pdf_path: str | None = None
    hours_available: int | None = Field(default=None, ge=1, le=200)


class PlanTopic(BaseModel):
    title: str
    minutes: int


class PlanBlock(BaseModel):
    id: str
    kind: str
    minutes: int
    topics: list[PlanTopic]


class PlanResponse(BaseModel):
    reply: str
    mode: str
    title: str | None = None
    topics: list[PlanTopic] = Field(default_factory=list)
    blocks: list[PlanBlock] = Field(default_factory=list)
    total_minutes: int = 0


def _pdf_topics(pdf_path: str) -> list[str]:
    from TopicExtractor import Topic_Returner

    return Topic_Returner(pdf_path)


def _pdf_context(pdf_path: str, question: str) -> str:
    """Best-effort RAG context from the PDF (reuses RAGPipeline chunking)."""
    try:
        from langchain_community.document_loaders import PyPDFLoader
        from langchain_text_splitters import RecursiveCharacterTextSplitter

        loader = PyPDFLoader(pdf_path)
        docs = loader.load()
        splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000, chunk_overlap=200, length_function=len
        )
        chunks = splitter.split_documents(docs)
        return "\n".join(doc.page_content for doc in chunks[:6])
    except Exception:  # noqa: BLE001 - fall back to ungrounded answer
        return ""


def _build_blocks(topics: list[PlanTopic]) -> tuple[list[PlanBlock], int]:
    items = [{"topic": t.title, "minutes": t.minutes} for t in topics]
    packed = pack_into_blocks(split_long(items))
    blocks: list[PlanBlock] = []
    for index, block in enumerate(packed):
        if index > 0:
            blocks.append(
                PlanBlock(
                    id=f"break-{index}",
                    kind="break",
                    minutes=BREAK_MINUTES,
                    topics=[],
                )
            )
        block_topics = [
            PlanTopic(title=item["topic"], minutes=item["minutes"])
            for item in block
        ]
        blocks.append(
            PlanBlock(
                id=f"focus-{index + 1}",
                kind="focus",
                minutes=sum(t.minutes for t in block_topics),
                topics=block_topics,
            )
        )
    total = sum(b.minutes for b in blocks if b.kind == "focus")
    return blocks, total


def _format_hours(minutes: int) -> str:
    hours, mins = divmod(minutes, 60)
    if hours == 0:
        return f"{mins} minutes"
    if mins == 0:
        return f"{hours}h"
    return f"{hours}h {mins}m"


@app.get("/health")
def health() -> dict:
    return {"ok": True, "model": CHAT_MODEL}


@app.post("/answer", response_model=PlanResponse)
def answer(payload: PlanRequest) -> PlanResponse:
    context = ""
    if payload.pdf_path:
        path = (UPLOADS_DIR / Path(payload.pdf_path).name)
        if path.exists():
            context = _pdf_context(str(path), payload.message)
    reply = answer_question(
        payload.message,
        history=[turn.model_dump() for turn in payload.history],
        context=context or None,
    )
    return PlanResponse(reply=reply, mode="qa")


@app.post("/plan", response_model=PlanResponse)
def plan(payload: PlanRequest) -> PlanResponse:
    if payload.mode == "pdf-plan":
        if not payload.pdf_path:
            raise HTTPException(status_code=422, detail="pdf_path is required")
        path = UPLOADS_DIR / Path(payload.pdf_path).name
        if not path.exists():
            raise HTTPException(status_code=404, detail="Uploaded PDF not found")
        raw_topics = _pdf_topics(str(path))
        title = path.stem.replace("_", " ").replace("-", " ").strip().title()
    else:
        raw_topics = get_topics_from_text(payload.message)
        title = payload.message.strip()[:60].rstrip(".,;:")

    if not raw_topics:
        return PlanResponse(
            reply=(
                "I couldn't find clear study topics in that. Try pasting the "
                "syllabus topics, or attach the PDF instead."
            ),
            mode=payload.mode,
            title=title or None,
        )

    topics = [
        PlanTopic(
            title=topic,
            minutes=estimate_minutes(topic, payload.hours_available),
        )
        for topic in raw_topics
    ]
    blocks, total = _build_blocks(topics)
    reply = (
        f"I found {len(topics)} topics ({_format_hours(total)} total) and "
        f"packed them into {sum(1 for b in blocks if b.kind == 'focus')} "
        "focus blocks with 15-minute breaks. Review the plan below, then "
        "save it to your courses when it looks right."
    )
    return PlanResponse(
        reply=reply,
        mode=payload.mode,
        title=title or None,
        topics=topics,
        blocks=blocks,
        total_minutes=total,
    )


if __name__ == "__main__":
    import uvicorn

    port = int(os.environ.get("AI_PORT", "8001"))
    uvicorn.run(app, host="127.0.0.1", port=port)
