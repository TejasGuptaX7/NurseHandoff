import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import { User, AlertTriangle, Mic } from 'lucide-react'

export default function Dashboard() {
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const nav = useNavigate()

  useEffect(() => { api.getPatients().then(p => { setPatients(p); setLoading(false) }) }, [])

  if (loading) return <div className="space-y-3">{[1,2,3,4].map(i => <div key={i} className="skeleton h-24 w-full" />)}</div>

  return (
    <div>
      <h2 className="text-base font-bold text-slate-700 mb-1">Your Patients</h2>
      <p className="text-xs text-slate-400 mb-4">Tap a patient to start recording handoff</p>
      <div className="space-y-2.5">
        {patients.map((p, idx) => (
          <div key={p.id} className="animate-fade-up bg-white rounded-2xl p-4 border border-slate-100 shadow-sm" style={{ animationDelay: `${idx * 60}ms` }}>
            <div className="flex items-start justify-between">
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-xl bg-navy-50 flex items-center justify-center shrink-0">
                  <User size={18} className="text-navy-600" />
                </div>
                <div>
                  <p className="font-semibold text-sm">{p.name}</p>
                  <p className="text-xs text-slate-400 mt-0.5">Room {p.room}{p.bed} &middot; {p.age}yo &middot; {p.physician}</p>
                  <p className="text-xs text-slate-500 mt-1">{p.diagnosis}</p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${p.codeStatus === 'Full Code' ? 'bg-mint-50 text-mint-500' : 'bg-coral-50 text-coral-500'}`}>
                  {p.codeStatus}
                </span>
                {p.allergies && p.allergies !== 'None known' && (
                  <span className="text-[10px] text-amber-500 flex items-center gap-0.5">
                    <AlertTriangle size={10} /> {p.allergies}
                  </span>
                )}
              </div>
            </div>
            <button onClick={() => nav(`/out/record/${p.id}`)}
              className="mt-3 w-full bg-navy-800 text-white text-xs font-semibold py-2.5 rounded-xl flex items-center justify-center gap-2 active:scale-[0.97] transition-transform hover:bg-navy-900">
              <Mic size={14} /> Record Handoff
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}