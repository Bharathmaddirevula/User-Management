from pydantic import BaseModel

class FeatureBase(BaseModel):
    key: str
    name: str
    enabled: bool

class FeatureCreate(FeatureBase):
    pass

class FeatureUpdate(BaseModel):
    enabled: bool

class Feature(FeatureBase):
    id: int

    class Config:
        from_attributes = True
