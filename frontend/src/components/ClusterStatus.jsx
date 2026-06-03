export default function ClusterStatus() {
  const data = [
    { label: 'Pods Running', value: '42' },
    { label: 'CPU Usage', value: '62%' },
    { label: 'Memory Usage', value: '71%' },
    { label: 'Replica Count', value: '5' },
  ]

  return (
    <section id="tenants" className="px-6 py-20">
      <div className="mx-auto max-w-7xl rounded-3xl border border-cyan-400/20 bg-white/5 p-8 backdrop-blur-xl glow">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-4xl font-black">Live Cluster Status</h2>
            <p className="mt-3 text-slate-400">
              Real-time Kubernetes workload visibility
            </p>
          </div>

          <span className="w-fit rounded-full bg-green-400/10 px-5 py-2 text-green-400">
            Cluster Healthy
          </span>
        </div>

        <div className="grid gap-6 md:grid-cols-4">
          {data.map((item, index) => (
            <div key={index} className="rounded-2xl border border-cyan-400/20 bg-slate-950/70 p-6">
              <p className="text-slate-400">{item.label}</p>
              <h3 className="mt-3 text-4xl font-black text-cyan-400">{item.value}</h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}