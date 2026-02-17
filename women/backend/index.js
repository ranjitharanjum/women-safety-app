const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const authRoutes = require("./routes/auth");
const alertRoutes = require("./routes/alerts");
const contactRoutes = require("./routes/contacts");

const app = express();

connectDB(); // 🛠️ Connect to MongoDB

app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json()); // 📦 Parse JSON payloads

// 🔌 Mount API routes
app.use("/api/auth", authRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/contacts", contactRoutes);

// 🔚 Fallback for unmatched routes
app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

app.listen(5000, () => {
  console.log("🚀 Server running on http://localhost:5000");
});
