from pydantic import BaseModel
from typing import Optional
from uuid import UUID
from datetime import datetime

class VehicleRegister(BaseModel):
    unit_id: str
    unit_type: str
    incident_id: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class LocationUpdate(BaseModel):
    latitude: float
    longitude: float

class VehicleResponse(BaseModel):
    id: UUID
    unit_id: str
    unit_type: str
    incident_id: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    status: str
    last_updated: datetime

    class Config:
        from_attributes = True