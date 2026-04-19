import { useNavigate, Link } from 'react-router-dom'
import { usePrep } from '../context/PrepContext'
import {
  RefreshCw,
  CheckCircle2,
  Target,
  ListChecks,
  Sparkles,
  BarChart3,
  MessageSquare,
  ChevronRight,
} from 'lucide-react'
import { useState } from 'react'

function ResumeLine({ text }) {
  const parts = (text || '').split(/\*\*/)
  return (
    <span>
      {parts.map((p, i) => (i % 2 === 1 ? <strong key={i}>{p}</strong> : <span key={i}>{p}</span>))}
    </span>
  )
}

const READINESS_META = {
  STRONG: {
    banner: 'bg-emerald-600 text-white',
    badge: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    title: 'Strong fit signal',
    subtitle: 'Polish proof and rehearsal',
  },
  READY: {
    banner: 'bg-sage-500 text-navy-900',
    badge: 'bg-sage-50 text-navy-900 border-sage-200',
    title: 'Interview-ready',
    subtitle: 'Close specific gaps with mocks',
  },
  NEEDS_FOCUS: {
    banner: 'bg-amber-500 text-navy-900',
    badge: 'bg-amber-50 text-amber-900 border-amber-200',
    title: 'Needs focused prep',
    subtitle: 'Study plan + targeted stories',
  },
  GAP_HEAVY: {
    banner: 'bg-navy-900 text-cream',
    badge: 'bg-red-50 text-red-800 border-red-200',
    title: 'Heavy JD gaps',
    subtitle: 'Narrow scope or build depth first',
  },
}

