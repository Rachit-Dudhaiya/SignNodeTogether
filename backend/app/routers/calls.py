from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas
from app.auth import get_current_user

router = APIRouter(prefix="/api/video-calls", tags=["Video Calls"])


@router.get("", response_model=List[schemas.VideoCallResponse])
def get_video_calls(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
    limit: int = 20
):
    """Retrieve recent video call history for the authenticated user."""
    calls = (
        db.query(models.VideoCall)
        .filter(models.VideoCall.user_id == current_user.id)
        .order_by(models.VideoCall.created_at.desc())
        .limit(limit)
        .all()
    )
    return calls


@router.post("", response_model=schemas.VideoCallResponse, status_code=status.HTTP_201_CREATED)
def record_video_call(
    call_data: schemas.VideoCallCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Log a video call session in the 'video_calls' table."""
    new_call = models.VideoCall(
        user_id=current_user.id,
        room_id=call_data.room_id,
        peer_name=call_data.peer_name,
        duration_seconds=call_data.duration_seconds,
        status=call_data.status
    )
    db.add(new_call)
    db.commit()
    db.refresh(new_call)
    return new_call
