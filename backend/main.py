from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import chat, documents
from database import engine, Base

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Contextual Chatbot API",
    description="RAG-powered chatbot using GPT-4o with document-aware responses",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat.router, prefix="/api/chat", tags=["Chat"])
app.include_router(documents.router, prefix="/api/documents", tags=["Documents"])

@app.get("/")
def root():
    return {"status": "ok", "message": "AI Chatbot API is running"}
