from sqlalchemy import Column, Integer, String
from sqlalchemy.orm import relationship
from app.database import Base

class Role(Base):
    __tablename__ = "roles"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    level = Column(Integer, default=99)       # Hierarchy: 1=CEO, 2=HR, 3=TL, 4=ASE (lower = higher authority)
    description = Column(String, default="")  # Optional description
    
    users = relationship("User", back_populates="role")
