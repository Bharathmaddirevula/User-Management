from sqlalchemy import Column, Integer, String, Boolean
from app.database import Base

class Feature(Base):
    __tablename__ = "features"
    
    id = Column(Integer, primary_key=True, index=True)
    key = Column(String, unique=True, index=True)
    name = Column(String)
    enabled = Column(Boolean, default=True)
