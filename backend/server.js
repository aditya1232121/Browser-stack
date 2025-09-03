const fs = require("fs");
const path = require("path");
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

const PORT = 5000;
const LOG_FILE = path.join(__dirname, "app.log");


function getLastLines(filePath, n = 10) {
  const data = fs.readFileSync(filePath, "utf-8");
  const lines = data.split("\n").filter(Boolean);
  return lines.slice(-n);
}

app.get("/", (req, res) => res.send("Tail -f Log Server running"));

let fileSize;
if (fs.existsSync(LOG_FILE)) {
  fileSize = fs.statSync(LOG_FILE).size;
} else {
  fileSize = 0;
}



fs.watch(LOG_FILE, (eventType) => {
  if (eventType === "change") {
    const newSize = fs.statSync(LOG_FILE).size;
    if (newSize > fileSize) {
      const stream = fs.createReadStream(LOG_FILE, { start: fileSize, end: newSize });
      let buffer = "";
      stream.on("data", chunk => buffer += chunk.toString());
      stream.on("end", () => {
        const lines = buffer.split("\n").filter(Boolean);
        if (lines.length > 0) io.emit("logs", lines); // send **only new lines**
        fileSize = newSize;
      });
    } else {
      fileSize = newSize;
    }
  }
});

// Socket.IO connection
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);
  socket.emit("logs", getLastLines(LOG_FILE)); // last 10 lines on connect
});

server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
