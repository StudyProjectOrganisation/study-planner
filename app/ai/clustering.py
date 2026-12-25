import json
import numpy as np
import ollama
from sklearn.cluster import AgglomerativeClustering

# Jitna chhota number, utne tight clusters. 0.3 se 0.6 tak try karna.
THRESHOLD = 0.15

# Fake data: (topic, course). Baad mein asli syllabus ka data aayega.
TOPICS = [
    ("Eigenvalues and eigenvectors", "Linear Algebra"),
    ("Matrix diagonalization", "Linear Algebra"),
    ("Vector spaces", "Linear Algebra"),
    ("Principal Component Analysis", "Machine Learning"),
    ("Gradient descent", "Machine Learning"),
    ("Neural networks", "Machine Learning"),
    ("Linear regression", "Machine Learning"),
    ("Normalization in databases", "Databases"),
    ("SQL joins", "Databases"),
    ("Indexing and query optimization", "Databases"),
    ("Entity relationship diagrams", "Databases"),
    ("Newton's laws of motion", "Physics"),
    ("Quantum states and eigenvalues", "Physics"),
    ("Conservation of energy", "Physics"),
    ("Probability distributions", "Statistics"),
    ("Linear regression and least squares", "Statistics"),
    ("Hypothesis testing", "Statistics"),
    ("Covariance matrix", "Statistics"),
]


def embed(texts):
    result = ollama.embed(
        model="nomic-embed-text",
        input=["clustering: " + t for t in texts],
    )
    return np.array(result["embeddings"])


def cluster_topics(topics, threshold=THRESHOLD):
    vectors = embed([t for t, _ in topics])
    labels = AgglomerativeClustering(
        n_clusters=None,
        distance_threshold=threshold,
        metric="cosine",
        linkage="average",
    ).fit_predict(vectors)

    groups = {}
    for (topic, course), label in zip(topics, labels):
        groups.setdefault(int(label), []).append({"topic": topic, "course": course})

    # Sirf wo clusters rakho jin mein kam az kam 2 alag courses hon
    result = []
    for label, items in groups.items():
        courses = sorted({i["course"] for i in items})
        if len(courses) >= 2:
            result.append({"cluster_id": label, "courses": courses, "topics": items})
    return result


if __name__ == "__main__":
    clusters = cluster_topics(TOPICS)
    for c in clusters:
        print(f"\nCluster {c['cluster_id']} ({', '.join(c['courses'])})")
        for item in c["topics"]:
            print(f"  - {item['topic']}  [{item['course']}]")
    with open("ai/clusters.json", "w", encoding="utf-8") as f:
        json.dump(clusters, f, indent=2)
    print(f"\n{len(clusters)} cross-course clusters mile. Result ai/clusters.json mein save hua.")