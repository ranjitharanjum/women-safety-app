const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
require("dotenv").config();

const SECRET = process.env.JWT_SECRET;

// ✅ JWT Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res
      .status(401)
      .json({ success: false, message: "Missing or malformed token" });
  }

  const token = authHeader.split(" ")[1];
  console.log("Received Token:", token);

  try {
    const decoded = jwt.verify(token, SECRET);
    console.log("Decoded Token:", decoded);
    req.user = decoded;
    next();
  } catch (err) {
    console.error("JWT error:", err.message);
    return res
      .status(403)
      .json({ success: false, message: "Invalid or expired token" });
  }
};

// 👤 Register Route
router.post("/register", async (req, res) => {
  const { name, phone, email, username, password } = req.body;

  try {
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Username or email already exists",
      });
    }

    const hashedPass = await bcrypt.hash(password, 10);
    const user = new User({
      name,
      phone,
      email,
      username,
      password: hashedPass,
    });

    await user.save();

    res
      .status(201)
      .json({ success: true, message: "User registered successfully" });
  } catch (error) {
    console.error("Registration error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// 🔐 Login Route
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await User.findOne({ username });
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "User not found" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res
        .status(401)
        .json({ success: false, message: "Incorrect password" });
    }

    const token = jwt.sign({ id: user._id }, SECRET, { expiresIn: "1h" });

    res.json({ success: true, token, message: "Login successful" });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// 📄 Profile Route
router.get("/me", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      user: {
        name: user.name,
        phone: user.phone,
        email: user.email,
        alerts: user.alerts || [],
      },
    });
  } catch (error) {
    console.error("Profile fetch error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// 🚨 Panic Alert Route
router.post("/alerts", authenticateToken, async (req, res) => {
  const { lat, long, type = "panic", severity = "high" } = req.body;

  try {
    const alert = {
      timestamp: new Date(),
      location: { lat, long },
      type,
      severity,
    };

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { $push: { alerts: alert } },
      { new: true }
    );

    res.json({
      success: true,
      message: "Alert recorded",
      alert,
      totalAlerts: updatedUser.alerts.length,
    });
  } catch (error) {
    console.error("Alert save error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// 🧪 Debug Token Route
router.get("/debug-token", authenticateToken, (req, res) => {
  res.json({
    success: true,
    user: req.user,
    message: "Token is valid",
  });
});

module.exports = router;
