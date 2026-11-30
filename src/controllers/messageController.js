const crypto = require("crypto");
const { readData, writeData } = require("../config/jsonStore");

// Send a message
exports.sendMessage = (req, res, next) => {
  try {
    const { roomId, text } = req.body;

    if (!roomId || !text || !text.trim()) {
      return res.status(400).json({
        message: "Room ID and message text are required",
      });
    }

    const rooms = readData("rooms");
    const room = rooms.find((r) => r.id === roomId);

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    if (!room.members.includes(req.user.id)) {
      return res.status(403).json({
        message: "You are not a member of this room",
      });
    }

    const messages = readData("messages");

    const message = {
      id: crypto.randomUUID(),
      roomId,
      senderId: req.user.id,
      text: text.trim(),
      createdAt: new Date().toISOString(),
      readBy: [req.user.id],
    };

    messages.push(message);
    writeData("messages", messages);

    res.status(201).json({
      message: "Message sent successfully",
      data: message,
    });
  } catch (error) {
    next(error);
  }
};

// Get room message history
exports.getMessages = (req, res, next) => {
  try {
    const { roomId } = req.params;

    const rooms = readData("rooms");
    const room = rooms.find((r) => r.id === roomId);

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    if (!room.members.includes(req.user.id)) {
      return res.status(403).json({
        message: "You are not a member of this room",
      });
    }

    const messages = readData("messages");

    const roomMessages = messages
      .filter((message) => message.roomId === roomId)
      .sort(
        (a, b) =>
          new Date(a.createdAt) - new Date(b.createdAt)
      );

    res.json({ messages: roomMessages });
  } catch (error) {
    next(error);
  }
};