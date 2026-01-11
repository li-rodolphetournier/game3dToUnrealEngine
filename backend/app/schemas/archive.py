"""
Schemas pour les archives sources.
"""

from datetime import datetime
from enum import Enum
from typing import List, Optional
from uuid import UUID

from pydantic import BaseModel, Field


class ArchiveFormat(str, Enum):
    """Formats d'archives supportés."""
    
    VPK = "vpk"
    PFS = "pfs"


class ArchiveStatus(str, Enum):
    """États d'une archive."""
    
    PENDING = "pending"
    SCANNING = "scanning"
    READY = "ready"
    ERROR = "error"


class ArchiveCreate(BaseModel):
    """Schema pour la création d'une archive."""
    
    filename: str = Field(..., description="Nom du fichier")
    format: ArchiveFormat = Field(..., description="Format de l'archive")


class ArchiveResponse(BaseModel):
    """Schema de réponse pour une archive."""
    
    id: UUID = Field(..., description="ID unique de l'archive")
    filename: str = Field(..., description="Nom du fichier original")
    format: ArchiveFormat = Field(..., description="Format de l'archive")
    size: int = Field(..., description="Taille en bytes")
    status: ArchiveStatus = Field(..., description="État du traitement")
    asset_count: Optional[int] = Field(None, description="Nombre d'assets")
    created_at: datetime = Field(..., description="Date de création")
    scanned_at: Optional[datetime] = Field(None, description="Date du dernier scan")
    error_message: Optional[str] = Field(None, description="Message d'erreur si échec")
    
    model_config = {"from_attributes": True}


class AssetSummary(BaseModel):
    """Résumé d'un asset dans le scan."""
    
    path: str = Field(..., description="Chemin dans l'archive")
    name: str = Field(..., description="Nom du fichier")
    extension: str = Field(..., description="Extension")
    size: int = Field(..., description="Taille en bytes")
    type: str = Field(..., description="Type d'asset (mesh, texture, etc.)")


class ArchiveScanResult(BaseModel):
    """Résultat du scan d'une archive."""
    
    archive_id: UUID = Field(..., description="ID de l'archive")
    total_files: int = Field(..., description="Nombre total de fichiers")
    meshes: int = Field(..., description="Nombre de meshes")
    textures: int = Field(..., description="Nombre de textures")
    skeletons: int = Field(..., description="Nombre de squelettes")
    other: int = Field(..., description="Autres fichiers")
    assets: List[AssetSummary] = Field(default_factory=list, description="Liste des assets")

