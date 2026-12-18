
const THRESHOLDS = {
  // Illustrative demo thresholds only.
  // Must be configured using actual transformer specifications.

  oilTemperature: {
    warning: 75,
    critical: 85,
  },

  windingTemperature: {
    warning: 90,
    critical: 105,
  },

  oilLevel: {
    warning: 70,
    critical: 50,
  },

  noiseLevel: {
    warning: 70,
    critical: 85,
  },
};

function analyzeTransformer(data) {
  const alerts = [];

  function checkHighValue(value, limits, parameter, unit) {
    if (value >= limits.critical) {
      alerts.push({
        parameter,
        value,
        unit,
        severity: "CRITICAL",
        message: `${parameter} has reached a critical level.`,
      });
    } else if (value >= limits.warning) {
      alerts.push({
        parameter,
        value,
        unit,
        severity: "WARNING",
        message: `${parameter} is above the normal demo range.`,
      });
    }
  }

  function checkLowValue(value, limits, parameter, unit) {
    if (value <= limits.critical) {
      alerts.push({
        parameter,
        value,
        unit,
        severity: "CRITICAL",
        message: `${parameter} has reached a critically low level.`,
      });
    } else if (value <= limits.warning) {
      alerts.push({
        parameter,
        value,
        unit,
        severity: "WARNING",
        message: `${parameter} is below the normal demo range.`,
      });
    }
  }

  if (!data) {
    return {
      status: "UNKNOWN",
      alerts: [],
      message: "No transformer readings available.",
    };
  }

  checkHighValue(
    data.oilTemperatureC,
    THRESHOLDS.oilTemperature,
    "Oil Temperature",
    "°C"
  );

  checkHighValue(
    data.windingTemperatureC,
    THRESHOLDS.windingTemperature,
    "Winding Temperature",
    "°C"
  );

  checkLowValue(
    data.oilLevelPercent,
    THRESHOLDS.oilLevel,
    "Oil Level",
    "%"
  );

  checkHighValue(
    data.noiseLevelDb,
    THRESHOLDS.noiseLevel,
    "Noise Level",
    "dB"
  );

  const relayChecks = [
    ["Buchholz Relay", data.buchholzRelay],
    ["OLTC Pressure", data.oltcPressure],
    ["Tank Pressure", data.tankPressure],
    ["Oil Surge Relay", data.oilSurgeRelay],
  ];

  relayChecks.forEach(([name, value]) => {
    if (value === "TRIPPED") {
      alerts.push({
        parameter: name,
        value,
        severity: "CRITICAL",
        message: `${name} indicates a trip condition.`,
      });
    }
  });

  if (data.doorStatus === "OPEN") {
    alerts.push({
      parameter: "Substation Door",
      value: "OPEN",
      severity: "WARNING",
      message: "Substation door is open.",
    });
  }

  const criticalCount = alerts.filter(
    (alert) => alert.severity === "CRITICAL"
  ).length;

  const warningCount = alerts.filter(
    (alert) => alert.severity === "WARNING"
  ).length;

  let status = "NORMAL";

  if (criticalCount > 0) {
    status = "CRITICAL";
  } else if (warningCount > 0) {
    status = "WARNING";
  }

  return {
    transformerId: data.transformerId,
    timestamp: data.timestamp,
    status,
    alertCount: alerts.length,
    alerts,
    thresholds: THRESHOLDS,
    thresholdType: "ILLUSTRATIVE_DEMO_ONLY",
  };
}

module.exports = {
  analyzeTransformer,
  THRESHOLDS,
};
