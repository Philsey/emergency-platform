# Emergency Response and Dispatch Coordination Platform

A distributed microservices-based system that simulates a national emergency response and dispatch coordination platform for Ghana.

## Microservices

| Service | Port | Description |
|---|---|---|
| Auth Service | 8001 | User authentication and authorization |
| Incident Service | 8002 | Emergency incident management and dispatch |
| Dispatch Tracking Service | 8003 | Real-time vehicle GPS tracking |
| Analytics Service | 8004 | Analytics and operational insights |

## How to Run Each Service

### 1. Auth Service
```
cd auth-service
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```

### 2. Incident Service
```
cd incident-service
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8002
```

### 3. Dispatch Tracking Service
```
cd dispatch-service
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8003
```

### 4. Analytics Service
```
cd analytics-service
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8004
```

## API Documentation
Once each service is running, visit:
- Auth Service: http://127.0.0.1:8001/docs
- Incident Service: http://127.0.0.1:8002/docs
- Dispatch Service: http://127.0.0.1:8003/docs
- Analytics Service: http://127.0.0.1:8004/docs

## Technologies Used
- Python 3.13
- FastAPI
- PostgreSQL
- SQLAlchemy
- JWT Authentication
- WebSockets