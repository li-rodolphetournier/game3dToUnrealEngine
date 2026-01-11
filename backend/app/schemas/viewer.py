"""
Schemas pour le viewer 3D.
"""

from typing import List, Optional
from uuid import UUID

from pydantic import BaseModel, Field


class BoundingBox(BaseModel):
    """Bounding box d'un mesh."""
    
    min_x: float = Field(..., description="X minimum")
    min_y: float = Field(..., description="Y minimum")
    min_z: float = Field(..., description="Z minimum")
    max_x: float = Field(..., description="X maximum")
    max_y: float = Field(..., description="Y maximum")
    max_z: float = Field(..., description="Z maximum")


class MeshStats(BaseModel):
    """Statistiques d'un mesh."""
    
    asset_id: UUID = Field(..., description="ID de l'asset")
    vertex_count: int = Field(..., description="Nombre de vertices")
    triangle_count: int = Field(..., description="Nombre de triangles")
    submesh_count: int = Field(..., description="Nombre de sous-meshes")
    material_count: int = Field(..., description="Nombre de matériaux")
    has_normals: bool = Field(..., description="Contient des normales")
    has_tangents: bool = Field(..., description="Contient des tangentes")
    has_uvs: bool = Field(..., description="Contient des UVs")
    has_vertex_colors: bool = Field(..., description="Contient des couleurs de vertex")
    bounding_box: BoundingBox = Field(..., description="Bounding box")
    
    # Statistiques d'optimisation
    acmr_before: Optional[float] = Field(None, description="ACMR avant optimisation")
    acmr_after: Optional[float] = Field(None, description="ACMR après optimisation")


class CompareRequest(BaseModel):
    """Requête de comparaison de meshes."""
    
    original_id: UUID = Field(..., description="ID du mesh original")
    processed_id: UUID = Field(..., description="ID du mesh traité")


class MeshComparisonStats(BaseModel):
    """Statistiques de comparaison."""
    
    vertex_reduction: float = Field(..., description="Réduction des vertices (%)")
    triangle_reduction: float = Field(..., description="Réduction des triangles (%)")
    file_size_reduction: float = Field(..., description="Réduction de taille (%)")
    acmr_improvement: Optional[float] = Field(None, description="Amélioration ACMR (%)")


class CompareResponse(BaseModel):
    """Réponse de comparaison de meshes."""
    
    original_url: str = Field(..., description="URL du mesh original (glTF)")
    processed_url: str = Field(..., description="URL du mesh traité (glTF)")
    original_stats: MeshStats = Field(..., description="Stats du mesh original")
    processed_stats: MeshStats = Field(..., description="Stats du mesh traité")
    comparison: MeshComparisonStats = Field(..., description="Statistiques de comparaison")

