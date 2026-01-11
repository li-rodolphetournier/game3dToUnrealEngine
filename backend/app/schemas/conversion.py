"""
Schemas pour la conversion d'assets.
"""

from datetime import datetime
from enum import Enum
from typing import List, Optional
from uuid import UUID

from pydantic import BaseModel, Field


class JobStatus(str, Enum):
    """États d'un job de conversion."""
    
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"


class JobPhase(str, Enum):
    """Phases de conversion."""
    
    EXTRACTING = "extracting"
    PROCESSING = "processing"
    ENHANCING = "enhancing"
    EXPORTING = "exporting"


class ProcessingOptions(BaseModel):
    """Options de traitement des meshes."""
    
    weld_vertices: bool = Field(True, description="Souder les vertices dupliqués")
    weld_threshold: float = Field(0.0001, description="Seuil de soudure")
    recalculate_normals: bool = Field(True, description="Recalculer les normales")
    generate_tangents: bool = Field(True, description="Générer les tangentes")
    optimize_for_nanite: bool = Field(True, description="Optimiser pour Nanite")
    generate_lods: bool = Field(True, description="Générer les LODs")
    lod_count: int = Field(4, ge=1, le=8, description="Nombre de LODs")


class EnhancementOptions(BaseModel):
    """Options d'amélioration IA."""
    
    upscale_textures: bool = Field(False, description="Upscaler les textures")
    upscale_factor: int = Field(4, description="Facteur d'upscale (2x ou 4x)")
    generate_normal_maps: bool = Field(False, description="Générer normal maps")
    generate_roughness: bool = Field(False, description="Générer roughness maps")


class ExportOptions(BaseModel):
    """Options d'export."""
    
    format: str = Field("ue5", description="Format de sortie")
    output_path: Optional[str] = Field(None, description="Chemin de sortie")
    create_materials: bool = Field(True, description="Créer les matériaux")
    embed_textures: bool = Field(False, description="Intégrer les textures")


class ReaderInfo(BaseModel):
    """Informations sur un reader disponible."""
    
    id: str = Field(..., description="ID du reader")
    name: str = Field(..., description="Nom affiché")
    description: str = Field(..., description="Description")
    extensions: List[str] = Field(..., description="Extensions supportées")
    icon: str = Field(..., description="Icône")


class ExporterInfo(BaseModel):
    """Informations sur un exporter disponible."""
    
    id: str = Field(..., description="ID de l'exporter")
    name: str = Field(..., description="Nom affiché")
    description: str = Field(..., description="Description")
    formats: List[str] = Field(..., description="Formats de sortie")
    icon: str = Field(..., description="Icône")


class ConversionJobCreate(BaseModel):
    """Schema pour créer un job de conversion."""
    
    source_reader: str = Field(..., description="ID du reader source")
    target_exporter: str = Field(..., description="ID de l'exporter cible")
    asset_ids: List[UUID] = Field(..., min_length=1, description="IDs des assets à convertir")
    processing: ProcessingOptions = Field(default_factory=ProcessingOptions)
    enhancement: EnhancementOptions = Field(default_factory=EnhancementOptions)
    export: ExportOptions = Field(default_factory=ExportOptions)


class ConversionProgress(BaseModel):
    """Progression d'un job."""
    
    phase: JobPhase = Field(..., description="Phase actuelle")
    current_asset: Optional[str] = Field(None, description="Asset en cours")
    progress: float = Field(..., ge=0, le=100, description="Pourcentage global")
    estimated_time_remaining: Optional[int] = Field(None, description="Temps restant en secondes")


class ConversionStats(BaseModel):
    """Statistiques d'une conversion terminée."""
    
    meshes_processed: int = Field(..., description="Meshes traités")
    textures_processed: int = Field(..., description="Textures traitées")
    total_size: int = Field(..., description="Taille totale en bytes")
    duration: int = Field(..., description="Durée en secondes")


class ConversionJobResponse(BaseModel):
    """Schema de réponse pour un job de conversion."""
    
    id: UUID = Field(..., description="ID du job")
    status: JobStatus = Field(..., description="État du job")
    progress: Optional[ConversionProgress] = Field(None, description="Progression")
    stats: Optional[ConversionStats] = Field(None, description="Statistiques finales")
    output_path: Optional[str] = Field(None, description="Chemin de sortie")
    error_message: Optional[str] = Field(None, description="Message d'erreur")
    created_at: datetime = Field(..., description="Date de création")
    started_at: Optional[datetime] = Field(None, description="Date de démarrage")
    completed_at: Optional[datetime] = Field(None, description="Date de fin")
    
    model_config = {"from_attributes": True}

