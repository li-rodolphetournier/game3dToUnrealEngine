#pragma once

#include <string>
#include <vector>
#include <memory>
#include <cstdint>
#include <glm/glm.hpp>

namespace ModelMigrator {

/**
 * Types d'assets supportés.
 */
enum class AssetType {
    MESH,
    TEXTURE,
    SKELETON,
    ANIMATION,
    MATERIAL,
    UNKNOWN
};

/**
 * Informations sur un asset dans une archive.
 */
struct AssetInfo {
    std::string path;       ///< Chemin complet dans l'archive
    std::string name;       ///< Nom du fichier
    std::string extension;  ///< Extension (sans le point)
    uint64_t size;          ///< Taille en bytes
    uint64_t offset;        ///< Offset dans l'archive
    AssetType type;         ///< Type d'asset
    bool compressed;        ///< Si compressé (zlib)
    
    /**
     * Détermine le type d'asset depuis l'extension.
     */
    static AssetType TypeFromExtension(const std::string& ext);
};

/**
 * Structure d'un vertex.
 */
struct Vertex {
    glm::vec3 position{0.0f};   ///< Position
    glm::vec3 normal{0.0f};     ///< Normale
    glm::vec4 tangent{0.0f};    ///< Tangente (xyz) + handedness (w)
    glm::vec2 texCoord{0.0f};   ///< Coordonnées UV
    glm::vec4 color{1.0f};      ///< Couleur de vertex
    
    // Skinning (optionnel)
    glm::ivec4 boneIndices{0};  ///< Indices des bones
    glm::vec4 boneWeights{0.0f}; ///< Poids des bones
};

/**
 * Sous-mesh (groupe de triangles avec un matériau).
 */
struct SubMesh {
    std::vector<Vertex> vertices;       ///< Liste des vertices
    std::vector<uint32_t> indices;      ///< Indices des triangles
    std::string materialName;           ///< Nom du matériau associé
    int materialIndex{-1};              ///< Index du matériau
};

/**
 * Données d'un mesh complet.
 */
struct MeshData {
    std::string name;                   ///< Nom du mesh
    std::vector<SubMesh> subMeshes;     ///< Sous-meshes
    glm::vec3 boundingBoxMin{0.0f};     ///< Bounding box min
    glm::vec3 boundingBoxMax{0.0f};     ///< Bounding box max
    
    /**
     * Calcule le nombre total de vertices.
     */
    size_t GetTotalVertexCount() const;
    
    /**
     * Calcule le nombre total de triangles.
     */
    size_t GetTotalTriangleCount() const;
    
    /**
     * Recalcule la bounding box.
     */
    void RecalculateBoundingBox();
};

/**
 * Formats de texture.
 */
enum class TextureFormat {
    RGBA8,      ///< 8 bits par canal, 4 canaux
    RGB8,       ///< 8 bits par canal, 3 canaux
    DXT1,       ///< Compression DXT1 (BC1)
    DXT3,       ///< Compression DXT3 (BC2)
    DXT5,       ///< Compression DXT5 (BC3)
    BC7,        ///< Compression BC7
    UNKNOWN
};

/**
 * Données d'une texture.
 */
struct TextureData {
    std::string name;                   ///< Nom de la texture
    uint32_t width{0};                  ///< Largeur en pixels
    uint32_t height{0};                 ///< Hauteur en pixels
    uint32_t mipLevels{1};              ///< Nombre de mip levels
    TextureFormat format{TextureFormat::UNKNOWN};
    std::vector<uint8_t> data;          ///< Données brutes
    bool sRGB{true};                    ///< Espace colorimétrique
};

/**
 * Bone d'un squelette.
 */
struct Bone {
    std::string name;                   ///< Nom du bone
    int parentIndex{-1};                ///< Index du parent (-1 si root)
    glm::mat4 localTransform{1.0f};     ///< Transformation locale
    glm::mat4 inverseBindPose{1.0f};    ///< Inverse bind pose
};

/**
 * Données d'un squelette.
 */
struct SkeletonData {
    std::string name;                   ///< Nom du squelette
    std::vector<Bone> bones;            ///< Liste des bones
    
    /**
     * Trouve un bone par son nom.
     * @return Index du bone ou -1 si non trouvé
     */
    int FindBone(const std::string& name) const;
};

/**
 * Données d'un matériau PBR.
 */
struct MaterialData {
    std::string name;                   ///< Nom du matériau
    
    // Textures
    std::string diffuseTexture;         ///< Chemin texture diffuse/albedo
    std::string normalTexture;          ///< Chemin normal map
    std::string specularTexture;        ///< Chemin specular map
    std::string roughnessTexture;       ///< Chemin roughness map
    std::string aoTexture;              ///< Chemin ambient occlusion
    std::string emissiveTexture;        ///< Chemin emissive map
    
    // Valeurs par défaut
    glm::vec4 baseColor{1.0f};          ///< Couleur de base
    float metallic{0.0f};               ///< Métallique
    float roughness{0.5f};              ///< Rugosité
    glm::vec3 emissive{0.0f};           ///< Émissif
    float opacity{1.0f};                ///< Opacité
};

/**
 * Package d'assets complet pour l'export.
 */
struct AssetPackage {
    std::string name;                           ///< Nom du package
    std::vector<MeshData> meshes;               ///< Meshes
    std::vector<TextureData> textures;          ///< Textures
    std::vector<MaterialData> materials;        ///< Matériaux
    std::unique_ptr<SkeletonData> skeleton;     ///< Squelette (optionnel)
};

} // namespace ModelMigrator

