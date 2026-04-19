import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, ChevronLeft, Edit2, Send, Briefcase, FileText, CheckSquare } from 'lucide-react'
import { usePrep } from '../context/PrepContext'
import { useAuth } from '../context/AuthContext'
import { apiPrep } from '../api/client'
import { runPrep } from '../data/prepEngine'

const SENIORITY = [
  { value: 'intern', label: 'Intern / new grad' },
  { value: 'mid', label: 'Mid-level' },
  { value: 'senior', label: 'Senior' },
  { value: 'lead', label: 'Lead / staff' },
]

const LOADING_MESSAGES = [
  'Parsing job description signals…',
  'Matching your resume to JD vocabulary…',
  'Building skill gap map…',
  'Drafting mock interview arc…',
]

function skillsToArray(text) {
  return [...new Set(text.split(/[,;\n]+/).map(s => s.trim()).filter(Boolean))].slice(0, 40)
}

function mapApiToResult(data) {
  return {
    category: data.category,
    score: data.risk_score,
    criticalGaps: data.red_flags,
    explanation: data.explanation,
    reasoning: data.clinical_logic,
    resumeFeedback: data.first_aid_steps,
    prepActions: data.prep_actions,
    interviewChecklist: data.interview_checklist,
    mockInterviewPlan: data.mock_interview_plan,
    starCoach: data.star_coach,
    skillGaps: data.skill_gaps,
    scoreBreakdown: data.score_breakdown,
    flatMockQuestions: data.doctor_questions,
    jobTitle: data.job_title || '',
    company: data.company || '',
  }
}

