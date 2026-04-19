"""
OfferEdge prep engine — JD-aware readiness, resume feedback, and mock interview scaffolding.
"""

from __future__ import annotations

import re
from typing import Any

from schemas import PrepRequest, ScoreBreakdownItem

STOP = {
    "the", "and", "for", "with", "you", "will", "our", "are", "this", "that", "from", "your",
    "have", "has", "was", "were", "been", "being", "their", "they", "into", "about", "such",
    "other", "than", "then", "them", "these", "those", "all", "any", "can", "may", "not", "but",
    "via", "using", "use", "work", "team", "role", "job", "experience", "years", "strong",
    "ability", "skills", "including",
}


def _tokenize(text: str) -> list[str]:
    text = (text or "").lower()
    text = re.sub(r"[^a-z0-9+#.\s-]", " ", text)
    return [t.strip(".") for t in text.split() if len(t.strip(".")) > 2 and t not in STOP]


def _jd_keywords(jd: str, limit: int = 45) -> list[str]:
    freq: dict[str, int] = {}
    for t in _tokenize(jd):
        freq[t] = freq.get(t, 0) + 1
    ranked = sorted(freq.items(), key=lambda x: -x[1])
    return [w for w, _ in ranked[:limit]]


def _match_skills(skills: list[str], jd: str, resume: str) -> tuple[list[str], list[str]]:
    jd_l = jd.lower()
    resume_l = (resume or "").lower()
    normalized = [s.lower().strip() for s in skills if s and s.strip()]
    matched: list[str] = []
    toks = set(_tokenize(jd))
    for s in normalized:
        if s in jd_l or s in resume_l or any(t == s or s in t or t in s for t in toks):
            matched.append(s)
    keywords = _jd_keywords(jd, 50)
    missing: list[str] = []
    for kw in keywords:
        if len(kw) < 3:
            continue
        in_skills = any(kw in sk or sk in kw for sk in normalized)
        in_resume = kw in resume_l
        if not in_skills and not in_resume:
            missing.append(kw)
        if len(missing) >= 12:
            break
    return list(dict.fromkeys(matched)), missing


def _category(score: int) -> str:
    if score >= 78:
        return "STRONG"
    if score >= 58:
        return "READY"
    if score >= 38:
        return "NEEDS_FOCUS"
    return "GAP_HEAVY"


