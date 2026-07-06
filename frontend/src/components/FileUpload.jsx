import { useState, useRef } from 'react'
import { uploadDocument, listDocuments } from '../utils/api'

export default function FileUpload({ sessionId }) {
  const [docs, setDocs] = useState([])
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [message, setMessage] = useState(null)
  const inputRef = useRef()

  const fetchDocs = async () => {
    if (!sessionId) return
    const list = await listDocuments(sessionId)
    setDocs(list)
  }

  const handleUpload = async (file) => {
    if (!file || !sessionId) return
    setUploading(true)
    setMessage(null)
    try {
      const result = await uploadDocument(sessionId, file)
      setMessage({ type: 'success', text: `✅ "${result.filename}" indexed — ${result.chunks_indexed} chunks ready.` })
      fetchDocs()
    } catch (e) {
      setMessage({ type: 'error', text: `❌ Upload failed: ${e.response?.data?.detail || e.message}` })
    } finally {
      setUploading(false)
    }
  }

  const onFileChange = (e) => {
    if (e.target.files[0]) handleUpload(e.target.files[0])
  }

  const onDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleUpload(file)
  }

  return (
    <div className="p-4 border-b border-gray-200 bg-white">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
        Upload Document
      </p>

      {/* Drop Zone */}
      <div
        onClick={() => inputRef.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`
          border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors
          ${dragOver ? 'border-primary bg-primary-light' : 'border-gray-200 hover:border-primary hover:bg-primary-light'}
          ${uploading ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.txt"
          className="hidden"
          onChange={onFileChange}
          disabled={uploading}
        />
        <p className="text-2xl mb-1">📄</p>
        <p className="text-xs text-gray-500">
          {uploading ? 'Uploading & indexing...' : 'Drop PDF or TXT here, or click to browse'}
        </p>
      </div>

      {/* Status message */}
      {message && (
        <p className={`mt-2 text-xs rounded-lg px-3 py-2 ${
          message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
        }`}>
          {message.text}
        </p>
      )}

      {/* Indexed documents list */}
      {docs.length > 0 && (
        <div className="mt-3">
          <p className="text-xs font-semibold text-gray-400 mb-1">Indexed Documents</p>
          {docs.map(doc => (
            <div key={doc.id} className="flex items-center gap-2 text-xs text-gray-600 py-1">
              <span>📎</span>
              <span className="truncate">{doc.filename}</span>
              <span className="text-gray-400 ml-auto">{doc.chunks} chunks</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
