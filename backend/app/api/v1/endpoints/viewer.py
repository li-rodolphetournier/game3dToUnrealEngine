"""
Endpoints pour le viewer 3D.
"""

from typing import List
from uuid import UUID

from fastapi import APIRouter, HTTPException, status
from fastapi.responses import StreamingResponse

from app.schemas.viewer import CompareRequest, CompareResponse, MeshStats

router = APIRouter()


@router.get(
    "/mesh/{asset_id}",
    summary="Récupérer un mesh pour le viewer",
)
async def get_mesh_for_viewer(
    asset_id: UUID,
    optimize: bool = True,
) -> StreamingResponse:
    """
    Retourne un mesh au format glTF optimisé pour le viewer web.
    
    Args:
        asset_id: ID de l'asset mesh
        optimize: Appliquer l'optimisation meshoptimizer
        
    Returns:
        Fichier GLB en streaming
    """
    # TODO: Implémenter avec le core C++
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Asset non trouvé",
    )


@router.get(
    "/mesh/{asset_id}/stats",
    response_model=MeshStats,
    summary="Statistiques d'un mesh",
)
async def get_mesh_stats(asset_id: UUID) -> MeshStats:
    """
    Retourne les statistiques d'un mesh (vertices, triangles, etc.).
    
    Args:
        asset_id: ID de l'asset
        
    Returns:
        Statistiques du mesh
    """
    # TODO: Implémenter
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Asset non trouvé",
    )


@router.get(
    "/texture/{asset_id}",
    summary="Récupérer une texture pour le viewer",
)
async def get_texture_for_viewer(
    asset_id: UUID,
    format: str = "png",
) -> StreamingResponse:
    """
    Retourne une texture convertie pour le viewer web.
    
    Args:
        asset_id: ID de l'asset texture
        format: Format de sortie (png, jpg, webp)
        
    Returns:
        Image en streaming
    """
    # TODO: Implémenter
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Asset non trouvé",
    )


@router.post(
    "/compare",
    response_model=CompareResponse,
    summary="Comparer avant/après traitement",
)
async def compare_meshes(data: CompareRequest) -> CompareResponse:
    """
    Compare un mesh original avec sa version traitée.
    
    Args:
        data: IDs des meshes à comparer
        
    Returns:
        URLs des meshes et statistiques comparatives
    """
    # TODO: Implémenter
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Comparaison non encore implémentée",
    )

