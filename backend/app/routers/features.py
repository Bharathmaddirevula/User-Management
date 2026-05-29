from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models.feature import Feature
from app.schemas.feature_schema import Feature as FeatureSchema, FeatureUpdate, FeatureCreate

router = APIRouter(prefix="/features", tags=["Features"])

DEFAULT_FEATURES = [
    {"key": "dashboard", "name": "Dashboard & Analytics"},
    {"key": "employee_management", "name": "Employee Management"},
    {"key": "salary", "name": "Salary & Payroll System"},
    {"key": "meetings", "name": "Meeting & Scheduling"},
    {"key": "projects", "name": "Project Management"},
    {"key": "security", "name": "Security & Access"},
    {"key": "reports", "name": "Reports"},
]

def init_features(db: Session):
    for feat in DEFAULT_FEATURES:
        existing = db.query(Feature).filter(Feature.key == feat["key"]).first()
        if not existing:
            new_feat = Feature(key=feat["key"], name=feat["name"], enabled=True)
            db.add(new_feat)
    db.commit()

@router.get("/", response_model=List[FeatureSchema])
def get_features(db: Session = Depends(get_db)):
    init_features(db) # Ensure defaults exist
    return db.query(Feature).all()

@router.put("/{feature_id}", response_model=FeatureSchema)
def update_feature(feature_id: int, feature_in: FeatureUpdate, db: Session = Depends(get_db)):
    feature = db.query(Feature).filter(Feature.id == feature_id).first()
    if not feature:
        raise HTTPException(status_code=404, detail="Feature not found")
    
    feature.enabled = feature_in.enabled
    db.commit()
    db.refresh(feature)
    return feature
