const jwt = require("jsonwebtoken");
const { readData, writeData } = require("../config/jsonStore");
const appEvents = require("../events/eventEmitter");

const onlineUsers = new Map();

function setupChatSocket(io) {
  // Verify JWT during socket connection
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Authentication token required"));
      }

      const decoded = jwt.verify(
        token,
        process.env.JWT_ACCESS_SECRET
      );

      const users = readData("users");
      const user = users.find((u) => u.id === decoded.id);

      if (!user) {
        return next(new Error("User not found"));
      }

      socket.user = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      };

      next();
    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.user.id;

    onlineUsers.set(userId, socket.id);
    socket.join(`user:${userId}`);

    appEvents.emit("userConnected", userId);

    io.emit("userStatus", {
      userId,
      status: "online",
    });

    // Join a room after membership verification
    socket.on("joinRoom", (roomId) => {
      const rooms = readData("rooms");
      const room = rooms.find((r) => r.id === roomId);

      if (!room || !room.members.includes(userId)) {
        socket.emit("chatError", "You cannot join this room");
        return;
      }

      socket.join(roomId);
      socket.emit("joinedRoom", { roomId });
    });

    // Leave a room
    socket.on("leaveRoom", (roomId) => {
      socket.leave(roomId);
    });

    // Typing indicator
    socket.on("typing", ({ roomId }) => {
      socket.to(roomId).emit("userTyping", {
        userId,
        name: socket.user.name,
      });
    });

    socket.on("stopTyping", ({ roomId }) => {
      socket.to(roomId).emit("userStoppedTyping", { userId });
    });

    socket.on("disconnect", () => {
      onlineUsers.delete(userId);

      appEvents.emit("userDisconnected", userId);

      io.emit("userStatus", {
        userId,
        status: "offline",
      });
    });
  });
}

module.exports = setupChatSocket;