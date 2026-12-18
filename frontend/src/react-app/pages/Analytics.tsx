
import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import {
  Activity,
  Thermometer,
  Droplets,
  Gauge,
  Zap,
  Brain,
  ShieldCheck,
  AlertTriangle,
  CheckCircle,
  XCircle,
  TrendingUp,
  BarChart3,
  RefreshCw,
} from "lucide-react";

import { cn } from "@/react-app/lib/utils";
import { Card } from "@/react-app/components/ui/card";
import { Progress } from "@/react-app/components/ui/progress";
import Navbar from "@/react-app/components/Navbar";
import PageTransition from "@/react-app/components/PageTransition";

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
  status: "NORMAL" | "WARNING" | "CRITICAL" | "UNKNOWN";
  alertCount: number;
  alerts: AlertItem[];
  thresholdType?: string;
}

interface PredictionResponse {
  analysis?: Analysis;
}

function formatTime(timestamp?: string) {
  if (!timestamp) return "Waiting for readings";

  return new Date(timestamp).toLocaleTimeString();
}

function getHealthScore(analysis: Analysis | null) {
  if (!analysis) return 0;

  const critical = analysis.alerts.filter(
    (alert) => alert.severity === "CRITICAL"
  ).length;

  const warnings = analysis.alerts.filter(
    (alert) => alert.severity === "WARNING"
  ).length;

  return Math.max(0, 100 - critical * 25 - warnings * 10);
}

function getStatusColor(status: string) {
  if (status === "CRITICAL") return "text-red-600";
  if (status === "WARNING") return "text-amber-600";
  if (status === "NORMAL") return "text-green-600";
  return "text-gray-500";
}

function getStatusBackground(status: string) {
  if (status === "CRITICAL") return "bg-red-50 border-red-200";
  if (status === "WARNING") return "bg-amber-50 border-amber-200";
  if (status === "NORMAL") return "bg-green-50 border-green-200";
  return "bg-gray-50 border-gray-200";
}

