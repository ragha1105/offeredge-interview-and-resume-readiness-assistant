// Client-side prep engine — mirrors backend heuristics for offline / fallback use.

const STOP = new Set([
  'the', 'and', 'for', 'with', 'you', 'will', 'our', 'are', 'this', 'that', 'from', 'your', 'have',
  'has', 'was', 'were', 'been', 'being', 'their', 'they', 'into', 'about', 'such', 'other', 'than',
  'then', 'them', 'these', 'those', 'all', 'any', 'can', 'may', 'not', 'but', 'via', 'using', 'use',
  'work', 'team', 'role', 'job', 'experience', 'years', 'strong', 'ability', 'skills', 'including',
])

function tokenize(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .split(/\s+/)
    .map(t => t.replace(/^\.+|\.+$/g, ''))
    .filter(t => t.length > 2 && !STOP.has(t))
}

function jdKeywords(jdText, limit = 35) {
  const freq = {}
  for (const t of tokenize(jdText)) {
    freq[t] = (freq[t] || 0) + 1
  }
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .map(([w]) => w)
    .slice(0, limit)
}

function normalizeSkill(s) {
  return (s || '').toLowerCase().trim()
}

function matchSkills(candidateSkills, jdText, resumeSummary = '') {
  const jd = jdText.toLowerCase()
  const resume = (resumeSummary || '').toLowerCase()
  const normalized = (candidateSkills || []).map(normalizeSkill).filter(Boolean)
  const matched = []
  for (const s of normalized) {
    if (!s) continue
    if (jd.includes(s) || resume.includes(s) || tokenize(jd).some(t => t === s || t.includes(s) || s.includes(t))) {
      matched.push(s)
    }
  }
  const keywords = jdKeywords(jdText, 45)
  const missingMustHaves = keywords
    .filter(kw => kw.length > 2)
    .filter(kw => {
      const inSkills = normalized.some(sk => sk.includes(kw) || kw.includes(sk))
      const inResume = resume.includes(kw)
      return !inSkills && !inResume
    })
    .slice(0, 12)

  return { matched: [...new Set(matched)], missingMustHaves }
}

function readinessCategory(score) {
  if (score >= 78) return 'STRONG'
  if (score >= 58) return 'READY'
  if (score >= 38) return 'NEEDS_FOCUS'
  return 'GAP_HEAVY'
}

function computeReadiness({ seniority, yearsExperience, jdText, resumeSummary, skills }) {
  const { matched, missingMustHaves } = matchSkills(skills, jdText, resumeSummary)
  const jdLen = Math.min((jdText || '').length / 800, 1)
  const resumeLen = Math.min((resumeSummary || '').length / 400, 1)
  const baseMatch = matched.length * 7
  const gapPenalty = missingMustHaves.length * 6
  const seniorityBoost = { intern: 4, mid: 8, senior: 12, lead: 14 }[seniority] || 6
  const expBoost = Math.min((yearsExperience || 0) * 1.2, 12)
  let score = Math.round(28 + baseMatch - gapPenalty + seniorityBoost * jdLen + expBoost * resumeLen)
  score = Math.max(12, Math.min(96, score))
  return { score, matched, missingMustHaves }
}

function buildResumeFeedback(jobTitle, { matched, missingMustHaves }, resumeSummary) {
  const bullets = []
  bullets.push(
    `Lead with impact for **${jobTitle}**: open your summary with the outcome the role owns (latency, revenue, reliability, team throughput).`
  )
  if (matched.length) {
    bullets.push(
      `Surface matched strengths early: ${matched.slice(0, 5).join(', ')} — tie each to a metric or scope (users, $, %, time).`
    )
  } else {
    bullets.push('Add a compact “Core stack” line near the top that mirrors the JD vocabulary without keyword stuffing.')
  }
  if (missingMustHaves.length) {
    bullets.push(
      `Close JD-visible gaps: weave honest exposure to ${missingMustHaves.slice(0, 4).join(', ')} into relevant bullets or a “Learning / exposure” line.`
    )
  }
  if ((resumeSummary || '').length < 120) {
    bullets.push('Expand role bullets with context → action → result; aim for 3–4 quantified wins per recent role.')
  }
  bullets.push('Remove generic soft-skill-only lines; replace with decisions, trade-offs, and ownership.')
  return bullets
}

