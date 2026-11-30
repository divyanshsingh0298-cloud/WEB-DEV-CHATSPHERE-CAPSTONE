
const crypto = require("crypto");
const { readData, writeData } = require("../config/jsonStore");

// Create a new room
exports.createRoom = (req, res, next) => {
  try {
    const { name, type } = req.body;

    if (!name || !["private", "group"].includes(type)) {
      return res.status(400).json({
        message: "Valid room name and type are required",
      });
    }

    const rooms = readData("rooms");

    const room = {
      id: crypto.randomUUID(),
      name: name.trim(),
      type,
      members: [req.user.id],
      createdBy: req.user.id,
      createdAt: new Date().toISOString(),
    };

    rooms.push(room);
    writeData("rooms", rooms);

    res.status(201).json({
      message: "Room created successfully",
      room,
    });
  } catch (error) {
    next(error);
  }
};

// Get rooms of logged-in user
exports.getMyRooms = (req, res, next) => {
  try {
    const rooms = readData("rooms");

    const myRooms = rooms.filter((room) =>
      room.members.includes(req.user.id)
    );

    res.json({ rooms: myRooms });
  } catch (error) {
    next(error);
  }
};

// Join a group room
exports.joinRoom = (req, res, next) => {
  try {
    const rooms = readData("rooms");
    const room = rooms.find((r) => r.id === req.params.roomId);

    if (!room) {
      return res.status(404).json({
        message: "Room not found",
      });
    }

    if (room.type !== "group") {
      return res.status(403).json({
        message: "Private rooms cannot be joined this way",
      });
    }

    if (!room.members.includes(req.user.id)) {
      room.members.push(req.user.id);
      writeData("rooms", rooms);
    }

    res.json({
      message: "Joined room successfully",
      room,
    });
  } catch (error) {
    next(error);
  }
};

// Leave a group room
exports.leaveRoom = (req, res, next) => {
  try {
    const rooms = readData("rooms");
    const room = rooms.find((r) => r.id === req.params.roomId);

    if (!room) {
      return res.status(404).json({
        message: "Room not found",
      });
    }

    if (room.type !== "group") {
      return res.status(403).json({
        message: "Cannot leave a private room",
      });
    }

    if (room.createdBy === req.user.id) {
      return res.status(403).json({
        message: "Room creator cannot leave. Transfer ownership first.",
      });
    }

    room.members = room.members.filter(
      (id) => id !== req.user.id
    );

    writeData("rooms", rooms);

    res.json({ message: "Left room successfully" });
  } catch (error) {
    next(error);
  }
};

// Admin: Delete a room
exports.deleteRoom = (req, res, next) => {
  try {
    const rooms = readData("rooms");
    const room = rooms.find((r) => r.id === req.params.roomId);

    if (!room) {
      return res.status(404).json({
        message: "Room not found",
      });
    }

    writeData(
      "rooms",
      rooms.filter((r) => r.id !== req.params.roomId)
    );

    const messages = readData("messages").filter(
      (m) => m.roomId !== req.params.roomId
    );

    writeData("messages", messages);

    res.json({ message: "Room deleted successfully" });
  } catch (error) {
    next(error);
  }
};
