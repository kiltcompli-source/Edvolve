from sqlalchemy import Column, Integer, String, Float, ForeignKey
from .database import Base

class StudentProfile(Base):
    __tablename__ = "student_profiles"
    user_id = Column(Integer, primary_key=True)
    learning_style = Column(String) # e.g., Visual, Auditory
    streak_count = Column(Integer, default=0)

class MasteryMap(Base):
    __tablename__ = "mastery_maps"
    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    topic_id = Column(Integer, ForeignKey("topics.id"))
    score = Column(Float, default=0.0) # 0 to 100
    # Status matches Edvolve's design: Mastered, Improving, or Opportunity (Amber)
    status = Column(String, default="Opportunity")