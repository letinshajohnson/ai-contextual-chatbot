import faiss
import numpy as np
import pickle
import os
from services.embeddings import get_embedding, get_embeddings_batch
from config import settings

VECTOR_STORE_DIR = "vector_stores"
os.makedirs(VECTOR_STORE_DIR, exist_ok=True)

def _store_path(session_id: str):
    return os.path.join(VECTOR_STORE_DIR, f"{session_id}.pkl")

def add_chunks(session_id: str, chunks: list[str]):
    """Embed and store document chunks for a session."""
    embeddings = get_embeddings_batch(chunks)
    vectors = np.array(embeddings, dtype="float32")

    # Load existing store or create new
    store_path = _store_path(session_id)
    if os.path.exists(store_path):
        with open(store_path, "rb") as f:
            index, existing_chunks = pickle.load(f)
    else:
        index = faiss.IndexFlatL2(len(vectors[0]))
        existing_chunks = []

    index.add(vectors)
    existing_chunks.extend(chunks)

    with open(store_path, "wb") as f:
        pickle.dump((index, existing_chunks), f)

def search_chunks(session_id: str, query: str, top_k: int = None) -> list[str]:
    """Find the most relevant chunks for a query."""
    top_k = top_k or settings.TOP_K_RESULTS
    store_path = _store_path(session_id)

    if not os.path.exists(store_path):
        return []

    with open(store_path, "rb") as f:
        index, chunks = pickle.load(f)

    if index.ntotal == 0:
        return []

    query_vector = np.array([get_embedding(query)], dtype="float32")
    distances, indices = index.search(query_vector, min(top_k, index.ntotal))

    return [chunks[i] for i in indices[0] if i < len(chunks)]

def delete_store(session_id: str):
    """Remove vector store for a session."""
    store_path = _store_path(session_id)
    if os.path.exists(store_path):
        os.remove(store_path)
