from pydantic import BaseModel, ConfigDict
from typing import Optional

class UserBase(BaseModel):
    username: str
    email: str
    role_id: int
    full_name: Optional[str] = None
    phone_number: Optional[str] = None
    department: Optional[str] = None
    employee_id: Optional[str] = None
    profile_image: Optional[str] = None

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    is_active: bool
    created_by_id: Optional[int] = None
    
    model_config = ConfigDict(from_attributes=True)

class UserUpdate(BaseModel):
    username: str | None = None
    email: str | None = None
    role_id: int | None = None
    is_active: bool | None = None
    full_name: str | None = None
    phone_number: str | None = None
    department: str | None = None
    employee_id: str | None = None
    profile_image: str | None = None
    password: str | None = None
