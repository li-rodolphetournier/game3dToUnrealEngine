#pragma once

#include <string>
#include <vector>
#include "types/AssetTypes.hpp"

namespace ModelMigrator {

/**
 * Résultat d'une opération d'export.
 */
struct ExportResult {
    bool success{false};                ///< Si l'export a réussi
    std::string outputPath;             ///< Chemin du fichier généré
    std::string errorMessage;           ///< Message d'erreur si échec
    size_t bytesWritten{0};             ///< Taille du fichier généré
};

/**
 * Interface pour les exporters vers les moteurs cibles.
 * 
 * Chaque moteur cible (UE5, Unity, etc.) implémente cette interface
 * pour permettre l'export des assets traités.
 */
class IAssetWriter {
public:
    virtual ~IAssetWriter() = default;
    
    /**
     * Retourne l'identifiant unique de l'exporter.
     */
    virtual std::string GetId() const = 0;
    
    /**
     * Retourne le nom affiché de l'exporter.
     */
    virtual std::string GetDisplayName() const = 0;
    
    /**
     * Retourne les formats de sortie supportés.
     */
    virtual std::vector<std::string> GetSupportedFormats() const = 0;
    
    /**
     * Exporte un mesh.
     * 
     * @param mesh Données du mesh
     * @param outputPath Chemin de sortie
     * @return Résultat de l'export
     */
    virtual ExportResult ExportMesh(
        const MeshData& mesh,
        const std::string& outputPath
    ) = 0;
    
    /**
     * Exporte une texture.
     * 
     * @param texture Données de la texture
     * @param outputPath Chemin de sortie
     * @return Résultat de l'export
     */
    virtual ExportResult ExportTexture(
        const TextureData& texture,
        const std::string& outputPath
    ) = 0;
    
    /**
     * Exporte un matériau.
     * 
     * @param material Données du matériau
     * @param outputPath Chemin de sortie
     * @return Résultat de l'export
     */
    virtual ExportResult ExportMaterial(
        const MaterialData& material,
        const std::string& outputPath
    ) = 0;
    
    /**
     * Exporte un package complet.
     * 
     * @param package Package d'assets
     * @param outputPath Chemin de sortie
     * @return Résultat de l'export
     */
    virtual ExportResult ExportPackage(
        const AssetPackage& package,
        const std::string& outputPath
    ) = 0;
};

} // namespace ModelMigrator

