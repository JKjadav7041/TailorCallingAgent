
const axios = require("axios");
const fs = require("fs");
const path = require("path");

const generateGujaratiAudio = async ({ text, fileName }) => {
  try {
    if (!process.env.SARVAM_API_KEY) {
      throw new Error("SARVAM_API_KEY is missing.");
    }

    if (!text || typeof text !== "string") {
      throw new Error("Valid Gujarati text is required.");
    }

    if (!fileName || path.basename(fileName) !== fileName) {
      throw new Error("Invalid audio filename.");
    }

    const response = await axios.post(
      "https://api.sarvam.ai/text-to-speech",
      {
        text,
        model: "bulbul:v3",
        language_code: "gu-IN",
        speaker: "priya",
        pace: 0.95,
        output_audio_codec: "wav",
      },
      {
        headers: {
          "api-subscription-key": process.env.SARVAM_API_KEY,
          "Content-Type": "application/json",
        },
        timeout: 60000,
      }
    );

    const audioBase64 = response.data.audios?.[0];

    if (!audioBase64) {
      throw new Error("No audio received from Sarvam AI.");
    }

    const audioBuffer = Buffer.from(audioBase64, "base64");

    if (!audioBuffer.length) {
      throw new Error("Generated audio is empty.");
    }

    const audioDirectory = path.join(
      __dirname,
      "../../uploads/audio"
    );

    await fs.promises.mkdir(audioDirectory, {
      recursive: true,
    });

    const audioPath = path.join(audioDirectory, fileName);

    await fs.promises.writeFile(audioPath, audioBuffer);

    return {
      success: true,
      fileName,
      audioUrl: `/audio/${fileName}`,
      audioPath,
      requestId: response.data.request_id,
    };
  } catch (error) {
    console.error(
      "Sarvam TTS Error:",
      error.response?.data || error.message
    );

    throw new Error(
      error.response?.data?.message ||
      error.message ||
      "Gujarati audio generation failed."
    );
  }
};

module.exports = { generateGujaratiAudio };
