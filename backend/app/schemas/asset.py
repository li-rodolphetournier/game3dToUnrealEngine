"""
Schemas pour les assets.
"""

from datetime import datetime
from enum import Enum
from typing import List, Optional
from uuid import UUID

from pydantic import BaseModel, Field


class AssetType(str, Enum):
    """Types d'assets supportés."""
    
    MESH = "mesh"
    TEXTURE = "texture"
    SKELETON = "skeleton"
    ANIMATION = "animation"
    MATERIAL = "material"
    UNKNOWN = "unknown"


class AssetResponse(BaseModel):
    """Schema de réponse pour un asset."""
    
    id: UUID = Field(..., description="ID unique de l'asset")
    archive_id: UUID = Field(..., description="ID de l'archive parent")
    path: str = Field(..., description="Chemin dans l'archive")
    name: str = Field(..., description="Nom du fichier")
    extension: str = Field(..., description="Extension")
    type: AssetType = Field(..., description="Type d'asset")
    size: int = Field(..., description="Taille en bytes")
    
    # Métadonnées optionnelles selon le type
    vertex_count: Optional[int] = Field(None, description="Nombre de vertices (mesh)")
    triangle_count: Optional[int] = Field(None, description="Nombre de triangles (mesh)")
    width: Optional[int] = Field(None, description="Largeur (texture)")
    height: Optional[int] = Field(None, description="Hauteur (texture)")
    format: Optional[str] = Field(None, description="Format spécifique")
    
    created_at: datetime = Field(..., description="Date d'extraction")
    
    model_config = {"from_attributes": True}


class AssetTreeNode(BaseModel):
    """Nœud dans l'arbre des assets."""
    
    id: str = Field(..., description="ID du nœud")
    name: str = Field(..., description="Nom affiché")
    type: str = Field(..., description="Type: folder ou asset type")
    path: str = Field(..., description="Chemin complet")
    children: List["AssetTreeNode"] = Field(default_factory=list, description="Enfants")
    asset_id: Optional[UUID] = Field(None, description="ID de l'asset si c'est un fichier")
    
    model_config = {"from_attributes": True}


# Résolution des références forward
AssetTreeNode.model_rebuild()

