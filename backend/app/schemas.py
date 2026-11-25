from datetime import datetime
from typing import Optional, List
import re
from pydantic import BaseModel, Field, field_validator


def validate_email_str(value: str) -> str:
    cleaned = value.strip().lower()
    if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", cleaned):
        raise ValueError("Invalid email format.")
    return cleaned


# ------------------------------------------------------------------------------
# Profile Schemas
# ------------------------------------------------------------------------------
class ProfileBase(BaseModel):
    fullname: str
    institution: str = "Indian Institute of Technology"
    tier: str = "Student Tier"
    bio: Optional[str] = None
    avatar: Optional[str] = None
    two_factor_enabled: bool = True
    tts_enabled: bool = True
    landmarks_enabled: bool = True
    high_contrast: bool = False


class ProfileUpdate(BaseModel):
    fullname: Optional[str] = Field(None, min_length=2, max_length=120)
    institution: Optional[str] = Field(None, max_length=200)
    tier: Optional[str] = Field(None, max_length=50)
    bio: Optional[str] = None
    avatar: Optional[str] = None
    two_factor_enabled: Optional[bool] = None


class SettingsUpdate(BaseModel):
    tts_enabled: Optional[bool] = None
    landmarks_enabled: Optional[bool] = None
    high_contrast: Optional[bool] = None


class ProfileResponse(ProfileBase):
    id: int
    user_id: int
    updated_at: datetime

    class Config:
        from_attributes = True


# ------------------------------------------------------------------------------
# User Authentication Schemas
# ------------------------------------------------------------------------------
class UserCreate(BaseModel):
    fullname: str = Field(..., min_length=2, max_length=120)
    email: str
    password: str = Field(..., min_length=6, max_length=100)

    @field_validator("email")
    @classmethod
    def check_email(cls, v: str) -> str:
        return validate_email_str(v)


class UserLogin(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def check_email(cls, v: str) -> str:
        return validate_email_str(v)


class PasswordChange(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=6, max_length=100)


class UserResponse(BaseModel):
    id: int
    email: str
    role: str
    is_active: bool
    created_at: datetime
    profile: Optional[ProfileResponse] = None

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ------------------------------------------------------------------------------
# Video Call Schemas
# ------------------------------------------------------------------------------
class VideoCallCreate(BaseModel):
    room_id: str
    peer_name: Optional[str] = None
    duration_seconds: int = 0
    status: str = "completed"


class VideoCallResponse(BaseModel):
    id: int
    user_id: int
    room_id: str
    peer_name: Optional[str]
    duration_seconds: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


# ------------------------------------------------------------------------------
# Educational Video Schemas
# ------------------------------------------------------------------------------
class VideoCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    category: str = Field(..., min_length=2, max_length=100)
    youtube_id: str
    video_url: str
    description: Optional[str] = None
    duration: Optional[str] = None
    thumbnail_url: Optional[str] = None


class VideoResponse(BaseModel):
    id: int
    title: str
    category: str
    youtube_id: str
    video_url: str
    description: Optional[str]
    duration: Optional[str]
    thumbnail_url: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True
