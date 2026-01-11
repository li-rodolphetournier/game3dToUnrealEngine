"""
Point d'entrée principal de l'API FastAPI.
"""

from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import ORJSONResponse

from app.api.v1.router import api_router
from app.core.config import settings
from app.core.logging import setup_logging


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """
    Gestion du cycle de vie de l'application.
    
    Setup au démarrage, cleanup à l'arrêt.
    """
    # Startup
    setup_logging()
    # TODO: Initialiser la connexion DB
    # TODO: Charger les modèles IA
    yield
    # Shutdown
    # TODO: Fermer les connexions


def create_app() -> FastAPI:
    """
    Factory pour créer l'application FastAPI.
    
    Returns:
        Instance FastAPI configurée
    """
    app = FastAPI(
        title=settings.PROJECT_NAME,
        description="API pour la migration de modèles 3D vers UE5",
        version="1.0.0",
        openapi_url=f"{settings.API_V1_PREFIX}/openapi.json",
        docs_url="/docs",
        redoc_url="/redoc",
        default_response_class=ORJSONResponse,
        lifespan=lifespan,
    )
    
    # CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.BACKEND_CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    
    # Routes
    app.include_router(api_router, prefix=settings.API_V1_PREFIX)
    
    # Health check
    @app.get("/health", tags=["health"])
    async def health_check():
        """Vérifie que l'API est opérationnelle."""
        return {"status": "healthy", "version": "1.0.0"}
    
    return app


app = create_app()


if __name__ == "__main__":
    import uvicorn
    
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
    )

