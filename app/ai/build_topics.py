import os
import sys
import re
import json

sys.path.insert(0, os.path.dirname(__file__))

from TopicExtractor import Topic_Returner
from ExtractingTitleOfPDF import extract_universal_title
from clustering import Run_ClusteringModel
from blocks import run_scheduler


def clean_course_name(raw_title):
    cleaned = re.sub(r"^(Visual Title|Header Text):\s*", "", raw_title).strip()
    return cleaned


def build_topics_from_pdfs(pdf_paths):
    all_topics = []
    for pdf_path in pdf_paths:
        raw_title = extract_universal_title(pdf_path)
        course = clean_course_name(raw_title)
        topics = Topic_Returner(pdf_path)
        print(f"{pdf_path} -> course: {course}, topics found: {len(topics)}")
        all_topics.extend(topics)
    return all_topics


if __name__ == "__main__":
    pdf_dir = os.path.dirname(__file__)
    pdf_files = [
        os.path.join(pdf_dir, f)
        for f in os.listdir(pdf_dir)
        if f.lower().endswith(".pdf")
    ]
    print("Found PDFs:", pdf_files)

    topics = build_topics_from_pdfs(pdf_files)
    print(f"\nTotal topics collected: {len(topics)}")

    if topics:
        clusters_json = Run_ClusteringModel(topics)
        clusters = json.loads(clusters_json)
        run_scheduler(clusters)