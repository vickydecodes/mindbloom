from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


# ─── USER ────────────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    name: str
    email: str
    password: str
    avatar_color: Optional[str] = "#6366f1"


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    avatar_color: str
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut


# ─── MOOD ────────────────────────────────────────────────────────────────────

class MoodEntryCreate(BaseModel):
    mood_score: int
    mood_label: str
    note: Optional[str] = ""
    activities: Optional[List[str]] = []
    energy_level: Optional[int] = 5
    sleep_hours: Optional[float] = 7.0


class MoodEntryOut(BaseModel):
    id: int
    mood_score: int
    mood_label: str
    note: str
    activities: str
    energy_level: int
    sleep_hours: float
    created_at: datetime

    class Config:
        from_attributes = True


# ─── JOURNAL ─────────────────────────────────────────────────────────────────

class JournalCreate(BaseModel):
    title: str
    content: str
    mood_tag: Optional[str] = "neutral"


class JournalOut(BaseModel):
    id: int
    title: str
    content: str
    mood_tag: str
    created_at: datetime

    class Config:
        from_attributes = True
