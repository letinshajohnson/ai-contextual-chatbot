from openai import OpenAI
from config import settings

client = OpenAI(api_key=settings.OPENAI_API_KEY)

def get_embedding(text: str) -> list[float]:
    """Generate vector embedding for a given text."""
    response = client.embeddings.create(
        model=settings.EMBEDDING_MODEL,
        input=text.replace("\n", " ")
    )
    return response.data[0].embedding

def get_embeddings_batch(texts: list[str]) -> list[list[float]]:
    """Generate embeddings for a list of texts in one API call."""
    response = client.embeddings.create(
        model=settings.EMBEDDING_MODEL,
        input=[t.replace("\n", " ") for t in texts]
    )
    return [item.embedding for item in response.data]
