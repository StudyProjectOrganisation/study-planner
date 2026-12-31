import json
import numpy as np
import ollama
from sklearn.cluster import AgglomerativeClustering

THRESHOLD = 0.3




def embed(texts):
    result = ollama.embed(
        model="nomic-embed-text",
        input=["clustering: " + t for t in texts],
    )
    return np.array(result["embeddings"])


def cluster_topics(topics, threshold=THRESHOLD):
    vectors = embed(topics)
    labels = AgglomerativeClustering(
        n_clusters=None,
        distance_threshold=threshold,
        metric="cosine",
        linkage="average",
    ).fit_predict(vectors)

    groups = {}
    for topic, label in zip(topics, labels):
        groups.setdefault(int(label), []).append(topic)

    return [
        {"cluster_id": label, "topics": items}
        for label, items in groups.items()
        if len(items) >= 2  # optional: drop singleton clusters
    ]

def Run_ClusteringModel(TOPICS):
    clusters = cluster_topics(TOPICS)
    for c in clusters:
        print(f"\nCluster {c['cluster_id']}")
        for topic in c["topics"]:
            print(f"  - {topic}")
    #with open("app/ai/clusters.json", "w", encoding="utf-8") as f:
    return json.dumps(clusters,indent=2)
    
        


TOPICS = [
    "Eigenvalues and eigenvectors",
    "Matrix diagonalization",
    "Vector spaces",
    "Principal Component Analysis",
    "Gradient descent",
    "Neural networks",
    "Linear regression",
    "Normalization in databases",
    "SQL joins",
    "Indexing and query optimization",
    "Entity relationship diagrams",
    "Newton's laws of motion",
    "Quantum states and eigenvalues",
    "Conservation of energy",
    "Probability distributions",
    "Linear regression and least squares",
    "Hypothesis testing",
    "Covariance matrix",
]
if __name__ == "__main__":
    print(Run_ClusteringModel(TOPICS))