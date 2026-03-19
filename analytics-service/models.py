from sqlalchemy import Column, String, DateTime, Float
from sqlalchemy.dialects.postgresql import UUID
from database import Base
import uuid
from datetime import datetime

class AnalyticsLog(Base):
    __tablename__ = "analytics_logs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    incident_id = Column(String, nullable=True)
    incident_type = Column(String, nullable=True)
    region = Column(String, nullable=True)
    assigned_unit = Column(String, nullable=True)
    assigned_unit_type = Column(String, nullable=True)
    status = Column(String, nullable=True)
    response_time = Column(Float, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)