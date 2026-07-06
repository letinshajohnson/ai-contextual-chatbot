import { useEffect, useRef } from 'react'
import MessageBubble from './MessageBubble'

const WELCOME = {
  role: 'assistant',
  content: `👋 Hi! I'm your AI assistant powered by GPT-4o.

You can:
- **Ask me anything** — I'll answer from my knowledge
- **Upload a document** (PDF or TXT) — I'll answer questions from it using RAG

What would you like to know?`
}

export default function ChatWindow({ messages, isStreaming, error }) {
  const bottomRef = useRef()

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const displayMessages = messages.length === 0 ? [WELCOME] : messages

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4">
      {displayMessages.map((msg, i) => (
        <MessageBubble
          key={i}
          message={msg}
          isStreaming={isStreaming && i === displayMessages.length - 1 && msg.role === 'assistant'}
        />
      ))}

      {error && (
        <div className="text-center text-xs text-red-500 bg-red-50 rounded-lg px-4 py-2 mb-2">
          {error}
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  )
}
