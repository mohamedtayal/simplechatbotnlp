import React, { useState, useEffect, useRef } from 'react';
import './SearchModal.css';

const SearchIcon = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const XIcon = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const MessageIcon = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

export const SearchModal = ({ isOpen, onClose, conversations = [], onSelect }) => {
  const [query, setQuery] = useState('');
  const modalRef = useRef(null);
  const inputRef = useRef(null);

  // Filter conversations by title or message content
  const filteredResults = conversations.filter((item) =>
    item.title.toLowerCase().includes(query.toLowerCase()) ||
    (item.messages || []).some(m => m.content.toLowerCase().includes(query.toLowerCase()))
  );

  // ESC key closes modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Click outside modal closes it
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (modalRef.current && !modalRef.current.contains(e.target)) {
        onClose();
      }
    };
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  // Reset query and focus input on open
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="search-overlay">
      <div className="search-modal" ref={modalRef}>

        {/* ── Search Input Row ── */}
        <div className="search-input-row">
          <span className="search-input-icon">
            <SearchIcon size={18} />
          </span>
          <input
            ref={inputRef}
            className="search-input"
            type="text"
            placeholder="Search chats and projects"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              className="search-clear-btn"
              title="Clear"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
            >
              <XIcon size={14} />
            </button>
          )}
        </div>

        {/* ── Results ── */}
        <div className="search-results">
          <div className="search-results-inner">
            {filteredResults.length > 0 ? (
              filteredResults.map((item, idx) => (
                <React.Fragment key={item.id}>
                  <div
                    className="search-result-item"
                    onClick={() => {
                      onSelect(item.id);
                      onClose();
                    }}
                  >
                    <span className="search-result-icon">
                      <MessageIcon size={16} />
                    </span>

                    <div className="search-result-body">
                      <span className="search-result-title">{item.title}</span>
                      {item.messages && item.messages.length > 0 && (
                        <span className="search-result-subtitle">
                          {item.messages[item.messages.length - 1].content}
                        </span>
                      )}
                    </div>

                    <span className="search-result-time">Today</span>
                  </div>

                  {/* Divider between items */}
                  {idx < filteredResults.length - 1 && (
                    <div className="search-result-divider" />
                  )}
                </React.Fragment>
              ))
            ) : (
              <div className="search-empty">
                <span className="search-empty-icon">
                  <SearchIcon size={28} />
                </span>
                <p>
                  {query
                    ? `No results found for "${query}"`
                    : 'Start typing to search your chats'}
                </p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
