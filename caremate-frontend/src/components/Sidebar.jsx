import { Link } from "react-router-dom";

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <h2>CareMate AI</h2>

      <div className="menu">
        <Link to="/"><button>🏠 Dashboard</button></Link>
        <Link to="/chat"><button>💬 Chat</button></Link>
        <Link to="/voice"><button>🎤 Voice</button></Link>
        <Link to="/settings"><button>⚙️ Settings</button></Link>
      </div>
    </aside>
  );
}
