from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ...schemas.quiz import QuizSubmission
from ...services.tracing_service import TracingService
from ...models.database import get_db # Your DB session dependency

router = APIRouter()

@router.post("/submit")
async def submit_diagnostic_quiz(submission: QuizSubmission, db: Session = Depends(get_db)):
    try:
        # Trigger the AI Comprehension Trace
        analysis = await TracingService.process_quiz_results(db, submission)
        return {"message": "Mastery Map Updated", "data": analysis}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))