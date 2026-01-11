"""
Endpoints pour la gestion des assets.
"""

from typing import List
from uuid import UUID

from fastapi import APIRouter, HTTPException, status
from fastapi.responses import StreamingResponse

from app.schemas.asset import AssetResponse, AssetTreeNode

router = APIRouter()


@router.get(
    "/{asset_id}",
    response_model=AssetResponse,
    summary="Détails d'un asset",
)
async def get_asset(asset_id: UUID) -> AssetResponse:
    """
    Retourne les détails d'un asset spécifique.
    
    Args:
        asset_id: ID de l'asset
        
    Returns:
        Détails de l'asset
    """
    # TODO: Implémenter
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Asset non trouvé",
    )


@router.get(
    "/{asset_id}/preview",
    summary="Preview 2D d'un asset",
)
async def get_asset_preview(asset_id: UUID) -> StreamingResponse:
    """
    Retourne une image de preview (thumbnail) d'un asset.
    
    Args:
        asset_id: ID de l'asset
        
    Returns:
        Image PNG en streaming
    """
    # TODO: Implémenter
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Asset non trouvé",
    )


@router.get(
    "/{asset_id}/preview3d",
    summary="Preview 3D d'un asset (glTF)",
)
async def get_asset_preview_3d(asset_id: UUID) -> StreamingResponse:
    """
    Retourne un fichier glTF pour prévisualisation 3D.
    
    Args:
        asset_id: ID de l'asset
        
    Returns:
        Fichier GLB en streaming
    """
    # TODO: Implémenter
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Asset non trouvé",
    )


@router.get(
    "/{asset_id}/download",
    summary="Télécharger un asset brut",
)
async def download_asset(asset_id: UUID) -> StreamingResponse:
    """
    Télécharge un asset dans son format original.
    
    Args:
        asset_id: ID de l'asset
        
    Returns:
        Fichier en streaming
    """
    # TODO: Implémenter
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Asset non trouvé",
    )

