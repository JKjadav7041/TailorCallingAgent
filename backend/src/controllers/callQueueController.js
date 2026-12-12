
const mongoose = require("mongoose");
const Customer = require("../models/Customer");
const CallQueue = require("../models/CallQueue");
const { generateGujaratiAudio } = require("../services/sarvamService");

// CREATE CALL QUEUE
const createCallQueue = async (req, res) => {
  try {
    const { customerIds } = req.body || {};

    if (!Array.isArray(customerIds) || customerIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select customers.",
      });
    }

    if (customerIds.length > 5) {
      return res.status(400).json({
        success: false,
        message: "You can select maximum 5 customers.",
      });
    }

    const invalidIds = customerIds.filter(
      (id) => !mongoose.Types.ObjectId.isValid(id)
    );

    if (invalidIds.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID.",
      });
    }

    const uniqueIds = [...new Set(customerIds)];

    if (uniqueIds.length !== customerIds.length) {
      return res.status(400).json({
        success: false,
        message: "Duplicate customers are not allowed.",
      });
    }

    const customers = await Customer.find({
      _id: { $in: uniqueIds },
    });

    if (customers.length !== uniqueIds.length) {
      return res.status(404).json({
        success: false,
        message: "One or more customers were not found.",
      });
    }

    const notReady = customers.filter(
      (customer) => customer.status !== "Ready"
    );

    if (notReady.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Only customers with Ready status can be added.",
        customers: notReady.map((customer) => customer.name),
      });
    }

    // Preserve the order selected by the frontend.
    const customerMap = new Map(
      customers.map((customer) => [
        customer._id.toString(),
        customer,
      ])
    );

    const calls = uniqueIds.map((id) => {
      const customer = customerMap.get(id);

      return {
        customerId: customer._id,
        customerName: customer.name,
        phone: customer.phone,
        amount: customer.totalAmount,
        status: "pending",
      };
    });

    const newQueue = await CallQueue.create({
      calls,
      status: "pending",
      currentIndex: 0,
    });

    return res.status(201).json({
      success: true,
      message: "Calling queue created successfully.",
      data: newQueue,
    });
  } catch (error) {
    console.error("Create Call Queue Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create calling queue.",
    });
  }
};

// GET ALL CALL QUEUES
const getCallQueues = async (req, res) => {
  try {
    const queues = await CallQueue.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: queues.length,
      data: queues,
    });
  } catch (error) {
    console.error("Get Call Queues Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch calling queues.",
    });
  }
};

// GET SINGLE CALL QUEUE
const getCallQueueById = async (req, res) => {
  try {
    const queue = await CallQueue.findById(req.params.id);

    if (!queue) {
      return res.status(404).json({
        success: false,
        message: "Calling queue not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: queue,
    });
  } catch (error) {
    console.error("Get Call Queue Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch calling queue.",
    });
  }
};

// PAUSE CALLING QUEUE
const pauseCallQueue = async (req, res) => {
  try {
    const queue = await CallQueue.findById(req.params.id);

    if (!queue) {
      return res.status(404).json({
        success: false,
        message: "Calling queue not found.",
      });
    }

    if (queue.status !== "running") {
      return res.status(400).json({
        success: false,
        message: "Only a running queue can be paused.",
      });
    }

    queue.status = "paused";
    queue.pausedAt = new Date();

    await queue.save();

    return res.status(200).json({
      success: true,
      message: "Calling queue paused successfully.",
      data: queue,
    });
  } catch (error) {
    console.error("Pause Queue Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to pause calling queue.",
    });
  }
};


// RESUME CALLING QUEUE
const resumeCallQueue = async (req, res) => {
  try {
    const queue = await CallQueue.findById(req.params.id);

    if (!queue) {
      return res.status(404).json({
        success: false,
        message: "Calling queue not found.",
      });
    }

    if (queue.status !== "paused") {
      return res.status(400).json({
        success: false,
        message: "Only a paused queue can be resumed.",
      });
    }

    queue.status = "running";
    queue.pausedAt = null;

    await queue.save();

    return res.status(200).json({
      success: true,
      message: "Calling queue resumed successfully.",
      data: queue,
    });
  } catch (error) {
    console.error("Resume Queue Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to resume calling queue.",
    });
  }
};


