import logging
from typing import List
from sentence_transformers import SentenceTransformer

# Singleton to hold model in memory
_model = None

def get_model():
    global _model
    if _model is None:
        print("Loading SentenceTransformer model... (this may take a moment)")
        # 'all-MiniLM-L6-v2' is a small, fast model ideal for CPU usage (80MB)
        _model = SentenceTransformer('all-MiniLM-L6-v2')
    return _model

async def get_embedding(text: str) -> List[float]:
    """
    Generates a dense vector embedding for the given text using a real local LLM (SentenceTransformer).
    Blocker: Downloads model on first run.
    """
    if not text:
        return [0.0] * 384 # Dimension of all-MiniLM-L6-v2
        
    model = get_model()
    # model.encode returns numpy array, convert to list
    embedding = model.encode(text)
    return embedding.tolist()

def cosine_similarity(vec_a: List[float], vec_b: List[float]) -> float:
    if not vec_a or not vec_b:
        return 0.0
    
    # Ensure equal dimensions (pad with 0 if mismatch - though shouldn't happen with same model)
    if len(vec_a) != len(vec_b):
        return 0.0
    
    dot_product = sum(a * b for a, b in zip(vec_a, vec_b))
    norm_a = sum(a * a for a in vec_a) ** 0.5
    norm_b = sum(b * b for b in vec_b) ** 0.5
    
    if norm_a == 0 or norm_b == 0:
        return 0.0
        
    return dot_product / (norm_a * norm_b)