export default function AnalyticsPage() {
  const [liveData, setLiveData] = useState<TransformerReading | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [connectionStatus, setConnectionStatus] = useState("CONNECTING");
  const [lastUpdated, setLastUpdated] = useState("");

  async function fetchAnalysis() {
    try {
      const response = await fetch(`${API_URL}/api/predict`);

      if (!response.ok) return;

      const result: PredictionResponse = await response.json();

      if (result.analysis) {
        setAnalysis(result.analysis);
      }
    } catch (error) {
      console.error("Unable to fetch transformer analysis:", error);
    }
  }

  useEffect(() => {
    let active = true;

    async function fetchInitialData() {
      try {
        const response = await fetch(`${API_URL}/api/sensors`);

        if (!response.ok) {
          throw new Error("Sensor API is unavailable");
        }

        const result = await response.json();

        if (active && result.data) {
          setLiveData(result.data);
          setLastUpdated(result.data.timestamp);
        }

        await fetchAnalysis();

        if (active) {
          setConnectionStatus("CONNECTED");
        }
      } catch (error) {
        console.error("Initial transformer data fetch failed:", error);

        if (active) {
          setConnectionStatus("DISCONNECTED");
        }
      }
    }

    fetchInitialData();

    const socket = io(API_URL, {
      reconnection: true,
      reconnectionAttempts: 10,
    });

    socket.on("connect", () => {
      if (active) setConnectionStatus("CONNECTED");
    });

    socket.on("disconnect", () => {
      if (active) setConnectionStatus("DISCONNECTED");
    });

    socket.on("transformer-update", (data: TransformerReading) => {
      if (!active) return;

      setLiveData(data);
      setLastUpdated(data.timestamp);
      setConnectionStatus("CONNECTED");

      fetchAnalysis();
    });

    return () => {
      active = false;
      socket.disconnect();
    };
  }, []);

  const healthScore = getHealthScore(analysis);
  const alerts = analysis?.alerts ?? [];

  const recommendations: {
  title: string;
  priority: string;
  description: string;
}[] = alerts.map((alert) => ({
  title: `Inspect ${alert.parameter}`,
  priority: alert.severity,
  description: alert.message,
}));

  if (recommendations.length === 0 && liveData) {
    recommendations.push({
      title: "Routine transformer inspection",
      priority: "NORMAL",
      description:
        "Continue routine monitoring of oil level, temperature, relays and electrical readings.",
    });
  }

  const protectionIndicators = liveData
    ? [
        ["Buchholz Relay", liveData.buchholzRelay],
        ["OLTC Pressure", liveData.oltcPressure],
        ["Tank Pressure", liveData.tankPressure],
        ["Oil Surge Relay", liveData.oilSurgeRelay],
        ["Substation Door", liveData.doorStatus],
      ]
    : [];

  return (
    <PageTransition>
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
        <Navbar />

        <section className="pt-24 pb-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>

              <div>
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
                  TransGuard Analytics
                </h1>
                <p className="text-sm text-gray-500">
                  Transformer health and performance analysis
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-5">
              <span
                className={cn(
                  "px-3 py-1 rounded-full text-sm font-semibold",
                  connectionStatus === "CONNECTED"
                    ? "bg-green-100 text-green-700"
                    : connectionStatus === "CONNECTING"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-red-100 text-red-700"
                )}
              >
                {connectionStatus}
              </span>

              <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm font-semibold">
                SIMULATION MODE
              </span>

              <span className="text-sm text-gray-500">
                Last updated: {formatTime(lastUpdated)}
              </span>
            </div>
          </div>
        </section>

        <section className="px-4 sm:px-6 lg:px-8 pb-16">
          <div className="max-w-7xl mx-auto space-y-6">

            {/* Health Overview */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-gray-700">
                    Transformer Health Score
                  </h2>
                  <Activity className="text-primary" />
                </div>

                <div
                  className={cn(
                    "text-5xl font-bold mb-3",
                    getStatusColor(analysis?.status ?? "UNKNOWN")
                  )}
                >
                  {analysis ? `${healthScore}%` : "--"}
                </div>

                <Progress value={healthScore} className="h-2 mb-3" />

                <p className="text-sm text-gray-500">
                  Illustrative score calculated from rule-based alerts.
                  It is not an independently validated health assessment.
                </p>
              </Card>

              <Card
                className={cn(
                  "p-6 border",
                  getStatusBackground(analysis?.status ?? "UNKNOWN")
                )}
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-gray-700">
                    Overall Operating Status
                  </h2>

                  {analysis?.status === "NORMAL" ? (
                    <CheckCircle className="text-green-600" />
                  ) : (
                    <AlertTriangle className="text-amber-600" />
                  )}
                </div>

                <p
                  className={cn(
                    "text-3xl font-bold",
                    getStatusColor(analysis?.status ?? "UNKNOWN")
                  )}
                >
                  {analysis?.status ?? "WAITING"}
                </p>

                <p className="text-sm text-gray-600 mt-3">
                  {analysis
                    ? `${analysis.alertCount} active alert(s) detected by the demo analysis engine.`
                    : "Waiting for transformer analysis."}
                </p>
              </Card>
            </div>

            {/* Temperature and Oil Analytics */}
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Transformer Condition Analytics
              </h2>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    title: "Oil Temperature",
                    value: liveData?.oilTemperatureC,
                    unit: "°C",
                    icon: Thermometer,
                  },
                  {
                    title: "Winding Temperature",
                    value: liveData?.windingTemperatureC,
                    unit: "°C",
                    icon: Thermometer,
                  },
                  {
                    title: "Oil Level",
                    value: liveData?.oilLevelPercent,
                    unit: "%",
                    icon: Droplets,
                  },
                  {
                    title: "Load Current",
                    value: liveData?.loadCurrentA,
                    unit: "A",
                    icon: Gauge,
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <Card key={item.title} className="p-5">
                      <div className="flex items-center gap-2 text-gray-500 mb-3">
                        <Icon size={18} />
                        <span className="text-sm">{item.title}</span>
                      </div>

                      <p className="text-3xl font-bold text-gray-900">
                        {item.value !== undefined
                          ? item.value.toFixed(2)
                          : "--"}
                        <span className="text-base font-medium text-gray-500 ml-1">
                          {item.unit}
                        </span>
                      </p>
                    </Card>
                  );
                })}
              </div>
            </div>

            {/* Three Phase Analytics */}
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-5">
                <Activity className="text-primary" />
                <h2 className="text-xl font-bold text-gray-900">
                  Three-Phase Electrical Analytics
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b text-gray-500">
                      <th className="py-3">Phase</th>
                      <th className="py-3">Voltage</th>
                      <th className="py-3">Current</th>
                    </tr>
                  </thead>

                  <tbody>
                    {(["R", "Y", "B"] as const).map((phase) => (
                      <tr key={phase} className="border-b last:border-0">
                        <td className="py-4 font-bold">{phase} Phase</td>
                        <td className="py-4">
                          {liveData?.phases[phase].voltageV.toFixed(2) ?? "--"} V
                        </td>
                        <td className="py-4">
                          {liveData?.phases[phase].currentA.toFixed(2) ?? "--"} A
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Power Analytics */}
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                {
                  title: "Active Power",
                  value: liveData?.activePowerKW,
                  unit: "kW",
                  icon: Zap,
                },
                {
                  title: "Apparent Power",
                  value: liveData?.apparentPowerKVA,
                  unit: "kVA",
                  icon: TrendingUp,
                },
                {
                  title: "Power Factor",
                  value: liveData?.powerFactor,
                  unit: "",
                  icon: Gauge,
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <Card key={item.title} className="p-6">
                    <div className="flex items-center gap-2 text-gray-500 mb-3">
                      <Icon size={18} />
                      <span>{item.title}</span>
                    </div>

                    <p className="text-3xl font-bold">
                      {item.value !== undefined
                        ? item.value.toFixed(2)
                        : "--"}
                      <span className="text-sm text-gray-500 ml-1">
                        {item.unit}
                      </span>
                    </p>
                  </Card>
                );
              })}
            </div>

            {/* Protection Status */}
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-5">
                <ShieldCheck className="text-primary" />
                <h2 className="text-xl font-bold text-gray-900">
                  Protection & Safety Analytics
                </h2>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {protectionIndicators.map(([name, status]) => {
                  const normal =
                    status === "NORMAL" || status === "CLOSED";

                  return (
                    <div
                      key={name}
                      className={cn(
                        "p-4 rounded-xl border flex items-center justify-between",
                        normal
                          ? "bg-green-50 border-green-200"
                          : "bg-red-50 border-red-200"
                      )}
                    >
                      <div>
                        <p className="font-semibold text-gray-800">{name}</p>
                        <p className="text-sm text-gray-500">{status}</p>
                      </div>

                      {normal ? (
                        <CheckCircle className="text-green-600" />
                      ) : (
                        <XCircle className="text-red-600" />
                      )}
                    </div>
                  );
                })}
              </div>

              {!liveData && (
                <p className="text-gray-500">
                  Waiting for protection indicator readings.
                </p>
              )}
            </Card>

            {/* Alerts */}
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-5">
                <AlertTriangle className="text-amber-600" />
                <h2 className="text-xl font-bold text-gray-900">
                  Transformer Alerts & Fault Analysis
                </h2>
              </div>

              {!analysis ? (
                <p className="text-gray-500">Waiting for analysis...</p>
              ) : alerts.length === 0 ? (
                <div className="p-4 bg-green-50 border border-green-200 rounded-xl flex gap-3">
                  <CheckCircle className="text-green-600 shrink-0" />
                  <p className="text-green-700">
                    No abnormal conditions detected by the current demo
                    threshold rules.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {alerts.map((alert, index) => (
                    <div
                      key={`${alert.parameter}-${index}`}
                      className={cn(
                        "p-4 rounded-xl border",
                        alert.severity === "CRITICAL"
                          ? "bg-red-50 border-red-200"
                          : "bg-amber-50 border-amber-200"
                      )}
                    >
                      <div className="flex flex-wrap justify-between gap-2 mb-2">
                        <p className="font-semibold text-gray-800">
                          {alert.parameter}
                        </p>

                        <span
                          className={cn(
                            "text-xs font-bold px-2 py-1 rounded-full",
                            alert.severity === "CRITICAL"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-700"
                          )}
                        >
                          {alert.severity}
                        </span>
                      </div>

                      <p className="text-sm text-gray-600">
                        {alert.message}
                      </p>

                      <p className="text-sm font-medium mt-2">
                        Reading: {alert.value} {alert.unit ?? ""}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Maintenance Recommendations */}
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-5">
                <Brain className="text-primary" />
                <h2 className="text-xl font-bold text-gray-900">
                  Maintenance Recommendations
                </h2>
              </div>

              {!liveData ? (
                <p className="text-gray-500">
                  Waiting for transformer readings.
                </p>
              ) : (
                <div className="space-y-3">
                  {recommendations.map((item, index) => (
                    <div
                      key={`${item.title}-${index}`}
                      className="p-4 bg-gray-50 rounded-xl"
                    >
                      <div className="flex flex-wrap justify-between gap-2">
                        <p className="font-semibold text-gray-800">
                          {item.title}
                        </p>

                        <span className="text-xs font-bold text-gray-600 bg-gray-200 px-2 py-1 rounded-full">
                          {item.priority}
                        </span>
                      </div>

                      <p className="text-sm text-gray-600 mt-2">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <p className="text-xs text-gray-500 mt-4">
                Recommendations are generated from illustrative threshold
                rules, not a trained predictive maintenance model.
              </p>
            </Card>

            {/* Data Disclaimer */}
            <div className="p-4 rounded-xl bg-blue-50 border border-blue-200">
              <div className="flex gap-3">
                <RefreshCw className="text-blue-600 shrink-0" />
                <div>
                  <p className="font-semibold text-blue-800">
                    Simulation & Analysis Disclaimer
                  </p>
                  <p className="text-sm text-blue-700 mt-1">
                    All displayed readings are simulated by the backend.
                    Alerts and health scores use illustrative, rule-based
                    thresholds. No physical transformer sensors are connected,
                    and this dashboard does not provide validated failure
                    predictions or protection-system control.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </section>
      </div>
    </PageTransition>
  );
}
