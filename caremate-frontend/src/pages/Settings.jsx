

import React, { useState } from "react";
import "../styles/Settings.css";

export default function Settings() {

  const [darkMode, setDarkMode] = useState(true);
  const [voiceReply, setVoiceReply] = useState(true);
  const [elderMode, setElderMode] = useState(false);
  const [notifications, setNotifications] = useState(true);

  return (
    <div className="settings-container">

      <div className="settings-header">
        <h2>⚙️ Settings</h2>
        <p>Customize your CareMate experience</p>
      </div>

      <div className="settings-card">

        <SettingItem
          title="🌙 Dark Mode"
          description="Enable dark theme for better visibility"
          value={darkMode}
          onChange={() => setDarkMode(!darkMode)}
        />

        <SettingItem
          title="🔊 Voice Reply"
          description="CareMate speaks responses aloud"
          value={voiceReply}
          onChange={() => setVoiceReply(!voiceReply)}
        />

        <SettingItem
          title="👵 Elder Friendly Mode"
          description="Larger text and simpler interface"
          value={elderMode}
          onChange={() => setElderMode(!elderMode)}
        />

        <SettingItem
          title="🔔 Notifications"
          description="Medicine & reminder alerts"
          value={notifications}
          onChange={() => setNotifications(!notifications)}
        />

      </div>

      <div className="settings-footer">
        <button className="save-btn">
          Save Settings
        </button>
      </div>

    </div>
  );
}

function SettingItem({ title, description, value, onChange }) {
  return (
    <div className="setting-item">
      <div>
        <h4>{title}</h4>
        <p>{description}</p>
      </div>

      <label className="switch">
        <input type="checkbox" checked={value} onChange={onChange} />
        <span className="slider"></span>
      </label>
    </div>
  );
}