export default function Prepare() {
  const navigate = useNavigate()
  const { setResult, setFormData } = usePrep()
  const { user } = useAuth()

  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [loadMsg, setLoadMsg] = useState(0)

  const [form, setForm] = useState({
    jobTitle: '',
    company: '',
    jdText: '',
    resumeSummary: '',
    skillsText: '',
    yearsExperience: 3,
    seniority: 'mid',
  })

  const skills = skillsToArray(form.skillsText)

  const canNext1 = form.jobTitle.trim().length >= 2
  const canNext2 = form.jdText.trim().length >= 30 && form.resumeSummary.trim().length >= 20

  const submit = async () => {
    setLoading(true)
    for (let i = 0; i < LOADING_MESSAGES.length; i++) {
      setLoadMsg(i)
      await new Promise(r => setTimeout(r, 500))
    }

    const payload = {
      job_title: form.jobTitle.trim(),
      company: form.company.trim() || null,
      jd_text: form.jdText.trim(),
      resume_summary: form.resumeSummary.trim(),
      skills,
      years_experience: Number(form.yearsExperience) || 0,
      seniority: form.seniority,
    }

    const localForm = {
      jobTitle: form.jobTitle.trim(),
      company: form.company.trim(),
      jdText: form.jdText.trim(),
      resumeSummary: form.resumeSummary.trim(),
      skills,
      yearsExperience: Number(form.yearsExperience) || 0,
      seniority: form.seniority,
    }
    setFormData(localForm)

    try {
      let out
      if (user && import.meta.env.VITE_API_URL) {
        const data = await apiPrep(payload)
        out = mapApiToResult({ ...data, job_title: localForm.jobTitle, company: localForm.company })
      } else {
        await new Promise(r => setTimeout(r, 200))
        out = runPrep(localForm)
      }
      setResult(out)
      navigate('/results')
    } catch {
      const out = runPrep(localForm)
      setResult(out)
      navigate('/results')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-parchment flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full border-4 border-navy-900/10 border-t-navy-900 animate-spin mx-auto mb-6" />
          <p className="font-display text-navy-800 font-medium text-lg">{LOADING_MESSAGES[loadMsg]}</p>
          <p className="text-navy-600/50 font-body text-sm mt-2">Role-specific analysis in progress</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-parchment py-10 px-4">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl text-navy-900 mb-1">Target role prep</h1>
          <p className="text-navy-600/50 font-body text-sm">
            Paste a real job description — OfferEdge tailors gaps, resume notes, and mocks to that role only.
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 mb-8">
          {[1, 2, 3].map(n => (
            <div key={n} className="flex items-center gap-3">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-body font-medium transition-all
                ${step === n ? 'bg-navy-900 text-cream scale-110' : step > n ? 'bg-sage-400 text-navy-900' : 'bg-parchment border border-navy-900/20 text-navy-600/40'}`}
              >
                {step > n ? '✓' : n}
              </div>
              {n < 3 && <div className={`w-12 h-px ${step > n ? 'bg-sage-400' : 'bg-navy-900/15'} transition-colors`} />}
            </div>
          ))}
        </div>

        <div className="card p-6">
          {step === 1 && (
            <div className="space-y-5 animate-fade-up">
              <div className="flex items-center gap-2 mb-2">
                <Briefcase size={18} className="text-sage-400" />
                <h2 className="font-display text-xl text-navy-900">Role target</h2>
              </div>

              <div>
                <label className="label">Job title you are interviewing for</label>
                <input
                  type="text"
                  value={form.jobTitle}
                  onChange={e => setForm({ ...form, jobTitle: e.target.value })}
                  placeholder="e.g. Senior Backend Engineer"
                  className="input-field"
                />
              </div>

              <div>
                <label className="label">Company (optional)</label>
                <input
                  type="text"
                  value={form.company}
                  onChange={e => setForm({ ...form, company: e.target.value })}
                  placeholder="e.g. Acme Payments"
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Years of relevant experience</label>
                  <input
                    type="number"
                    min="0"
                    max="40"
                    value={form.yearsExperience}
                    onChange={e => setForm({ ...form, yearsExperience: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label">Level</label>
                  <select
                    value={form.seniority}
                    onChange={e => setForm({ ...form, seniority: e.target.value })}
                    className="input-field"
                  >
                    {SENIORITY.map(o => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5 animate-fade-up">
              <div className="flex items-center gap-2 mb-2">
                <FileText size={18} className="text-sage-400" />
                <h2 className="font-display text-xl text-navy-900">JD & resume signals</h2>
              </div>

              <div>
                <label className="label">
                  Paste the job description <span className="text-ember-500">*</span>
                </label>
                <textarea
                  rows={6}
                  value={form.jdText}
                  onChange={e => setForm({ ...form, jdText: e.target.value })}
                  placeholder="Full posting: responsibilities, requirements, stack, metrics…"
                  className="input-field resize-none"
                />
                <p className="text-right text-xs text-navy-600/30 mt-1 font-body">{form.jdText.length} chars</p>
              </div>

              <div>
                <label className="label">
                  Resume summary / top wins <span className="text-ember-500">*</span>
                </label>
                <textarea
                  rows={5}
                  value={form.resumeSummary}
                  onChange={e => setForm({ ...form, resumeSummary: e.target.value })}
                  placeholder="Paste summary + 3–6 bullets you would put above the fold for this role."
                  className="input-field resize-none"
                />
              </div>

              <div>
                <label className="label">Skills & tools (comma or newline separated)</label>
                <textarea
                  rows={3}
                  value={form.skillsText}
                  onChange={e => setForm({ ...form, skillsText: e.target.value })}
                  placeholder="e.g. TypeScript, PostgreSQL, AWS, system design, stakeholder management"
                  className="input-field resize-none font-mono text-sm"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 animate-fade-up">
              <div className="flex items-center gap-2 mb-2">
                <CheckSquare size={18} className="text-sage-400" />
                <h2 className="font-display text-xl text-navy-900">Review</h2>
              </div>

              {[
                {
                  title: 'Role',
                  step: 1,
                  items: [
                    `Title: ${form.jobTitle}`,
                    `Company: ${form.company || '—'}`,
                    `Level: ${SENIORITY.find(s => s.value === form.seniority)?.label} · ${form.yearsExperience} yrs`,
                  ],
                },
                {
                  title: 'Materials',
                  step: 2,
                  items: [
                    `JD: ${form.jdText.substring(0, 100)}${form.jdText.length > 100 ? '…' : ''}`,
                    `Resume excerpt: ${form.resumeSummary.substring(0, 100)}${form.resumeSummary.length > 100 ? '…' : ''}`,
                    `Skills (${skills.length}): ${skills.slice(0, 8).join(', ')}${skills.length > 8 ? '…' : ''}`,
                  ],
                },
              ].map(section => (
                <div key={section.title} className="bg-parchment rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-body font-semibold text-navy-900 text-sm">{section.title}</h3>
                    <button
                      type="button"
                      onClick={() => setStep(section.step)}
                      className="text-xs text-navy-600/50 hover:text-navy-900 flex items-center gap-1 transition-colors"
                    >
                      <Edit2 size={11} /> Edit
                    </button>
                  </div>
                  <ul className="space-y-1">
                    {section.items.map(item => (
                      <li key={item} className="text-xs text-navy-700/70 font-body">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-amber-800 text-xs font-body">
                OfferEdge gives structured practice support, not hiring decisions. You are responsible for accuracy
                and honesty on your resume and in interviews.
              </div>
            </div>
          )}

          <div className="flex justify-between mt-6 pt-4 border-t border-parchment">
            {step > 1 ? (
              <button type="button" onClick={() => setStep(step - 1)} className="btn-outline text-sm py-2 px-4">
                <ChevronLeft size={16} /> Back
              </button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                disabled={step === 1 ? !canNext1 : !canNext2}
                className="btn-primary disabled:opacity-40 disabled:cursor-not-allowed text-sm py-2 px-5"
              >
                Continue <ChevronRight size={16} />
              </button>
            ) : (
              <button type="button" onClick={submit} className="btn-primary bg-sage-400 text-navy-900 hover:bg-sage-500 text-sm py-2 px-5 gap-2">
                <Send size={15} /> Run role-specific prep
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
