import React, { useState, useMemo } from 'react';
import './ChatsPage.css';

const SearchIcon = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const PlusIcon = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

export default function ChatsPage({ conversations = [], onSelect, onNewChat }) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredChats = useMemo(() => {
    if (!searchQuery) return conversations;
    const q = searchQuery.toLowerCase();
    return conversations.filter(c => c.title.toLowerCase().includes(q));
  }, [searchQuery, conversations]);

  return (
    <div className="chats-page">

      {/* ── Header ── */}
      <div className="chats-header">
        <h1 className="chats-title">Chats</h1>
        <button className="chats-new-btn" onClick={onNewChat}>
          <PlusIcon size={14} />
          New chat
        </button>
      </div>

      {/* ── Search Bar ── */}
      <div className="chats-search-wrap">
        <span className="chats-search-icon">
          <SearchIcon size={16} />
        </span>
        <input
          className="chats-search-input"
          type="text"
          placeholder="Search your chats"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* ── Subheader ── */}
      <div className="chats-subheader">Your chats with Stress AI</div>

      {/* ── Chat List ── */}
      {filteredChats.length > 0 ? (
        <div className="chats-list-card">
          {filteredChats.map((chat) => (
            <div
              key={chat.id}
              className="chat-list-item"
              onClick={() => onSelect(chat.id)}
            >
              <div className="chat-list-item-title">{chat.title}</div>
              <div className="chat-list-item-sub">Last message today</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="chats-empty">
          {conversations.length === 0
            ? 'You have no chats yet.'
            : `No chats found matching "${searchQuery}"`}
        </div>
      )}

    </div>
  );
}