export default function Results() {
  const { result } = usePrep()
  const navigate = useNavigate()
  const [checked, setChecked] = useState({})

  if (!result) {
    return (
      <div className="min-h-screen bg-parchment flex items-center justify-center text-center px-4">
        <div>
          <p className="font-display text-2xl text-navy-900 mb-4">No prep run yet</p>
          <Link to="/prepare" className="btn-primary">
            Start with a job description
          </Link>
        </div>
      </div>
    )
  }

  const meta = READINESS_META[result.category] || READINESS_META.READY
  const toggleCheck = i => setChecked(prev => ({ ...prev, [i]: !prev[i] }))
  const gaps = result.skillGaps || { matched: [], missing: [], resumeSkills: [] }

  return (
    <div className="min-h-screen bg-parchment pb-16">
      <div className={`${meta.banner} py-10 px-4 text-center shadow-lg`}>
        <p className="font-body text-xs uppercase tracking-widest opacity-80 mb-2">Readiness snapshot</p>
        <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight">{meta.title}</h1>
        <p className="font-body text-sm md:text-base opacity-90 mt-2">{meta.subtitle}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-body">
            <BarChart3 size={16} />
            Score {result.score}/100
          </span>
          {(result.jobTitle || result.company) && (
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-body">
              <Target size={16} />
              {result.jobTitle}
              {result.company ? ` · ${result.company}` : ''}
            </span>
          )}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 pt-8 space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-body font-medium ${meta.badge}`}>
            <Sparkles size={14} />
            JD-grounded analysis
          </div>
          <button type="button" onClick={() => navigate('/prepare')} className="btn-outline text-xs py-1.5 px-3">
            <RefreshCw size={12} /> New target role
          </button>
        </div>

        {result.criticalGaps?.length > 0 && (
          <div className="card p-5 border-l-4 border-amber-500 bg-white">
            <h2 className="font-display text-lg text-navy-900 font-bold mb-2">Priority skill gaps</h2>
            <ul className="space-y-2">
              {result.criticalGaps.map((g, i) => (
                <li key={i} className="text-sm text-navy-700 font-body flex gap-2">
                  <span className="text-amber-500">•</span> {g}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="card p-5 bg-white border border-navy-100">
          <h2 className="font-display text-lg font-bold text-navy-900 mb-2 flex items-center gap-2">
            <MessageSquare size={18} className="text-sage-500" />
            Role-specific read
          </h2>
          <p className="font-body text-sm text-navy-700 leading-relaxed">{result.explanation}</p>
          {result.reasoning && (
            <p className="font-body text-xs text-navy-600/60 mt-3 border-t border-parchment pt-3">{result.reasoning}</p>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="card p-5 bg-white">
            <h3 className="font-display text-base text-navy-900 font-bold mb-3">JD vs your signals</h3>
            <p className="text-xs text-navy-600/50 uppercase tracking-widest mb-2">Matched</p>
            <div className="flex flex-wrap gap-1.5 mb-4">
              {(gaps.matched || []).length ? (
                gaps.matched.map(s => (
                  <span key={s} className="text-xs bg-sage-100 text-navy-800 px-2 py-1 rounded-full font-body">
                    {s}
                  </span>
                ))
              ) : (
                <span className="text-xs text-navy-600/40 font-body">Add skills to improve matching.</span>
              )}
            </div>
            <p className="text-xs text-navy-600/50 uppercase tracking-widest mb-2">Missing in materials</p>
            <div className="flex flex-wrap gap-1.5">
              {(gaps.missing || []).length ? (
                gaps.missing.map(s => (
                  <span key={s} className="text-xs bg-amber-50 text-amber-900 px-2 py-1 rounded-full font-body">
                    {s}
                  </span>
                ))
              ) : (
                <span className="text-xs text-navy-600/40 font-body">No obvious token gaps — still drill depth.</span>
              )}
            </div>
          </div>

          <div className="card p-5 bg-white">
            <h3 className="font-display text-base text-navy-900 font-bold mb-3">Score mix</h3>
            <ul className="space-y-2">
              {(result.scoreBreakdown || []).map((row, i) => (
                <li key={i} className="flex justify-between text-sm font-body text-navy-700">
                  <span>{row.label}</span>
                  <span className="font-mono text-navy-900">{row.points > 0 ? '+' : ''}{row.points}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="card p-5 bg-white">
          <h2 className="font-display text-lg text-navy-900 font-bold mb-3">Resume feedback (this role)</h2>
          <ul className="space-y-3">
            {(result.resumeFeedback || []).map((line, i) => (
              <li key={i} className="flex gap-3 text-sm text-navy-700 font-body leading-relaxed">
                <span className="w-6 h-6 rounded-full bg-navy-900 text-cream text-xs flex items-center justify-center flex-shrink-0">
                  {i + 1}
                </span>
                <ResumeLine text={line} />
              </li>
            ))}
          </ul>
        </div>

        <div className="card p-5 bg-gradient-to-br from-navy-900 to-navy-800 text-cream">
          <h2 className="font-display text-lg font-bold mb-2 flex items-center gap-2">
            <Sparkles size={18} className="text-sage-400" />
            STAR story coach
          </h2>
          <p className="font-body text-sm text-cream/70 mb-4">{result.starCoach?.prompt}</p>
          <div className="grid sm:grid-cols-2 gap-3 text-sm font-body">
            {['situation', 'task', 'action', 'result'].map(key => (
              <div key={key} className="bg-white/5 rounded-xl p-3 border border-white/10">
                <p className="text-sage-400 text-xs uppercase tracking-widest mb-1">{key}</p>
                <p className="text-cream/90 leading-relaxed">{result.starCoach?.[key]}</p>
              </div>
            ))}
          </div>
          {result.starCoach?.exampleSkeleton && (
            <div className="mt-4 text-xs text-cream/50 font-mono space-y-1 border-t border-white/10 pt-4">
              {result.starCoach.exampleSkeleton.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          )}
        </div>

        <div className="card p-5 bg-white">
          <h2 className="font-display text-lg text-navy-900 font-bold mb-4">Structured mock interview</h2>
          <p className="text-sm text-navy-600/70 font-body mb-4">
            Phases tuned to your JD. Run them timed on the Mock Interview page.
          </p>
          <div className="space-y-4">
            {(result.mockInterviewPlan || []).map((phase, i) => (
              <div key={i} className="border border-parchment rounded-xl p-4">
                <div className="flex justify-between items-start gap-2 mb-2">
                  <h3 className="font-body font-semibold text-navy-900">{phase.phase}</h3>
                  <span className="text-xs text-navy-600/50 whitespace-nowrap">~{phase.durationMin} min</span>
                </div>
                {(phase.goals || []).map((g, j) => (
                  <p key={j} className="text-xs text-navy-600/60 font-body mb-2">
                    {g}
                  </p>
                ))}
                <ul className="space-y-2">
                  {(phase.questions || []).map((q, k) => (
                    <li key={k} className="text-sm text-navy-700 font-body flex gap-2">
                      <ChevronRight size={14} className="text-sage-500 flex-shrink-0 mt-0.5" />
                      {q}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <Link
            to="/mock"
            className="btn-primary w-full justify-center mt-5 bg-sage-400 text-navy-900 hover:bg-sage-500"
          >
            Open timed mock flow
          </Link>
        </div>

        <div className="card p-5 bg-white">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg text-navy-900 font-bold">Interview checklist</h2>
            <span className="text-[10px] uppercase tracking-widest text-navy-400 font-bold">Tap to track</span>
          </div>
          <ul className="space-y-2.5">
            {(result.interviewChecklist || []).map((q, i) => (
              <li
                key={i}
                onClick={() => toggleCheck(i)}
                className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-all border
                  ${checked[i] ? 'bg-sage-50 border-sage-200' : 'bg-parchment/30 border-transparent hover:border-navy-100'}`}
              >
                <div
                  className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 mt-0.5 transition-all
                  ${checked[i] ? 'bg-sage-400 text-navy-900' : 'border border-navy-900/20 bg-white'}`}
                >
                  {checked[i] && <CheckCircle2 size={14} />}
                </div>
                <p
                  className={`font-body text-sm leading-relaxed transition-colors
                  ${checked[i] ? 'text-navy-400 line-through' : 'text-navy-700 font-medium'}`}
                >
                  {q.replace(/^→\s*/, '')}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="card p-5 bg-white">
          <h2 className="font-display text-lg text-navy-900 font-bold mb-3 flex items-center gap-2">
            <ListChecks size={18} className="text-sage-500" />
            This week’s prep actions
          </h2>
          <ol className="space-y-2 list-decimal list-inside text-sm text-navy-700 font-body">
            {(result.prepActions || []).map((a, i) => (
              <li key={i} className="leading-relaxed pl-1">
                {a}
              </li>
            ))}
          </ol>
        </div>

        <div className="flex gap-3 flex-wrap">
          <Link to="/dashboard" className="btn-primary flex-1 justify-center py-3">
            View performance dashboard
          </Link>
          <button type="button" onClick={() => window.print()} className="btn-outline flex-1 justify-center py-3">
            Export / print
          </button>
        </div>

        <div className="bg-navy-900 text-white/60 rounded-2xl p-6 text-[10px] font-body leading-relaxed text-center uppercase tracking-wider">
          <p className="mb-2 text-white/90 font-bold">Disclaimer</p>
          OfferEdge produces practice guidance from the text you supply. It does not evaluate candidates for employers
          and is not a substitute for human coaches or company-specific insider knowledge.
        </div>
      </div>
    </div>
  )
}
