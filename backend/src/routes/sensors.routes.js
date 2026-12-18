
const express = require("express");
const router = express.Router();

const {
  getLatestData,
  getHistory,
} = require("../services/transformerSimulator");

// GET latest transformer sensor readings
router.get("/", (req, res) => {
  res.json({
    message: "Transformer sensor data",
    source: "SIMULATED",
    data: getLatestData(),
  });
});

// GET historical transformer readings
router.get("/history", (req, res) => {
  res.json({
    message: "Transformer sensor history",
    source: "SIMULATED",
    count: getHistory().length,
    data: getHistory(),
  });
});

module.exports = router;

