"""
Endpoints pour la gestion des archives sources.
"""

from typing import List
from uuid import UUID

from fastapi import APIRouter, File, HTTPException, UploadFile, status

from app.schemas.archive import ArchiveCreate, ArchiveResponse, ArchiveScanResult

router = APIRouter()


@router.post(
    "/upload",
    response_model=ArchiveResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Upload une archive source",
    description="Upload un fichier archive pour extraction",
)
async def upload_archive(
    file: UploadFile = File(...),
) -> ArchiveResponse:
    """
    Upload et enregistre une archive source.
    
    Args:
        file: Fichier archive (.vpk ou .pfs)
        
    Returns:
        Informations sur l'archive créée
        
    Raises:
        HTTPException: Si le format n'est pas supporté
    """
    # TODO: Implémenter l'upload
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Upload non encore implémenté",
    )


@router.get(
    "",
    response_model=List[ArchiveResponse],
    summary="Liste les archives",
)
async def list_archives() -> List[ArchiveResponse]:
    """
    Retourne la liste de toutes les archives importées.
    
    Returns:
        Liste des archives
    """
    # TODO: Implémenter le listing
    return []


@router.get(
    "/{archive_id}",
    response_model=ArchiveResponse,
    summary="Détails d'une archive",
)
async def get_archive(archive_id: UUID) -> ArchiveResponse:
    """
    Retourne les détails d'une archive spécifique.
    
    Args:
        archive_id: ID de l'archive
        
    Returns:
        Détails de l'archive
    """
    # TODO: Implémenter
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Archive non trouvée",
    )


@router.get(
    "/{archive_id}/scan",
    response_model=ArchiveScanResult,
    summary="Scanner une archive",
)
async def scan_archive(archive_id: UUID) -> ArchiveScanResult:
    """
    Lance le scan d'une archive pour lister son contenu.
    
    Args:
        archive_id: ID de l'archive
        
    Returns:
        Résultat du scan avec liste des assets
    """
    # TODO: Implémenter le scan
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Archive non trouvée",
    )


@router.delete(
    "/{archive_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Supprimer une archive",
)
async def delete_archive(archive_id: UUID) -> None:
    """
    Supprime une archive et ses fichiers associés.
    
    Args:
        archive_id: ID de l'archive
    """
    # TODO: Implémenter la suppression
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Archive non trouvée",
    )

