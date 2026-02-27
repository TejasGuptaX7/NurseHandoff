import { BrowserRouter, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { Mic, ClipboardList, LogOut, LogIn, ChevronRight, MessageCircle } from 'lucide-react'
import { api } from './api'
import Dashboard from './pages/Dashboard'
import Record from './pages/Record'
import HandoffView from './pages/HandoffView'
import RoleSelect from './pages/RoleSelect'

function OutgoingNav() {
  const loc = useLocation()
  const links = [
    { to: '/out', icon: ClipboardList, label: 'Patients' },
    { to: '/out/record', icon: Mic, label: 'Record' },
  ]
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-50">
      <div className="flex justify-around items-center max-w-lg mx-auto h-16">
        {links.map(l => {
          const active = loc.pathname === l.to
          return (
            <Link key={l.to} to={l.to} className={`flex flex-col items-center gap-0.5 px-4 py-1 rounded-xl transition-all ${active ? 'text-navy-600' : 'text-slate-400'}`}>
              <l.icon size={22} strokeWidth={active ? 2.5 : 1.8} />
              <span className="text-[10px] font-semibold tracking-wide">{l.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

function IncomingNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-50">
      <div className="flex justify-around items-center max-w-lg mx-auto h-16">
        <Link to="/in" className="flex flex-col items-center gap-0.5 px-4 py-1 rounded-xl text-mint-500">
          <ClipboardList size={22} strokeWidth={2.5} />
          <span className="text-[10px] font-semibold tracking-wide">Handoffs</span>
        </Link>
      </div>
    </nav>
  )
}

function IncomingList() {
  const [handoffs, setHandoffs] = useState([])
  const [loading, setLoading] = useState(true)
  const nav = useNavigate()

  useEffect(() => { api.getHandoffs().then(h => { setHandoffs(h); setLoading(false) }) }, [])

  if (loading) return <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="skeleton h-20 w-full" />)}</div>

  if (handoffs.length === 0) {
    return (
      <div className="text-center mt-16">
        <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
          <MessageCircle size={24} className="text-slate-300" />
        </div>
        <p className="text-sm font-semibold text-slate-500">No handoffs waiting</p>
        <p className="text-xs text-slate-400 mt-1">Handoffs will appear here once the outgoing nurse records them</p>
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-base font-bold text-slate-700 mb-1">Incoming Handoffs</h2>
      <p className="text-xs text-slate-400 mb-4">Tap to review the AI summary and ask questions</p>
      <div className="space-y-2.5">
        {handoffs.map((h, idx) => (
          <button key={h.id} onClick={() => nav(`/in/handoff/${h.id}`)}
            className="w-full text-left animate-fade-up bg-white rounded-2xl p-4 border border-slate-100 shadow-sm active:scale-[0.98] transition-transform"
            style={{ animationDelay: `${idx * 60}ms` }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-sm">{h.patient?.name}</p>
                <p className="text-xs text-slate-400 mt-0.5">Room {h.patient?.room}{h.patient?.bed} &middot; {h.nurseOut} &middot; {h.shift} shift</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${h.status === 'ready' ? 'bg-amber-100 text-amber-500' : 'bg-mint-100 text-mint-500'}`}>
                  {h.status === 'ready' ? 'Needs review' : 'Done'}
                </span>
                <ChevronRight size={16} className="text-slate-300" />
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RoleSelect />} />
        <Route path="/out/*" element={<OutgoingShell />} />
        <Route path="/in/*" element={<IncomingShell />} />
      </Routes>
    </BrowserRouter>
  )
}

function OutgoingShell() {
  const nav = useNavigate()
  return (
    <div className="pb-20">
      <header className="sticky top-0 bg-navy-800 text-white z-40 px-5 py-4 shadow-lg flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold tracking-tight">NurseHandoff</h1>
          <p className="text-[11px] text-navy-200 font-medium mt-0.5 flex items-center gap-1"><LogOut size={10} /> Ending shift</p>
        </div>
        <button onClick={() => nav('/')} className="text-[11px] text-navy-200 border border-navy-600 px-3 py-1.5 rounded-lg hover:bg-navy-900 transition-colors">Switch role</button>
      </header>
      <main className="max-w-lg mx-auto px-4 py-5">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/record" element={<Record />} />
          <Route path="/record/:patientId" element={<Record />} />
          <Route path="/handoff/:id" element={<HandoffView role="outgoing" />} />
        </Routes>
      </main>
      <OutgoingNav />
    </div>
  )
}

function IncomingShell() {
  const nav = useNavigate()
  return (
    <div className="pb-20">
      <header className="sticky top-0 bg-mint-500 text-white z-40 px-5 py-4 shadow-lg flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold tracking-tight">NurseHandoff</h1>
          <p className="text-[11px] text-white/70 font-medium mt-0.5 flex items-center gap-1"><LogIn size={10} /> Starting shift</p>
        </div>
        <button onClick={() => nav('/')} className="text-[11px] text-white/70 border border-white/30 px-3 py-1.5 rounded-lg hover:bg-mint-400 transition-colors">Switch role</button>
      </header>
      <main className="max-w-lg mx-auto px-4 py-5">
        <Routes>
          <Route path="/" element={<IncomingList />} />
          <Route path="/handoff/:id" element={<HandoffView role="incoming" />} />
        </Routes>
      </main>
      <IncomingNav />
    </div>
  )
}