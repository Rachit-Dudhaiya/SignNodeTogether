from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas
from app.auth import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
)

router = APIRouter(prefix="/api/auth", tags=["Authentication & User Management"])


@router.post("/signup", response_model=schemas.Token, status_code=status.HTTP_201_CREATED)
def signup(user_data: schemas.UserCreate, db: Session = Depends(get_db)):
    """Register a new user in MySQL and return an access token."""
    # Check if email is already registered
    existing_user = db.query(models.User).filter(models.User.email == user_data.email.lower()).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists. Please sign in instead."
        )

    # Hash the password with bcrypt
    hashed_pwd = hash_password(user_data.password)

    # Create new user record
    new_user = models.User(
        fullname=user_data.fullname.strip(),
        email=user_data.email.lower().strip(),
        password_hash=hashed_pwd,
        role="student",
        tier="Student Tier",
        institution="Indian Institute of Technology",
        two_factor_enabled=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Create default settings for user
    default_settings = models.UserSettings(
        user_id=new_user.id,
        tts_enabled=True,
        landmarks_enabled=True,
        high_contrast=False
    )
    db.add(default_settings)
    db.commit()
    db.refresh(new_user)

    # Generate JWT access token
    access_token = create_access_token(data={"sub": str(new_user.id), "email": new_user.email})

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": new_user
    }


@router.post("/signin", response_model=schemas.Token)
@router.post("/login", response_model=schemas.Token)
def signin(login_data: schemas.UserLogin, db: Session = Depends(get_db)):
    """Authenticate user with email and password from MySQL."""
    user = db.query(models.User).filter(models.User.email == login_data.email.lower().strip()).first()
    if not user or not verify_password(login_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password. Please verify your credentials."
        )

    access_token = create_access_token(data={"sub": str(user.id), "email": user.email})

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }


@router.get("/me", response_model=schemas.UserResponse)
def get_current_user_profile(current_user: models.User = Depends(get_current_user)):
    """Get the currently authenticated user's profile and settings."""
    return current_user


@router.put("/profile", response_model=schemas.UserResponse)
def update_profile(
    profile_data: schemas.UserUpdate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update user's name, institution, tier, or two-factor auth status."""
    if profile_data.fullname is not None:
        current_user.fullname = profile_data.fullname.strip()
    if profile_data.institution is not None:
        current_user.institution = profile_data.institution.strip()
    if profile_data.tier is not None:
        current_user.tier = profile_data.tier.strip()
    if profile_data.two_factor_enabled is not None:
        current_user.two_factor_enabled = profile_data.two_factor_enabled

    db.commit()
    db.refresh(current_user)
    return current_user


@router.put("/password")
def change_password(
    pwd_data: schemas.PasswordChange,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Change user password after verifying the existing password."""
    if not verify_password(pwd_data.current_password, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect."
        )

    current_user.password_hash = hash_password(pwd_data.new_password)
    db.commit()
    return {"status": "success", "message": "Password updated successfully."}


@router.put("/settings", response_model=schemas.UserSettingsResponse)
def update_settings(
    settings_data: schemas.UserSettingsUpdate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update user's accessibility preferences (TTS, Landmarks, High-Contrast)."""
    settings = current_user.settings
    if not settings:
        settings = models.UserSettings(user_id=current_user.id)
        db.add(settings)

    if settings_data.tts_enabled is not None:
        settings.tts_enabled = settings_data.tts_enabled
    if settings_data.landmarks_enabled is not None:
        settings.landmarks_enabled = settings_data.landmarks_enabled
    if settings_data.high_contrast is not None:
        settings.high_contrast = settings_data.high_contrast

    db.commit()
    db.refresh(settings)
    return settings
