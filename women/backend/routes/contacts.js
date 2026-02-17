const express = require("express");
const router = express.Router();
const Contact = require("../models/Contact");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const SECRET = process.env.JWT_SECRET;

const authenticateToken = (req, res, next) => {
  const token = req.headers["authorization"]?.split(" ")[1];
  if (!token) {
    console.warn("No token found");
    return res.status(401).json({ success: false, message: "Token missing" });
  }

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    console.warn("JWT verification failed:", err.message);
    return res.status(403).json({ success: false, message: "Invalid token" });
  }
};

// POST – Add contact
router.post("/", authenticateToken, async (req, res) => {
  try {
    const contact = new Contact({ ...req.body, userId: req.user.id });
    await contact.save();
    res.status(201).json({ success: true, contact });
  } catch (err) {
    console.error("Error saving contact:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// GET – Fetch contacts
router.get("/", authenticateToken, async (req, res) => {
  try {
    const contacts = await Contact.find({ userId: req.user.id }).sort({
      name: 1,
    });
    res.json({ success: true, contacts });
  } catch (err) {
    console.error("Fetch error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// DELETE – Remove contact
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const contact = await Contact.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact not found or unauthorized",
      });
    }

    res.json({ success: true, message: "Contact deleted" });
  } catch (err) {
    console.error("Delete error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
