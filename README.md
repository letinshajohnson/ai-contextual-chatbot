# 🤖 Contextual AI Chatbot — RAG-Powered Conversational Assistant

![Status](https://img.shields.io/badge/Status-In%20Progress-yellow?style=flat-square)
![Python](https://img.shields.io/badge/Python-3.11-blue?style=flat-square&logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-0.110-green?style=flat-square&logo=fastapi)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o-412991?style=flat-square&logo=openai)
![License](https://img.shields.io/badge/License-MIT-lightgrey?style=flat-square)

A production-grade, multi-turn AI chatbot built on **Retrieval-Augmented Generation (RAG)** using OpenAI GPT-4o. Users can upload documents and ask context-aware questions — the system retrieves the most relevant content via vector search before calling the LLM, dramatically improving answer accuracy and reducing hallucinations.

---

## ✨ Features

- 🧠 **RAG Pipeline** — Semantic vector search retrieves relevant document chunks before each LLM call
- 💬 **Multi-Turn Conversations** — Session-aware conversation history for coherent, context-rich dialogue
- ⚡ **Real-Time Streaming** — Responses stream token-by-token to the React frontend for a smooth UX
- 📄 **Document Upload** — Upload PDFs or text files; the system indexes and queries them instantly
- 🔒 **Fallback Handling** — Gracefully handles out-of-scope questions without hallucinating answers
- 🗄️ **Persistent Sessions** — Conversation history stored in MySQL per user session
- 📡 **REST API** — Clean FastAPI backend, fully documented via Swagger UI at `/docs`

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     React Frontend                       │
│         (Chat UI · Streaming · Document Upload)          │
└─────────────────────┬───────────────────────────────────┘
                      │ HTTP / SSE (Streaming)
┌─────────────────────▼───────────────────────────────────┐
│                   FastAPI Backend                         │
│                                                           │
│  ┌─────────────┐   ┌──────────────┐   ┌───────────────┐ │
│  │   Document  │   │  RAG Engine  │   │  Conversation │ │
│  │  Processor  │──▶│Vector Search │──▶│    Manager    │ │
│  └─────────────┘   └──────┬───────┘   └───────┬───────┘ │
│                            │                   │         │
│                    ┌───────▼───────────────────▼───────┐ │
│                    │        OpenAI GPT-4o API           │ │
│                    └───────────────────────────────────┘ │
└───────────────────────────────────────────────────────────┘
         │                          │
┌────────▼────────┐      ┌──────────▼──────────┐
│  Vector Store   │      │       MySQL          │
│  (Embeddings)   │      │  (Sessions · Docs)   │
└─────────────────┘      └─────────────────────┘
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **LLM** | OpenAI GPT-4o |
| **Embeddings** | OpenAI text-embedding-3-small |
| **Vector Search** | FAISS / pgvector |
| **Backend** | Python 3.11, FastAPI |
| **Frontend** | React 18, Tailwind CSS |
| **Database** | MySQL (sessions), PostgreSQL (vectors) |
| **Streaming** | Server-Sent Events (SSE) |
| **Document Parsing** | PyPDF2, python-docx |

---

## 🚀 Getting Started

### Prerequisites
- Python 3.11+
- Node.js 18+
- MySQL
- OpenAI API key

### 1. Clone the repository
```bash
git clone https://github.com/letinshajohnson/ai-contextual-chatbot.git
cd ai-contextual-chatbot
```

### 2. Backend setup
```bash
cd backend
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Copy and fill in your environment variables
cp .env.example .env
```

### 3. Configure environment variables
```env
OPENAI_API_KEY=your_openai_api_key_here
DATABASE_URL=mysql+pymysql://user:password@localhost/chatbot_db
SECRET_KEY=your_secret_key
```

### 4. Run database migrations
```bash
alembic upgrade head
```

### 5. Start the backend
```bash
uvicorn main:app --reload --port 8000
```

### 6. Frontend setup
```bash
cd ../frontend
npm install
npm run dev
```

### 7. Open the app
```
http://localhost:3000
```

API docs available at `http://localhost:8000/docs`

---

## 📁 Project Structure

```
ai-contextual-chatbot/
│
├── backend/
│   ├── main.py                  # FastAPI app entry point
│   ├── routers/
│   │   ├── chat.py              # Chat endpoints + streaming
│   │   └── documents.py         # Document upload & indexing
│   ├── services/
│   │   ├── rag_engine.py        # RAG pipeline core logic
│   │   ├── embeddings.py        # Vector embedding generation
│   │   ├── vector_store.py      # FAISS / pgvector operations
│   │   └── openai_client.py     # GPT-4o streaming wrapper
│   ├── models/
│   │   ├── session.py           # Conversation session model
│   │   └── document.py          # Document model
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatWindow.jsx   # Main chat interface
│   │   │   ├── MessageBubble.jsx# Streaming message renderer
│   │   │   └── FileUpload.jsx   # Document upload UI
│   │   ├── hooks/
│   │   │   └── useStream.js     # SSE streaming hook
│   │   └── App.jsx
│   └── package.json
│
└── README.md
```

---

## 🔍 How RAG Works in This Project

```
1. User uploads a document (PDF / TXT)
        ↓
2. Document is chunked into ~500 token segments
        ↓
3. Each chunk is converted to a vector embedding (OpenAI)
        ↓
4. Embeddings stored in vector store (FAISS/pgvector)
        ↓
5. User sends a chat message
        ↓
6. Message is converted to an embedding
        ↓
7. Top-K most similar chunks retrieved via cosine similarity
        ↓
8. Retrieved chunks + conversation history injected into prompt
        ↓
9. GPT-4o generates a grounded, accurate response
        ↓
10. Response streams back to the user in real-time
```

---

## 🗺️ Roadmap

- [x] FastAPI backend with streaming SSE
- [x] OpenAI GPT-4o integration
- [x] Document upload and chunking pipeline
- [x] Vector embedding generation
- [x] RAG retrieval engine
- [x] Multi-turn session management
- [ ] React streaming frontend *(in progress)*
- [ ] User authentication
- [ ] Support for multiple documents per session
- [ ] Fine-tuning on domain-specific data
- [ ] Docker deployment setup
- [ ] Cloud deployment (AWS / GCP)

---

## 👩‍💻 Author

**Letinsha Johnson**
Senior Software Engineer · AI Specialist

---
