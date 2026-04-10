import { useState, useCallback } from 'react'
import Sidebar from './components/Sidebar'
import ChatWindow from './components/ChatWindow'
import ChatsPage from '../ChatsPage'
import { SearchModal } from '../SearchModal'

const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')

export default function App() {
  const [conversations, setConversations] = useState([])
  const [activeConversationId, setActiveConversationId] = useState(null)
  const [isBotTyping, setIsBotTyping] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  
  // Track which main view is active: 'chat' or 'chats'
  const [currentView, setCurrentView] = useState('chat')
  const [isSearchOpen, setIsSearchOpen] = useState(false)

  const activeConversation = conversations.find(c => c.id === activeConversationId)

  const handleNewChat = useCallback(() => {
    setActiveConversationId(null)
    setCurrentView('chat')
  }, [])

  const handleSelectConversation = useCallback((id) => {
    setActiveConversationId(id)
    setCurrentView('chat')
  }, [])

  const handleSendMessage = async (text, topicId = '') => {
    if (!text.trim() || isBotTyping) return

    let currentConv = activeConversation
    let updatedConversations = [...conversations]

    // Create new conversation if none active
    if (!currentConv) {
      currentConv = {
        id: Date.now().toString(),
        title: text.length > 30 ? text.substring(0, 30) + '...' : text,
        messages: [],
      }
      updatedConversations = [currentConv, ...updatedConversations]
      setConversations(updatedConversations)
      setActiveConversationId(currentConv.id)
    }

    // Add User Message
    const userMessage = { role: 'user', content: text }
    currentConv.messages = [...currentConv.messages, userMessage]
    setConversations([...updatedConversations])
    setIsBotTyping(true)

    try {
      const payload = {
        text: text,
        topic: topicId ?? '',
      }

      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data?.detail || 'Prediction request failed')
      }

      const botMessage = {
        role: 'bot',
        content: data.prediction || "Sorry, I couldn't formulate a response.",
      }
      
      currentConv.messages = [...currentConv.messages, botMessage]
      setConversations([...updatedConversations])
    } catch (error) {
      const errorMessage = {
        role: 'bot',
        content: "Sorry, I couldn't connect to the server or an error occurred.",
      }
      currentConv.messages = [...currentConv.messages, errorMessage]
      setConversations([...updatedConversations])
    } finally {
      setIsBotTyping(false)
    }
  }

  return (
    <div className="app-container">
      <Sidebar
        conversations={conversations}
        activeId={activeConversationId}
        onNewChat={handleNewChat}
        onSelect={handleSelectConversation}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        onSearchClick={() => setIsSearchOpen(true)}
        onChatsClick={() => setCurrentView('chats')}
      />
      
      {currentView === 'chats' ? (
        <ChatsPage 
          conversations={conversations} 
          onSelect={handleSelectConversation} 
          onNewChat={handleNewChat}
        />
      ) : (
        <ChatWindow
          conversation={activeConversation}
          onSendMessage={handleSendMessage}
          isBotTyping={isBotTyping}
        />
      )}

      <SearchModal 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)} 
        conversations={conversations}
        onSelect={handleSelectConversation}
      />
    </div>
  )
}
