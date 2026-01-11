"""
Router principal de l'API v1.
"""

from fastapi import APIRouter

from app.api.v1.endpoints import archives, assets, conversion, viewer

api_router = APIRouter()

# Inclusion des sous-routers
api_router.include_router(
    archives.router,
    prefix="/archives",
    tags=["archives"],
)

api_router.include_router(
    assets.router,
    prefix="/assets",
    tags=["assets"],
)

api_router.include_router(
    conversion.router,
    prefix="/conversion",
    tags=["conversion"],
)

api_router.include_router(
    viewer.router,
    prefix="/viewer",
    tags=["viewer"],
)

