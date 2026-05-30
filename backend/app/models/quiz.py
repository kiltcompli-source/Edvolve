from sqlalchemy import Column, Integer, String, Text, ForeignKey, Enum
from sqlalchemy.orm import relationship
from .database import Base # Assuming you have a database.py for setup

class Topic(Base):
    __tablename__ = "topics"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True) # e.g., "Algebra", "Derivatives"
    description = Column(Text)
    prerequisite_id = Column(Integer, ForeignKey("topics.id"), nullable=True)

class Question(Base):
    __tablename__ = "questions"
    id = Column(Integer, primary_key=True, index=True)
    topic_id = Column(Integer, ForeignKey("topics.id"))
    content = Column(Text)
    difficulty = Column(Enum("Beginner", "Intermediate", "Advanced", name="difficulty_levels"))
    
    options = relationship("Option", back_populates="question")

class Option(Base):
    __tablename__ = "options"
    id = Column(Integer, primary_key=True, index=True)
    question_id = Column(Integer, ForeignKey("questions.id"))
    text = Column(String)
    is_correct = Column(Base.Boolean, default=False) 