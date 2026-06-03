import Navbar from './components/Navbar'
import Hero from './components/Hero'
import AddUrlForm from "./components/AddUrlForm";
import Stats from './components/Stats'
import Charts from './components/Charts'
import ClusterStatus from './components/ClusterStatus'
import UrlList from "./components/UrlList";
import Alerts from './components/Alerts'
import Footer from './components/Footer'

export default function App() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <Navbar />
      <Hero />
      <Stats />
      <AddUrlForm />
      <UrlList />
      <Charts />
      <ClusterStatus />
      <Alerts />
      <Footer />
    </main>
  )
}