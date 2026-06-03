import { GitBranch, Shield } from 'lucide-react'

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-cyan-400/20 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-cyan-400/10 p-2 glow">
            <Shield className="text-cyan-400" size={30} />
          </div>
          <h1 className="text-2xl font-black tracking-wide text-white">
            Dev<span className="text-cyan-400">Shield</span>
          </h1>
        </div>

        <div className="hidden items-center gap-8 text-sm text-slate-300 md:flex">
          <a href="#dashboard" className="hover:text-cyan-400">Dashboard</a>
          <a href="#monitoring" className="hover:text-cyan-400">Monitoring</a>
          <a href="#tenants" className="hover:text-cyan-400">Tenants</a>
          <a href="#alerts" className="hover:text-cyan-400">Alerts</a>
        </div>

        <button className="flex items-center gap-2 rounded-xl border border-cyan-400/30 px-4 py-2 text-sm text-cyan-300 hover:bg-cyan-400/10">
          <GitBranch size={18} />
          GitHub
        </button>
      </div>
    </nav>
  )
}