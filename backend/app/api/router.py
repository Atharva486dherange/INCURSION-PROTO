"""Top-level API router."""

from fastapi import APIRouter

from app.api.routes.health import router as health_router
from app.api.routes.journey import router as journey_router

api_router = APIRouter(prefix="/api")
api_router.include_router(health_router)
api_router.include_router(journey_router)

from app.api.routes.setuai import router as setuai_router

api_router.include_router(setuai_router)

from app.api.routes.preparation import router as preparation_router

api_router.include_router(preparation_router)
