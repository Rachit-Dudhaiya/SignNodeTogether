from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas
from app.auth import get_current_user

router = APIRouter(prefix="/api/history", tags=["Call History & Analytics"])


@router.get("/calls", response_model=List[schemas.CallHistoryResponse])
def get_call_history(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
    limit: int = 20
):
    """Retrieve the recent call sessions for the authenticated user."""
    calls = (
        db.query(models.CallHistory)
        .filter(models.CallHistory.user_id == current_user.id)
        .order_by(models.CallHistory.created_at.desc())
        .limit(limit)
        .all()
    )
    return calls


@router.post("/calls", response_model=schemas.CallHistoryResponse, status_code=status.HTTP_201_CREATED)
def record_call_session(
    call_data: schemas.CallHistoryCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Save a completed video call session in MySQL."""
    new_call = models.CallHistory(
        user_id=current_user.id,
        room_id=call_data.room_id,
        peer_username=call_data.peer_username,
        duration_seconds=call_data.duration_seconds
    )
    db.add(new_call)
    db.commit()
    db.refresh(new_call)
    return new_call
