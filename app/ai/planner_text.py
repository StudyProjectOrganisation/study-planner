"""Text-based helpers for the planner chat service.

These wrap the same prompts/models the CLI scripts use
(TopicExtractor + RAGPipeline) behind small pure functions:
raw syllabus text in, clean topic list out; a topic in, minutes out.
The PDF path in planner_service.py reuses the file-based helpers in
TopicExtractor/RAGPipeline directly.
"""

from pydantic import BaseModel, Field
import ollama

CHAT_MODEL = "llama3.2"
TOPIC_MODEL = "qwen2.5:1.5b"


class TopicList(BaseModel):
    topics: list[str] = Field(
        description=(
            "A list of distinct, self-explanatory syllabus study topics "
            "(one topic per string). Exclude document headers, page "
            "numbers, or vague fragments."
        )
    )


class TimeEstimation(BaseModel):
    time: int = Field(
        description=(
            "Minutes an average student needs to learn this topic. "
            "Keep it realistic (15-180)."
        )
    )


TOPIC_SYSTEM_PROMPT = """
You are an academic curriculum editor for a student StudyPlanner app.
Rewrite the syllabus text below into a clean, accurate study checklist:
1. Ignore exam logistics, dates, and admin instructions unless they name content.
2. Rewrite fragments into natural textbook titles; do not copy messy wording verbatim.
3. Merge duplicates that refer to the exact same topic.
4. Keep topics at a learnable grain (hours, not weeks).
Decode every topic name accurately — do not invent false concepts.
"""


def get_topics_from_text(text: str) -> list[str]:
    answer = ollama.generate(
        model=TOPIC_MODEL,
        system=TOPIC_SYSTEM_PROMPT,
        prompt=text,
        format=TopicList.model_json_schema(),
    )
    parsed = TopicList.model_validate_json(answer["response"])
    seen: set[str] = set()
    topics: list[str] = []
    for topic in parsed.topics:
        cleaned = topic.strip()
        key = cleaned.lower()
        if cleaned and key not in seen:
            seen.add(key)
            topics.append(cleaned)
    return topics


def estimate_minutes(topic: str, hours_available: int | None = None) -> int:
    prompt = (
        f"Topic: {topic}\n"
        "Estimate how many minutes an average student needs to learn this "
        "topic properly. JUST SAY THE TIME in minutes."
    )
    if hours_available:
        prompt += (
            f"\nThe student has about {hours_available} hours total for the "
            "whole syllabus, so keep this topic's estimate proportional."
        )
    output = ollama.generate(
        model=CHAT_MODEL,
        prompt=prompt,
        options={"temperature": 0},
        format=TimeEstimation.model_json_schema(),
    )
    parsed = TimeEstimation.model_validate_json(output["response"])
    return max(5, min(parsed.time, 240))


def answer_question(
    question: str,
    history: list[dict] | None = None,
    context: str | None = None,
) -> str:
    system = (
        "You are the Study Planner assistant. Help the student plan their "
        "study and understand their material. Be concise, concrete, and "
        "honest when you do not know something."
    )
    if context:
        system += (
            "\nAnswer using this material from their PDF when relevant:\n"
            f"{context}"
        )
    messages = [{"role": "system", "content": system}]
    for turn in (history or [])[-10:]:
        messages.append(
            {"role": turn["role"], "content": turn["content"]}
        )
    messages.append({"role": "user", "content": question})
    response = ollama.chat(model=CHAT_MODEL, messages=messages)
    return response["message"]["content"].strip()
