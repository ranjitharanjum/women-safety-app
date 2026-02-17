const mongoose = require("mongoose");

const AlertSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  timestamp: { type: Date, default: Date.now },
  location: {
    lat: { type: Number, required: true },
    long: { type: Number, required: true },
  },
  type: {
    type: String,
    required: true,
    enum: ["panic", "medical", "fire", "other"],
  },
  severity: {
    type: String,
    default: "high",
    enum: ["low", "medium", "high", "critical"],
  },
});

module.exports = mongoose.model("Alert", AlertSchema);
