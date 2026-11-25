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
    """Register a new user in the database and return an access token."""
    clean_email = user_data.email.lower().strip()
    
    # Check if email is already registered
    existing_user = db.query(models.User).filter(models.User.email == clean_email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists. Please sign in instead."
        )

    # Hash the password with bcrypt
    hashed_pwd = hash_password(user_data.password)

    # Create new User in 'users' table
    new_user = models.User(
        email=clean_email,
        password_hash=hashed_pwd,
        role="student",
        is_active=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Create linked Profile in 'profiles' table
    new_profile = models.Profile(
        user_id=new_user.id,
        fullname=user_data.fullname.strip(),
        institution="Indian Institute of Technology",
        tier="Student Tier",
        two_factor_enabled=True,
        tts_enabled=True,
        landmarks_enabled=True,
        high_contrast=False
    )
    db.add(new_profile)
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
    """Strictly authenticate user credentials against the 'users' table.
    Rejects any unverified email or invalid password with HTTP 401."""
    clean_email = login_data.email.lower().strip()
    user = db.query(models.User).filter(models.User.email == clean_email).first()

    # Strict verification: must exist and password hash must match
    if not user or not verify_password(login_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password. Please verify your credentials."
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been deactivated."
        )

    access_token = create_access_token(data={"sub": str(user.id), "email": user.email})

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }


@router.get("/me", response_model=schemas.UserResponse)
def get_current_user_profile(current_user: models.User = Depends(get_current_user)):
    """Get the currently authenticated user's profile from the database."""
    return current_user


@router.put("/profile", response_model=schemas.ProfileResponse)
def update_profile(
    profile_data: schemas.ProfileUpdate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update user's profile details in the 'profiles' table."""
    profile = current_user.profile
    if not profile:
        profile = models.Profile(user_id=current_user.id, fullname="User")
        db.add(profile)

    if profile_data.fullname is not None:
        profile.fullname = profile_data.fullname.strip()
    if profile_data.institution is not None:
        profile.institution = profile_data.institution.strip()
    if profile_data.tier is not None:
        profile.tier = profile_data.tier.strip()
    if profile_data.bio is not None:
        profile.bio = profile_data.bio
    if profile_data.avatar is not None:
        profile.avatar = profile_data.avatar
    if profile_data.two_factor_enabled is not None:
        profile.two_factor_enabled = profile_data.two_factor_enabled

    db.commit()
    db.refresh(profile)
    return profile


@router.put("/password")
def change_password(
    pwd_data: schemas.PasswordChange,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Change user password after strictly verifying the existing password."""
    if not verify_password(pwd_data.current_password, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect."
        )

    current_user.password_hash = hash_password(pwd_data.new_password)
    db.commit()
    return {"status": "success", "message": "Password updated successfully."}


@router.put("/settings", response_model=schemas.ProfileResponse)
def update_settings(
    settings_data: schemas.SettingsUpdate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update user's accessibility preferences (TTS, Landmarks, High-Contrast)."""
    profile = current_user.profile
    if not profile:
        profile = models.Profile(user_id=current_user.id, fullname="User")
        db.add(profile)

    if settings_data.tts_enabled is not None:
        profile.tts_enabled = settings_data.tts_enabled
    if settings_data.landmarks_enabled is not None:
        profile.landmarks_enabled = settings_data.landmarks_enabled
    if settings_data.high_contrast is not None:
        profile.high_contrast = settings_data.high_contrast

    db.commit()
    db.refresh(profile)
    return profile
