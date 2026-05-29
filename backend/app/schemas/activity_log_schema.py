from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime

class UserTrackingBase(BaseModel):
    action: str
    ip_address: Optional[str] = None

class UserTrackingCreate(UserTrackingBase):
    user_id: int

class UserTracking(UserTrackingBase):
    id: int
    user_id: int
    timestamp: datetime
    
    model_config = ConfigDict(from_attributes=True)
