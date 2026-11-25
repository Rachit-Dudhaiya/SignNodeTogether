from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas
from app.auth import get_current_user

router = APIRouter(prefix="/api/videos", tags=["Educational Videos Library"])


@router.get("", response_model=List[schemas.VideoResponse])
def get_videos(
    category: Optional[str] = Query(None, description="Filter by category (greetings, alphabets, phrases, emergency)"),
    db: Session = Depends(get_db)
):
    """Retrieve catalog of educational ISL tutorial videos from the database."""
    query = db.query(models.Video)
    if category:
        query = query.filter(models.Video.category == category.lower().strip())
    return query.order_by(models.Video.id.asc()).all()


@router.get("/{video_id}", response_model=schemas.VideoResponse)
def get_video_by_id(video_id: int, db: Session = Depends(get_db)):
    """Retrieve single educational video by ID."""
    video = db.query(models.Video).filter(models.Video.id == video_id).first()
    if not video:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Video not found.")
    return video


@router.post("", response_model=schemas.VideoResponse, status_code=status.HTTP_201_CREATED)
def create_video(
    video_data: schemas.VideoCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Add a new educational video to the 'videos' table."""
    new_video = models.Video(
        title=video_data.title.strip(),
        category=video_data.category.lower().strip(),
        youtube_id=video_data.youtube_id.strip(),
        video_url=video_data.video_url.strip(),
        description=video_data.description,
        duration=video_data.duration,
        thumbnail_url=video_data.thumbnail_url
    )
    db.add(new_video)
    db.commit()
    db.refresh(new_video)
    return new_video
