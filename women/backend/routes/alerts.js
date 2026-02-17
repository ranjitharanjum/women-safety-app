const express = require("express");
const router = express.Router();
const Alert = require("../models/Alert");
const Contact = require("../models/Contact");
const sendAlertSMS = require("../utils/smsSender");
const authenticateToken = require("../middlewares/authenticateToken");

router.post("/", authenticateToken, async (req, res) => {
  console.log("🔍 req.user payload:", req.user); // 🪵 Log for debugging
  const { lat, long, type = "panic", severity = "high" } = req.body;

  if (!lat || !long) {
    return res
      .status(400)
      .json({ success: false, message: "Location missing" });
  }

  try {
    const alert = new Alert({
      userId: req.user.id,
      location: { lat, long },
      type,
      severity,
      timestamp: new Date(),
    });

    await alert.save();

    const contacts = await Contact.find({ userId: req.user.id });
    const googleMapsLink = `https://www.google.com/maps?q=${lat},${long}`;
    const smsBody = `🚨 URGENT: ${
      req.user.name || "A contact"
    } is in DANGER!\nLive location: ${googleMapsLink}\nPlease respond immediately or alert nearby authorities.`;

    for (const contact of contacts) {
      const formattedPhone = contact.phone.startsWith("+91")
        ? contact.phone
        : `+91${contact.phone}`;
      await sendAlertSMS(formattedPhone, smsBody);
    }

    res.json({
      success: true,
      message: `Alert recorded and SMS sent to ${contacts.length} contact(s)`,
      alert,
    });
  } catch (error) {
    console.error("Alert error:", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.get("/mine", authenticateToken, async (req, res) => {
  try {
    const alerts = await Alert.find({ userId: req.user.id }).sort({
      timestamp: -1,
    });
    res.json({ success: true, alerts });
  } catch (error) {
    console.error("Fetch error:", error.message);
    res.status(500).json({ success: false, message: "Fetch error" });
  }
});

module.exports = router;
