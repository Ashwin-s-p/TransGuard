
require("dotenv").config();

const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const sensorRoutes = require("./routes/sensors.routes");
const predictionRoutes = require("./routes/prediction.routes");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

app.use(cors());
app.use(express.json());

app.use("/api/sensors", sensorRoutes);
app.use("/api/predict", predictionRoutes);

global.io = io;
const {
  startTransformerSimulator,
} = require("./services/transformerSimulator");

startTransformerSimulator();
app.get("/", (req, res) => {
  res.json({
    message: "Transformer Monitoring System Backend Running",
    mode: "SIMULATION",
    liveHardwareConnected: false,
  });
});

io.on("connection", (socket) => {
  console.log("Frontend connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("Frontend disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Transformer backend running on port ${PORT}`);
  console.log("Simulation mode ready.");
});
