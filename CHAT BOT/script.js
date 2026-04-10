document.addEventListener('DOMContentLoaded', () => {
    const textarea = document.getElementById('main-input');
    
    // Auto focus on load
    textarea.focus();

    // Auto grow textarea based on content
    textarea.addEventListener('input', function() {
        this.style.height = 'auto';
        const newHeight = Math.min(this.scrollHeight, 200);
        this.style.height = newHeight + 'px';
        
        const sendBtn = document.getElementById('send-btn');
        if (sendBtn) {
            if (this.value.trim().length > 0) {
                sendBtn.classList.add('visible');
            } else {
                sendBtn.classList.remove('visible');
            }
        }
    });

    // Sidebar toggle logic
    const toggleBtn = document.getElementById('sidebar-toggle-btn');
    const sidebar = document.querySelector('.sidebar');
    if (toggleBtn && sidebar) {
        toggleBtn.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
        });
    }

    initChatLogic();
});

function initChatLogic() {
  let chats = [];
  let currentChatId = null;

  const mainInput = document.getElementById('main-input');
  const mainContent = document.getElementById('main-content');
  const messagesContainer = document.getElementById('messages-container');
  const historyList = document.getElementById('history-list');
  const newChatBtn = document.getElementById('new-chat-btn');



  // Create empty chat state
  newChatBtn.addEventListener('click', () => {
    // Hide chats page if it's open
    const chatsPage = document.getElementById('chats-page-view');
    if (chatsPage) chatsPage.style.display = 'none';
    
    // Ensure main content is visible
    mainContent.style.display = 'flex';
    
    currentChatId = null;
    mainContent.classList.remove('chat-mode');
    messagesContainer.innerHTML = '';
    mainInput.value = '';
    mainInput.style.height = 'auto';
    renderHistory();
    mainInput.focus();
  });

  const sendBtn = document.getElementById('send-btn');

  function triggerSend() {
    const text = mainInput.value.trim();
    if (!text) return;

    if (!currentChatId) {
      currentChatId = Date.now().toString();
      chats.unshift({ 
        id: currentChatId, 
        title: text.length > 30 ? text.substring(0, 30) + '...' : text, 
        messages: [] 
      });
    }

    const activeChat = chats.find(c => c.id === currentChatId);
    activeChat.messages.push({ role: 'user', content: text });
    
    mainInput.value = '';
    mainInput.style.height = 'auto';
    if (sendBtn) sendBtn.classList.remove('visible');
    renderHistory();
    
    if (!mainContent.classList.contains('chat-mode')) {
      mainContent.classList.add('chat-mode');
    }

    renderMessages();

    setTimeout(async () => {
      try {
        const payload = JSON.stringify({ text: text });
        console.log("Sending to API:", payload);
        const response = await fetch("http://localhost:8000/predict", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: payload
        });
        const data = await response.json();
        console.log("Response from API:", data);
        
        activeChat.messages.push({ 
          role: 'bot', 
          content: data.prediction ? data.prediction : "Sorry, I couldn't formulate a response."
        });
      } catch (err) {
        console.error("API Fetch Error:", err);
        activeChat.messages.push({ 
          role: 'bot', 
          content: "Sorry, I couldn't connect to the backend server." 
        });
      }
      renderMessages();
    }, 200);
  }

  // Handle enter key to send message
  mainInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      triggerSend();
    }
  });

  if (sendBtn) {
    sendBtn.addEventListener('click', () => {
      triggerSend();
      mainInput.focus();
    });
  }

  function renderHistory() {
    historyList.innerHTML = '';
    chats.forEach(chat => {
      const div = document.createElement('div');
      div.className = `history-item ${chat.id === currentChatId ? 'active' : ''}`;
      div.textContent = chat.title;
      div.addEventListener('click', () => {
        currentChatId = chat.id;
        mainContent.classList.add('chat-mode');
        renderHistory();
        renderMessages();
      });
      historyList.appendChild(div);
    });
  }

  function renderMessages() {
    messagesContainer.innerHTML = '';
    const activeChat = chats.find(c => c.id === currentChatId);
    if (!activeChat) return;

    activeChat.messages.forEach(msg => {
      const msgEl = document.createElement('div');
      msgEl.className = 'message';
      
      const roleEl = document.createElement('div');
      roleEl.className = 'message-role ' + (msg.role === 'user' ? 'role-user' : 'role-bot');
      
      if (msg.role === 'user') {
        roleEl.textContent = 'U';
      } else {
        // Sparkle icon for bot avatar
        roleEl.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="2" x2="12" y2="22"></line><line x1="2" y1="12" x2="22" y2="12"></line><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line><line x1="19.07" y1="4.93" x2="4.93" y2="19.07"></line></svg>`;
      }

      const contentEl = document.createElement('div');
      contentEl.className = 'message-content';
      contentEl.textContent = msg.content;
      contentEl.style.whiteSpace = 'pre-wrap';

      msgEl.appendChild(roleEl);
      msgEl.appendChild(contentEl);
      messagesContainer.appendChild(msgEl);
    });

    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  // --- Chats Page Logic ---
  const chatsBtn = document.getElementById('chats-btn');
  const chatsPageView = document.getElementById('chats-page-view');
  const chatsPageList = document.getElementById('chats-page-list');
  const chatsSearchInput = document.getElementById('chats-search-input');
  const chatsPageNewBtn = document.getElementById('chats-page-new-btn');

  function renderChatsPage(searchQuery = '') {
    chatsPageList.innerHTML = '';
    const query = searchQuery.toLowerCase();
    const filteredChats = chats.filter(chat => chat.title.toLowerCase().includes(query));

    if (filteredChats.length === 0) {
      chatsPageList.innerHTML = `<div class="no-chats-msg">No chats found matching "${searchQuery}"</div>`;
      return;
    }

    filteredChats.forEach(chat => {
      const item = document.createElement('div');
      item.className = 'chats-list-item';
      
      const title = document.createElement('h3');
      title.textContent = chat.title;
      
      const subtitle = document.createElement('p');
      // For mock simplicity, assume "Last message today" if no date logic yet
      subtitle.textContent = `Last message today`;

      item.appendChild(title);
      item.appendChild(subtitle);
      
      item.addEventListener('click', () => {
        // Switch back to chat view
        chatsPageView.style.display = 'none';
        mainContent.style.display = 'flex';
        
        currentChatId = chat.id;
        mainContent.classList.add('chat-mode');
        renderHistory();
        renderMessages();
      });

      chatsPageList.appendChild(item);
    });
  }

  if (chatsBtn) {
    chatsBtn.addEventListener('click', () => {
      mainContent.style.display = 'none';
      chatsPageView.style.display = 'flex';
      renderChatsPage(chatsSearchInput.value);
    });
  }

  if (chatsSearchInput) {
    chatsSearchInput.addEventListener('input', (e) => {
      renderChatsPage(e.target.value);
    });
  }

  if (chatsPageNewBtn) {
    chatsPageNewBtn.addEventListener('click', () => {
      chatsPageView.style.display = 'none';
      mainContent.style.display = 'flex';
      
      // Simulate click on main new chat btn to reset
      newChatBtn.click();
    });
  }

  // --- Global Search Modal Logic ---
  const searchBtn = document.getElementById('search-btn');
  const searchModal = document.getElementById('search-modal');
  const closeSearchBtn = document.getElementById('close-search-btn');
  const globalSearchInput = document.getElementById('global-search-input');
  const searchModalResults = document.getElementById('search-modal-results');

  function openSearchModal() {
    searchModal.style.display = 'flex';
    globalSearchInput.value = '';
    renderSearchResults('');
    setTimeout(() => globalSearchInput.focus(), 50);
  }

  function closeSearchModal() {
    searchModal.style.display = 'none';
  }

  function renderSearchResults(query) {
    searchModalResults.innerHTML = '';
    const q = query.toLowerCase();
    
    // Use the actual 'chats' array from the application state
    const filtered = chats.filter(item => item.title.toLowerCase().includes(q));

    if (filtered.length === 0) {
      if (chats.length === 0) {
        searchModalResults.innerHTML = `<div style="padding:48px; text-align:center; color:#9ca3af; font-size:0.875rem;">No chats yet. Start a new conversation!</div>`;
      } else {
        searchModalResults.innerHTML = `<div style="padding:48px; text-align:center; color:#9ca3af; font-size:0.875rem;">No results found for "${query}"</div>`;
      }
      return;
    }

    filtered.forEach(item => {
      const el = document.createElement('div');
      el.className = 'search-result-item';
      
      const leftDiv = document.createElement('div');
      leftDiv.className = 'item-left';
      leftDiv.innerHTML = `
        <svg class="item-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        <span class="item-title">${item.title}</span>
      `;

      const timeSpan = document.createElement('span');
      timeSpan.className = 'item-time';
      timeSpan.textContent = 'Today'; // Mocked timestamp for now

      el.appendChild(leftDiv);
      el.appendChild(timeSpan);

      el.addEventListener('click', () => {
        // Open the matching chat
        closeSearchModal();
        const chatsPage = document.getElementById('chats-page-view');
        if (chatsPage) chatsPage.style.display = 'none';
        
        mainContent.style.display = 'flex';
        currentChatId = item.id;
        mainContent.classList.add('chat-mode');
        renderHistory();
        renderMessages();
      });

      searchModalResults.appendChild(el);
    });
  }

  if (searchBtn) {
    searchBtn.addEventListener('click', openSearchModal);
  }

  if (closeSearchBtn) {
    closeSearchBtn.addEventListener('click', closeSearchModal);
  }

  if (globalSearchInput) {
    globalSearchInput.addEventListener('input', (e) => {
      renderSearchResults(e.target.value);
    });
  }

  // Close on Escape or click outside
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && searchModal.style.display === 'flex') {
      closeSearchModal();
    }
  });

  if (searchModal) {
    searchModal.addEventListener('click', (e) => {
      // If clicked exactly on the overlay background (not the inner content)
      if (e.target === searchModal) {
        closeSearchModal();
      }
    });
  }
}
