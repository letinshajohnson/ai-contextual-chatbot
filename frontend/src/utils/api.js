import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' }
})

export const createSession = () =>
  api.post('/chat/session').then(r => r.data.session_id)

export const getHistory = (sessionId) =>
  api.get(`/chat/history/${sessionId}`).then(r => r.data)

export const deleteSession = (sessionId) =>
  api.delete(`/chat/session/${sessionId}`)

export const uploadDocument = (sessionId, file) => {
  const form = new FormData()
  form.append('file', file)
  return api.post(`/documents/upload/${sessionId}`, form, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }).then(r => r.data)
}

export const listDocuments = (sessionId) =>
  api.get(`/documents/list/${sessionId}`).then(r => r.data)

/**
 * Stream chat response using SSE (Server-Sent Events).
 * Calls onToken for each token, onDone when complete, onError on failure.
 */
export const streamChat = async ({ sessionId, message, onToken, onDone, onError }) => {
  try {
    const response = await fetch('/api/chat/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_id: sessionId, message })
    })

    if (!response.ok) throw new Error(`HTTP error ${response.status}`)

    const reader = response.body.getReader()
    const decoder = new TextDecoder()

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const text = decoder.decode(value)
      const lines = text.split('\n')

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6)
          if (data === '[DONE]') {
            onDone?.()
          } else {
            onToken?.(data)
          }
        }
      }
    }
  } catch (err) {
    onError?.(err)
  }
}

export default api
