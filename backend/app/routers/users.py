from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session
from typing import List

from app.database import SessionLocal
from app.models.user import User as UserModel
from app.models.role import Role as RoleModel
from app.schemas.user_schema import User, UserCreate, UserUpdate
from app.models.activity_log import UserTracking as UserTrackingModel
from app.routers.auth import get_current_user, get_password_hash

router = APIRouter(prefix="/users", tags=["Users"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/", response_model=User)
def create_user(
    user: UserCreate, 
    request: Request, 
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    # Fetch roles
    current_role = db.query(RoleModel).filter(RoleModel.id == current_user.role_id).first()
    target_role = db.query(RoleModel).filter(RoleModel.id == user.role_id).first()
    
    if not target_role:
        raise HTTPException(status_code=404, detail="Target role not found")
        
    if current_role.level >= target_role.level:
        raise HTTPException(status_code=403, detail="You do not have permission to create a user with this or higher role.")

    db_user = db.query(UserModel).filter(UserModel.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
        
    if user.username:
        db_user_username = db.query(UserModel).filter(UserModel.username == user.username).first()
        if db_user_username:
            raise HTTPException(status_code=400, detail="Username already taken")
    
    hashed_password = get_password_hash(user.password)
    
    new_user = UserModel(
        username=user.username, 
        email=user.email, 
        hashed_password=hashed_password, 
        role_id=user.role_id,
        full_name=user.full_name,
        phone_number=user.phone_number,
        department=user.department,
        employee_id=user.employee_id,
        profile_image=user.profile_image,
        created_by_id=current_user.id
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Tracking
    tracking = UserTrackingModel(
        user_id=new_user.id,
        action=f"User created by {current_user.username}",
        ip_address=request.client.host if request.client else "unknown"
    )
    db.add(tracking)
    db.commit()
    
    return new_user

@router.get("/", response_model=List[User])
def read_users(
    skip: int = 0, 
    limit: int = 100, 
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    current_role = db.query(RoleModel).filter(RoleModel.id == current_user.role_id).first()
    
    query = db.query(UserModel)
    
    if current_role.name == "CEO":
        # Can see everyone
        pass
    elif current_role.name == "HR":
        # See TL and ASE roles
        query = query.join(RoleModel).filter(RoleModel.level > current_role.level)
    elif current_role.name == "TL":
        # See only their assigned ASEs
        query = query.filter(UserModel.created_by_id == current_user.id)
    else:
        # ASE can only see themselves
        query = query.filter(UserModel.id == current_user.id)
        
    return query.offset(skip).limit(limit).all()

@router.get("/{user_id}", response_model=User)
def read_user(
    user_id: int, 
    request: Request, 
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    db_user = db.query(UserModel).filter(UserModel.id == user_id).first()
    if db_user is None:
        raise HTTPException(status_code=404, detail="User not found")
        
    tracking = UserTrackingModel(
        user_id=user_id,
        action=f"Profile viewed by {current_user.username}",
        ip_address=request.client.host if request.client else "unknown"
    )
    db.add(tracking)
    db.commit()
    
    return db_user

@router.put("/{user_id}", response_model=User)
def update_user(
    user_id: int, 
    user_update: UserUpdate, 
    request: Request, 
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    db_user = db.query(UserModel).filter(UserModel.id == user_id).first()
    if db_user is None:
        raise HTTPException(status_code=404, detail="User not found")
        
    current_role = db.query(RoleModel).filter(RoleModel.id == current_user.role_id).first()
    target_role = db.query(RoleModel).filter(RoleModel.id == db_user.role_id).first()
    
    if current_user.id != user_id and current_role.level >= target_role.level:
        raise HTTPException(status_code=403, detail="You don't have permission to edit this user")

    update_data = user_update.model_dump(exclude_unset=True)
    
    if "password" in update_data and update_data["password"]:
        update_data["hashed_password"] = get_password_hash(update_data.pop("password"))
        
    for key, value in update_data.items():
        setattr(db_user, key, value)
        
    db.commit()
    db.refresh(db_user)
    
    # Tracking
    tracking = UserTrackingModel(
        user_id=user_id,
        action=f"User updated by {current_user.username}",
        ip_address=request.client.host if request.client else "unknown"
    )
    db.add(tracking)
    db.commit()
    
    return db_user

@router.delete("/{user_id}")
def delete_user(
    user_id: int, 
    request: Request, 
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    if user_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own account")
        
    db_user = db.query(UserModel).filter(UserModel.id == user_id).first()
    if db_user is None:
        raise HTTPException(status_code=404, detail="User not found")
        
    current_role = db.query(RoleModel).filter(RoleModel.id == current_user.role_id).first()
    target_role = db.query(RoleModel).filter(RoleModel.id == db_user.role_id).first()
    
    if current_role.level >= target_role.level:
        raise HTTPException(status_code=403, detail="You do not have permission to delete this user")
        
    if current_role.name == "TL" and db_user.created_by_id != current_user.id:
        raise HTTPException(status_code=403, detail="TL can only delete their assigned ASEs")
        
    db.delete(db_user)
    db.commit()
    
    return {"detail": "User deleted successfully"}