// STOP CALLING QUEUE
const stopCallQueue = async (req, res) => {
  try {
    const queue = await CallQueue.findById(req.params.id);

    if (!queue) {
      return res.status(404).json({
        success: false,
        message: "Calling queue not found.",
      });
    }

    if (["completed", "stopped"].includes(queue.status)) {
      return res.status(400).json({
        success: false,
        message: "Queue is already completed or stopped.",
      });
    }

    queue.status = "stopped";

    // Mark unprocessed calls as skipped.
    queue.calls.forEach((call) => {
      if (["pending", "processing"].includes(call.status)) {
        call.status = "skipped";
      }
    });

    await queue.save();

    return res.status(200).json({
      success: true,
      message: "Calling queue stopped successfully.",
      data: queue,
    });
  } catch (error) {
    console.error("Stop Queue Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to stop calling queue.",
    });
  }
};

// START CALLING QUEUE
const startCallQueue = async (req, res) => {
  try {
    const queue = await CallQueue.findById(req.params.id);

    if (!queue) {
      return res.status(404).json({
        success: false,
        message: "Calling queue not found.",
      });
    }

    if (queue.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only a pending queue can be started.",
      });
    }

    if (!queue.calls || queue.calls.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Calling queue is empty.",
      });
    }

    queue.status = "running";
    queue.startedAt = new Date();

    await queue.save();

    return res.status(200).json({
      success: true,
      message: "Calling queue started successfully.",
      data: queue,
    });
  } catch (error) {
    console.error("Start Queue Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to start calling queue.",
    });
  }
};

// GENERATE AUDIO FOR ALL CUSTOMERS IN QUEUE
const generateQueueAudio = async (req, res) => {
  try {
    const queue = await CallQueue.findById(req.params.id);

    if (!queue) {
      return res.status(404).json({
        success: false,
        message: "Calling queue not found.",
      });
    }

    if (queue.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Generate audio only for a pending queue.",
      });
    }

    let generated = 0;
    let failed = 0;
    let skipped = 0;

    for (const call of queue.calls) {
      // Do not generate an already generated recording.
      if (
        call.audioStatus === "completed" &&
        call.audioUrl
      ) {
        skipped++;
        continue;
      }

      call.audioStatus = "generating";
      call.audioError = null;

      await queue.save();

      try {
        const message =
          `નમસ્કાર ${call.customerName}, ` +
          `હું હંસાબેનની કોલિંગ એજન્ટ વાત કરી રહી છું. ` +
          `તમારા કપડાં તૈયાર થઈ ગયા છે. ` + 
          `તમારો કુલ હિસાબ ${call.amount} રૂપિયા થાય છે. ` +
          `તો કૃપા કરીને અમારા ઘરે આવીને તમારા કપડાં લઈ જશો. ` +
          `આભાર!`;

        const fileName =
          `${queue._id}_${call._id}.wav`;

        const result = await generateGujaratiAudio({
          text: message,
          fileName,
        });

        call.audioUrl = result.audioUrl;
        call.audioStatus = "completed";
        call.audioGeneratedAt = new Date();
        call.audioError = null;

        generated++;
      } catch (audioError) {
        call.audioStatus = "failed";
        call.audioError = audioError.message;

        failed++;

        console.error(
          `Audio failed for ${call.customerName}:`,
          audioError.message
        );
      }

      await queue.save();
    }

    return res.status(200).json({
      success: true,
      message: "Queue audio generation finished.",
      summary: {
        total: queue.calls.length,
        generated,
        failed,
        skipped,
      },
      data: queue,
    });

  } catch (error) {
    console.error("Generate Queue Audio Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate queue audio.",
      error: error.message,
    });
  }
};




module.exports = {
  createCallQueue,
  getCallQueues,
  getCallQueueById,
  pauseCallQueue,
  resumeCallQueue,
  stopCallQueue,
  startCallQueue,
  generateQueueAudio,
};