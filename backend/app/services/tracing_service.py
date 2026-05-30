from sqlalchemy.orm import Session
from ..models.quiz import Question, Option, Topic
from ..models.student import MasteryMap

class TracingService:
    @staticmethod
    async def process_quiz_results(db: Session, submission: QuizSubmission):
        results = []
        for ans in submission.answers:
            # Check if answer is correct
            correct_option = db.query(Option).filter(
                Option.question_id == ans.question_id, 
                Option.is_correct == True
            ).first()
            
            is_correct = correct_option.id == ans.selected_option_id
            question = db.query(Question).filter(Question.id == ans.question_id).first()
            
            # Update Mastery Map Logic
            await TracingService.update_mastery(db, submission.student_id, question.topic_id, is_correct)
            
        return {"status": "Analysis Complete"}

    @staticmethod
    async def update_mastery(db: Session, student_id: int, topic_id: int, is_correct: bool):
        mastery = db.query(MasteryMap).filter(
            MasteryMap.user_id == student_id, 
            MasteryMap.topic_id == topic_id
        ).first()

        if is_correct:
            mastery.score = min(mastery.score + 10, 100)
            mastery.status = "Mastered" if mastery.score > 80 else "Improving"
        else:
            # Framing failure as an "Opportunity" (Amber) per design doc
            mastery.score = max(mastery.score - 5, 0)
            mastery.status = "Opportunity"
        
        db.commit()