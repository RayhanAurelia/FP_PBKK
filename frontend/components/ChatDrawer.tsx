import React, { useEffect, useState } from "react";

interface ChatMessage {
  id: string;
  text: string;
  author: string;
  createdAt: string;
}

export default function ChatDrawer({
  recipeId,
  onClose,
}: {
  recipeId: string | number;
  onClose: () => void;
}) {
  const key = `chat:recipe:${recipeId}`;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setMessages(JSON.parse(raw));
    } catch (e) {
      setMessages([]);
    }
  }, [key]);

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(messages));
  }, [key, messages]);

  const handleSend = () => {
    if (!text.trim()) return;
    const m: ChatMessage = {
      id: Date.now().toString(),
      text: text.trim(),
      author: "You",
      createdAt: new Date().toISOString(),
    };
    setMessages((s) => [...s, m]);
    setText("");
  };

  return (
    <div style={drawerStyle}>
      <div style={headerStyle}>
        <div style={{ fontWeight: 700 }}>Chat</div>
        <button onClick={onClose} style={closeBtnStyle}>
          ✖
        </button>
      </div>

      <div style={messagesStyle}>
        {messages.length === 0 && (
          <div style={{ color: "#999" }}>No messages yet</div>
        )}
        {messages.map((m) => (
          <div key={m.id} style={messageItemStyle}>
            <div style={{ fontSize: "0.85rem", fontWeight: 600 }}>
              {m.author}
            </div>
            <div style={{ fontSize: "0.95rem" }}>{m.text}</div>
            <div style={{ fontSize: "0.75rem", color: "#999" }}>
              {new Date(m.createdAt).toLocaleString()}
            </div>
          </div>
        ))}
      </div>

      <div style={inputRowStyle}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a message..."
          style={inputStyle}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend();
          }}
        />
        <button onClick={handleSend} style={sendBtnStyle}>
          Send
        </button>
      </div>
    </div>
  );
}

const drawerStyle: React.CSSProperties = {
  position: "fixed",
  right: "20px",
  bottom: "20px",
  width: "360px",
  maxHeight: "60vh",
  background: "#0b0b0b",
  border: "1px solid #333",
  borderRadius: "12px",
  color: "#fff",
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
  zIndex: 2000,
  boxShadow: "0 6px 24px rgba(0,0,0,0.6)",
};

const headerStyle: React.CSSProperties = {
  padding: "12px 14px",
  borderBottom: "1px solid #222",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const closeBtnStyle: React.CSSProperties = {
  background: "transparent",
  border: "none",
  color: "#bbb",
  cursor: "pointer",
  fontSize: "16px",
};

const messagesStyle: React.CSSProperties = {
  padding: "12px",
  overflowY: "auto",
  flex: 1,
  display: "flex",
  flexDirection: "column",
  gap: "8px",
};

const messageItemStyle: React.CSSProperties = {
  padding: "8px",
  background: "#111",
  borderRadius: "8px",
};

const inputRowStyle: React.CSSProperties = {
  padding: "10px",
  borderTop: "1px solid #222",
  display: "flex",
  gap: "8px",
};

const inputStyle: React.CSSProperties = {
  flex: 1,
  padding: "8px 10px",
  borderRadius: "8px",
  border: "1px solid #333",
  background: "#0b0b0b",
  color: "#fff",
};

const sendBtnStyle: React.CSSProperties = {
  background: "#8B6F47",
  border: "none",
  color: "#fff",
  padding: "8px 12px",
  borderRadius: "8px",
  cursor: "pointer",
};
