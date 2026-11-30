
const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "../../data");

const FILES = {
  users: "users.json",
  rooms: "rooms.json",
  messages: "messages.json",
};

function getFilePath(collection) {
  const filename = FILES[collection];

  if (!filename) {
    throw new Error("Invalid JSON collection");
  }

  return path.join(DATA_DIR, filename);
}

function readData(collection) {
  const filePath = getFilePath(collection);

  try {
    if (!fs.existsSync(filePath)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(filePath, "[]", "utf8");
    }

    const content = fs.readFileSync(filePath, "utf8");
    return JSON.parse(content || "[]");
  } catch (error) {
    throw new Error(`Unable to read ${collection}: ${error.message}`);
  }
}

function writeData(collection, data) {
  const filePath = getFilePath(collection);

  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(
      filePath,
      JSON.stringify(data, null, 2),
      "utf8"
    );

    return true;
  } catch (error) {
    throw new Error(`Unable to save ${collection}: ${error.message}`);
  }
}

module.exports = {
  readData,
  writeData,
};
