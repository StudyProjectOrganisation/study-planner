import numpy as np
import ollama
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from pydantic import BaseModel, Field
from TopicExtractor import Topic_Returner
class TimeEstimationSchema(BaseModel):
    time:int = Field(description="Ensure the time that is given makes sense. Time is meant to be returned into minutes")


time_list = []
def RAGPart(pdf_path, question):
    global time_list
    loader = PyPDFLoader(pdf_path)
    raw_documents = loader.load()



# 2. Configure the text splitter
    text_splitter = RecursiveCharacterTextSplitter(
    chunk_size=1000,
    chunk_overlap=200,
    length_function=len,
)

# 3. Execute the chunking process (Returns a list of Document objects)
    chunks = text_splitter.split_documents(raw_documents)



# 2. Convert text chunks into vectors using nomic-embed-text
    chunk_embeddings = []
    for doc in chunks:
    #  FIX 1: Extract the raw string from the LangChain Document object using .page_content
        raw_text = doc.page_content
        response = ollama.embeddings(model="nomic-embed-text", prompt=raw_text)
        chunk_embeddings.append(response['embedding'])

# 3. Convert your question into a vector using the exact same Nomic model
    query_response = ollama.embeddings(model="nomic-embed-text", prompt=question)
    query_embedding = query_response['embedding']
   


# 4. Search: Mathematical similarity (Cosine Similarity)
    def cosine_similarity(a, b):
        return np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))

    scores = np.array([cosine_similarity(query_embedding, chunk_emb) for chunk_emb in chunk_embeddings])
    #print(scores)

    # 5. Dynamically filter and sort all matching text chunks
    if len(scores) == 0:
        matching_docs = []
    else:
        avg_score = np.mean(scores)
        best_score = np.max(scores)
        margin = 0.10
        hard_floor = 0.45  # Adjust or lower if your scores naturally run low

        dynamic_threshold = max(hard_floor, avg_score, best_score - margin)

        valid_indices = np.where(scores >= dynamic_threshold)[0]
        sorted_indices = valid_indices[np.argsort(scores[valid_indices])[::-1]]
        matching_docs = [chunks[i] for i in sorted_indices]
        matched_texts = [doc.page_content.replace('\u200b', '').replace("\n", "") for doc in matching_docs]
        matched_texts = "".join(matched_texts)
        #print(matched_texts)
       

#  FIX 2: Extract just the raw text for your console logs


# 6. Pass ONLY that matching chunk into your Llama3.2 model for the final answer
#  FIX 3: Pull .page_content here so you aren't passing brackets and metadata to your LLM
    final_prompt = f"""Context: {matched_texts} Prompt: {question}\nAnswer using the context:
    The amount of time it will take to learn this content.
    JUST SAY THE TIME. THIS IS FOR THE AVERAGE STUDENT IN MINUTES"""
    output = ollama.generate(model="llama3.2", prompt=final_prompt, options={"temperature": 0}, format = TimeEstimationSchema.model_json_schema())
    parsed_output = TimeEstimationSchema.model_validate_json(output["response"])
    time_list.append(parsed_output.time)
   

pdf_name = "Cells.pdf"
if __name__ == "__main__":
    for topic in Topic_Returner(pdf_name):
        print(RAGPart(pdf_name, topic))
        print(time_list)
