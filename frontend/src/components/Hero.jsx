import { motion } from 'framer-motion'
import { Activity, Cloud, Database, Server } from 'lucide-react'

export default function Hero() {
  return (
    <section className="relative min-h-screen overflow-hidden grid-bg px-6 pt-32">
      <div className="absolute left-10 top-20 h-80 w-80 rounded-full bg-cyan-500/20 blur-3xl" />
      <div className="absolute bottom-10 right-10 h-96 w-96 rounded-full bg-blue-700/20 blur-3xl" />

      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9 }}
        >
          <p className="mb-5 inline-block rounded-full border border-cyan-400/30 bg-cyan-400/10 px-5 py-2 text-sm text-cyan-300">
            Kubernetes Native URL Monitoring SaaS
          </p>

          <h1 className="text-5xl font-black leading-tight md:text-7xl">
            Self-Healing Kubernetes
            <span className="block text-cyan-400">Monitoring Platform</span>
          </h1>

          <p className="mt-6 max-w-xl text-xl text-slate-400">
            Secure. Observable. Multi-Tenant.
          </p>

          <div className="mt-10 flex flex-wrap gap-5">
            <a href="#dashboard">
              <button className="rounded-2xl bg-cyan-400 px-7 py-4 font-bold text-slate-950 glow hover:bg-cyan-300">
                Launch Dashboard
              </button>
            </a>

            <a href="#monitoring">
              <button className="rounded-2xl border border-cyan-400/30 px-7 py-4 font-bold text-cyan-300 hover:bg-cyan-400/10">
                View Live Metrics
              </button>
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1 }}
          className="relative"
        >
          <div className="rounded-3xl border border-cyan-400/20 bg-white/5 p-6 backdrop-blur-xl glow">
            <div className="mb-6 flex items-center gap-3">
              <span className="h-3 w-3 rounded-full bg-red-400" />
              <span className="h-3 w-3 rounded-full bg-yellow-400" />
              <span className="h-3 w-3 rounded-full bg-green-400" />
            </div>

            <div className="grid gap-4">
              {[
                { icon: Server, title: 'frontend-pod', status: 'Running' },
                { icon: Cloud, title: 'api-pod', status: 'Running' },
                { icon: Database, title: 'postgres-0', status: 'Running' },
                { icon: Activity, title: 'checker-worker', status: 'Running' },
              ].map((item, index) => {
                const Icon = item.icon
                return (
                  <motion.div
                    key={index}
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 2, repeat: Infinity, delay: index * 0.2 }}
                    className="flex items-center justify-between rounded-2xl border border-cyan-400/20 bg-slate-900/80 p-4"
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="text-cyan-400" />
                      <span>{item.title}</span>
                    </div>
                    <span className="rounded-full bg-green-400/10 px-3 py-1 text-sm text-green-400">
                      {item.status}
                    </span>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}