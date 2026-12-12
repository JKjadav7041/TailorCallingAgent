const mongoose = require("mongoose");

const callItemSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Customer",
    required: true,
  },

  customerName: {
    type: String,
    required: true,
  },

  phone: {
    type: String,
    required: true,
  },

  amount: {
    type: Number,
    required: true,
  },

  status: {
    type: String,
    enum: ["pending", "processing", "completed", "failed", "skipped"],
    default: "pending",
  },

  attempts: {
    type: Number,
    default: 0,
  },

  startedAt: {
    type: Date,
    default: null,
  },

  completedAt: {
    type: Date,
    default: null,
  },

  error: {
    type: String,
    default: null,
  },

  providerCallId: {
    type: String,
    default: null,
  },

  audioUrl: {
    type: String,
    default: null,
  },

  audioStatus: {
    type: String,
    enum: ["pending", "generating", "completed", "failed"],
    default: "pending",
  },

  audioGeneratedAt: {
    type: Date,
    default: null,
  },

  audioError: {
    type: String,
    default: null,
  },

});

const callQueueSchema = new mongoose.Schema(
  {
    calls: [callItemSchema],

    status: {
      type: String,
      enum: ["pending", "running", "paused", "stopped", "completed"],
      default: "pending",
    },

    currentIndex: {
      type: Number,
      default: 0,
    },

    startedAt: {
      type: Date,
      default: null,
    },

    pausedAt: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("CallQueue", callQueueSchema);
