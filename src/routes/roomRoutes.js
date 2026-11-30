
const express = require("express");
const router = express.Router();

const {
  createRoom,
  getMyRooms,
  joinRoom,
  leaveRoom,
  deleteRoom,
} = require("../controllers/roomController");

const {
  protect,
  adminOnly,
} = require("../middleware/authMiddleware");

router.use(protect);

router.post("/", createRoom);
router.get("/my-rooms", getMyRooms);
router.post("/:roomId/join", joinRoom);
router.post("/:roomId/leave", leaveRoom);

// Admin-only route
router.delete("/:roomId", adminOnly, deleteRoom);

module.exports = router;
