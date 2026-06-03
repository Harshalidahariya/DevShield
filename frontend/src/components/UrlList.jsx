import { useEffect, useState } from "react";
import { CheckCircle, XCircle, Clock } from "lucide-react";
import { api } from "../api";

export default function UrlList() {
  const [urls, setUrls] = useState([]);

  useEffect(() => {
    const fetchUrls = async () => {
      try {
        const res = await api.get("/api/urls");
        setUrls(res.data);
      } catch (error) {
        console.error("URL list fetch error:", error);
      }
    };

    fetchUrls();
    const interval = setInterval(fetchUrls, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="px-6 py-20">
      <div className="mx-auto max-w-7xl">
        <h2 className="mb-10 text-4xl font-black">Monitored URLs</h2>

        <div className="grid gap-5">
          {urls.map((item) => {
            const isPending = item.is_up === null;
            const Icon = isPending ? Clock : item.is_up ? CheckCircle : XCircle;

            return (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-cyan-400/20 bg-white/5 p-5 md:flex-row md:items-center md:justify-between"
              >
                <div>
                  <h3 className="text-xl font-bold">{item.name}</h3>
                  <p className="text-slate-400">{item.url}</p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <Icon
                    className={
                      isPending
                        ? "text-yellow-400"
                        : item.is_up
                        ? "text-green-400"
                        : "text-red-400"
                    }
                  />

                  <span className="rounded-full bg-cyan-400/10 px-4 py-2 text-sm text-cyan-300">
                    Status: {item.latest_status ?? "Pending"}
                  </span>

                  <span className="rounded-full bg-cyan-400/10 px-4 py-2 text-sm text-cyan-300">
                    Latency: {item.latest_latency_ms ?? 0}ms
                  </span>

                  <span
                    className={
                      isPending
                        ? "text-yellow-400"
                        : item.is_up
                        ? "text-green-400"
                        : "text-red-400"
                    }
                  >
                    {isPending ? "PENDING" : item.is_up ? "UP" : "DOWN"}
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