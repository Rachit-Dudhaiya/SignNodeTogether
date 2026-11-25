from datetime import datetime
from sqlalchemy import (
    Column,
    Integer,
    String,
    Boolean,
    DateTime,
    ForeignKey,
    Text,
)
from sqlalchemy.orm import relationship

from app.database import Base


class User(Base):
    """Core user account table for authentication and credentials."""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    email = Column(String(150), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(50), default="student", nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # 1-to-1 relationship with Profile
    profile = relationship(
        "Profile",
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan",
        lazy="joined"
    )

    # 1-to-many relationship with VideoCall
    video_calls = relationship(
        "VideoCall",
        back_populates="user",
        cascade="all, delete-orphan",
        order_by="desc(VideoCall.created_at)"
    )


class Profile(Base):
    """User profile details, accessibility preferences, and academic institution."""
    __tablename__ = "profiles"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    fullname = Column(String(120), nullable=False)
    institution = Column(String(200), default="Indian Institute of Technology", nullable=False)
    tier = Column(String(50), default="Student Tier", nullable=False)
    bio = Column(Text, nullable=True)
    avatar = Column(String(255), nullable=True)
    two_factor_enabled = Column(Boolean, default=True, nullable=False)
    
    # Accessibility preferences
    tts_enabled = Column(Boolean, default=True, nullable=False)
    landmarks_enabled = Column(Boolean, default=True, nullable=False)
    high_contrast = Column(Boolean, default=False, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="profile")


class VideoCall(Base):
    """Video call logs, room sessions, and call duration."""
    __tablename__ = "video_calls"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    room_id = Column(String(100), nullable=False)
    peer_name = Column(String(100), nullable=True)
    duration_seconds = Column(Integer, default=0, nullable=False)
    status = Column(String(50), default="completed", nullable=False)  # completed, ongoing, missed
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="video_calls")


class Video(Base):
    """Educational ISL learning and tutorial videos library."""
    __tablename__ = "videos"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String(200), nullable=False)
    category = Column(String(100), nullable=False, index=True)  # greetings, alphabets, phrases, emergency, basics
    youtube_id = Column(String(50), nullable=False)
    video_url = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    duration = Column(String(50), nullable=True)
    thumbnail_url = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
