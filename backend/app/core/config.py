"""
Configuration de l'application via variables d'environnement.
"""

from functools import lru_cache
from typing import List

from pydantic import AnyHttpUrl, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """
    Configuration de l'application.
    
    Charge automatiquement depuis les variables d'environnement
    et le fichier .env.
    """
    
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
    )
    
    # === Application ===
    PROJECT_NAME: str = "Model Migrator"
    DEBUG: bool = False
    API_V1_PREFIX: str = "/api/v1"
    
    # === Sécurité ===
    SECRET_KEY: str = "change-me-in-production-with-secure-random-key"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 jours
    
    # === Base de données ===
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/modelmigrator"
    
    # === Redis ===
    REDIS_URL: str = "redis://localhost:6379/0"
    
    # === CORS ===
    BACKEND_CORS_ORIGINS: List[AnyHttpUrl] = []
    
    @field_validator("BACKEND_CORS_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: str | List[str]) -> List[str]:
        """Parse les origines CORS depuis une string ou une liste."""
        if isinstance(v, str) and not v.startswith("["):
            return [i.strip() for i in v.split(",")]
        elif isinstance(v, list):
            return v
        return ["http://localhost:3000", "http://127.0.0.1:3000"]
    
    # === Fichiers ===
    UPLOAD_DIR: str = "./uploads"
    OUTPUT_DIR: str = "./output"
    MAX_UPLOAD_SIZE: int = 500 * 1024 * 1024  # 500 MB
    
    # === IA ===
    AI_MODEL_PATH: str = "./models"
    UPSCALE_FACTOR: int = 4
    USE_GPU: bool = True
    
    # === Processing ===
    NANITE_OPTIMIZATION: bool = True
    GENERATE_LODS: bool = True
    LOD_COUNT: int = 4


@lru_cache
def get_settings() -> Settings:
    """
    Retourne l'instance Settings mise en cache.
    
    Returns:
        Instance Settings singleton
    """
    return Settings()


settings = get_settings()