def run_prep(req: PrepRequest) -> dict[str, Any]:
    matched, missing = _match_skills(req.skills, req.jd_text, req.resume_summary)
    jd_len = min(len(req.jd_text) / 800, 1)
    resume_len = min(len(req.resume_summary) / 400, 1)
    base_match = len(matched) * 7
    gap_penalty = len(missing) * 6
    seniority_boost = {"intern": 4, "mid": 8, "senior": 12, "lead": 14}.get(req.seniority, 6)
    exp_boost = min(req.years_experience * 1.2, 12)
    score = int(28 + base_match - gap_penalty + seniority_boost * jd_len + exp_boost * resume_len)
    score = max(12, min(96, score))
    cat = _category(score)

    critical = [f'JD signal missing or weak: "{g}"' for g in missing[:6]]

    explanation = {
        "STRONG": f"Strong alignment on vocabulary and skills for **{req.job_title}**. Tighten proof (metrics, scope) and rehearse stories that mirror their risks.",
        "READY": f"You are interview-ready with gaps to explain or reframe. Focus mock practice on {', '.join(missing[:3]) or 'depth and trade-offs'}.",
        "NEEDS_FOCUS": "Material gaps vs the JD. Prioritize a short study plan and 2–3 resume bullets that show adjacent experience, then drill structured answers.",
        "GAP_HEAVY": "Heavy mismatch on JD signals. Consider targeted upskilling or a narrower target role; use this report as a week-by-week plan.",
    }[cat]

    reasoning = (
        f"Compared {len(matched)} surfaced strengths against JD token signals; "
        f"{len(missing)} high-signal gaps remain for **{req.job_title}**."
    )

    resume_fb = [
        f"Lead with impact for **{req.job_title}**: open your summary with the outcome the role owns.",
    ]
    if matched:
        resume_fb.append(
            "Surface matched strengths early: "
            + ", ".join(matched[:5])
            + " — tie each to a metric or scope (users, $, %, time)."
        )
    else:
        resume_fb.append('Add a compact "Core stack" line near the top that mirrors the JD vocabulary.')
    if missing:
        resume_fb.append(
            "Close JD-visible gaps: weave honest exposure to "
            + ", ".join(missing[:4])
            + " into relevant bullets or a short learning note."
        )
    if len(req.resume_summary) < 120:
        resume_fb.append("Expand role bullets with context → action → result; aim for 3–4 quantified wins per recent role.")
    resume_fb.append("Remove generic soft-skill-only lines; replace with decisions, trade-offs, and ownership.")

    org = (req.company or "the team").strip()
    kw_preview = ", ".join(_jd_keywords(req.jd_text, 8)[:5]) or "the stack in the JD"

    mock_phases = [
        {
            "phase": "Warm-up & role fit",
            "durationMin": 8,
            "goals": ["Clarify scope, stakeholders, and success metrics."],
            "questions": [
                f"Walk me through why {req.job_title} at {org} is the right move for you now.",
                "What would you want to accomplish in your first 90 days?",
            ],
        },
        {
            "phase": "Technical / functional depth",
            "durationMin": 22,
            "goals": [f"Depth on {kw_preview}."],
            "questions": [
                f"How would you approach improving a core workflow tied to: {kw_preview}?",
                "Tell me about a hard bug or incident you led to resolution.",
                "Where have you disagreed with a product decision? How did you handle it?",
            ],
        },
        {
            "phase": "Behavioral (STAR)",
            "durationMin": 15,
            "goals": ["Collaboration, conflict, prioritization, feedback."],
            "questions": [
                "Describe a time you missed a deadline. What happened and what changed?",
                "Tell me about mentoring others — concrete actions and outcome.",
                "Share a situation with ambiguous requirements. How did you drive clarity?",
            ],
        },
        {
            "phase": "Close & your questions",
            "durationMin": 10,
            "goals": ["Signal judgment and interest."],
            "questions": [
                "What would you ask your future manager about priorities and risk?",
                "How do you stay current with practices relevant to this role?",
            ],
        },
    ]

    flat_questions: list[str] = [q for ph in mock_phases for q in ph["questions"]]

    prep_actions = [
        "Schedule a 45-minute timed mock using the phases below; record yourself once.",
        f"Spend 25 minutes mapping each JD bullet to one proof point for **{req.job_title}**.",
        "Write STAR outlines for three behavioral prompts; keep actions specific.",
    ]
    if missing:
        prep_actions.append(
            "Block 3×20m on: " + ", ".join(missing[:3]) + " — notes + one mini write-up each."
        )
    else:
        prep_actions.append('Rehearse concise "why this company" with 2 facts tied to their product.')

    checklist = [
        "Quantify 5 wins you can repeat without looking at notes",
        "Prepare 3 clarifying questions about success metrics",
        "One story on conflict, one on failure, one on ambiguity",
        "Explain how you learn new domains quickly (with an example)",
        "Close with enthusiasm + summary of fit in 20 seconds",
    ]

    gap_word = missing[0] if missing else "a key responsibility from the JD"
    star_coach = {
        "prompt": (
            f"Pick a real story where you influenced **{req.job_title}**-level outcomes. "
            f'If "{gap_word}" was involved, anchor the story there.'
        ),
        "situation": "Set business context, team shape, and constraint. One tight sentence each.",
        "task": "Your responsibility — what decision or outcome was yours?",
        "action": "3–5 specific actions: tools, metrics, collaboration, trade-offs (longest section).",
        "result": "Quantified impact + what you learned + how you’d scale it here.",
        "exampleSkeleton": [
            "S: Our error rate spiked after a release affecting a large share of sessions…",
            "T: I owned triage across teams and vendors…",
            "A: Added canaries, traced root cause, shipped hotfix within hours…",
            "R: Errors dropped sharply; postmortem improved release hygiene org-wide.",
        ],
    }

    breakdown = [
        ScoreBreakdownItem(label="JD keyword coverage", points=min(40, len(matched) * 6 + 8)),
        ScoreBreakdownItem(label="Gap penalty", points=-min(35, len(missing) * 5)),
        ScoreBreakdownItem(
            label="Seniority fit",
            points={"intern": 8, "mid": 12, "senior": 16, "lead": 18}.get(req.seniority, 10),
        ),
        ScoreBreakdownItem(label="Resume signal density", points=min(22, len(req.resume_summary) // 55)),
    ]

    return {
        "category": cat,
        "risk_score": score,
        "red_flags": critical,
        "explanation": explanation,
        "clinical_logic": reasoning,
        "first_aid_steps": resume_fb,
        "doctor_questions": flat_questions[:12],
        "score_breakdown": breakdown,
        "prep_actions": prep_actions,
        "interview_checklist": checklist,
        "mock_interview_plan": mock_phases,
        "star_coach": star_coach,
        "skill_gaps": {"matched": matched, "missing": missing, "resume_skills": req.skills},
    }
