#!/bin/bash
# Quick setup script for AI Chatbot project

echo "🤖 Setting up AI Chatbot..."

# Backend
echo "📦 Installing backend dependencies..."
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
echo "⚠️  Add your OPENAI_API_KEY to backend/.env"

# Frontend
echo "📦 Installing frontend dependencies..."
cd ../frontend
npm install

echo ""
echo "✅ Setup complete! To start:"
echo ""
echo "   Terminal 1 (backend):"
echo "   cd backend && source venv/bin/activate && uvicorn main:app --reload"
echo ""
echo "   Terminal 2 (frontend):"
echo "   cd frontend && npm run dev"
echo ""
echo "   Then open: http://localhost:3000"
echo "   API docs:  http://localhost:8000/docs"
