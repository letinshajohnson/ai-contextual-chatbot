from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from sqlalchemy.orm import Session as DBSession
from database import get_db
from models.models import Document, Session
from services.document_processor import process_document
from services.vector_store import add_chunks, delete_store
import uuid

router = APIRouter()

ALLOWED_TYPES = {"application/pdf", "text/plain"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB

@router.post("/upload/{session_id}")
async def upload_document(
    session_id: str,
    file: UploadFile = File(...),
    db: DBSession = Depends(get_db)
):
    """
    Upload and index a document for RAG retrieval.
    Supports PDF and TXT files up to 10MB.
    """
    # Validate session
    session = db.query(Session).filter(Session.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    # Validate file type
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type. Please upload a PDF or TXT file."
        )

    # Read file
    file_bytes = await file.read()
    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large. Maximum size is 10MB.")

    # Process and index
    try:
        chunks = process_document(file_bytes, file.filename)
        add_chunks(session_id, chunks)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    # Save document record
    doc = Document(
        id=str(uuid.uuid4()),
        session_id=session_id,
        filename=file.filename,
        chunk_count=len(chunks)
    )
    db.add(doc)
    db.commit()

    return {
        "document_id": doc.id,
        "filename": file.filename,
        "chunks_indexed": len(chunks),
        "message": f"Document indexed successfully. {len(chunks)} chunks ready for retrieval."
    }

@router.get("/list/{session_id}")
def list_documents(session_id: str, db: DBSession = Depends(get_db)):
    """List all documents uploaded in a session."""
    docs = db.query(Document).filter(Document.session_id == session_id).all()
    return [{"id": d.id, "filename": d.filename, "chunks": d.chunk_count} for d in docs]

@router.delete("/{document_id}")
def delete_document(document_id: str, db: DBSession = Depends(get_db)):
    """Delete a document record (note: vector store is per-session)."""
    doc = db.query(Document).filter(Document.id == document_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    db.delete(doc)
    db.commit()
    return {"message": "Document deleted"}
