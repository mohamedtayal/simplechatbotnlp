import React from 'react'

export default function Sidebar({
  conversations,
  activeId,
  onNewChat,
  onSelect,
  isOpen,
  onToggle,
  onSearchClick,
  onChatsClick
}) {
  return (
    <aside className={`sidebar ${!isOpen ? 'collapsed' : ''}`}>
      <div className="sidebar-top">
        <div className="sidebar-logo">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#e06c43" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="2" x2="12" y2="22" /><line x1="2" y1="12" x2="22" y2="12" />
            <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" /><line x1="19.07" y1="4.93" x2="4.93" y2="19.07" />
          </svg>
          <span className="sidebar-title">Stress AI</span>
        </div>
        <button className="sidebar-icon-btn" onClick={onToggle} title="Toggle Sidebar">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" /><line x1="9" y1="3" x2="9" y2="21" />
          </svg>
        </button>
      </div>

      <nav className="sidebar-nav">
        <button className="menu-item" onClick={onNewChat}>
          <span className="menu-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </span>
          <span className="menu-text">New Chat</span>
        </button>

        <button className="menu-item" onClick={onSearchClick}>
          <span className="menu-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
          <span className="menu-text">Search</span>
        </button>

        <div className="nav-group-divider"></div>

        <button className="menu-item" onClick={onChatsClick}>
          <span className="menu-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </span>
          <span className="menu-text">Chats</span>
        </button>
      </nav>

      <div className="sidebar-divider"></div>

      <div className="recents-section">
        <h3 className="recents-title">Recents</h3>
        <div className="history-list">
          {conversations.map((chat) => (
            <button
              key={chat.id}
              className={`history-item ${chat.id === activeId ? 'active' : ''}`}
              onClick={() => onSelect(chat.id)}
            >
              {chat.title}
            </button>
          ))}
        </div>
      </div>

      <div className="user-profile">
        <div className="user-avatar">U</div>
        <div className="user-info">
          <span className="user-name">User</span>
        </div>
      </div>
    </aside>
  )
}
