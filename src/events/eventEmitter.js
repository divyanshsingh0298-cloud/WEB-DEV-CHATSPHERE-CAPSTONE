const EventEmitter = require("events");

const appEvents = new EventEmitter();

appEvents.on("messageSaved", (message) => {
  console.log("New message saved:", message.id);
});

appEvents.on("userConnected", (userId) => {
  console.log("User connected:", userId);
});

appEvents.on("userDisconnected", (userId) => {
  console.log("User disconnected:", userId);
});

module.exports = appEvents;