from keybert import KeyBERT
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.document_loaders import PyPDFLoader
import numpy as np
from pydantic import BaseModel, Field
import ollama
import similarchunksidentifier
import sys
class topicParser(BaseModel):
    topics: list[str] = Field(
    description="""A list of distinct, self-explanatory syllabus study topics (one topic per string). Exclude document headers, page numbers, or vague fragments that would not make sense on their own."
)
""")



def Topic_Getter(pdf_file):
    loader = PyPDFLoader(pdf_file)
    raw_documents = loader.load()
    text_splitter = RecursiveCharacterTextSplitter(
    chunk_size=1000,
    chunk_overlap=200,
    length_function=len,
)
    chunks = text_splitter.split_documents(raw_documents)

# Initialize KeyBERT ONCE outside the loop so it runs 10x faster
    kw_model = KeyBERT()
    starting_array = []
    for i, part in enumerate(chunks, start=1):
        topics = kw_model.extract_keywords(
        part.page_content,
        keyphrase_ngram_range=(1, 5),
        stop_words="english",
        use_mmr=False,
        top_n=sys.maxsize
    )

        if not topics:
            continue

    # 1. Collect all scores for this chunk FIRST
        all_scores = [score for _, score in topics]
        avg_score = np.mean(all_scores)
        best_score = np.max(all_scores)

        margin = 0.10
        hard_floor = 0.45
        dynamic_threshold = max(hard_floor, avg_score, best_score - margin)
    
    # 2. Now filter each individual (topic, score) pair against that threshold
        print(f"--- Chunk {i} (Threshold: {dynamic_threshold:.2f}) ---")
       
        for topic, score in topics:
            if score >= dynamic_threshold:
                print(f"--- Chunk {i} (Threshold: {dynamic_threshold:.2f}) ---")
                print(f"  {topic} (Score: {score:.2f})")
                print(topic)
                starting_array.append(topic)
    starting_array = similarchunksidentifier.Cut_repetition(starting_array)
    print(starting_array)
    return starting_array






def Topic_Returner(pdf_name):

    SYSTEM_PROMPT = """
You are an academic curriculum editor for a student StudyPlanner app.
You will receive a raw list of messy, stop-word-stripped keyword fragments extracted from a study PDF.

Rewrite them into a clean, accurate syllabus checklist of study topics by following these strict rules:
1. Delete PDF metadata and cover-page headers (such as exam board names, syllabus codes, "notes", or "topic overview").
2. Strip out table-column words like "term", "definition", and "examples".
3. Rewrite broken keyword fragments into natural, grammatically correct textbook titles—do not copy the messy input words verbatim or invent false concepts.
4. Remove redundant words (e.g., avoid repeating "enzyme" twice in the same title).
5. Merge duplicate fragments that refer to the exact same topic.
"""

    answer = ollama.generate(model ="qwen2.5-coder:3b" ,system =  SYSTEM_PROMPT, prompt=f"APPLY THE SYSTEM PROMPT INSTRUCTIONS  AND ENSURE THAT EVERY SINGLE TOPIC MENTIONED THERE IS SAID NO VAGUENESS {" ".join(Topic_Getter(pdf_name))}", format=topicParser.model_json_schema())
    parsed_answer = topicParser.model_validate_json(answer["response"])
    return parsed_answer.topics


