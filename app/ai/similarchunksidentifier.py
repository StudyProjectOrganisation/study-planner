import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

def Cut_repetition(topics, threshold=0.65):

    if len(topics) <= 1:
        return topics

    # Safely extract the phrase string whether items are strings or tuples
    phrases = [item[0] if isinstance(item, (tuple, list)) else str(item) for item in topics]# Gets only the string from the list works for tuple and list.
    #These 2 lines then convert it to embeddings and fit transform it so that it can be parsed to perform cosine similarity seeing how close each topic is from each other
    #This step is necessary to eliminate topics close to each other.

    vectorizer = TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 4))
    tfidf_matrix = vectorizer.fit_transform(phrases)
    sim_matrix = cosine_similarity(tfidf_matrix)
   
    kept_topics = []
    kept_indices = []

    for i, item in enumerate(topics):
        if not kept_indices or np.max(sim_matrix[i, kept_indices]) < threshold:
            kept_topics.append(item)
            kept_indices.append(i)

    return kept_topics

