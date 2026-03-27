from fastapi import FastAPI, Depends
from sqlalchemy.orm import Session
from database import engine, get_db, Base
from models import AnalyticsLog
import requests
import os
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Analytics Service")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

INCIDENT_SERVICE_URL = os.getenv("INCIDENT_SERVICE_URL")
DISPATCH_SERVICE_URL = os.getenv("DISPATCH_SERVICE_URL")

@app.get("/analytics/response-times")
def get_response_times():
    try:
        response = requests.get(f"{INCIDENT_SERVICE_URL}/incidents/open")
        incidents = response.json()
        total = len(incidents)
        dispatched = len([i for i in incidents if i["status"] == "dispatched"])
        in_progress = len([i for i in incidents if i["status"] == "in_progress"])
        return {
            "total_open_incidents": total,
            "dispatched": dispatched,
            "in_progress": in_progress
        }
    except Exception as e:
        return {"error": str(e)}

@app.get("/analytics/incidents-by-region")
def get_incidents_by_region():
    try:
        response = requests.get(f"{INCIDENT_SERVICE_URL}/incidents/open")
        incidents = response.json()
        by_type = {}
        for incident in incidents:
            itype = incident["incident_type"]
            by_type[itype] = by_type.get(itype, 0) + 1
        return {"incidents_by_type": by_type}
    except Exception as e:
        return {"error": str(e)}

@app.get("/analytics/resource-utilization")
def get_resource_utilization():
    try:
        response = requests.get(f"{DISPATCH_SERVICE_URL}/vehicles")
        vehicles = response.json()
        total = len(vehicles)
        available = len([v for v in vehicles if v["status"] == "available"])
        deployed = len([v for v in vehicles if v["status"] != "available"])
        return {
            "total_vehicles": total,
            "available": available,
            "deployed": deployed
        }
    except Exception as e:
        return {"error": str(e)}