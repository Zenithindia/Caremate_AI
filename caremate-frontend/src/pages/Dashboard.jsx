

import React, { useEffect, useState } from "react";
import "../styles/Dashboard.css";
import API from "../services/api";
import { io } from "socket.io-client";

const socket = io("http://127.0.0.1:5000");

export default function Dashboard() {

  const [medicineInfo, setMedicineInfo] = useState("Loading...");
  const [aiTip, setAiTip] = useState("Loading...");
  const [voiceStatus, setVoiceStatus] = useState("Idle");

  // Load data from Flask
  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await API.get("/dashboard-data");
      setMedicineInfo(res.data.medicine);
      setAiTip(res.data.tip);
    } catch (err) {
      console.log(err);
    }
  };

  // Real-time socket
  useEffect(() => {

    socket.on("voice_status", (data) => {
      setVoiceStatus(data.status);
    });

    socket.on("medicine_update", (data) => {
      setMedicineInfo(data);
    });

    return () => {
      socket.off("voice_status");
      socket.off("medicine_update");
    };

  }, []);

  return (
    <div className="dashboard">

      <div className="header">
        <h1>CareMate AI Dashboard</h1>
        <p>Smart Elder Care Monitoring System</p>
      </div>

      <div className="grid">

        <div className="card">
          <h3>💊 Medicine Reminder</h3>
          <p>{medicineInfo}</p>
        </div>

        <div className="card">
          <h3>🤖 AI Health Tip</h3>
          <p>{aiTip}</p>
        </div>

        <div className="card">
          <h3>🎤 Voice Assistant</h3>
          <p>Status: {voiceStatus}</p>
        </div>

        <div className="card">
          <h3>❤️ Health Monitor</h3>
          <p>All vitals normal</p>
        </div>

      </div>

    </div>
  );
}
