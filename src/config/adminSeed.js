const bcrypt = require("bcrypt");
const { readData, writeData } = require("./jsonStore");

async function createAdmin() {
  const users = readData("users");

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_USERNAME || "Admin";

  if (!adminEmail || !adminPassword) {
    console.log("Admin credentials missing in .env");
    return;
  }

  const existingAdmin = users.find(
    (user) => user.email === adminEmail.toLowerCase()
  );

  if (existingAdmin) {
    console.log("Admin account already exists");
    return;
  }

  const hashedPassword = await bcrypt.hash(adminPassword, 12);

  users.push({
    id: require("crypto").randomUUID(),
    name: adminName,
    email: adminEmail.toLowerCase(),
    password: hashedPassword,
    role: "admin",
    refreshTokens: [],
    createdAt: new Date().toISOString(),
  });

  writeData("users", users);

  console.log("ChatSphere Admin created successfully");
}

module.exports = createAdmin;