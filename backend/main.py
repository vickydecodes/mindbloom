from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Optional, List
import jwt
import bcrypt
from database import SessionLocal, engine, Base
import models
import schemas

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="MindBloom API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SECRET_KEY = "mindbloom_secret_key_2024_ultra_secure"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode(), hashed.encode())


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=15))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except jwt.PyJWTError:
        raise credentials_exception
    user = db.query(models.User).filter(models.User.email == email).first()
    if user is None:
        raise credentials_exception
    return user


# ─── AUTH ────────────────────────────────────────────────────────────────────

@app.post("/auth/signup", response_model=schemas.UserOut)
def signup(user: schemas.UserCreate, db: Session = Depends(get_db)):
    if db.query(models.User).filter(models.User.email == user.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    db_user = models.User(
        name=user.name,
        email=user.email,
        password_hash=hash_password(user.password),
        avatar_color=user.avatar_color or "#6366f1",
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


@app.post("/auth/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    token = create_access_token({"sub": user.email}, timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    return {"access_token": token, "token_type": "bearer", "user": user}


@app.get("/auth/me", response_model=schemas.UserOut)
def get_me(current_user: models.User = Depends(get_current_user)):
    return current_user


# ─── MOOD ENTRIES ─────────────────────────────────────────────────────────────

@app.post("/moods", response_model=schemas.MoodEntryOut)
def create_mood(entry: schemas.MoodEntryCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_entry = models.MoodEntry(
        user_id=current_user.id,
        mood_score=entry.mood_score,
        mood_label=entry.mood_label,
        note=entry.note,
        activities=",".join(entry.activities) if entry.activities else "",
        energy_level=entry.energy_level,
        sleep_hours=entry.sleep_hours,
    )
    db.add(db_entry)
    db.commit()
    db.refresh(db_entry)
    return db_entry


@app.get("/moods", response_model=List[schemas.MoodEntryOut])
def get_moods(limit: int = 30, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.MoodEntry).filter(
        models.MoodEntry.user_id == current_user.id
    ).order_by(models.MoodEntry.created_at.desc()).limit(limit).all()


@app.delete("/moods/{entry_id}")
def delete_mood(entry_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    entry = db.query(models.MoodEntry).filter(
        models.MoodEntry.id == entry_id,
        models.MoodEntry.user_id == current_user.id
    ).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    db.delete(entry)
    db.commit()
    return {"message": "Deleted"}


# ─── JOURNAL ─────────────────────────────────────────────────────────────────

@app.post("/journals", response_model=schemas.JournalOut)
def create_journal(entry: schemas.JournalCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_entry = models.Journal(
        user_id=current_user.id,
        title=entry.title,
        content=entry.content,
        mood_tag=entry.mood_tag,
    )
    db.add(db_entry)
    db.commit()
    db.refresh(db_entry)
    return db_entry


@app.get("/journals", response_model=List[schemas.JournalOut])
def get_journals(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.Journal).filter(
        models.Journal.user_id == current_user.id
    ).order_by(models.Journal.created_at.desc()).all()


@app.delete("/journals/{journal_id}")
def delete_journal(journal_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    entry = db.query(models.Journal).filter(
        models.Journal.id == journal_id,
        models.Journal.user_id == current_user.id
    ).first()
    if not entry:
        raise HTTPException(status_code=404, detail="Not found")
    db.delete(entry)
    db.commit()
    return {"message": "Deleted"}


# ─── ANALYTICS ───────────────────────────────────────────────────────────────

@app.get("/analytics/summary")
def get_analytics(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    moods = db.query(models.MoodEntry).filter(models.MoodEntry.user_id == current_user.id).all()
    if not moods:
        return {"avg_mood": 0, "total_entries": 0, "streak": 0, "best_day": None, "worst_day": None, "weekly_data": []}

    scores = [m.mood_score for m in moods]
    avg_mood = round(sum(scores) / len(scores), 1)

    # Calculate streak
    dates = sorted(set([m.created_at.date() for m in moods]), reverse=True)
    streak = 0
    today = datetime.utcnow().date()
    for i, d in enumerate(dates):
        expected = today - timedelta(days=i)
        if d == expected:
            streak += 1
        else:
            break

    # Weekly data (last 7 days)
    weekly_data = []
    for i in range(6, -1, -1):
        day = today - timedelta(days=i)
        day_moods = [m.mood_score for m in moods if m.created_at.date() == day]
        weekly_data.append({
            "date": day.strftime("%a"),
            "score": round(sum(day_moods) / len(day_moods), 1) if day_moods else None
        })

    # Activity frequency
    all_activities = []
    for m in moods:
        if m.activities:
            all_activities.extend(m.activities.split(","))
    activity_freq = {}
    for a in all_activities:
        a = a.strip()
        if a:
            activity_freq[a] = activity_freq.get(a, 0) + 1

    return {
        "avg_mood": avg_mood,
        "total_entries": len(moods),
        "streak": streak,
        "best_mood": max(scores),
        "worst_mood": min(scores),
        "weekly_data": weekly_data,
        "activity_frequency": sorted(activity_freq.items(), key=lambda x: -x[1])[:5],
        "total_journals": db.query(models.Journal).filter(models.Journal.user_id == current_user.id).count(),
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
