
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const authRoutes = require("./routes/authRoutes");
const roomRoutes = require("./routes/roomRoutes");
const messageRoutes = require("./routes/messageRoutes");
const errorMiddleware = require("./middleware/errorMiddleware");
const setupChatSocket = require("./sockets/chatSocket");
const createAdmin = require("./config/adminSeed");

const app = express();
const server = http.createServer(app);

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
}));

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "ChatSphere API is running!"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/messages", messageRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "API route not found" });
});

app.use(errorMiddleware);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

setupChatSocket(io);

const PORT = process.env.PORT || 5000;

createAdmin()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`ChatSphere server running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Admin setup failed:", error);
    process.exit(1);
  });
