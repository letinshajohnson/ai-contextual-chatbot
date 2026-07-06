from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session as DBSession
from pydantic import BaseModel
from database import get_db
from models.models import Session, Message
from services.rag_engine import stream_response
import uuid

router = APIRouter()

class ChatRequest(BaseModel):
    session_id: str | None = None
    message: str

class SessionResponse(BaseModel):
    session_id: str

@router.post("/session", response_model=SessionResponse)
def create_session(db: DBSession = Depends(get_db)):
    """Create a new chat session."""
    session = Session(id=str(uuid.uuid4()))
    db.add(session)
    db.commit()
    return {"session_id": session.id}

@router.get("/history/{session_id}")
def get_history(session_id: str, db: DBSession = Depends(get_db)):
    """Fetch full conversation history for a session."""
    session = db.query(Session).filter(Session.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    messages = db.query(Message)\
        .filter(Message.session_id == session_id)\
        .order_by(Message.created_at)\
        .all()

    return [{"role": m.role, "content": m.content} for m in messages]

@router.post("/stream")
async def chat_stream(request: ChatRequest, db: DBSession = Depends(get_db)):
    """
    Stream a chat response using RAG pipeline.
    Returns Server-Sent Events (SSE) for real-time token streaming.
    """
    # Create session if not provided
    session_id = request.session_id
    if not session_id:
        session = Session(id=str(uuid.uuid4()))
        db.add(session)
        db.commit()
        session_id = session.id
    else:
        session = db.query(Session).filter(Session.id == session_id).first()
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")

    # Save user message
    user_msg = Message(session_id=session_id, role="user", content=request.message)
    db.add(user_msg)
    db.commit()

    # Get history for context
    history = [
        {"role": m.role, "content": m.content}
        for m in db.query(Message)
            .filter(Message.session_id == session_id)
            .order_by(Message.created_at)
            .all()
        if m.id != user_msg.id
    ]

    # Stream response and collect full text
    full_response = []

    def generate():
        for token in stream_response(session_id, request.message, history):
            full_response.append(token)
            yield f"data: {token}\n\n"

        # Save assistant message after stream ends
        assistant_content = "".join(full_response)
        assistant_msg = Message(
            session_id=session_id,
            role="assistant",
            content=assistant_content
        )
        db.add(assistant_msg)
        db.commit()
        yield f"data: [DONE]\n\n"

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Session-ID": session_id
        }
    )

@router.delete("/session/{session_id}")
def delete_session(session_id: str, db: DBSession = Depends(get_db)):
    """Delete a session and all its messages."""
    session = db.query(Session).filter(Session.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    db.delete(session)
    db.commit()
    return {"message": "Session deleted"}
