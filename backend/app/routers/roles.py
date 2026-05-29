from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import SessionLocal
from app.models.role import Role as RoleModel
from app.models.user import User as UserModel
from app.schemas.role_schema import Role, RoleCreate, RoleUpdate
from app.schemas.user_schema import User as UserSchema

router = APIRouter(prefix="/roles", tags=["Roles"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ── Hierarchy map: role level → which levels it can ACCESS ──────────────────
# CEO (1) → sees all: CEO, HR, TL, ASE (levels 1,2,3,4)
# HR  (2) → sees TL & ASE              (levels 3,4)
# TL  (3) → sees ASE                   (level 4)
# ASE (4) → sees nobody below          (no levels)
ACCESSIBLE_LEVELS: dict[int, list[int]] = {
    1: [1, 2, 3, 4],
    2: [3, 4],
    3: [4],
    4: [],
}

@router.post("/seed", tags=["Roles"])
def seed_hierarchy_roles(db: Session = Depends(get_db)):
    """Seed the four hierarchy roles (CEO, HR, TL, ASE). Safe to call multiple times."""
    hierarchy = [
        {"name": "CEO", "level": 1, "description": "Chief Executive Officer – full access"},
        {"name": "HR",  "level": 2, "description": "Human Resources – manages TL & ASE"},
        {"name": "TL",  "level": 3, "description": "Team Lead – manages ASE"},
        {"name": "ASE", "level": 4, "description": "Associate Software Engineer"},
    ]
    created = []
    for r in hierarchy:
        existing = db.query(RoleModel).filter(RoleModel.name == r["name"]).first()
        if not existing:
            new_role = RoleModel(**r)
            db.add(new_role)
            db.commit()
            db.refresh(new_role)
            created.append(new_role.name)
    return {"seeded": created, "message": "Hierarchy roles ready"}


@router.post("/", response_model=Role)
def create_role(role: RoleCreate, db: Session = Depends(get_db)):
    existing = db.query(RoleModel).filter(RoleModel.name == role.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Role already exists")
    db_role = RoleModel(name=role.name, level=role.level, description=role.description)
    db.add(db_role)
    db.commit()
    db.refresh(db_role)
    return db_role


@router.get("/", response_model=List[Role])
def read_roles(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(RoleModel).order_by(RoleModel.level).offset(skip).limit(limit).all()


@router.get("/{role_id}", response_model=Role)
def read_role(role_id: int, db: Session = Depends(get_db)):
    role = db.query(RoleModel).filter(RoleModel.id == role_id).first()
    if not role:
        raise HTTPException(status_code=404, detail="Role not found")
    return role


@router.put("/{role_id}", response_model=Role)
def update_role(role_id: int, role_update: RoleUpdate, db: Session = Depends(get_db)):
    db_role = db.query(RoleModel).filter(RoleModel.id == role_id).first()
    if not db_role:
        raise HTTPException(status_code=404, detail="Role not found")
    update_data = role_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_role, key, value)
    db.commit()
    db.refresh(db_role)
    return db_role


@router.delete("/{role_id}")
def delete_role(role_id: int, db: Session = Depends(get_db)):
    db_role = db.query(RoleModel).filter(RoleModel.id == role_id).first()
    if not db_role:
        raise HTTPException(status_code=404, detail="Role not found")
    db.delete(db_role)
    db.commit()
    return {"detail": f"Role '{db_role.name}' deleted"}


@router.get("/{role_id}/accessible-users", response_model=List[UserSchema])
def get_accessible_users(role_id: int, db: Session = Depends(get_db)):
    """
    Returns users that the given role is allowed to access based on the hierarchy:
      CEO  → all users
      HR   → TL & ASE users
      TL   → ASE users
      ASE  → no users (empty list)
    """
    requesting_role = db.query(RoleModel).filter(RoleModel.id == role_id).first()
    if not requesting_role:
        raise HTTPException(status_code=404, detail="Role not found")

    allowed_levels = ACCESSIBLE_LEVELS.get(requesting_role.level, [])
    if not allowed_levels:
        return []

    # Find all roles whose level is in allowed_levels
    accessible_roles = db.query(RoleModel).filter(RoleModel.level.in_(allowed_levels)).all()
    accessible_role_ids = [r.id for r in accessible_roles]

    users = db.query(UserModel).filter(UserModel.role_id.in_(accessible_role_ids)).all()
    return users
