import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  Bar,
  BarChart,
} from "recharts";
import { api } from "../api";

export default function Charts() {
  const [checks, setChecks] = useState([]);

  useEffect(() => {
    const fetchChecks = async () => {
      try {
        const res = await api.get("/api/health-checks");

        const formatted = res.data
          .slice(0, 20)
          .reverse()
          .map((item, index) => ({
            name: `Check ${index + 1}`,
            latency: item.latency_ms,
            uptime: item.is_up ? 100 : 0,
            errors: item.is_up ? 0 : 1,
          }));

        setChecks(formatted);
      } catch (error) {
        console.error("Charts fetch error:", error);
      }
    };

    fetchChecks();
    const interval = setInterval(fetchChecks, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section id="monitoring" className="px-6 py-20">
      <div className="mx-auto max-w-7xl">
        <h2 className="mb-10 text-4xl font-black">Live Monitoring Analytics</h2>

        <div className="grid gap-8 lg:grid-cols-2">
          <ChartCard title="Real Uptime History">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={checks}>
                <XAxis dataKey="name" stroke="#94a3b8" />
                <Tooltip />
                <Line type="monotone" dataKey="uptime" stroke="#22d3ee" strokeWidth={4} />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Real Latency History">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={checks}>
                <XAxis dataKey="name" stroke="#94a3b8" />
                <Tooltip />
                <Area type="monotone" dataKey="latency" stroke="#38bdf8" fill="#0ea5e9" />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Real Error Count">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={checks}>
                <XAxis dataKey="name" stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="errors" fill="#f97316" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </div>
    </section>
  );
}

function ChartCard({ title, children }) {
  return (
    <div className="rounded-3xl border border-cyan-400/20 bg-white/5 p-7 backdrop-blur-xl">
      <h3 className="mb-6 text-2xl font-bold">{title}</h3>
      {children}
    </div>
  );
}