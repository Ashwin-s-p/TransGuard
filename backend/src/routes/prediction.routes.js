
const express = require("express");
const router = express.Router();

const {
  getLatestData,
} = require("../services/transformerSimulator");

const {
  analyzeTransformer,
} = require("../services/alertEngine");

// GET transformer fault analysis
router.get("/", (req, res) => {
  const sensorData = getLatestData();

  if (!sensorData) {
    return res.status(503).json({
      message: "Transformer readings are not available yet.",
      status: "UNKNOWN",
    });
  }

  const analysis = analyzeTransformer(sensorData);

  res.json({
    message: "Transformer fault analysis completed",
    source: "SIMULATED",
    analysis,
  });
});

module.exports = router;