function buildMockPlan(jobTitle, company, jdText) {
  const org = company?.trim() || 'the team'
  const kw = jdKeywords(jdText, 8).slice(0, 5)
  const stackHint = kw.length ? kw.join(', ') : 'the stack and constraints mentioned in the JD'

  return [
    {
      phase: 'Warm-up & role fit',
      durationMin: 8,
      goals: ['Clarify scope, stakeholders, and success metrics for the role.'],
      questions: [
        `Walk me through why ${jobTitle} at ${org} is the right move for you now.`,
        'What would you want to accomplish in your first 90 days?',
      ],
    },
    {
      phase: 'Technical / functional depth',
      durationMin: 22,
      goals: ['Probe depth on ' + stackHint + '; connect past work to their system.'],
      questions: [
        `How would you approach designing or improving a core workflow tied to: ${stackHint}?`,
        'Tell me about a hard bug or incident you led to resolution. What was your process?',
        'Where have you disagreed with a product or business decision? How did you handle it?',
      ],
    },
    {
      phase: 'Behavioral (STAR)',
      durationMin: 15,
      goals: ['Evidence of collaboration, conflict, prioritization, and feedback.'],
      questions: [
        'Describe a time you missed a deadline. What happened and what changed afterward?',
        'Tell me about mentoring or elevating others — concrete actions and outcome.',
        'Share a situation with ambiguous requirements. How did you drive clarity?',
      ],
    },
    {
      phase: 'Close & your questions',
      durationMin: 10,
      goals: ['Signal maturity, judgment, and genuine interest.'],
      questions: [
        'What would you ask your future manager about priorities and risk?',
        'How do you stay current with practices relevant to this role?',
      ],
    },
  ]
}

function buildStarCoach(jobTitle, missingMustHaves) {
  const gap = missingMustHaves[0] || 'a key responsibility from the JD'
  return {
    prompt:
      `Pick a real story where you influenced **${jobTitle}**-level outcomes. If "${gap}" was involved, anchor the story there; otherwise show transferable depth.`,
    situation: 'Set business context, team shape, and constraint (time, quality, risk). One tight sentence each.',
    task: 'Your responsibility — what decision or outcome was yours?',
    action: '3–5 specific actions: tools, metrics, collaboration, trade-offs (this is the longest section).',
    result: 'Quantified impact + what you learned + how you’d scale it here.',
    exampleSkeleton: [
      'S: Our checkout error rate spiked after a release affecting ~12% of sessions…',
      'T: I owned triage across backend + payments partner…',
      'A: Added canaries, traced root cause to a race in token refresh, shipped hotfix in 6h…',
      'R: Errors −82% WoW; postmortem led to release checklist now used org-wide.',
    ],
  }
}

