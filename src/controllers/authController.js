
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const { readData, writeData } = require("../config/jsonStore");
const {
  generateAccessToken,
  generateRefreshToken,
} = require("../utils/tokenUtils");

const safeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
});

exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters",
      });
    }

    const users = readData("users");
    const normalizedEmail = email.trim().toLowerCase();

    if (users.some((u) => u.email === normalizedEmail)) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    const user = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 12),
      role: "user",
      refreshTokens: [],
      createdAt: new Date().toISOString(),
    };

    users.push(user);
    writeData("users", users);

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshTokens.push(refreshToken);
    writeData("users", users);

    res.status(201).json({
      message: "Registration successful",
      user: safeUser(user),
      accessToken,
      refreshToken,
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const users = readData("users");
    const user = users.find(
      (u) => u.email === email.trim().toLowerCase()
    );

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshTokens = user.refreshTokens || [];
    user.refreshTokens.push(refreshToken);

    writeData("users", users);

    res.json({
      message: "Login successful",
      user: safeUser(user),
      accessToken,
      refreshToken,
    });
  } catch (error) {
    next(error);
  }
};

exports.refresh = (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        message: "Refresh token required",
      });
    }

    const payload = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET
    );

    const users = readData("users");
    const user = users.find((u) => u.id === payload.id);

    if (!user || !(user.refreshTokens || []).includes(refreshToken)) {
      return res.status(401).json({
        message: "Invalid refresh token",
      });
    }

    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    user.refreshTokens = user.refreshTokens.filter(
      (token) => token !== refreshToken
    );
    user.refreshTokens.push(newRefreshToken);

    writeData("users", users);

    res.json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    res.status(401).json({
      message: "Refresh token expired or invalid",
    });
  }
};

exports.logout = (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const users = readData("users");
    const user = users.find((u) => u.id === req.user.id);

    if (user && refreshToken) {
      user.refreshTokens = (user.refreshTokens || []).filter(
        (token) => token !== refreshToken
      );
      writeData("users", users);
    }

    res.json({ message: "Logout successful" });
  } catch (error) {
    next(error);
  }
};

exports.getMe = (req, res) => {
  res.json({ user: req.user });
};
