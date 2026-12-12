
const express = require("express");

const router = express.Router();

const {
  createCallQueue,
  getCallQueues,
  getCallQueueById,
  pauseCallQueue,
  resumeCallQueue,
  stopCallQueue,
  startCallQueue,
  generateQueueAudio,
} = require("../controllers/callQueueController");

// Create queue
router.post("/", createCallQueue);

// Get all queues
router.get("/", getCallQueues);

// Start queue
router.patch("/:id/start", startCallQueue);

// Pause queue
router.patch("/:id/pause", pauseCallQueue);

// Resume queue
router.patch("/:id/resume", resumeCallQueue);

// Stop queue
router.patch("/:id/stop", stopCallQueue);

// Generate Gujarati audio
router.post("/:id/generate-audio", generateQueueAudio);

// Get queue by ID
router.get("/:id", getCallQueueById);

module.exports = router;
