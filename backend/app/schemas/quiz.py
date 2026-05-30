from pydantic import BaseModel
from typing import List

class AnswerSubmission(BaseModel):
    question_id: int
    selected_option_id: int

class QuizSubmission(BaseModel):
    student_id: int
    answers: List[AnswerSubmission]

class MasteryUpdate(BaseModel):
    topic_id: int
    new_score: float
    status: str