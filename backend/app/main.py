from fastapi import FastAPI
from app.database import engine, Base, run_migrations

# Import models so Base.metadata.create_all can see them
from app.models.user import User
from app.models.role import Role
from app.models.activity_log import UserTracking
from app.models.feature import Feature

# Import routers
from app.routers import users, roles, logs, features, auth, ocr

from fastapi.middleware.cors import CORSMiddleware
from app.middleware.tracking import TrackingMiddleware

# Create the database tables, then apply any missing column migrations
Base.metadata.create_all(bind=engine)
run_migrations()

app = FastAPI(title="User Management and Tracking API")

# Add middlewares
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(TrackingMiddleware)

# Include routers
app.include_router(roles.router)
app.include_router(users.router)
app.include_router(logs.router)
app.include_router(features.router)
app.include_router(auth.router)
app.include_router(ocr.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to the User Management API. Visit /docs for the API documentation."}
