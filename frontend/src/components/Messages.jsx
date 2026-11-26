import { useEffect, useState, useRef } from "react";

export default function Messages({ user }) {
  const [contacts, setContacts] = useState([]);
  const [activeContactId, setActiveContactId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [filterRole, setFilterRole] = useState("all"); // "all" | "teacher" | "student"
  const [searchQuery, setSearchQuery] = useState("");
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);

  const messagesEndRef = useRef(null);

  // Fetch contacts whenever user changes
  useEffect(() => {
    fetchContacts();
  }, [user?.id]);

  // Fetch messages whenever active contact or user changes
  useEffect(() => {
    if (activeContactId) {
      fetchChatMessages(activeContactId);
    }
  }, [activeContactId, user?.id]);

  // Periodic polling to receive incoming messages in real time
  useEffect(() => {
    const timer = setInterval(() => {
      if (activeContactId) {
        fetchChatMessages(activeContactId, true);
      }
    }, 2500);
    return () => clearInterval(timer);
  }, [activeContactId, user?.id]);

  // Auto scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchContacts = async () => {
    try {
      const currentUserId = user?.id || 1;
      const res = await fetch(`/api/contacts?userId=${currentUserId}`);
      const data = await res.json();
      if (data?.success && Array.isArray(data.data)) {
        setContacts(data.data);

        // Auto-select first contact if none selected or if selected contact is invalid
        setActiveContactId((current) => {
          const isValid = data.data.some((c) => String(c.id) === String(current));
          if (isValid && current) return current;
          return data.data.length > 0 ? String(data.data[0].id) : null;
        });
      }
    } catch (err) {
      console.warn("Failed to fetch contacts:", err);
    }
  };

  const fetchChatMessages = async (contactId, isSilent = false) => {
    if (!contactId) return;
    try {
      const currentUserId = user?.id || 1;
      const res = await fetch(`/api/messages?contactId=${contactId}&userId=${currentUserId}`);
      const data = await res.json();
      if (data?.success && Array.isArray(data.data)) {
        setMessages(data.data);
      }
    } catch (err) {
      if (!isSilent) console.warn("Failed to fetch chat messages:", err);
    }
  };

  const handleSendMessage = async (e) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isSending || !activeContactId) return;

    const messageText = inputText.trim();
    setInputText("");
    setIsSending(true);

    try {
      const currentUserId = user?.id || 1;
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contactId: activeContactId,
          userId: currentUserId,
          text: messageText,
        }),
      });
      const data = await res.json();
      if (data?.success && Array.isArray(data.data)) {
        setMessages(data.data);
        fetchContacts(); // Update last message in sidebar
      }
    } catch (err) {
      console.error("Failed to send message:", err);
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Find currently active contact
  const activeContact = contacts.find((c) => String(c.id) === String(activeContactId));

  // Filter contacts by search query & role tab
  const filteredContacts = contacts.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.detail?.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filterRole === "all") return true;
    if (filterRole === "teacher") return c.role === "teacher";
    if (filterRole === "student") return c.role === "student";
    return true;
  });

  return (
    <div className="teams-chat-container">
      {/* LEFT PANE: Contacts List */}
      <aside className="teams-chat-sidebar">
        <div className="teams-chat-sidebar__header">
          <div className="teams-chat-sidebar__top-row">
            <h2 className="teams-chat-sidebar__title">Chat</h2>
            <span className="teams-chat-sidebar__user-badge">
              Logged in as <strong>{user?.name || "User"}</strong>
            </span>
          </div>

          <div className="teams-chat-search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="text"
              placeholder="Search people..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="teams-chat-tabs">
            <button
              type="button"
              className={`teams-chat-tab ${filterRole === "all" ? "teams-chat-tab--active" : ""}`}
              onClick={() => setFilterRole("all")}
            >
              All
            </button>
            <button
              type="button"
              className={`teams-chat-tab ${filterRole === "teacher" ? "teams-chat-tab--active" : ""}`}
              onClick={() => setFilterRole("teacher")}
            >
              Teachers
            </button>
            <button
              type="button"
              className={`teams-chat-tab ${filterRole === "student" ? "teams-chat-tab--active" : ""}`}
              onClick={() => setFilterRole("student")}
            >
              Students
            </button>
          </div>
        </div>

        {/* Contacts Stream */}
        <div className="teams-chat-contact-list">
          {filteredContacts.length === 0 ? (
            <div className="teams-chat-no-contacts">
              <p>No contacts found.</p>
            </div>
          ) : (
            filteredContacts.map((c) => {
              const isActive = String(c.id) === String(activeContactId);
              const isTeacher = c.role === "teacher";

              return (
                <div
                  key={c.id}
                  className={`teams-contact-item ${isActive ? "teams-contact-item--active" : ""}`}
                  onClick={() => setActiveContactId(String(c.id))}
                >
                  <div className="teams-contact-avatar-wrapper">
                    <div className={`teams-contact-avatar ${isTeacher ? "teams-contact-avatar--teacher" : ""}`}>
                      {c.avatar}
                    </div>
                    <span className={`teams-status-dot teams-status-dot--${c.status || "online"}`}></span>
                  </div>

                  <div className="teams-contact-info">
                    <div className="teams-contact-top">
                      <span className="teams-contact-name">{c.name}</span>
                      <span className="teams-contact-time">{c.lastTime || ""}</span>
                    </div>
                    <div className="teams-contact-preview">
                      {c.lastMessage || c.detail}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>

      {/* RIGHT PANE: Chat Conversation Window */}
      <section className="teams-chat-window">
        {activeContact ? (
          <>
            {/* Chat Top Header */}
            <div className="teams-chat-header">
              <div className="teams-chat-header__user">
                <div className="teams-contact-avatar-wrapper">
                  <div
                    className={`teams-contact-avatar ${
                      activeContact.role === "teacher" ? "teams-contact-avatar--teacher" : ""
                    }`}
                  >
                    {activeContact.avatar}
                  </div>
                  <span
                    className={`teams-status-dot teams-status-dot--${
                      activeContact.status || "online"
                    }`}
                  ></span>
                </div>
                <div>
                  <div className="teams-chat-header__name-row">
                    <h3 className="teams-chat-header__name">{activeContact.name}</h3>
                    <span
                      className={`role-tag ${
                        activeContact.role === "teacher"
                          ? "role-tag--teacher"
                          : activeContact.role === "group"
                          ? "role-tag--group"
                          : "role-tag--student"
                      }`}
                    >
                      {activeContact.role === "teacher"
                        ? "Teacher"
                        : activeContact.role === "group"
                        ? "Group"
                        : "Student"}
                    </span>
                  </div>
                  <span className="teams-chat-header__status">
                    {activeContact.detail} · Active now
                  </span>
                </div>
              </div>

              <div className="teams-chat-header__actions">
                <button
                  type="button"
                  className="teams-icon-btn"
                  title="Audio / Video Call"
                  onClick={() => alert(`Starting Teams call with ${activeContact.name}...`)}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M23 7l-7 5 7 5V7z"></path>
                    <rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect>
                  </svg>
                </button>
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div className="teams-chat-messages">
              <div className="teams-chat-date-divider">
                <span>Direct conversation with {activeContact.name}</span>
              </div>

              {messages.length === 0 ? (
                <div className="teams-chat-empty">
                  <p>No messages yet. Send a message to <strong>{activeContact.name}</strong> to start the conversation!</p>
                </div>
              ) : (
                messages.map((m) => {
                  const isMe = user?.id ? m.senderId === user.id : m.senderName === user?.name;

                  return (
                    <div
                      key={m.id}
                      className={`teams-message-row ${isMe ? "teams-message-row--me" : "teams-message-row--them"}`}
                    >
                      {!isMe && (
                        <div
                          className={`teams-message-avatar ${
                            m.role === "teacher" ? "teams-message-avatar--teacher" : ""
                          }`}
                        >
                          {m.avatar}
                        </div>
                      )}

                      <div className="teams-message-content">
                        {!isMe && (
                          <div className="teams-message-sender-name">
                            {m.senderName}
                            <span className="teams-message-time">{m.time}</span>
                          </div>
                        )}

                        <div className={`teams-bubble ${isMe ? "teams-bubble--me" : "teams-bubble--them"}`}>
                          <p className="teams-bubble-text">{m.text}</p>
                        </div>

                        {isMe && (
                          <div className="teams-message-meta-me">
                            <span className="teams-message-time">{m.time}</span>
                            <span className="teams-read-icon" title="Delivered">✓✓</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Composer at Bottom */}
            <form onSubmit={handleSendMessage} className="teams-chat-composer">
              <input
                type="text"
                className="teams-composer-input"
                placeholder={`Type a message to ${activeContact.name}...`}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isSending}
              />
              <button
                type="submit"
                className="teams-send-btn"
                disabled={!inputText.trim() || isSending}
                title="Send Message (Enter)"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                </svg>
              </button>
            </form>
          </>
        ) : (
          <div className="teams-chat-empty">
            <p>Select a contact from the list on the left to start messaging.</p>
          </div>
        )}
      </section>
    </div>
  );
}
