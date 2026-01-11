"""
Endpoints pour la conversion d'assets.
"""

from typing import List
from uuid import UUID

from fastapi import APIRouter, HTTPException, status

from app.schemas.conversion import (
    ConversionJobCreate,
    ConversionJobResponse,
    ExporterInfo,
    ReaderInfo,
)

router = APIRouter()


@router.get(
    "/readers",
    response_model=List[ReaderInfo],
    summary="Liste les readers disponibles",
)
async def list_readers() -> List[ReaderInfo]:
    """
    Retourne la liste des readers (sources) disponibles.
    
    Returns:
        Liste des readers avec leurs capacités
    """
    return [
        ReaderInfo(
            id="model01",
            name="Model 01",
            description="Lecture des archives VPK/PFS",
            extensions=[".vpk", ".pfs"],
            icon="gamepad",
        ),
    ]


@router.get(
    "/exporters",
    response_model=List[ExporterInfo],
    summary="Liste les exporters disponibles",
)
async def list_exporters() -> List[ExporterInfo]:
    """
    Retourne la liste des exporters (destinations) disponibles.
    
    Returns:
        Liste des exporters avec leurs capacités
    """
    return [
        ExporterInfo(
            id="ue5",
            name="Unreal Engine 5",
            description="Export via Datasmith SDK ou FBX",
            formats=[".udatasmith", ".fbx"],
            icon="unreal",
        ),
        ExporterInfo(
            id="gltf",
            name="glTF 2.0",
            description="Format standard web et Blender",
            formats=[".gltf", ".glb"],
            icon="box",
        ),
    ]


@router.post(
    "/jobs",
    response_model=ConversionJobResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Créer un job de conversion",
)
async def create_conversion_job(
    data: ConversionJobCreate,
) -> ConversionJobResponse:
    """
    Crée et lance un nouveau job de conversion.
    
    Args:
        data: Paramètres de conversion
        
    Returns:
        Informations sur le job créé
    """
    # TODO: Implémenter avec Celery
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="Conversion non encore implémentée",
    )


@router.get(
    "/jobs",
    response_model=List[ConversionJobResponse],
    summary="Liste les jobs de conversion",
)
async def list_jobs() -> List[ConversionJobResponse]:
    """
    Retourne la liste de tous les jobs de conversion.
    
    Returns:
        Liste des jobs
    """
    # TODO: Implémenter
    return []


@router.get(
    "/jobs/{job_id}",
    response_model=ConversionJobResponse,
    summary="Détails d'un job",
)
async def get_job(job_id: UUID) -> ConversionJobResponse:
    """
    Retourne les détails d'un job de conversion.
    
    Args:
        job_id: ID du job
        
    Returns:
        Détails du job
    """
    # TODO: Implémenter
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Job non trouvé",
    )


@router.post(
    "/jobs/{job_id}/cancel",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Annuler un job",
)
async def cancel_job(job_id: UUID) -> None:
    """
    Annule un job de conversion en cours.
    
    Args:
        job_id: ID du job
    """
    # TODO: Implémenter
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Job non trouvé",
    )

