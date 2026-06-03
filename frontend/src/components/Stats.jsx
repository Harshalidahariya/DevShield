import { useEffect, useState } from "react";
import { Activity, AlertTriangle, Gauge, Database } from "lucide-react";
import { api } from "../api";

export default function Stats() {
  const [dashboard, setDashboard] = useState({
    active_urls: 0,
    total_checks: 0,
    downtime_incidents: 0,
    average_latency_ms: 0,
    uptime_percentage: 0,
  });

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get("/api/dashboard");
        setDashboard(res.data);
      } catch (error) {
        console.error("Dashboard fetch error:", error);
      }
    };

    fetchDashboard();
    const interval = setInterval(fetchDashboard, 5000);
    return () => clearInterval(interval);
  }, []);

  const stats = [
    { title: "Active URLs", value: dashboard.active_urls, icon: Activity },
    { title: "Total Checks", value: dashboard.total_checks, icon: Database },
    { title: "Average Latency", value: `${dashboard.average_latency_ms}ms`, icon: Gauge },
    { title: "Downtime Incidents", value: dashboard.downtime_incidents, icon: AlertTriangle },
  ];

  return (
    <section id="dashboard" className="px-6 py-20">
      <div className="mx-auto max-w-7xl">
        <h2 className="mb-10 text-4xl font-black">Dashboard Overview</h2>

        <div className="grid gap-6 md:grid-cols-4">
          {stats.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="rounded-3xl border border-cyan-400/20 bg-white/5 p-7 backdrop-blur-xl glow transition hover:-translate-y-2"
              >
                <Icon className="mb-5 text-cyan-400" size={38} />
                <p className="text-slate-400">{item.title}</p>
                <h3 className="mt-3 text-4xl font-black">{item.value}</h3>
              </div>
            );
          })}
        </div>

        <div className="mt-8 rounded-3xl border border-cyan-400/20 bg-white/5 p-7">
          <p className="text-slate-400">Real Uptime Percentage</p>
          <h3 className="mt-3 text-5xl font-black text-green-400">
            {dashboard.uptime_percentage}%
          </h3>
        </div>
      </div>
    </section>
  );
}