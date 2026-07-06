from openai import OpenAI
from services.vector_store import search_chunks
from config import settings

client = OpenAI(api_key=settings.OPENAI_API_KEY)

SYSTEM_PROMPT = """You are a helpful, intelligent AI assistant. 
When answering questions, use the provided context from uploaded documents if relevant.
If the context doesn't contain enough information, say so honestly — do not make things up.
Always be concise, accurate, and friendly."""

def build_prompt(query: str, context_chunks: list[str], history: list[dict]) -> list[dict]:
    """Build the full message list for GPT-4o including history and retrieved context."""
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]

    # Add conversation history (last 6 exchanges to stay within token limits)
    messages.extend(history[-12:])

    # Inject retrieved context if available
    if context_chunks:
        context_text = "\n\n---\n\n".join(context_chunks)
        context_message = {
            "role": "user",
            "content": f"[Relevant context from uploaded documents]\n\n{context_text}\n\n[User question]\n\n{query}"
        }
    else:
        context_message = {"role": "user", "content": query}

    messages.append(context_message)
    return messages

def stream_response(session_id: str, query: str, history: list[dict]):
    """
    Full RAG pipeline with streaming:
    1. Retrieve relevant chunks via vector search
    2. Build prompt with context + history
    3. Stream GPT-4o response token by token
    """
    # Step 1: Retrieve relevant context
    context_chunks = search_chunks(session_id, query)

    # Step 2: Build messages
    messages = build_prompt(query, context_chunks, history)

    # Step 3: Stream response
    stream = client.chat.completions.create(
        model=settings.MODEL_NAME,
        messages=messages,
        max_tokens=settings.MAX_TOKENS,
        temperature=0.7,
        stream=True
    )

    for chunk in stream:
        delta = chunk.choices[0].delta
        if delta.content:
            yield delta.content

def get_response(session_id: str, query: str, history: list[dict]) -> str:
    """Non-streaming version — returns full response as string."""
    return "".join(stream_response(session_id, query, history))
