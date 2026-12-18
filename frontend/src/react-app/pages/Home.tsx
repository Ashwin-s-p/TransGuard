
import { Link } from "react-router";
import { motion } from "framer-motion";
import {
  Brain,
  Shield,
  Wrench,
  ArrowRight,
  Activity,
  Cpu,
  BarChart3,
  Zap,
  Gauge,
  Thermometer,
} from "lucide-react";

import { Button } from "@/react-app/components/ui/button";
import Navbar from "@/react-app/components/Navbar";
import TrustBadge from "@/react-app/components/TrustBadge";
import PageTransition from "@/react-app/components/PageTransition";
import ScrollReveal from "@/react-app/components/ScrollReveal";

export default function HomePage() {
  return (
    <PageTransition>
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
        <Navbar />

        {/* Hero Section */}
        <section className="relative pt-24 pb-20 overflow-hidden">
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
            <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-4xl mx-auto">

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full mb-6"
              >
                <Zap className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">
                  Intelligent Power Infrastructure Monitoring
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight"
              >
                Smart Transformer{" "}
                <span className="text-primary relative">
                  Monitoring System
                  <svg
                    className="absolute -bottom-2 left-0 w-full"
                    viewBox="0 0 300 12"
                    fill="none"
                  >
                    <path
                      d="M2 10C50 4 150 2 298 10"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      className="text-primary/30"
                    />
                  </svg>
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-lg sm:text-xl text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed"
              >
                Monitor transformer health through real-time electrical,
                thermal, and protection parameters. Identify abnormal
                conditions, receive intelligent alerts, and support
                predictive maintenance decisions.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12"
              >
                <Link to="/analytics">
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      size="lg"
                      className="bg-primary hover:bg-primary/90 shadow-xl shadow-primary/25 text-lg px-8 h-14 group"
                    >
                      Open Monitoring Dashboard
                      <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </motion.div>
                </Link>

                <Link to="/digital-twin">
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      size="lg"
                      variant="outline"
                      className="border-2 text-lg px-8 h-14"
                    >
                      Explore Digital Twin
                    </Button>
                  </motion.div>
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="flex flex-wrap items-center justify-center gap-3"
              >
                <TrustBadge icon={Brain} label="Intelligent Analysis" />
                <TrustBadge icon={Wrench} label="Predictive Maintenance" />
                <TrustBadge icon={Shield} label="Protection Monitoring" />
              </motion.div>

            </div>
          </div>
        </section>

        {/* Monitoring Features */}
        <section className="py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

            <ScrollReveal>
              <div className="text-center mb-16">
                <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
                  Complete Transformer Monitoring
                </h2>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                  Monitor critical transformer parameters through a unified
                  monitoring platform.
                </p>
              </div>
            </ScrollReveal>

            <div className="grid md:grid-cols-3 gap-8">

              {[
                {
                  icon: Thermometer,
                  title: "Thermal Monitoring",
                  description:
                    "Monitor oil temperature, winding temperature, and oil level to identify abnormal thermal conditions.",
                },
                {
                  icon: Gauge,
                  title: "Electrical Monitoring",
                  description:
                    "Track R, Y, and B phase voltage, current, active power, apparent power, and power factor.",
                },
                {
                  icon: Shield,
                  title: "Protection Monitoring",
                  description:
                    "Observe Buchholz relay, pressure indicators, oil surge relay, door status, and critical protection points.",
                },
                {
                  icon: Activity,
                  title: "Live Sensor Data",
                  description:
                    "View incoming transformer measurements and operating conditions through the monitoring dashboard.",
                },
                {
                  icon: Brain,
                  title: "Fault Detection",
                  description:
                    "Identify abnormal readings and potential fault conditions using configurable rules and trend analysis.",
                },
                {
                  icon: Wrench,
                  title: "Maintenance Insights",
                  description:
                    "Use operating trends and alerts to support early fault investigation and preventive maintenance planning.",
                },
              ].map((item, index) => (
                <ScrollReveal key={index} delay={index * 0.1}>
                  <motion.div
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 h-full"
                  >
                    <div className="w-14 h-14 rounded-xl bg-primary flex items-center justify-center mb-6">
                      <item.icon className="w-7 h-7 text-white" />
                    </div>

                    <h3 className="text-xl font-semibold text-gray-900 mb-3">
                      {item.title}
                    </h3>

                    <p className="text-gray-600 leading-relaxed">
                      {item.description}
                    </p>
                  </motion.div>
                </ScrollReveal>
              ))}

            </div>
          </div>
        </section>

        {/* Workflow */}
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="text-center mb-16">
                <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
                  How the System Works
                </h2>
                <p className="text-lg text-gray-600">
                  From transformer measurements to actionable insights.
                </p>
              </div>
            </ScrollReveal>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: Cpu,
                  title: "Data Acquisition",
                  description:
                    "Collect electrical, thermal, and protection measurements from connected sensors or a simulated data source.",
                },
                {
                  icon: Brain,
                  title: "Data Analysis",
                  description:
                    "Evaluate readings, detect threshold violations, and analyze operating trends.",
                },
                {
                  icon: BarChart3,
                  title: "Monitoring & Alerts",
                  description:
                    "Display transformer status, generate alerts, and provide maintenance insights.",
                },
              ].map((item, index) => (
                <ScrollReveal key={index} delay={index * 0.15}>
                  <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 h-full">
                    <div className="w-14 h-14 rounded-xl bg-primary flex items-center justify-center mb-6">
                      <item.icon className="w-7 h-7 text-white" />
                    </div>

                    <h3 className="text-xl font-semibold text-gray-900 mb-3">
                      {item.title}
                    </h3>

                    <p className="text-gray-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 bg-gray-50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <ScrollReveal>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
                Take Control of Transformer Health
              </h2>

              <p className="text-lg text-gray-600 mb-8">
                Explore operating parameters, protection status, and
                intelligent maintenance insights in one place.
              </p>

              <Link to="/analytics">
                <Button
                  size="lg"
                  className="bg-primary hover:bg-primary/90 shadow-xl shadow-primary/25 text-lg px-10 h-14"
                >
                  Open Dashboard
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </ScrollReveal>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-gray-900 text-gray-400 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                  <Activity className="w-6 h-6 text-white" />
                </div>

                <span className="font-bold text-lg text-white">
                  TransGuard
                </span>
              </div>

              <p className="text-sm">
                © 2026 TransGuard. All rights reserved.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </PageTransition>
  );
}
