

import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import "../styles/Chat.css";

const socket = io("http://127.0.0.1:5000");

export default function ChatBox() {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const chatEndRef = useRef(null);

  // ✅ Receive AI response
  useEffect(() => {
    socket.on("response", (data) => {
      setChat(prev => [
        ...prev,
        { sender: "bot", text: data }
      ]);
    });

    // cleanup
    return () => {
      socket.off("response");
    };
  }, []);

  // ✅ Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  const sendMessage = () => {
    if (!message.trim()) return;

    socket.emit("message", message);

    setChat(prev => [
      ...prev,
      { sender: "user", text: message }
    ]);

    setMessage("");
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") sendMessage();
  };

  return (
    <div className="chat-container">

      <h1 className="chat-title">AI Chat</h1>

      <div className="chat-window">
        {chat.map((msg, index) => (
          <div
            key={index}
            className={
              msg.sender === "user"
                ? "chat-bubble user-msg"
                : "chat-bubble bot-msg"
            }
          >
            {msg.text}
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      <div className="chat-input">
        <input
          type="text"
          placeholder="Ask CareMate something..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyPress}
        />
        <button onClick={sendMessage}>Send</button>
      </div>

    </div>
  );
}
