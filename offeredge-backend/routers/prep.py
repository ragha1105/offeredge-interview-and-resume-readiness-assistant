from fastapi import APIRouter, Depends

import models
import schemas
from auth import get_current_user
from database import get_db
from prep_engine import run_prep
from sqlalchemy.orm import Session

router = APIRouter(tags=["prep"])


@router.post("/prep", response_model=schemas.PrepResponse)
def prep_run(
    body: schemas.PrepRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    result = run_prep(body)

    symptom_line = f"{body.job_title}: {(body.jd_text or '')[:400]}"

    session = models.SymptomSession(
        user_id=current_user.id,
        symptoms=None if current_user.anonymous_mode else symptom_line,
        severity=result["risk_score"],
        duration=body.seniority,
        age=body.years_experience,
        gender="prefer_not",
        conditions=body.skills,
        category=result["category"],
        risk_score=result["risk_score"],
        red_flags=result["red_flags"],
        explanation=result["explanation"],
        first_aid_steps=result["first_aid_steps"],
        doctor_questions=result["doctor_questions"],
        score_breakdown=[s.model_dump() for s in result["score_breakdown"]],
    )
    db.add(session)
    db.commit()
    db.refresh(session)

    return schemas.PrepResponse(
        session_id=session.id,
        category=result["category"],
        risk_score=result["risk_score"],
        red_flags=result["red_flags"],
        explanation=result["explanation"],
        clinical_logic=result["clinical_logic"],
        first_aid_steps=result["first_aid_steps"],
        doctor_questions=result["doctor_questions"],
        score_breakdown=result["score_breakdown"],
        prep_actions=result["prep_actions"],
        interview_checklist=result["interview_checklist"],
        mock_interview_plan=result["mock_interview_plan"],
        star_coach=result["star_coach"],
        skill_gaps=result["skill_gaps"],
    )
