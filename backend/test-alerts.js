const { analyzeTransformer } = require("./src/services/alertEngine");

const base = {
  transformerId: "TX-TEST",
  timestamp: new Date().toISOString(),
  oilTemperatureC: 60,
  windingTemperatureC: 70,
  oilLevelPercent: 90,
  noiseLevelDb: 50,
  buchholzRelay: "NORMAL",
  oltcPressure: "NORMAL",
  tankPressure: "NORMAL",
  oilSurgeRelay: "NORMAL",
  doorStatus: "CLOSED",
};

const tests = [
  { name: "NORMAL TEST", data: { ...base } },
  { name: "WARNING TEST", data: { ...base, oilTemperatureC: 78 } },
  { name: "CRITICAL TEST", data: { ...base, oilTemperatureC: 90 } },
];

tests.forEach((test) => {
  const result = analyzeTransformer(test.data);
  console.log("\n-------------------------");
  console.log(test.name);
  console.log("Status:", result.status);
  console.log("Alert Count:", result.alertCount);
  console.log("Alerts:", result.alerts);
});
