#pragma once

#include <string>
#include <vector>
#include <memory>
#include "types/AssetTypes.hpp"

namespace ModelMigrator {

/**
 * Représente une archive ouverte.
 */
struct Archive {
    std::string path;                   ///< Chemin du fichier
    std::string format;                 ///< Format (vpk, pfs, etc.)
    size_t fileCount{0};                ///< Nombre de fichiers
    std::vector<uint8_t> data;          ///< Données brutes (optionnel)
    void* handle{nullptr};              ///< Handle interne
};

/**
 * Interface pour les readers de jeux sources.
 * 
 * Chaque jeu source (EQ2, WoW, etc.) implémente cette interface
 * pour permettre l'extraction de ses assets.
 */
class IAssetReader {
public:
    virtual ~IAssetReader() = default;
    
    /**
     * Retourne l'identifiant unique du reader.
     */
    virtual std::string GetId() const = 0;
    
    /**
     * Retourne le nom affiché du reader.
     */
    virtual std::string GetDisplayName() const = 0;
    
    /**
     * Retourne les extensions de fichiers supportées.
     */
    virtual std::vector<std::string> GetSupportedExtensions() const = 0;
    
    /**
     * Vérifie si le reader peut lire ce fichier.
     * 
     * @param path Chemin du fichier
     * @return true si le fichier peut être lu
     */
    virtual bool CanRead(const std::string& path) const = 0;
    
    /**
     * Ouvre une archive.
     * 
     * @param path Chemin de l'archive
     * @return Archive ouverte ou nullptr si échec
     */
    virtual std::unique_ptr<Archive> OpenArchive(const std::string& path) = 0;
    
    /**
     * Liste les assets dans une archive.
     * 
     * @param archive Archive ouverte
     * @return Liste des informations sur les assets
     */
    virtual std::vector<AssetInfo> ListAssets(const Archive& archive) = 0;
    
    /**
     * Extrait un asset brut de l'archive.
     * 
     * @param archive Archive ouverte
     * @param path Chemin de l'asset dans l'archive
     * @return Données brutes de l'asset
     */
    virtual std::vector<uint8_t> ExtractAsset(
        const Archive& archive,
        const std::string& path
    ) = 0;
    
    /**
     * Lit un mesh depuis les données brutes.
     * 
     * @param data Données brutes
     * @return Mesh parsé
     */
    virtual std::unique_ptr<MeshData> ReadMesh(const std::vector<uint8_t>& data) = 0;
    
    /**
     * Lit une texture depuis les données brutes.
     * 
     * @param data Données brutes
     * @return Texture parsée
     */
    virtual std::unique_ptr<TextureData> ReadTexture(const std::vector<uint8_t>& data) = 0;
    
    /**
     * Lit un squelette depuis les données brutes.
     * 
     * @param data Données brutes
     * @return Squelette parsé
     */
    virtual std::unique_ptr<SkeletonData> ReadSkeleton(const std::vector<uint8_t>& data) = 0;
};

} // namespace ModelMigrator

