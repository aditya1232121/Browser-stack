const fs = require("fs");
const path = require("path");

const LOG_FILE = path.join(__dirname, "app.log");
let counter = 1;

setInterval(() => {
  const now = new Date();
  const logLine = `[${now.toLocaleString()}] Log entry ${counter}\n`;
  fs.appendFileSync(LOG_FILE, logLine);
  counter++;
}, 1000);
