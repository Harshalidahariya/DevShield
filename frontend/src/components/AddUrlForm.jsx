import { useState } from "react";
import { api } from "../api";

export default function AddUrlForm() {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [message, setMessage] = useState("");

  const addUrl = async (e) => {
    e.preventDefault();

    try {
      let finalUrl = url.trim();

      if (!finalUrl.startsWith("http://") && !finalUrl.startsWith("https://")) {
        finalUrl = "https://" + finalUrl;
      }

      await api.post("/api/urls", {
        name,
        url: finalUrl,
      });

      setMessage("URL added successfully. Checker will scan it soon.");
      setName("");
      setUrl("");
    } catch (error) {
      console.error(error);
      setMessage("Failed to add URL.");
    }
  };

  return (
    <section className="px-6 py-20">
      <div className="mx-auto max-w-4xl rounded-3xl border border-cyan-400/20 bg-white/5 p-8 backdrop-blur-xl">
        <h2 className="mb-6 text-3xl font-black">Add Website URL</h2>

        <form onSubmit={addUrl} className="grid gap-5">
          <input
            className="rounded-xl border border-cyan-400/20 bg-slate-900 px-5 py-4 text-white outline-none"
            placeholder="Website name e.g. Google"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            className="rounded-xl border border-cyan-400/20 bg-slate-900 px-5 py-4 text-white outline-none"
            placeholder="URL e.g. google.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
          />

          <button className="rounded-xl bg-cyan-400 px-6 py-4 font-bold text-slate-950">
            Add URL to Monitor
          </button>
        </form>

        {message && <p className="mt-5 text-cyan-300">{message}</p>}
      </div>
    </section>
  );
}