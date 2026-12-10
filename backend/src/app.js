
const express = require("express");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Customer Routes
const customerRoutes = require("./routes/customerRoutes");
const callQueueRoutes = require("./routes/callQueueRoutes");

app.use("/api/customers", customerRoutes);
app.use("/api/call-queues", callQueueRoutes);

// Home Route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to TailorCall Backend API 🚀",
  });
});

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "TailorCall server is running!",
  });
});

module.exports = app;
