import { useState, useEffect, useRef } from 'react'
import { createSession, getHistory, streamChat } from '../utils/api'

export function useChat() {
  const [sessionId, setSessionId] = useState(null)
  const [messages, setMessages] = useState([])
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState(null)
  const streamingIndexRef = useRef(null)

  // Initialize session on mount
  useEffect(() => {
    const savedSession = localStorage.getItem('chatbot_session_id')
    if (savedSession) {
      setSessionId(savedSession)
      getHistory(savedSession)
        .then(setMessages)
        .catch(() => initNewSession())
    } else {
      initNewSession()
    }
  }, [])

  const initNewSession = async () => {
    try {
      const id = await createSession()
      setSessionId(id)
      setMessages([])
      localStorage.setItem('chatbot_session_id', id)
    } catch (e) {
      setError('Failed to initialize session. Please refresh.')
    }
  }

  const sendMessage = async (text) => {
    if (!text.trim() || isStreaming || !sessionId) return

    // Add user message immediately
    const userMsg = { role: 'user', content: text }
    const assistantMsg = { role: 'assistant', content: '' }

    setMessages(prev => {
      streamingIndexRef.current = prev.length + 1
      return [...prev, userMsg, assistantMsg]
    })

    setIsStreaming(true)
    setError(null)

    await streamChat({
      sessionId,
      message: text,
      onToken: (token) => {
        setMessages(prev => {
          const updated = [...prev]
          const idx = streamingIndexRef.current
          if (updated[idx]) {
            updated[idx] = { ...updated[idx], content: updated[idx].content + token }
          }
          return updated
        })
      },
      onDone: () => setIsStreaming(false),
      onError: (err) => {
        setIsStreaming(false)
        setError('Something went wrong. Please try again.')
        console.error(err)
      }
    })
  }

  const clearChat = async () => {
    localStorage.removeItem('chatbot_session_id')
    await initNewSession()
  }

  return { sessionId, messages, isStreaming, error, sendMessage, clearChat }
}
