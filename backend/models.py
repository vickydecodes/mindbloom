from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    avatar_color = Column(String, default="#6366f1")
    created_at = Column(DateTime, default=datetime.utcnow)

    moods = relationship("MoodEntry", back_populates="user")
    journals = relationship("Journal", back_populates="user")


class MoodEntry(Base):
    __tablename__ = "mood_entries"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    mood_score = Column(Integer, nullable=False)  # 1-10
    mood_label = Column(String, nullable=False)   # e.g., "Happy", "Sad"
    note = Column(Text, default="")
    activities = Column(String, default="")       # comma-separated
    energy_level = Column(Integer, default=5)     # 1-10
    sleep_hours = Column(Float, default=7.0)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="moods")


class Journal(Base):
    __tablename__ = "journals"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    mood_tag = Column(String, default="neutral")
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="journals")
