from fastapi import FastAPI, Depends, HTTPException, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session
from database import engine, get_db, Base
from models import Vehicle
from schemas import VehicleRegister, LocationUpdate, VehicleResponse
from typing import List
import json
from datetime import datetime
from fastapi.middleware.cors import CORSMiddleware

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Dispatch Tracking Service")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Store active websocket connections
active_connections: List[WebSocket] = []

async def broadcast(message: dict):
    for connection in active_connections:
        try:
            await connection.send_text(json.dumps(message))
        except:
            active_connections.remove(connection)

@app.websocket("/ws/track")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    active_connections.append(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        active_connections.remove(websocket)

@app.post("/vehicles/register", response_model=VehicleResponse)
def register_vehicle(vehicle: VehicleRegister, db: Session = Depends(get_db)):
    existing = db.query(Vehicle).filter(Vehicle.unit_id == vehicle.unit_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Vehicle already registered")
    new_vehicle = Vehicle(
        unit_id=vehicle.unit_id,
        unit_type=vehicle.unit_type,
        incident_id=vehicle.incident_id,
        latitude=vehicle.latitude,
        longitude=vehicle.longitude
    )
    db.add(new_vehicle)
    db.commit()
    db.refresh(new_vehicle)
    return new_vehicle

@app.get("/vehicles", response_model=List[VehicleResponse])
def get_vehicles(db: Session = Depends(get_db)):
    return db.query(Vehicle).all()

@app.get("/vehicles/{id}/location", response_model=VehicleResponse)
def get_vehicle_location(id: str, db: Session = Depends(get_db)):
    vehicle = db.query(Vehicle).filter(Vehicle.unit_id == id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return vehicle

@app.put("/vehicles/{id}/location", response_model=VehicleResponse)
async def update_location(id: str, update: LocationUpdate, db: Session = Depends(get_db)):
    vehicle = db.query(Vehicle).filter(Vehicle.unit_id == id).first()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    vehicle.latitude = update.latitude
    vehicle.longitude = update.longitude
    vehicle.last_updated = datetime.utcnow()
    db.commit()
    db.refresh(vehicle)
    await broadcast({
        "unit_id": vehicle.unit_id,
        "unit_type": vehicle.unit_type,
        "latitude": vehicle.latitude,
        "longitude": vehicle.longitude,
        "last_updated": str(vehicle.last_updated)
    })
    return vehicle