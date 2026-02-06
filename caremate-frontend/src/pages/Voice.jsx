

import React, { useState, useRef } from "react";
import axios from "axios";
import "../styles/Voice.css";

export default function Voice() {

  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [reply, setReply] = useState("");

  const mediaRecorderRef = useRef(null);
  const audioChunks = useRef([]);

  const startRecording = async () => {

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true
    });

    mediaRecorderRef.current = new MediaRecorder(stream);

    mediaRecorderRef.current.ondataavailable = (event) => {
      audioChunks.current.push(event.data);
    };

    mediaRecorderRef.current.onstop = sendAudio;

    audioChunks.current = [];
    mediaRecorderRef.current.start();
    setRecording(true);
  };

  const stopRecording = () => {
    mediaRecorderRef.current.stop();
    setRecording(false);
  };

  const sendAudio = async () => {

    const audioBlob = new Blob(audioChunks.current, {
      type: "audio/3gp"
    });

    const formData = new FormData();
    formData.append("audio", audioBlob, "voice.3gp");

    try {

      const res = await axios.post(
        "http://127.0.0.1:5000/voice-query",
        formData
      );

      setTranscript(res.data.transcript);
      setReply(res.data.reply);

    } catch (err) {
      console.log(err);
      setReply("⚠️ Server error");
    }
  };

  return (
    <div className="voice-container">

      <h2>🎤 CareMate Voice Assistant</h2>

      <div className={`mic ${recording ? "recording" : ""}`}>
        🎙️
      </div>

      <div className="controls">

        {!recording ? (
          <button className="start" onClick={startRecording}>
            Start Recording
          </button>
        ) : (
          <button className="stop" onClick={stopRecording}>
            Stop Recording
          </button>
        )}

      </div>

      <div className="results">

        <h4>📝 Transcript</h4>
        <p>{transcript}</p>

        <h4>🤖 CareMate Reply</h4>
        <p>{reply}</p>

      </div>

    </div>
  );
}
