const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },

  // 🆕 Array of past alerts
  alerts: [
    {
      timestamp: { type: Date, default: Date.now },
      location: {
        lat: Number,
        long: Number,
      },
      type: { type: String }, // e.g. "panic", "medical", etc.
      severity: { type: String }, // Optional: "high", "moderate", etc.
    },
  ],
});

module.exports = mongoose.model("User", UserSchema);
