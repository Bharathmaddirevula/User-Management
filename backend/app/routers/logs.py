from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from typing import List

from app.database import SessionLocal
from app.models.activity_log import UserTracking as UserTrackingModel
from app.models.user import User as UserModel
from app.schemas.activity_log_schema import UserTracking, UserTrackingCreate

router = APIRouter(prefix="/tracking", tags=["Tracking"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/", response_model=UserTracking)
def track_user_action(tracking: UserTrackingCreate, request: Request, db: Session = Depends(get_db)):
    if not tracking.ip_address:
        tracking.ip_address = request.client.host if request.client else "unknown"
        
    db_tracking = UserTrackingModel(**tracking.model_dump())
    db.add(db_tracking)
    db.commit()
    db.refresh(db_tracking)
    return db_tracking

@router.get("/", response_model=List[UserTracking])
def read_all_tracking(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(UserTrackingModel).order_by(UserTrackingModel.timestamp.desc()).offset(skip).limit(limit).all()

@router.get("/{user_id}", response_model=List[UserTracking])
def read_user_tracking(user_id: int, skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    db_user = db.query(UserModel).filter(UserModel.id == user_id).first()
    if db_user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return db.query(UserTrackingModel).filter(UserTrackingModel.user_id == user_id).offset(skip).limit(limit).all()
