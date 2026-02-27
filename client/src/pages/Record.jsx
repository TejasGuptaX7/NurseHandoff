import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { Mic, MicOff, Square, Send, Loader2, ChevronDown } from 'lucide-react'

export default function Record() {
  const { patientId } = useParams()
  const nav = useNavigate()
  const [patients, setPatients] = useState([])
  const [selectedPatient, setSelectedPatient] = useState(patientId || '')
  const [nurseName, setNurseName] = useState('')
  const [shift, setShift] = useState('day')
  const [transcript, setTranscript] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [showPicker, setShowPicker] = useState(false)
  const recognitionRef = useRef(null)

  useEffect(() => { api.getPatients().then(setPatients) }, [])

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) return
    const recognition = new SR()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'

    recognition.onresult = (e) => {
      let final = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript + ' '
      }
      if (final) setTranscript(prev => prev + final)
    }

    recognition.onerror = (e) => { console.error(e); setIsRecording(false) }
    recognition.onend = () => { if (isRecording) recognition.start() }
    recognitionRef.current = recognition
  }, [isRecording])

  const toggleRecord = () => {
    if (isRecording) {
      recognitionRef.current?.stop()
      setIsRecording(false)
    } else {
      setTranscript('')
      recognitionRef.current?.start()
      setIsRecording(true)
    }
  }

  const handleSubmit = async () => {
    if (!selectedPatient || !transcript.trim() || !nurseName.trim()) return
    setSubmitting(true)
    try {
      const handoff = await api.createHandoff({
        patientId: parseInt(selectedPatient),
        nurseOut: nurseName,
        shift,
        rawTranscript: transcript.trim()
      })
      nav(`/out/handoff/${handoff.id}`)
    } catch (err) {
      console.error(err)
      setSubmitting(false)
    }
  }

  const patient = patients.find(p => p.id === parseInt(selectedPatient))

  return (
    <div className="space-y-4">
      <h2 className="text-base font-bold text-slate-700">Record Handoff</h2>

      <input type="text" placeholder="Your name (e.g. Nurse Johnson)" value={nurseName} onChange={e => setNurseName(e.target.value)}
        className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-navy-400 focus:border-transparent" />

      <div className="flex gap-2">
        <button onClick={() => setShowPicker(!showPicker)}
          className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-left flex items-center justify-between">
          <span className={selectedPatient ? 'text-slate-800' : 'text-slate-400'}>
            {patient ? `${patient.name} - ${patient.room}${patient.bed}` : 'Select patient'}
          </span>
          <ChevronDown size={16} className="text-slate-400" />
        </button>
        <select value={shift} onChange={e => setShift(e.target.value)}
          className="bg-white border border-slate-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-navy-400">
          <option value="day">Day</option>
          <option value="evening">Eve</option>
          <option value="night">Night</option>
        </select>
      </div>

      {showPicker && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden animate-fade-up">
          {patients.map(p => (
            <button key={p.id} onClick={() => { setSelectedPatient(String(p.id)); setShowPicker(false) }}
              className={`w-full text-left px-4 py-3 text-sm border-b border-slate-50 hover:bg-navy-50 transition-colors ${String(p.id) === selectedPatient ? 'bg-navy-50' : ''}`}>
              <span className="font-medium">{p.name}</span>
              <span className="text-slate-400 ml-2">Room {p.room}{p.bed}</span>
            </button>
          ))}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <div className="flex flex-col items-center">
          <button onClick={toggleRecord}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-lg active:scale-95 ${
              isRecording ? 'bg-coral-500 animate-pulse-record' : 'bg-navy-800 hover:bg-navy-900'
            }`}>
            {isRecording ? <MicOff size={28} className="text-white" /> : <Mic size={28} className="text-white" />}
          </button>
          <p className="text-xs text-slate-400 mt-3 font-medium">
            {isRecording ? 'Listening... tap to pause' : 'Tap to start recording'}
          </p>
        </div>

        {(transcript || isRecording) && (
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Transcript</span>
              {isRecording && <span className="flex items-center gap-1 text-[10px] text-coral-500 font-semibold"><span className="w-1.5 h-1.5 bg-coral-500 rounded-full animate-pulse" /> Live</span>}
            </div>
            <textarea value={transcript} onChange={e => setTranscript(e.target.value)}
              className="w-full h-40 bg-slate-50 rounded-xl p-3 text-sm leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-navy-400 border border-slate-100"
              placeholder="Your speech will appear here. You can also type or edit directly..." />
          </div>
        )}
      </div>

      {transcript.trim() && !isRecording && (
        <button onClick={handleSubmit} disabled={submitting || !nurseName.trim() || !selectedPatient}
          className="w-full bg-mint-500 text-white font-semibold text-sm py-3.5 rounded-xl flex items-center justify-center gap-2 active:scale-[0.97] transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:bg-mint-400 shadow-md">
          {submitting ? <><Loader2 size={16} className="animate-spin" /> Generating summary...</> : <><Send size={16} /> Submit Handoff</>}
        </button>
      )}
    </div>
  )
}