export function runPrep(form) {
  const {
    jobTitle,
    company,
    jdText,
    resumeSummary,
    skills,
    yearsExperience,
    seniority,
  } = form

  const { score, matched, missingMustHaves } = computeReadiness({
    seniority,
    yearsExperience,
    jdText,
    resumeSummary,
    skills,
  })
  const category = readinessCategory(score)

  const criticalGaps = missingMustHaves.slice(0, 6).map(g => `JD signal missing or weak: “${g}”`)

  const explanation =
    category === 'STRONG'
      ? `Strong alignment on vocabulary and skills for **${jobTitle}**. Tighten proof (metrics, scope) and rehearse stories that mirror their risks.`
      : category === 'READY'
        ? `You are interview-ready with gaps to **explain or reframe**. Focus mock practice on ${missingMustHaves.slice(0, 3).join(', ') || 'depth and trade-offs'}.`
        : category === 'NEEDS_FOCUS'
          ? `Material gaps vs the JD. Prioritize a short study plan and 2–3 resume bullets that show adjacent experience, then drill structured answers.`
          : `Heavy mismatch on JD signals. Consider targeted upskilling or a narrower target role; use this report as a week-by-week plan.`

  const resumeFeedback = buildResumeFeedback(jobTitle, { matched, missingMustHaves }, resumeSummary)
  const mockInterviewPlan = buildMockPlan(jobTitle, company, jdText)
  const flatMockQuestions = mockInterviewPlan.flatMap(p => p.questions)
  const prepActions = [
    'Schedule a 45-minute timed mock using the phases below; record yourself once.',
    `Spend 25 minutes mapping each JD bullet to one proof point from your resume for **${jobTitle}**.`,
    'Write STAR outlines for the three behavioral prompts; keep actions specific (verbs + tools + metrics).',
    missingMustHaves.length
      ? `Block 3×20m on: ${missingMustHaves.slice(0, 3).join(', ')} — notes + one mini project or write-up each.`
      : 'Rehearse concise “why this company” with 2 facts tied to their product or market.',
  ]
  const interviewChecklist = [
    '→ Quantify 5 wins you can repeat without looking at notes',
    '→ Prepare 3 clarifying questions about success metrics',
    '→ One story on conflict, one on failure, one on ambiguity',
    '→ Explain how you learn new domains quickly (with an example)',
    '→ Close with enthusiasm + summary of fit in 20 seconds',
  ]

  const scoreBreakdown = [
    { label: 'JD keyword coverage', points: Math.min(40, matched.length * 6 + 8) },
    { label: 'Gap penalty', points: -Math.min(35, missingMustHaves.length * 5) },
    { label: 'Seniority fit', points: { intern: 8, mid: 12, senior: 16, lead: 18 }[seniority] || 10 },
    { label: 'Resume signal density', points: Math.min(22, Math.round(resumeSummary.length / 55)) },
  ]

  return {
    category,
    score,
    criticalGaps,
    explanation,
    reasoning: `Compared ${matched.length} surfaced strengths against JD token signals; ${missingMustHaves.length} high-signal gaps remain for **${jobTitle}**.`,
    resumeFeedback,
    prepActions,
    interviewChecklist,
    scoreBreakdown,
    skillGaps: {
      matched,
      missing: missingMustHaves,
      resumeSkills: (skills || []).filter(Boolean),
    },
    mockInterviewPlan,
    flatMockQuestions,
    starCoach: buildStarCoach(jobTitle, missingMustHaves),
    jobTitle,
    company,
  }
}

/** Enhance a draft behavioral answer into STAR sections (lightweight heuristic). */
export function enhanceStarAnswer(draft) {
  const text = (draft || '').trim()
  if (text.length < 40) {
    return {
      situation: 'Add context: org/team, timeframe, and pressure (quality, deadline, incident).',
      task: 'State your explicit responsibility and success criterion.',
      action: 'List concrete steps, tools, stakeholders, and trade-offs you drove.',
      result: 'Quantify the outcome and note a lesson or follow-up metric.',
    }
  }
  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean)
  const half = Math.max(1, Math.ceil(sentences.length / 4))
  const chunks = [
    sentences.slice(0, half).join(' '),
    sentences.slice(half, half * 2).join(' '),
    sentences.slice(half * 2, half * 3).join(' '),
    sentences.slice(half * 3).join(' '),
  ]
  return {
    situation: chunks[0] || text.slice(0, 200),
    task: chunks[1] || 'Clarify what you were accountable for delivering.',
    action: chunks[2] || 'Expand with specific actions, tools, and collaboration (longest section).',
    result:
      chunks[3] ||
      'Add metrics (%, $, time) and what changed for users or the business.',
  }
}

export const MOCK_PREP_SESSIONS = [
  { id: 1, date: '2026-01-08', summary: 'Staff Backend @ payments', category: 'READY', score: 64 },
  { id: 2, date: '2026-01-21', summary: 'Senior PM — growth', category: 'STRONG', score: 81 },
  { id: 3, date: '2026-02-03', summary: 'ML Engineer — recsys', category: 'NEEDS_FOCUS', score: 44 },
  { id: 4, date: '2026-02-19', summary: 'Frontend — design systems', category: 'READY', score: 59 },
  { id: 5, date: '2026-03-02', summary: 'Data Analyst — finance', category: 'GAP_HEAVY', score: 31 },
  { id: 6, date: '2026-03-15', summary: 'Security Engineer', category: 'NEEDS_FOCUS', score: 47 },
]
