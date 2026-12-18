
const HISTORY_LIMIT = 100;

let history = [];
let interval = null;

function randomBetween(min, max, decimals = 2) {
  return Number((Math.random() * (max - min) + min).toFixed(decimals));
}

function generateTransformerData() {
  const timestamp = new Date().toISOString();

  const oilTemperatureC = randomBetween(55, 75);
  const windingTemperatureC = randomBetween(65, 90);
  const oilLevelPercent = randomBetween(75, 100);

  const phases = {
    R: {
      voltageV: randomBetween(225, 235),
      currentA: randomBetween(30, 65),
    },
    Y: {
      voltageV: randomBetween(225, 235),
      currentA: randomBetween(30, 65),
    },
    B: {
      voltageV: randomBetween(225, 235),
      currentA: randomBetween(30, 65),
    },
  };

  const loadCurrentA = Number(
    (
      (phases.R.currentA + phases.Y.currentA + phases.B.currentA) / 3
    ).toFixed(2)
  );

  const apparentPowerKVA = Number(
    (
      (phases.R.voltageV * phases.R.currentA +
        phases.Y.voltageV * phases.Y.currentA +
        phases.B.voltageV * phases.B.currentA) /
      1000
    ).toFixed(2)
  );

  const powerFactor = randomBetween(0.85, 0.99);
  const activePowerKW = Number(
    (apparentPowerKVA * powerFactor).toFixed(2)
  );

  const data = {
    transformerId: "TX-01",
    timestamp,
    dataSource: "SIMULATED",

    oilTemperatureC,
    windingTemperatureC,
    oilLevelPercent,
    loadCurrentA,

    phases,

    activePowerKW,
    apparentPowerKVA,
    powerFactor,

    buchholzRelay: "NORMAL",
    oltcPressure: "NORMAL",
    tankPressure: "NORMAL",
    oilSurgeRelay: "NORMAL",

    doorStatus: "CLOSED",
    noiseLevelDb: randomBetween(40, 65),

    protectionPoints: {
      buchholzRelay: "ON",
      oltcPressure: "ON",
      tankPressure: "ON",
      oilSurgeRelay: "ON",
      coolingSystem: "ON",
    },
  };

  return data;
}

function startTransformerSimulator() {
  if (interval) {
    console.log("Transformer simulator already running.");
    return;
  }

  console.log("Starting transformer sensor simulation...");

  const sendData = () => {
    const data = generateTransformerData();

    history.unshift(data);

    if (history.length > HISTORY_LIMIT) {
      history.pop();
    }

    if (global.io) {
      global.io.emit("transformer-update", data);
    }

    console.log(
      `[SIMULATION] ${data.transformerId} | Oil: ${data.oilTemperatureC}°C | Winding: ${data.windingTemperatureC}°C`
    );
  };

  sendData();
  interval = setInterval(sendData, 3000);
}

function getLatestData() {
  return history.length > 0 ? history[0] : null;
}

function getHistory() {
  return history;
}

module.exports = {
  startTransformerSimulator,
  generateTransformerData,
  getLatestData,
  getHistory,
};
