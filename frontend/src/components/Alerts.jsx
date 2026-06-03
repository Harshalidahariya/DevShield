import { useEffect, useState } from "react";
import { CheckCircle, XCircle } from "lucide-react";
import { api } from "../api";

export default function Alerts() {
  const [checks, setChecks] = useState([]);
  const [urls, setUrls] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const urlsRes = await api.get("/api/urls");
        const checksRes = await api.get("/api/health-checks");

        setUrls(urlsRes.data);
        setChecks(checksRes.data.slice(0, 10));
      } catch (error) {
        console.error("Alerts fetch error:", error);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const getUrlName = (urlId) => {
    const found = urls.find((u) => u.id === urlId);
    return found ? `${found.name} - ${found.url}` : `URL ID: ${urlId}`;
  };

  return (
    <section id="alerts" className="px-6 py-20">
      <div className="mx-auto max-w-7xl">
        <h2 className="mb-10 text-4xl font-black">Live URL Health Reports</h2>

        <div className="grid gap-5">
          {checks.map((check) => {
            const Icon = check.is_up ? CheckCircle : XCircle;

            return (
              <div
                key={check.id}
                className="flex flex-col gap-4 rounded-2xl border border-cyan-400/20 bg-white/5 p-5 md:flex-row md:items-center md:justify-between"
              >
                <div className="flex items-center gap-4">
                  <Icon className={check.is_up ? "text-green-400" : "text-red-400"} />
                  <span>{getUrlName(check.url_id)}</span>
                </div>

                <div className="flex flex-wrap gap-4">
                  <span className="rounded-full bg-cyan-400/10 px-4 py-2 text-sm text-cyan-300">
                    Status: {check.status_code}
                  </span>

                  <span className="rounded-full bg-cyan-400/10 px-4 py-2 text-sm text-cyan-300">
                    Latency: {check.latency_ms}ms
                  </span>

                  <span className={check.is_up ? "text-green-400" : "text-red-400"}>
                    {check.is_up ? "UP" : "DOWN"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}