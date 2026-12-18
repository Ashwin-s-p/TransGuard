
import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import {
  Box,
  Thermometer,
  Droplets,
  Gauge,
  Zap,
  Activity,
  Shield,
  Radio,
  Waves,
  DoorClosed,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from "lucide-react";

import { Card } from "@/react-app/components/ui/card";
import Navbar from "@/react-app/components/Navbar";
import PageTransition from "@/react-app/components/PageTransition";
import ScrollReveal from "@/react-app/components/ScrollReveal";
import { cn } from "@/react-app/lib/utils";

const API_URL = "http://localhost:5000";

interface PhaseReading {
  voltageV: number;
  currentA: number;
}

interface TransformerReading {
  transformerId: string;
  timestamp: string;
  dataSource: string;
  oilTemperatureC: number;
  windingTemperatureC: number;
  oilLevelPercent: number;
  loadCurrentA: number;
  phases: {
    R: PhaseReading;
    Y: PhaseReading;
    B: PhaseReading;
  };
  activePowerKW: number;
  apparentPowerKVA: number;
  powerFactor: number;
  buchholzRelay: string;
  oltcPressure: string;
  tankPressure: string;
  oilSurgeRelay: string;
  doorStatus: string;
  noiseLevelDb: number;
  protectionPoints: Record<string, string>;
}

interface AlertItem {
  parameter: string;
  value: number | string;
  unit?: string;
  severity: "WARNING" | "CRITICAL";
  message: string;
}

interface Analysis {
  status: string;
  alertCount: number;
  alerts: AlertItem[];
}

function formatValue(value: number | undefined, decimals = 1) {
  return typeof value === "number" ? value.toFixed(decimals) : "--";
}

function statusStyle(status: string) {
  if (status === "NORMAL" || status === "CLOSED" || status === "ON") {
    return "bg-green-100 text-green-700";
  }

  if (status === "WARNING" || status === "OPEN") {
    return "bg-yellow-100 text-yellow-700";
  }

  if (status === "CRITICAL" || status === "TRIPPED" || status === "OFF") {
    return "bg-red-100 text-red-700";
  }

  return "bg-gray-100 text-gray-600";
}

export default function DigitalTwinPage() {
  const [reading, setReading] = useState<TransformerReading | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadLatestReading() {
      try {
        const response = await fetch(`${API_URL}/api/sensors`);

        if (!response.ok) {
          throw new Error("Unable to fetch transformer readings.");
        }

        const result = await response.json();

        if (active && result.data) {
          setReading(result.data);
          setError("");
        }

        if (active) {
          setLoading(false);
        }
      } catch {
        if (active) {
          setError(
            "Cannot connect to the backend. Please check whether it is running."
          );
          setLoading(false);
        }
      }
    }

    async function loadAnalysis() {
      try {
        const response = await fetch(`${API_URL}/api/predict`);

        if (!response.ok) {
          throw new Error("Analysis request failed.");
        }

        const result = await response.json();

        if (active && result.analysis) {
          setAnalysis(result.analysis);
        }
      } catch (err) {
        console.error("Unable to load transformer analysis:", err);
      }
    }

    void loadLatestReading();
    void loadAnalysis();

    const socket = io(API_URL);

    socket.on("connect", () => {
      if (active) setConnected(true);
    });

    socket.on("disconnect", () => {
      if (active) setConnected(false);
    });

    socket.on("connect_error", () => {
      if (active) setConnected(false);
    });

    socket.on("transformer-update", (newReading: TransformerReading) => {
      if (!active) return;

      setReading(newReading);
      setError("");
      setLoading(false);

      void loadAnalysis();
    });

    return () => {
      active = false;
      socket.disconnect();
    };
  }, []);

  const monitoringParameters = reading
    ? [
        {
          title: "Oil Temperature",
          value: formatValue(reading.oilTemperatureC),
          unit: "°C",
          icon: Thermometer,
          description: "Transformer oil temperature",
        },
        {
          title: "Winding Temperature",
          value: formatValue(reading.windingTemperatureC),
          unit: "°C",
          icon: Gauge,
          description: "Winding thermal condition",
        },
        {
          title: "Oil Level",
          value: formatValue(reading.oilLevelPercent),
          unit: "%",
          icon: Droplets,
          description: "Main tank oil level",
        },
        {
          title: "Load Current",
          value: formatValue(reading.loadCurrentA),
          unit: "A",
          icon: Activity,
          description: "Average three-phase current",
        },
        {
          title: "Active Power",
          value: formatValue(reading.activePowerKW),
          unit: "kW",
          icon: Zap,
          description: "Active electrical power",
        },
        {
          title: "Noise Level",
          value: formatValue(reading.noiseLevelDb),
          unit: "dB",
          icon: Waves,
          description: "Transformer acoustic level",
        },
      ]
    : [];

  const protectionParameters = reading
    ? [
        { name: "Buchholz Relay", status: reading.buchholzRelay },
        { name: "OLTC Pressure", status: reading.oltcPressure },
        { name: "Tank Pressure", status: reading.tankPressure },
        { name: "Oil Surge Relay", status: reading.oilSurgeRelay },
        { name: "Substation Door", status: reading.doorStatus },
      ]
    : [];

  const overallStatus = analysis?.status || "UNKNOWN";

  return (
    <PageTransition>
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
        <Navbar />

        <section className="pt-24 pb-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <Box className="w-5 h-5 text-white" />
              </div>

              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
                Transformer Digital Twin
              </h1>
            </div>

            <p className="text-gray-600 text-lg">
              Transformer operating parameters, electrical measurements and
              protection monitoring.
            </p>
          </div>
        </section>

        <section className="px-4 sm:px-6 lg:px-8 pb-20">
          <div className="max-w-7xl mx-auto">

            {/* Connection status */}
            <Card className="p-5 mb-6 border-blue-200 bg-blue-50">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Radio className="w-6 h-6 text-blue-600" />

                  <div>
                    <h2 className="font-semibold text-blue-900">
                      Transformer Data Connection
                    </h2>

                    <p className="text-sm text-blue-700">
                      {connected
                        ? "Receiving automatic updates from the backend."
                        : "Connecting to the transformer monitoring backend..."}
                    </p>
                  </div>
                </div>

                <span
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-semibold border",
                    connected
                      ? "bg-green-100 text-green-700 border-green-200"
                      : "bg-white text-gray-600 border-gray-200"
                  )}
                >
                  {connected ? "CONNECTED" : "CONNECTING"}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-3 text-xs text-gray-600">
                <span>Source: SIMULATED</span>
                <span>Transformer: {reading?.transformerId || "TX-01"}</span>
                <span>Update interval: 3 seconds</span>
              </div>
            </Card>

            {loading && (
              <Card className="p-8 mb-6 text-center">
                <p className="text-gray-600">
                  Loading transformer readings...
                </p>
              </Card>
            )}

            {error && !reading && (
              <Card className="p-6 mb-6 border-red-200 bg-red-50">
                <div className="flex items-center gap-3 text-red-700">
                  <XCircle className="w-6 h-6" />
                  <p className="text-sm">{error}</p>
                </div>
              </Card>
            )}

            {reading && (
              <>
                {/* Overall transformer condition */}
                <Card className="p-5 mb-8">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-bold text-gray-900">
                        Transformer Health Status
                      </h2>
                      <p className="text-sm text-gray-500 mt-1">
                        Rule-based threshold analysis
                      </p>
                    </div>

                    <span
                      className={cn(
                        "px-4 py-2 rounded-full text-sm font-bold",
                        statusStyle(overallStatus)
                      )}
                    >
                      {overallStatus}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-5">
                    <div>
                      <p className="text-sm text-gray-500">Alert Count</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {analysis?.alertCount ?? "--"}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500">Power Factor</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {formatValue(reading.powerFactor, 2)}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500">Apparent Power</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {formatValue(reading.apparentPowerKVA)} kVA
                      </p>
                    </div>
                  </div>
                </Card>

                {/* Transformer visualization */}
                <ScrollReveal>
                  <Card className="overflow-hidden mb-8">
                    <div className="p-5 border-b border-gray-100">
                      <h2 className="text-xl font-bold text-gray-900">
                        Transformer Visualization
                      </h2>
                      <p className="text-sm text-gray-500 mt-1">
                        Digital monitoring interface
                      </p>
                    </div>

                    <div className="h-56 flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-6 text-center">
                      <div className="w-20 h-20 rounded-2xl bg-white shadow-lg flex items-center justify-center mb-4">
                        <Box className="w-12 h-12 text-primary" />
                      </div>

                      <h3 className="text-xl font-semibold text-gray-800">
                        Transformer TX-01
                      </h3>

                      <p className="text-sm text-gray-500 mt-2">
                        3D model visualization can be integrated in a future
                        stage.
                      </p>
                    </div>
                  </Card>
                </ScrollReveal>

                {/* Sensor parameters */}
                <div className="mb-10">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Transformer Parameters
                  </h2>

                  <p className="text-gray-500 mb-5">
                    Automatically refreshed simulated sensor readings.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {monitoringParameters.map((parameter, index) => (
                      <ScrollReveal key={parameter.title} delay={index * 0.06}>
                        <Card className="p-5 h-full">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="text-sm text-gray-500">
                                {parameter.title}
                              </p>

                              <div className="flex items-baseline gap-2 mt-3">
                                <span className="text-3xl font-bold text-gray-900">
                                  {parameter.value}
                                </span>

                                <span className="text-sm text-gray-500">
                                  {parameter.unit}
                                </span>
                              </div>
                            </div>

                            <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
                              <parameter.icon className="w-6 h-6 text-primary" />
                            </div>
                          </div>

                          <p className="text-xs text-gray-400 mt-4">
                            {parameter.description}
                          </p>
                        </Card>
                      </ScrollReveal>
                    ))}
                  </div>
                </div>

                {/* Three-phase measurements */}
                <div className="mb-10">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Three-Phase Electrical Measurements
                  </h2>

                  <p className="text-gray-500 mb-5">
                    Individual voltage and current readings for R, Y and B
                    phases.
                  </p>

                  <Card className="overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 text-gray-600">
                          <tr>
                            <th className="p-4">Phase</th>
                            <th className="p-4">Voltage</th>
                            <th className="p-4">Current</th>
                          </tr>
                        </thead>

                        <tbody>
                          {(["R", "Y", "B"] as const).map((phase) => (
                            <tr key={phase} className="border-t">
                              <td className="p-4 font-bold">{phase}</td>
                              <td className="p-4">
                                {formatValue(reading.phases[phase].voltageV)} V
                              </td>
                              <td className="p-4">
                                {formatValue(reading.phases[phase].currentA)} A
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>
                </div>

                {/* Protection indicators */}
                <div className="mb-10">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Protection & Safety Indicators
                  </h2>

                  <p className="text-gray-500 mb-5">
                    Relay and substation protection status.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {protectionParameters.map((parameter, index) => (
                      <ScrollReveal key={parameter.name} delay={index * 0.06}>
                        <Card className="p-5">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              {index === 4 ? (
                                <DoorClosed className="w-6 h-6 text-gray-500" />
                              ) : (
                                <Shield className="w-6 h-6 text-gray-500" />
                              )}

                              <span className="font-medium text-gray-800">
                                {parameter.name}
                              </span>
                            </div>

                            <span
                              className={cn(
                                "text-xs px-3 py-1 rounded-full font-semibold",
                                statusStyle(parameter.status)
                              )}
                            >
                              {parameter.status}
                            </span>
                          </div>
                        </Card>
                      </ScrollReveal>
                    ))}
                  </div>

                  <Card className="p-5 mt-4">
                    <h3 className="font-semibold text-gray-900 mb-4">
                      Critical Protection Points
                    </h3>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                      {Object.entries(reading.protectionPoints || {}).map(
                        ([name, status]) => (
                          <div key={name} className="flex items-center gap-2">
                            {status === "ON" ? (
                              <CheckCircle className="w-5 h-5 text-green-600" />
                            ) : (
                              <XCircle className="w-5 h-5 text-red-600" />
                            )}

                            <div>
                              <p className="text-xs text-gray-500 capitalize">
                                {name.replace(/([A-Z])/g, " $1")}
                              </p>
                              <p className="text-sm font-semibold">{status}</p>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </Card>
                </div>

                {/* Fault detection */}
                <div className="mb-10">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Fault Detection & Alerts
                  </h2>

                  <p className="text-gray-500 mb-5">
                    Alerts generated by the backend threshold analysis.
                  </p>

                  <Card className="p-5">
                    {!analysis ? (
                      <p className="text-sm text-gray-500">
                        Waiting for fault analysis...
                      </p>
                    ) : analysis.alerts.length === 0 ? (
                      <div className="flex items-center gap-3 text-green-700">
                        <CheckCircle className="w-6 h-6" />

                        <div>
                          <p className="font-semibold">No active alerts</p>
                          <p className="text-sm">
                            All monitored parameters are within the configured
                            demo thresholds.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {analysis.alerts.map((alert, index) => (
                          <div
                            key={`${alert.parameter}-${index}`}
                            className={cn(
                              "p-4 rounded-lg border",
                              alert.severity === "CRITICAL"
                                ? "bg-red-50 border-red-200"
                                : "bg-yellow-50 border-yellow-200"
                            )}
                          >
                            <div className="flex items-start gap-3">
                              <AlertTriangle
                                className={cn(
                                  "w-5 h-5 mt-0.5",
                                  alert.severity === "CRITICAL"
                                    ? "text-red-600"
                                    : "text-yellow-600"
                                )}
                              />

                              <div>
                                <p className="font-semibold text-gray-900">
                                  {alert.parameter} — {alert.severity}
                                </p>

                                <p className="text-sm text-gray-600 mt-1">
                                  {alert.message}
                                </p>

                                <p className="text-xs text-gray-500 mt-1">
                                  Reading: {alert.value} {alert.unit || ""}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                </div>

                {/* Timestamp and disclaimer */}
                <div className="text-center space-y-2">
                  <p className="text-xs text-gray-500">
                    Last reading:{" "}
                    {new Date(reading.timestamp).toLocaleString()}
                  </p>

                  <p className="text-xs text-gray-400">
                    Development prototype using simulated transformer data.
                    Relay states and measurements are not connected to physical
                    transformer hardware. Thresholds are illustrative demo
                    values and must be configured for the actual equipment.
                  </p>
                </div>
              </>
            )}
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
