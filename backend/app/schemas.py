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
# User Settings Schemas
# ------------------------------------------------------------------------------
class UserSettingsBase(BaseModel):
    tts_enabled: bool = True
    landmarks_enabled: bool = True
    high_contrast: bool = False


class UserSettingsUpdate(BaseModel):
    tts_enabled: Optional[bool] = None
    landmarks_enabled: Optional[bool] = None
    high_contrast: Optional[bool] = None


class UserSettingsResponse(UserSettingsBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True


# ------------------------------------------------------------------------------
# User Schemas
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


class UserUpdate(BaseModel):
    fullname: Optional[str] = Field(None, min_length=2, max_length=120)
    institution: Optional[str] = Field(None, max_length=200)
    tier: Optional[str] = Field(None, max_length=50)
    two_factor_enabled: Optional[bool] = None


class PasswordChange(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=6, max_length=100)


class UserResponse(BaseModel):
    id: int
    fullname: str
    email: str
    role: str
    tier: str
    institution: str
    two_factor_enabled: bool
    created_at: datetime
    settings: Optional[UserSettingsResponse] = None

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ------------------------------------------------------------------------------
# Call History Schemas
# ------------------------------------------------------------------------------
class CallHistoryCreate(BaseModel):
    room_id: str
    peer_username: Optional[str] = None
    duration_seconds: int = 0


class CallHistoryResponse(BaseModel):
    id: int
    room_id: str
    peer_username: Optional[str]
    duration_seconds: int
    created_at: datetime

    class Config:
        from_attributes = True
