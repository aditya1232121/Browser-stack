import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";

function App() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    
    const socket = io("http://localhost:5000");

  
    socket.on("logs", (lines) => {
      setLogs(lines.slice(-10)); // keep last 10 lines
    });

    return () => socket.disconnect();
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    const container = document.getElementById("logContainer");
    if (container) container.scrollTop = container.scrollHeight;
  }, [logs]);

  return (
    <div
      id="logContainer"
      style={{
        fontFamily: "monospace",
        background: "#222",
        color: "#0f0",
        padding: "20px",
        height: "90vh",
        overflowY: "auto",
      }}
    >
      <h2>Live Log Viewer</h2>
      <pre>{logs.join("\n")}</pre>
    </div>
  );
}

export default App;
