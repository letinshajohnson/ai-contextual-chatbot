import { useChat } from './hooks/useChat'
import ChatWindow from './components/ChatWindow'
import ChatInput from './components/ChatInput'
import FileUpload from './components/FileUpload'

export default function App() {
  const { sessionId, messages, isStreaming, error, sendMessage, clearChat } = useChat()

  return (
    <div className="flex h-screen bg-gray-50">

      {/* Sidebar */}
      <aside className="w-72 flex-shrink-0 bg-white border-r border-gray-200 flex flex-col">

        {/* Logo */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🤖</span>
            <div>
              <h1 className="font-bold text-gray-800 text-sm">AI Chatbot</h1>
              <p className="text-xs text-gray-400">GPT-4o · RAG-Powered</p>
            </div>
          </div>
        </div>

        {/* Document upload */}
        <FileUpload sessionId={sessionId} />

        {/* Session info */}
        <div className="p-4 mt-auto border-t border-gray-100">
          <p className="text-xs text-gray-400 mb-2 truncate">
            Session: {sessionId ? sessionId.slice(0, 16) + '...' : 'Loading...'}
          </p>
          <button
            onClick={clearChat}
            className="w-full text-xs text-gray-500 hover:text-red-500 hover:bg-red-50 border border-gray-200 hover:border-red-200 rounded-lg px-3 py-2 transition-colors"
          >
            🗑️ Clear Chat
          </button>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col min-w-0">

        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-gray-800 text-sm">Chat</h2>
            <p className="text-xs text-gray-400">
              {isStreaming ? '⚡ Generating response...' : '● Ready'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-xs text-gray-400">GPT-4o</span>
          </div>
        </header>

        {/* Messages */}
        <ChatWindow
          messages={messages}
          isStreaming={isStreaming}
          error={error}
        />

        {/* Input */}
        <ChatInput
          onSend={sendMessage}
          disabled={isStreaming || !sessionId}
        />
      </main>
    </div>
  )
}
