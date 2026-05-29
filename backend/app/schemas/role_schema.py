from pydantic import BaseModel, ConfigDict
from typing import List, Optional

class RoleBase(BaseModel):
    name: str
    level: int = 99
    description: str = ""

class RoleCreate(RoleBase):
    pass

class RoleUpdate(BaseModel):
    name: Optional[str] = None
    level: Optional[int] = None
    description: Optional[str] = None

class Role(RoleBase):
    id: int
    
    model_config = ConfigDict(from_attributes=True)
