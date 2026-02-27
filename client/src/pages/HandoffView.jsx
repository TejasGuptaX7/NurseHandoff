import { useState, useEffect, useRef } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../api'
import ReactMarkdown from 'react-markdown'
import { MessageCircle, Send, Loader2, User, AlertTriangle, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react'

export default function HandoffView({ role = "outgoing" }) {
    const { id } = useParams()
  const [handoff, setHandoff] = useState(null)
  const [loading, setLoading] = useState(true)
  const [question, setQuestion] = useState('')
  const [asking, setAsking] = useState(false)
  const [qas, setQas] = useState([])
  const [showTranscript, setShowTranscript] = useState(false)
  const [acked, setAcked] = useState(false)
  const chatEndRef = useRef(null)

  useEffect(() => {
    api.getHandoff(id).then(h => { setHandoff(h); setQas(h.qaPairs || []); setLoading(false); setAcked(h.status === 'acknowledged') })
  }, [id])

  const handleAsk = async () => {
    if (!question.trim() || asking) return
    setAsking(true)
    const q = question
    setQuestion('')
    try {
      const qa = await api.askQuestion(id, q)
      setQas(prev => [...prev, qa])
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    } catch (err) { console.error(err) }
    setAsking(false)
  }

  const handleAck = async () => {
    const name = prompt('Enter your name to acknowledge this handoff:')
    if (!name) return
    await api.ackHandoff(id, name)
    setAcked(true)
  }

  if (loading) return <div className="space-y-3"><div className="skeleton h-12 w-2/3" /><div className="skeleton h-64 w-full" /><div className="skeleton h-32 w-full" /></div>

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-navy-50 flex items-center justify-center shrink-0">
            <User size={18} className="text-navy-600" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-sm">{handoff.patient?.name}</p>
            <p className="text-xs text-slate-400">Room {handoff.patient?.room}{handoff.patient?.bed} &middot; {handoff.patient?.age}yo &middot; {handoff.patient?.physician}</p>
            <p className="text-xs text-slate-500 mt-1">{handoff.patient?.diagnosis}</p>
            {handoff.patient?.allergies && handoff.patient?.allergies !== 'None known' && (
              <p className="text-xs text-amber-500 flex items-center gap-1 mt-1.5">
                <AlertTriangle size={11} /> {handoff.patient?.allergies}
              </p>
            )}
          </div>
          <div className="text-right">
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${acked ? 'bg-mint-100 text-mint-500' : 'bg-amber-100 text-amber-500'}`}>
              {acked ? 'Acknowledged' : 'Pending'}
            </span>
            <p className="text-[10px] text-slate-400 mt-1">{handoff.shift} shift</p>
            <p className="text-[10px] text-slate-400">by {handoff.nurseOut}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
        <h3 className="text-xs font-bold text-navy-600 uppercase tracking-wider mb-3">AI Handoff Summary</h3>
        <div className="prose prose-sm prose-slate max-w-none text-[13px] leading-relaxed
          prose-headings:text-navy-800 prose-headings:text-sm prose-headings:font-bold prose-headings:mt-4 prose-headings:mb-1.5
          prose-p:my-1 prose-ul:my-1 prose-li:my-0">
          <ReactMarkdown>{handoff.summary}</ReactMarkdown>
        </div>
      </div>

      <button onClick={() => setShowTranscript(!showTranscript)}
        className="w-full bg-white rounded-2xl px-4 py-3 border border-slate-100 shadow-sm flex items-center justify-between text-xs font-semibold text-slate-500">
        <span>Original Transcript</span>
        {showTranscript ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>
      {showTranscript && (
        <div className="bg-slate-50 rounded-xl p-4 text-xs text-slate-600 leading-relaxed border border-slate-100 font-mono animate-fade-up">
          {handoff.rawTranscript}
        </div>
      )}

        {!acked && role === "incoming" && (
        <button onClick={handleAck}
          className="w-full bg-mint-500 text-white font-semibold text-sm py-3 rounded-xl flex items-center justify-center gap-2 active:scale-[0.97] transition-all hover:bg-mint-400 shadow-md">
          <CheckCircle2 size={16} /> Acknowledge Handoff
        </button>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-50">
          <h3 className="text-xs font-bold text-navy-600 uppercase tracking-wider flex items-center gap-1.5">
            <MessageCircle size={13} /> Ask About This Handoff
          </h3>
        </div>

        {qas.length > 0 && (
          <div className="px-4 py-3 space-y-3 max-h-80 overflow-y-auto">
            {qas.map((qa, i) => (
              <div key={qa.id || i} className="space-y-2 animate-fade-up" style={{ animationDelay: `${i * 50}ms` }}>
                <div className="flex justify-end">
                  <div className="bg-navy-800 text-white text-xs px-3 py-2 rounded-2xl rounded-br-md max-w-[85%]">
                    {qa.question}
                  </div>
                </div>
                <div className="flex justify-start">
                  <div className="bg-slate-100 text-slate-700 text-xs px-3 py-2 rounded-2xl rounded-bl-md max-w-[85%] leading-relaxed">
                    {qa.answer}
                  </div>
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
        )}

        <div className="p-3 border-t border-slate-50">
          <div className="flex gap-2">
            <input type="text" value={question} onChange={e => setQuestion(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAsk()}
              placeholder="e.g. When was the last pain med given?"
              className="flex-1 bg-slate-50 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-navy-400 border border-slate-100" />
            <button onClick={handleAsk} disabled={asking || !question.trim()}
              className="bg-navy-800 text-white w-10 h-10 rounded-xl flex items-center justify-center shrink-0 active:scale-95 transition-transform disabled:opacity-40">
              {asking ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}