import React, { useRef, useEffect, useState } from 'react'

export default function ChatWindow({
  conversation,
  onSendMessage,
  isBotTyping,
}) {
  const [activeTopic, setActiveTopic] = useState(null);
  const [showPanel, setShowPanel] = useState(false);
  const [messages, setMessages] = useState([]);

  const textareaRef = useRef(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversation?.messages]);

  const handleInput = (e) => {
    const target = e.target;
    target.style.height = 'auto';
    target.style.height = `${Math.min(target.scrollHeight, 200)}px`;
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const text = e.target.value.trim();
      if (text) {
        onSendMessage(text);
        e.target.value = '';
        e.target.style.height = 'auto';
      }
    }
  };

  const handleSendClick = () => {
    const text = textareaRef.current.value.trim();
    if (text) {
      onSendMessage(text);
      textareaRef.current.value = '';
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleSuggestionClick = (question, topicId) => {
    setShowPanel(false);
    onSendMessage(question, topicId);
  };

  const categories = [
    { 
      id: 'stress', 
      label: 'Stress', 
      icon: '⚡', 
      suggestions: [
        "I feel stressed",
        "How to reduce stress?",
        "I can't handle pressure",
        "I feel overwhelmed",
        "Work stress is too much",
        "How to relax quickly?"
      ] 
    },
    { 
      id: 'anxiety', 
      label: 'Anxiety', 
      icon: '🧠', 
      suggestions: [
        "I feel anxious",
        "How to calm anxiety?",
        "I'm overthinking",
        "I feel nervous",
        "My heart is racing",
        "I can't control my thoughts"
      ] 
    },
    { 
      id: 'sleep', 
      label: 'Sleep', 
      icon: '🌙', 
      suggestions: [
        "I can't sleep",
        "How to sleep better?",
        "I wake up tired",
        "I have insomnia",
        "I keep waking up at night",
        "My sleep schedule is broken"
      ] 
    },
    { 
      id: 'motivation', 
      label: 'Motivation', 
      icon: '🔥', 
      suggestions: [
        "I have no motivation",
        "How to stay productive?",
        "I feel lazy",
        "I can't focus",
        "I keep procrastinating",
        "I feel unmotivated"
      ] 
    },
  ];

  const isChatMode = conversation && conversation.messages.length > 0;

  return (
    <main className={`main-content ${isChatMode ? 'chat-mode' : ''}`}>
      
      <div className="messages-container">
        {conversation?.messages.map((msg, idx) => (
          <div key={idx} className="message">
            <div className={`message-role ${msg.role === 'user' ? 'role-user' : 'role-bot'}`}>
              {msg.role === 'user' ? 'U' : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="2" x2="12" y2="22" /><line x1="2" y1="12" x2="22" y2="12" />
                  <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" /><line x1="19.07" y1="4.93" x2="4.93" y2="19.07" />
                </svg>
              )}
            </div>
            <div className="message-content" style={{ whiteSpace: 'pre-wrap' }}>
              {msg.content}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="hero-wrapper">
        <header className="header">
          <div className="header-title">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#e06c43" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="2" x2="12" y2="22" /><line x1="2" y1="12" x2="22" y2="12" />
              <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" /><line x1="19.07" y1="4.93" x2="4.93" y2="19.07" />
            </svg>
            <h1>Stress AI Helper</h1>
          </div>
          <div className="subtitle">By: NLP techniques</div>
        </header>

        <section className="input-section">
          <div className="input-container">
            <textarea
              ref={textareaRef}
              className="main-input"
              placeholder="How can I help you today?"
              onInput={handleInput}
              onKeyDown={handleKeyDown}
              rows={1}
            />
            <div className="input-controls">
              <div />
              <div className="right-controls">
                <button 
                  className="send-btn"
                  onClick={handleSendClick}
                  aria-label="Send message"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="19" x2="12" y2="5" /><polyline points="5 12 12 5 19 12" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
          {showPanel && activeTopic && (
            <div className="suggestions-panel">
              {activeTopic.suggestions.map((s, i) => (
                <div
                  key={i}
                  className="suggestion-item"
                  onClick={() => handleSuggestionClick(s, activeTopic.id)}
                >
                  {s}
                </div>
              ))}
            </div>
          )}

        </section>

        <div className="buttons-container">
          {categories.map((cat) => (
            <button key={cat.id} className="category-btn" onClick={() => {
              console.log("TOPIC CLICKED:", cat.id);
              setActiveTopic(cat);
              setShowPanel(true);
            }}>
              <span className="icon">{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>
      </div>
    </main>
  )
}
