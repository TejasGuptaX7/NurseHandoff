import { useNavigate } from 'react-router-dom'
import { LogOut, LogIn } from 'lucide-react'

export default function RoleSelect() {
  const nav = useNavigate()

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-6">
      <div className="text-center mb-10 animate-fade-up">
        <div className="w-16 h-16 bg-navy-800 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
          <span className="text-2xl font-bold text-white">NH</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-800">NurseHandoff</h1>
        <p className="text-sm text-slate-400 mt-1">Shift documentation assistant</p>
      </div>

      <div className="w-full max-w-sm space-y-3">
        <button onClick={() => nav('/out')}
          className="w-full bg-navy-800 text-white rounded-2xl p-5 flex items-center gap-4 active:scale-[0.98] transition-all shadow-md hover:bg-navy-900 animate-fade-up"
          style={{ animationDelay: '100ms' }}>
          <div className="w-12 h-12 bg-navy-600 rounded-xl flex items-center justify-center shrink-0">
            <LogOut size={22} />
          </div>
          <div className="text-left">
            <p className="font-bold text-sm">I'm ending my shift</p>
            <p className="text-[11px] text-navy-200 mt-0.5">Record handoffs for your patients</p>
          </div>
        </button>

        <button onClick={() => nav('/in')}
          className="w-full bg-mint-500 text-white rounded-2xl p-5 flex items-center gap-4 active:scale-[0.98] transition-all shadow-md hover:bg-mint-400 animate-fade-up"
          style={{ animationDelay: '200ms' }}>
          <div className="w-12 h-12 bg-mint-400 rounded-xl flex items-center justify-center shrink-0">
            <LogIn size={22} />
          </div>
          <div className="text-left">
            <p className="font-bold text-sm">I'm starting my shift</p>
            <p className="text-[11px] text-white/70 mt-0.5">Review handoffs and ask questions</p>
          </div>
        </button>
      </div>
    </div>
  )
}