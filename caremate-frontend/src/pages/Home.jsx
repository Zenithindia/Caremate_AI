import ChatBox from "../components/ChatBox";

export default function Home() {
  return (
    <div className="app-container">

      <aside className="sidebar">
        <h2>CareMate AI</h2>
        <p>Your AI Health Companion</p>

        <div className="menu">
          <button>🏠 Dashboard</button>
          <button>💬 Chat</button>
          <button>🎤 Voice</button>
          <button>⚙️ Settings</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="header">
          <h1>Welcome to CareMate</h1>
          <span className="status">🟢 Online</span>
        </header>

        <ChatBox />
      </main>

    </div>
  );
}
