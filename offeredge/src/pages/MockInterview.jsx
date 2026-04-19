import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Timer, ChevronRight, ChevronLeft, Mic } from 'lucide-react'
import { usePrep } from '../context/PrepContext'

const FALLBACK_PHASES = [
  {
    phase: 'Warm-up',
    durationMin: 8,
    goals: ['Establish scope and motivation.'],
    questions: [
      'Why this role and why now?',
      'What would a great first 60 days look like for you?',
    ],
  },
  {
    phase: 'Depth',
    durationMin: 20,
    goals: ['Stress-test your strongest proof points.'],
    questions: [
      'Walk me through the hardest technical trade-off you owned.',
      'Where did data or users prove you wrong? What did you change?',
    ],
  },
  {
    phase: 'Behavioral (STAR)',
    durationMin: 15,
    goals: ['Concrete stories with outcomes.'],
    questions: [
      'Tell me about a time you had to deliver with incomplete information.',
      'Describe feedback that stung — and how you acted on it.',
    ],
  },
]

function formatClock(total) {
  const m = String(Math.floor(total / 60)).padStart(2, '0')
  const s = String(total % 60).padStart(2, '0')
  return `${m}:${s}`
}

export default function MockInterview() {
  const { result } = usePrep()
  const phases = useMemo(
    () => (result?.mockInterviewPlan?.length ? result.mockInterviewPlan : FALLBACK_PHASES),
    [result]
  )

  const [phaseIdx, setPhaseIdx] = useState(0)
  const [qIdx, setQIdx] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!running) return undefined
    const id = setInterval(() => setSeconds(t => t + 1), 1000)
    return () => clearInterval(id)
  }, [running])

  const phase = phases[phaseIdx]
  const questions = phase?.questions || []
  const question = questions[qIdx]

  const nextQuestion = () => {
    if (qIdx < questions.length - 1) setQIdx(qIdx + 1)
    else if (phaseIdx < phases.length - 1) {
      setPhaseIdx(phaseIdx + 1)
      setQIdx(0)
    }
  }

  const prevQuestion = () => {
    if (qIdx > 0) setQIdx(qIdx - 1)
    else if (phaseIdx > 0) {
      const prev = phases[phaseIdx - 1]
      setPhaseIdx(phaseIdx - 1)
      setQIdx((prev.questions || []).length - 1)
    }
  }

  const resetSession = () => {
    setPhaseIdx(0)
    setQIdx(0)
    setSeconds(0)
    setRunning(false)
  }

  const atEnd = phaseIdx === phases.length - 1 && qIdx === questions.length - 1

  return (
    <div className="min-h-screen bg-parchment pb-16">
      <div className="bg-navy-900 py-10 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-cream/40 font-body text-xs tracking-widest uppercase mb-2">Structured mock</p>
          <h1 className="font-display text-3xl text-cream mb-2">Timed interview rounds</h1>
          <p className="text-cream/50 font-body text-sm">
            {result?.jobTitle
              ? `Flow aligned to ${result.jobTitle}${result.company ? ` @ ${result.company}` : ''}.`
              : 'Run a prep report first for JD-specific questions — using a generic arc until then.'}
          </p>
          {!result?.mockInterviewPlan?.length && (
            <Link to="/prepare" className="inline-flex mt-4 text-sage-400 text-sm font-body hover:underline">
              Generate role-specific mocks →
            </Link>
          )}
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-8 space-y-6">
        <div className="card p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-navy-900 text-cream flex items-center justify-center">
              <Timer size={22} />
            </div>
            <div>
              <p className="text-xs text-navy-600/50 uppercase tracking-widest font-body">Session clock</p>
              <p className="font-mono text-2xl text-navy-900">{formatClock(seconds)}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setRunning(!running)} className="btn-primary text-sm py-2 px-4">
              {running ? 'Pause' : 'Start'}
            </button>
            <button type="button" onClick={resetSession} className="btn-outline text-sm py-2 px-4">
              Reset
            </button>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <p className="text-xs text-sage-600 font-body uppercase tracking-widest">
                Phase {phaseIdx + 1} / {phases.length}
              </p>
              <h2 className="font-display text-xl text-navy-900">{phase?.phase}</h2>
            </div>
            <span className="text-xs text-navy-600/50 whitespace-nowrap">Target ~{phase?.durationMin} min</span>
          </div>
          {(phase?.goals || []).map((g, i) => (
            <p key={i} className="text-sm text-navy-600/70 font-body mb-4">
              {g}
            </p>
          ))}

          <div className="bg-parchment rounded-2xl p-5 border border-parchment">
            <p className="text-xs text-navy-600/40 uppercase tracking-widest mb-2 flex items-center gap-2">
              <Mic size={14} /> Interviewer prompt
            </p>
            <p className="font-display text-lg text-navy-900 leading-snug">{question}</p>
            <p className="text-xs text-navy-600/40 font-body mt-4">
              Answer out loud. Aim for 90–150 seconds, then self-score clarity and proof on a 1–5 scale.
            </p>
          </div>

          <div className="flex justify-between mt-6">
            <button
              type="button"
              onClick={prevQuestion}
              disabled={phaseIdx === 0 && qIdx === 0}
              className="btn-outline text-sm py-2 px-4 disabled:opacity-40"
            >
              <ChevronLeft size={16} /> Previous
            </button>
            {atEnd ? (
              <Link to="/results" className="btn-primary bg-sage-400 text-navy-900 text-sm py-2 px-4">
                Back to report
              </Link>
            ) : (
              <button type="button" onClick={nextQuestion} className="btn-primary text-sm py-2 px-4">
                Next <ChevronRight size={16} />
              </button>
            )}
          </div>
        </div>

        <div className="text-center text-xs text-navy-600/40 font-body">
          Tip: record one full pass; note filler words and missing metrics between attempts.
        </div>
      </div>
    </div>
  )
}
