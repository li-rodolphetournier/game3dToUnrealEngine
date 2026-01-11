# 🎮 Plan Projet : Application Migration Modèles 3D

> **EverQuest 2 → Unreal Engine 5**  
> Architecture modulaire extensible pour d'autres moteurs

---

## 📋 Table des Matières

1. [Vue d'Ensemble](#1-vue-densemble)
2. [Architecture Globale](#2-architecture-globale)
3. [Modules Détaillés](#3-modules-détaillés)
4. [Structure des Fichiers](#4-structure-des-fichiers)
5. [Pipeline de Conversion](#5-pipeline-de-conversion)
6. [APIs et Interfaces](#6-apis-et-interfaces)
7. [Technologies et Dépendances](#7-technologies-et-dépendances)
8. [Plan de Développement](#8-plan-de-développement)
9. [Tests et Validation](#9-tests-et-validation)

---

## 1. Vue d'Ensemble

### 1.1 Objectif Principal

Créer une **application hybride C++/Python** avec une **interface web React** permettant de :

1. ✅ Extraire les modèles 3D, textures et animations d'EverQuest 2
2. ✅ Nettoyer et optimiser les meshes (soudure sommets, recalcul normales)
3. ✅ Améliorer les textures via IA (upscaling, génération de maps)
4. ✅ Exporter vers Unreal Engine 5 (et autres moteurs)
5. ✅ Architecture modulaire pour ajouter d'autres jeux sources/cibles

### 1.2 Cas d'Usage

```
┌─────────────────────────────────────────────────────────────────┐
│                        SOURCES (Import)                          │
├─────────────────────────────────────────────────────────────────┤
│  EverQuest 2     │  WoW (futur)    │  FFXIV (futur)   │  ...   │
│  .vpk, .pfs      │  .mpq, .m2      │  .sqpack         │        │
│  .ter, .mdl      │  .wmo, .adt     │  .mdl            │        │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│              CORE ENGINE (Traitement Unifié)                     │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐        │
│  │ Archive  │→ │  Mesh    │→ │ Texture  │→ │ Skeleton │        │
│  │ Reader   │  │ Fixer    │  │ Enhancer │  │ Mapper   │        │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘        │
│                                                                  │
│  Format Intermédiaire Unifié : .glTF 2.0 + métadonnées JSON     │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                        TARGETS (Export)                          │
├─────────────────────────────────────────────────────────────────┤
│  Unreal Engine 5 │  Unity (futur)  │  Blender (futur) │  FBX   │
│  Datasmith SDK   │  .fbx, .asset   │  .blend          │        │
└─────────────────────────────────────────────────────────────────┘
```

### 1.3 Principes Architecturaux

| Principe | Application |
|----------|-------------|
| **Modulaire** | Chaque jeu source = 1 plugin d'import, chaque moteur cible = 1 plugin d'export |
| **Extensible** | Interface commune `IAssetReader` et `IAssetWriter` |
| **Hybride** | C++ pour parsing/perf, Python pour IA/orchestration, React pour UI |
| **Pipeline** | Jobs asynchrones avec suivi de progression |
| **Réversible** | Conserver les données originales, transformation non-destructive |

---

## 2. Architecture Globale

### 2.1 Diagramme d'Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           FRONTEND (React + TypeScript)                  │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐       │
│  │  Dashboard  │ │ File Browser│ │ 3D Viewer   │ │ Job Monitor │       │
│  │  (stats)    │ │ (archives)  │ │ (preview)   │ │ (progress)  │       │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘       │
└────────────────────────────────┬────────────────────────────────────────┘
                                 │ REST API + WebSocket
                                 ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        BACKEND (FastAPI + Python)                        │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐       │
│  │ API Gateway │ │ Job Manager │ │ Plugin Mgr  │ │ AI Service  │       │
│  │ (REST)      │ │ (Celery)    │ │ (registry)  │ │ (upscale)   │       │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘       │
└────────────────────────────────┬────────────────────────────────────────┘
                                 │ Python bindings (pybind11)
                                 ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                          CORE ENGINE (C++)                               │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                        PLUGIN SYSTEM                             │   │
│  │  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐        │   │
│  │  │  EQ2 Reader   │  │  WoW Reader   │  │  FFXIV Reader │  ...   │   │
│  │  │  (LibEQ2)     │  │  (future)     │  │  (future)     │        │   │
│  │  └───────────────┘  └───────────────┘  └───────────────┘        │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                      PROCESSING PIPELINE                         │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐            │   │
│  │  │ Archive  │→│ Geometry │→│ Material │→│ Skeleton │            │   │
│  │  │ Extract  │ │ Process  │ │ Process  │ │ Process  │            │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘            │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │                        EXPORT SYSTEM                             │   │
│  │  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐        │   │
│  │  │ UE5 Datasmith │  │  FBX Export   │  │ glTF Export   │  ...   │   │
│  │  │  (primary)    │  │  (fallback)   │  │  (universal)  │        │   │
│  │  └───────────────┘  └───────────────┘  └───────────────┘        │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
                                 │
                    ┌────────────┼────────────┐
                    ▼            ▼            ▼
              ┌──────────┐ ┌──────────┐ ┌──────────┐
              │PostgreSQL│ │  Redis   │ │  MinIO   │
              │(metadata)│ │ (cache)  │ │ (files)  │
              └──────────┘ └──────────┘ └──────────┘
```

### 2.2 Flux de Données

```
1. UPLOAD/SELECT
   User sélectionne archives EQ2 (.vpk)
   └→ Stockage MinIO + entrée DB

2. SCAN
   Core C++ scan les archives
   └→ Index des assets (meshes, textures, etc.)
   └→ Arbre de fichiers en DB

3. SELECT
   User sélectionne assets à convertir
   └→ Job créé dans Celery

4. EXTRACT
   Core C++ extrait les fichiers
   └→ Fichiers temporaires

5. PROCESS
   Pipeline de traitement :
   ├→ Geometry : soudure sommets, normales
   ├→ Materials : extraction textures DDS
   ├→ Textures : upscale IA (optionnel)
   └→ Skeleton : mapping os

6. EXPORT
   Génération format cible
   └→ UE5 via Datasmith ou FBX

7. DELIVER
   Fichiers disponibles au téléchargement
   └→ Ou push direct dans projet UE5
```

---

## 3. Modules Détaillés

### 3.1 Module : Core Reader (C++)

**Responsabilité** : Lecture et parsing des fichiers sources

#### 3.1.1 Interface Commune

```cpp
// core/include/interfaces/IAssetReader.hpp

#pragma once
#include <string>
#include <vector>
#include <memory>
#include "AssetTypes.hpp"

namespace ModelMigrator {

/**
 * Interface pour les lecteurs d'assets de différents jeux.
 * Chaque jeu source implémente cette interface.
 */
class IAssetReader {
public:
    virtual ~IAssetReader() = default;
    
    /**
     * Identifiant unique du reader (ex: "eq2", "wow", "ffxiv")
     */
    virtual std::string GetId() const = 0;
    
    /**
     * Nom affiché dans l'UI
     */
    virtual std::string GetDisplayName() const = 0;
    
    /**
     * Extensions supportées (ex: {".vpk", ".pfs"})
     */
    virtual std::vector<std::string> GetSupportedExtensions() const = 0;
    
    /**
     * Vérifie si un fichier peut être lu par ce reader
     */
    virtual bool CanRead(const std::string& filePath) const = 0;
    
    /**
     * Ouvre une archive et retourne son contenu
     */
    virtual std::unique_ptr<ArchiveHandle> OpenArchive(
        const std::string& filePath
    ) = 0;
    
    /**
     * Liste les assets dans une archive
     */
    virtual std::vector<AssetInfo> ListAssets(
        const ArchiveHandle& archive
    ) = 0;
    
    /**
     * Extrait un asset spécifique
     */
    virtual std::unique_ptr<RawAsset> ExtractAsset(
        const ArchiveHandle& archive,
        const std::string& assetPath
    ) = 0;
    
    /**
     * Lit un mesh (.mdl, .ter)
     */
    virtual std::unique_ptr<MeshData> ReadMesh(
        const RawAsset& asset
    ) = 0;
    
    /**
     * Lit une texture (.dds)
     */
    virtual std::unique_ptr<TextureData> ReadTexture(
        const RawAsset& asset
    ) = 0;
    
    /**
     * Lit un squelette/animation (.vnb)
     */
    virtual std::unique_ptr<SkeletonData> ReadSkeleton(
        const RawAsset& asset
    ) = 0;
};

} // namespace ModelMigrator
```

#### 3.1.2 Implémentation EQ2

```cpp
// core/src/readers/eq2/EQ2Reader.hpp

#pragma once
#include "interfaces/IAssetReader.hpp"

namespace ModelMigrator {

/**
 * Reader pour les assets EverQuest 2.
 * 
 * Formats supportés:
 * - Archives: .vpk, .pfs
 * - Meshes: .ter (terrain), .mdl (modèles)
 * - Textures: .dds (DirectDraw Surface)
 * - Squelettes: .vnb (bones)
 * 
 * Basé sur le code de OpenEQ2 et LibEQ2.
 */
class EQ2Reader : public IAssetReader {
public:
    EQ2Reader();
    ~EQ2Reader() override;
    
    // IAssetReader implementation
    std::string GetId() const override { return "eq2"; }
    std::string GetDisplayName() const override { return "EverQuest 2"; }
    std::vector<std::string> GetSupportedExtensions() const override;
    bool CanRead(const std::string& filePath) const override;
    
    std::unique_ptr<ArchiveHandle> OpenArchive(const std::string& filePath) override;
    std::vector<AssetInfo> ListAssets(const ArchiveHandle& archive) override;
    std::unique_ptr<RawAsset> ExtractAsset(const ArchiveHandle& archive, const std::string& assetPath) override;
    
    std::unique_ptr<MeshData> ReadMesh(const RawAsset& asset) override;
    std::unique_ptr<TextureData> ReadTexture(const RawAsset& asset) override;
    std::unique_ptr<SkeletonData> ReadSkeleton(const RawAsset& asset) override;

private:
    // Parsers spécifiques EQ2
    class VPKParser;
    class TERParser;   // Terrain
    class MDLParser;   // Modèles
    class VNBParser;   // Squelettes
    
    std::unique_ptr<VPKParser> m_vpkParser;
    std::unique_ptr<TERParser> m_terParser;
    std::unique_ptr<MDLParser> m_mdlParser;
    std::unique_ptr<VNBParser> m_vnbParser;
};

} // namespace ModelMigrator
```

#### 3.1.3 Structures de Données

```cpp
// core/include/types/AssetTypes.hpp

#pragma once
#include <string>
#include <vector>
#include <cstdint>
#include <glm/glm.hpp>

namespace ModelMigrator {

// === ARCHIVE ===

struct ArchiveHandle {
    std::string path;
    std::string format;        // "vpk", "pfs", etc.
    uint64_t totalSize;
    uint32_t fileCount;
    void* internalHandle;      // Handle spécifique au format
};

struct AssetInfo {
    std::string path;          // Chemin dans l'archive
    std::string name;          // Nom du fichier
    std::string extension;     // Extension (.mdl, .dds, etc.)
    uint64_t size;
    uint32_t compressedSize;
    AssetType type;            // MESH, TEXTURE, SKELETON, ANIMATION, OTHER
};

enum class AssetType {
    MESH,
    TEXTURE,
    SKELETON,
    ANIMATION,
    MATERIAL,
    AUDIO,
    OTHER
};

// === GEOMETRY ===

struct Vertex {
    glm::vec3 position;
    glm::vec3 normal;
    glm::vec2 uv;
    glm::vec4 tangent;         // Pour normal mapping
    glm::vec4 color;           // Vertex color (optionnel)
    glm::ivec4 boneIndices;    // Pour skinning
    glm::vec4 boneWeights;     // Poids des bones
};

struct SubMesh {
    std::string name;
    std::vector<Vertex> vertices;
    std::vector<uint32_t> indices;
    std::string materialName;
    glm::mat4 localTransform;
};

struct MeshData {
    std::string name;
    std::vector<SubMesh> subMeshes;
    glm::vec3 boundingBoxMin;
    glm::vec3 boundingBoxMax;
    std::vector<std::string> referencedMaterials;
    
    // Métadonnées EQ2 spécifiques
    std::string originalPath;
    uint32_t eq2Version;
};

// === TEXTURES ===

enum class TextureFormat {
    DXT1,      // BC1 - RGB sans alpha
    DXT3,      // BC2 - RGBA avec alpha sharp
    DXT5,      // BC3 - RGBA avec alpha smooth
    BC7,       // High quality RGBA
    RGBA8,     // Non compressé
    RGB8       // Non compressé sans alpha
};

enum class TextureType {
    DIFFUSE,   // Albedo/Base color
    NORMAL,    // Normal map
    SPECULAR,  // Specular/Roughness
    EMISSION,  // Emissive
    OPACITY,   // Alpha mask
    AO,        // Ambient Occlusion
    UNKNOWN
};

struct TextureData {
    std::string name;
    uint32_t width;
    uint32_t height;
    uint32_t mipLevels;
    TextureFormat format;
    TextureType type;          // Déterminé par le nom ou usage
    std::vector<uint8_t> data; // Données brutes
    
    // Métadonnées
    bool isCubemap = false;
    bool isArray = false;
    uint32_t arraySize = 1;
};

// === SKELETON ===

struct Bone {
    std::string name;
    int32_t parentIndex;       // -1 si root
    glm::mat4 bindPose;        // Matrice de bind pose
    glm::mat4 inverseBindPose;
};

struct SkeletonData {
    std::string name;
    std::vector<Bone> bones;
    std::unordered_map<std::string, int32_t> boneNameToIndex;
};

// === ANIMATION ===

struct KeyFrame {
    float time;
    glm::vec3 position;
    glm::quat rotation;
    glm::vec3 scale;
};

struct BoneAnimation {
    std::string boneName;
    std::vector<KeyFrame> keyframes;
};

struct AnimationData {
    std::string name;
    float duration;            // En secondes
    float framesPerSecond;
    std::vector<BoneAnimation> boneAnimations;
};

// === MATERIAL ===

struct MaterialData {
    std::string name;
    std::string diffuseTexture;
    std::string normalTexture;
    std::string specularTexture;
    std::string emissionTexture;
    glm::vec4 baseColor = glm::vec4(1.0f);
    float metallic = 0.0f;
    float roughness = 0.5f;
    float opacity = 1.0f;
    bool isDoubleSided = false;
};

} // namespace ModelMigrator
```

### 3.2 Module : Geometry Processor (C++)

**Responsabilité** : Nettoyage et optimisation des meshes

```cpp
// core/include/processors/GeometryProcessor.hpp

#pragma once
#include "types/AssetTypes.hpp"
#include <memory>

namespace ModelMigrator {

/**
 * Options de traitement géométrique.
 */
struct GeometryProcessingOptions {
    // Soudure des sommets
    bool weldVertices = true;
    float weldThreshold = 0.0001f;  // Distance en unités
    
    // Normales
    bool recalculateNormals = false;
    float smoothingAngle = 60.0f;   // En degrés
    bool flipNormals = false;
    
    // Tangentes (pour normal mapping)
    bool generateTangents = true;
    
    // Optimisation
    bool optimizeVertexOrder = true;
    bool removeDegenerate = true;   // Triangles dégénérés
    bool removeDuplicates = true;   // Faces dupliquées
    
    // UV
    bool flipUVVertically = false;  // Certains moteurs ont des conventions différentes
    
    // Transformation
    float scale = 1.0f;
    bool convertToMeters = true;    // EQ2 utilise des unités custom
    bool yUpToZUp = false;          // Conversion système de coordonnées
};

/**
 * Processeur de géométrie.
 * Nettoie et optimise les meshes pour l'export.
 */
class GeometryProcessor {
public:
    GeometryProcessor();
    ~GeometryProcessor();
    
    /**
     * Traite un mesh avec les options spécifiées.
     */
    std::unique_ptr<MeshData> Process(
        const MeshData& input,
        const GeometryProcessingOptions& options
    );
    
    /**
     * Soude les sommets proches (résout le problème des seams EQ2).
     */
    void WeldVertices(MeshData& mesh, float threshold);
    
    /**
     * Recalcule les normales.
     */
    void RecalculateNormals(MeshData& mesh, float smoothingAngle);
    
    /**
     * Génère les tangentes pour le normal mapping.
     */
    void GenerateTangents(MeshData& mesh);
    
    /**
     * Optimise l'ordre des sommets pour le cache GPU.
     */
    void OptimizeVertexCache(MeshData& mesh);
    
    /**
     * Supprime les triangles dégénérés.
     */
    void RemoveDegenerateFaces(MeshData& mesh);
    
    /**
     * Applique une transformation.
     */
    void Transform(MeshData& mesh, const glm::mat4& transform);
    
    /**
     * Convertit le système de coordonnées.
     */
    void ConvertCoordinateSystem(
        MeshData& mesh,
        CoordinateSystem from,
        CoordinateSystem to
    );
    
    // === MESHOPTIMIZER INTEGRATION (Nanite Ready) ===
    
    /**
     * Optimise l'ordre des vertices pour le cache GPU.
     * Utilise meshoptimizer (algorithme Forsyth/Tipsify).
     */
    void OptimizeVertexCache(MeshData& mesh);
    
    /**
     * Simplifie le mesh (réduction polycount).
     * @param targetRatio Ratio de réduction (0.5 = 50% des triangles)
     * @param targetError Erreur max acceptable
     */
    void Simplify(MeshData& mesh, float targetRatio, float targetError = 0.01f);
    
    /**
     * Génère les LODs automatiquement.
     * @param lodCount Nombre de LODs à générer
     * @return Vector de meshes (LOD0 = original, LOD1, LOD2, etc.)
     */
    std::vector<MeshData> GenerateLODs(const MeshData& mesh, int lodCount = 4);
    
    /**
     * Optimise pour Nanite (UE5).
     * - Vertex cache optimization
     * - Overdraw optimization
     * - Vertex fetch optimization
     */
    void OptimizeForNanite(MeshData& mesh);
    
    /**
     * Exporte en glTF pour prévisualisation web.
     * @return Données glTF binaires (.glb)
     */
    std::vector<uint8_t> ExportToGLTF(const MeshData& mesh);

private:
    class Impl;
    std::unique_ptr<Impl> m_impl;
};

enum class CoordinateSystem {
    Y_UP_RIGHT_HANDED,    // OpenGL, Blender
    Z_UP_RIGHT_HANDED,    // 3ds Max, Unreal
    Y_UP_LEFT_HANDED      // DirectX, Unity
};

} // namespace ModelMigrator
```

### 3.3 Module : Texture Processor (C++ + Python/IA)

**Responsabilité** : Traitement et amélioration des textures

```cpp
// core/include/processors/TextureProcessor.hpp

#pragma once
#include "types/AssetTypes.hpp"

namespace ModelMigrator {

struct TextureProcessingOptions {
    // Décompression
    bool decompressDDS = true;
    
    // Upscaling IA
    bool aiUpscale = false;
    int upscaleFactor = 2;          // 2x, 4x
    std::string aiModel = "ESRGAN"; // ESRGAN, Real-ESRGAN, etc.
    
    // Génération de maps
    bool generateNormalFromHeight = false;
    bool generateRoughnessFromSpecular = false;
    bool generateAOFromDiffuse = false;
    
    // Conversion
    bool convertToLinear = false;   // sRGB -> Linear
    bool premultiplyAlpha = false;
    
    // Mipmaps
    bool generateMipmaps = true;
    
    // Format de sortie
    TextureFormat outputFormat = TextureFormat::BC7;
    int maxResolution = 4096;
};

/**
 * Processeur de textures.
 */
class TextureProcessor {
public:
    TextureProcessor();
    ~TextureProcessor();
    
    /**
     * Traite une texture avec les options spécifiées.
     */
    std::unique_ptr<TextureData> Process(
        const TextureData& input,
        const TextureProcessingOptions& options
    );
    
    /**
     * Décompresse une texture DDS.
     */
    std::unique_ptr<TextureData> DecompressDDS(const TextureData& dds);
    
    /**
     * Upscale via IA (délègue à Python).
     */
    std::unique_ptr<TextureData> AIUpscale(
        const TextureData& input,
        int factor,
        const std::string& model
    );
    
    /**
     * Génère une normal map depuis une height map.
     */
    std::unique_ptr<TextureData> HeightToNormal(
        const TextureData& heightMap,
        float strength = 1.0f
    );
    
    /**
     * Compresse en format cible.
     */
    std::unique_ptr<TextureData> Compress(
        const TextureData& input,
        TextureFormat format
    );
    
    /**
     * Génère les mipmaps.
     */
    void GenerateMipmaps(TextureData& texture);

private:
    class Impl;
    std::unique_ptr<Impl> m_impl;
};

} // namespace ModelMigrator
```

### 3.4 Module : Export UE5 (C++)

**Responsabilité** : Export vers Unreal Engine 5

```cpp
// core/include/exporters/UE5Exporter.hpp

#pragma once
#include "interfaces/IAssetWriter.hpp"
#include <string>

namespace ModelMigrator {

/**
 * Options d'export pour Unreal Engine 5.
 */
struct UE5ExportOptions {
    // Méthode d'export
    enum class ExportMethod {
        DATASMITH,  // Via Datasmith SDK (recommandé)
        FBX,        // Export FBX standard
        GLTF        // glTF 2.0 (import natif UE5.1+)
    };
    ExportMethod method = ExportMethod::DATASMITH;
    
    // Chemin du projet UE5 (pour Datasmith direct)
    std::string ue5ProjectPath;
    std::string contentFolder = "/Game/Imported/EQ2";
    
    // Génération des assets
    bool createMaterials = true;
    bool createMaterialInstances = true;
    bool importTextures = true;
    bool importAnimations = true;
    
    // Materials
    std::string baseMaterialPath = "/Game/Materials/M_Base_PBR";
    bool autoAssignMaterials = true;
    
    // Nanite (UE5)
    bool enableNanite = true;
    int naniteTriangleThreshold = 10000;
    
    // Lumen
    bool enableLumenGI = true;
    
    // LODs
    bool generateLODs = true;
    int lodCount = 4;
    
    // Collision
    bool generateSimpleCollision = true;
    bool useConvexHull = true;
    
    // Nommage
    std::string assetPrefix = "SM_";      // Static Mesh prefix
    std::string materialPrefix = "MI_";   // Material Instance prefix
    std::string texturePrefix = "T_";     // Texture prefix
};

/**
 * Exporter pour Unreal Engine 5.
 */
class UE5Exporter : public IAssetWriter {
public:
    UE5Exporter();
    ~UE5Exporter() override;
    
    // IAssetWriter implementation
    std::string GetId() const override { return "ue5"; }
    std::string GetDisplayName() const override { return "Unreal Engine 5"; }
    std::vector<std::string> GetSupportedFormats() const override;
    
    /**
     * Configure les options d'export.
     */
    void SetOptions(const UE5ExportOptions& options);
    
    /**
     * Exporte un mesh.
     */
    ExportResult ExportMesh(
        const MeshData& mesh,
        const std::string& outputPath
    ) override;
    
    /**
     * Exporte une texture.
     */
    ExportResult ExportTexture(
        const TextureData& texture,
        const std::string& outputPath
    ) override;
    
    /**
     * Exporte un matériau.
     */
    ExportResult ExportMaterial(
        const MaterialData& material,
        const std::string& outputPath
    ) override;
    
    /**
     * Exporte un package complet (mesh + materials + textures).
     */
    ExportResult ExportPackage(
        const AssetPackage& package,
        const std::string& outputPath
    ) override;
    
    /**
     * Push direct dans un projet UE5 via Datasmith.
     * Nécessite que le projet soit ouvert.
     */
    ExportResult PushToUE5(
        const AssetPackage& package,
        const std::string& projectPath
    );

private:
    class Impl;
    std::unique_ptr<Impl> m_impl;
    UE5ExportOptions m_options;
};

} // namespace ModelMigrator
```

### 3.5 Module : Backend API (Python/FastAPI)

**Responsabilité** : Orchestration, API REST, gestion des jobs

```python
# backend/app/api/v1/endpoints/conversion.py

from typing import List, Optional
from fastapi import APIRouter, Depends, Query, status, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.deps import get_current_user, get_db
from app.schemas.conversion import (
    ConversionJobCreate,
    ConversionJobResponse,
    ConversionProgress,
    AssetSelectionRequest,
)
from app.services.conversion_service import ConversionService
from app.models.user import User

router = APIRouter(prefix="/conversion", tags=["conversion"])


@router.post(
    "/jobs",
    response_model=ConversionJobResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Crée un job de conversion",
    description="Lance une conversion d'assets vers le format cible",
)
async def create_conversion_job(
    data: ConversionJobCreate,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ConversionJobResponse:
    """
    Crée un nouveau job de conversion.
    
    Args:
        data: Configuration du job (assets, options, target)
        
    Returns:
        Job créé avec son ID pour suivi
    """
    service = ConversionService(db)
    job = await service.create_job(
        user_id=current_user.id,
        source_reader=data.source_reader,
        target_exporter=data.target_exporter,
        asset_ids=data.asset_ids,
        options=data.options,
    )
    
    # Lancer le traitement en background
    background_tasks.add_task(
        service.process_job_async,
        job.id
    )
    
    return ConversionJobResponse.from_orm(job)


@router.get(
    "/jobs/{job_id}/progress",
    response_model=ConversionProgress,
    summary="Récupère la progression d'un job",
)
async def get_job_progress(
    job_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ConversionProgress:
    """
    Récupère la progression en temps réel d'un job.
    """
    service = ConversionService(db)
    return await service.get_progress(job_id, current_user.id)


@router.get(
    "/readers",
    summary="Liste les readers disponibles",
)
async def list_readers() -> List[dict]:
    """
    Retourne la liste des plugins de lecture disponibles.
    """
    from app.core.plugin_manager import plugin_manager
    
    return [
        {
            "id": reader.get_id(),
            "name": reader.get_display_name(),
            "extensions": reader.get_supported_extensions(),
        }
        for reader in plugin_manager.get_readers()
    ]


@router.get(
    "/exporters",
    summary="Liste les exporters disponibles",
)
async def list_exporters() -> List[dict]:
    """
    Retourne la liste des plugins d'export disponibles.
    """
    from app.core.plugin_manager import plugin_manager
    
    return [
        {
            "id": exporter.get_id(),
            "name": exporter.get_display_name(),
            "formats": exporter.get_supported_formats(),
        }
        for exporter in plugin_manager.get_exporters()
    ]
```

### 3.6 Module : Frontend (React/TypeScript)

**Responsabilité** : Interface utilisateur

```typescript
// frontend/src/features/conversion/components/ConversionWizard.tsx

import React, { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useConversionStore } from '../stores/conversionStore';
import { Stepper } from '@/components/ui/stepper';
import { SourceSelector } from './SourceSelector';
import { AssetBrowser } from './AssetBrowser';
import { ProcessingOptions } from './ProcessingOptions';
import { TargetSelector } from './TargetSelector';
import { ConversionSummary } from './ConversionSummary';
import { conversionService } from '../services/conversionService';

interface ConversionWizardProps {
  onComplete: (jobId: number) => void;
}

/**
 * Wizard de conversion en 5 étapes.
 * 
 * 1. Sélection de la source (jeu, archive)
 * 2. Parcours et sélection des assets
 * 3. Options de traitement
 * 4. Sélection de la cible (moteur, format)
 * 5. Résumé et lancement
 */
export const ConversionWizard: React.FC<ConversionWizardProps> = ({
  onComplete,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  
  const {
    sourceReader,
    selectedAssets,
    processingOptions,
    targetExporter,
    setSourceReader,
    addAsset,
    removeAsset,
    setProcessingOptions,
    setTargetExporter,
    reset,
  } = useConversionStore();
  
  // Récupérer les readers/exporters disponibles
  const { data: readers } = useQuery({
    queryKey: ['readers'],
    queryFn: conversionService.getReaders,
  });
  
  const { data: exporters } = useQuery({
    queryKey: ['exporters'],
    queryFn: conversionService.getExporters,
  });
  
  // Mutation pour lancer la conversion
  const createJobMutation = useMutation({
    mutationFn: conversionService.createJob,
    onSuccess: (job) => {
      onComplete(job.id);
      reset();
    },
  });
  
  const steps = [
    {
      title: 'Source',
      description: 'Sélectionner le jeu source',
      component: (
        <SourceSelector
          readers={readers || []}
          selected={sourceReader}
          onSelect={setSourceReader}
        />
      ),
      isComplete: !!sourceReader,
    },
    {
      title: 'Assets',
      description: 'Parcourir et sélectionner les assets',
      component: (
        <AssetBrowser
          readerId={sourceReader}
          selectedAssets={selectedAssets}
          onAssetToggle={(asset) => {
            if (selectedAssets.includes(asset.id)) {
              removeAsset(asset.id);
            } else {
              addAsset(asset.id);
            }
          }}
        />
      ),
      isComplete: selectedAssets.length > 0,
    },
    {
      title: 'Traitement',
      description: 'Configurer les options',
      component: (
        <ProcessingOptions
          options={processingOptions}
          onChange={setProcessingOptions}
        />
      ),
      isComplete: true,
    },
    {
      title: 'Destination',
      description: 'Choisir le moteur cible',
      component: (
        <TargetSelector
          exporters={exporters || []}
          selected={targetExporter}
          onSelect={setTargetExporter}
        />
      ),
      isComplete: !!targetExporter,
    },
    {
      title: 'Conversion',
      description: 'Vérifier et lancer',
      component: (
        <ConversionSummary
          sourceReader={sourceReader}
          selectedAssets={selectedAssets}
          processingOptions={processingOptions}
          targetExporter={targetExporter}
          onStart={() => {
            createJobMutation.mutate({
              source_reader: sourceReader!,
              target_exporter: targetExporter!,
              asset_ids: selectedAssets,
              options: processingOptions,
            });
          }}
          isLoading={createJobMutation.isPending}
        />
      ),
      isComplete: createJobMutation.isSuccess,
    },
  ];
  
  return (
    <div className="space-y-8">
      <Stepper
        steps={steps}
        currentStep={currentStep}
        onStepChange={setCurrentStep}
      />
      
      <div className="min-h-[400px]">
        {steps[currentStep].component}
      </div>
      
      <div className="flex justify-between">
        <button
          onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
          disabled={currentStep === 0}
          className="btn btn-secondary"
        >
          Précédent
        </button>
        
        <button
          onClick={() => setCurrentStep(Math.min(steps.length - 1, currentStep + 1))}
          disabled={
            currentStep === steps.length - 1 ||
            !steps[currentStep].isComplete
          }
          className="btn btn-primary"
        >
          Suivant
        </button>
      </div>
    </div>
  );
};
```

### 3.7 Module : Viewer 3D (React + Three.js)

**Responsabilité** : Prévisualisation des modèles avant/après traitement

```typescript
// frontend/src/features/viewer/components/ModelViewer.tsx

import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { 
  OrbitControls, 
  Environment, 
  Grid,
  Stats,
  GizmoHelper,
  GizmoViewport 
} from '@react-three/drei';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import * as THREE from 'three';

interface ModelViewerProps {
  /** URL du modèle glTF à afficher */
  modelUrl: string;
  /** Afficher les wireframes */
  showWireframe?: boolean;
  /** Afficher les normales */
  showNormals?: boolean;
  /** Mode comparaison (avant/après) */
  compareMode?: boolean;
  /** URL du modèle traité (pour comparaison) */
  processedModelUrl?: string;
  /** Callback quand le modèle est chargé */
  onModelLoaded?: (info: ModelInfo) => void;
}

interface ModelInfo {
  vertexCount: number;
  triangleCount: number;
  materialCount: number;
  boundingBox: THREE.Box3;
  hasAnimations: boolean;
}

/**
 * Composant de prévisualisation 3D.
 * 
 * Features:
 * - Chargement glTF/GLB
 * - Orbit controls (rotation, zoom, pan)
 * - Affichage wireframe
 * - Affichage normales
 * - Mode comparaison avant/après
 * - Statistiques du mesh
 * - Environnement HDRI
 */
export const ModelViewer: React.FC<ModelViewerProps> = ({
  modelUrl,
  showWireframe = false,
  showNormals = false,
  compareMode = false,
  processedModelUrl,
  onModelLoaded,
}) => {
  return (
    <div className="w-full h-[600px] bg-slate-900 rounded-lg overflow-hidden">
      <Canvas
        camera={{ position: [5, 5, 5], fov: 50 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        {/* Éclairage */}
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
        
        {/* Environnement */}
        <Environment preset="studio" background blur={0.5} />
        
        {/* Grille de sol */}
        <Grid 
          infiniteGrid 
          cellSize={1} 
          cellThickness={0.5}
          sectionSize={5}
          fadeDistance={30}
        />
        
        {/* Modèle 3D */}
        <Suspense fallback={<LoadingSpinner />}>
          {compareMode && processedModelUrl ? (
            <CompareView
              originalUrl={modelUrl}
              processedUrl={processedModelUrl}
              showWireframe={showWireframe}
            />
          ) : (
            <Model
              url={modelUrl}
              showWireframe={showWireframe}
              showNormals={showNormals}
              onLoaded={onModelLoaded}
            />
          )}
        </Suspense>
        
        {/* Contrôles */}
        <OrbitControls 
          makeDefault 
          enableDamping 
          dampingFactor={0.05}
        />
        
        {/* Gizmo de navigation */}
        <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
          <GizmoViewport labelColor="white" axisHeadScale={1} />
        </GizmoHelper>
        
        {/* Stats FPS (dev only) */}
        {process.env.NODE_ENV === 'development' && <Stats />}
      </Canvas>
    </div>
  );
};

/**
 * Composant interne pour charger et afficher un modèle.
 */
const Model: React.FC<{
  url: string;
  showWireframe: boolean;
  showNormals: boolean;
  onLoaded?: (info: ModelInfo) => void;
}> = ({ url, showWireframe, showNormals, onLoaded }) => {
  const gltf = useLoader(GLTFLoader, url);
  const meshRef = useRef<THREE.Group>(null);
  
  React.useEffect(() => {
    if (gltf && onLoaded) {
      // Calculer les statistiques
      let vertexCount = 0;
      let triangleCount = 0;
      let materialCount = 0;
      const materials = new Set<THREE.Material>();
      
      gltf.scene.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          const geometry = child.geometry;
          vertexCount += geometry.attributes.position.count;
          triangleCount += geometry.index 
            ? geometry.index.count / 3 
            : geometry.attributes.position.count / 3;
          
          if (Array.isArray(child.material)) {
            child.material.forEach(m => materials.add(m));
          } else {
            materials.add(child.material);
          }
        }
      });
      
      const boundingBox = new THREE.Box3().setFromObject(gltf.scene);
      
      onLoaded({
        vertexCount,
        triangleCount: Math.floor(triangleCount),
        materialCount: materials.size,
        boundingBox,
        hasAnimations: gltf.animations.length > 0,
      });
    }
  }, [gltf, onLoaded]);
  
  // Appliquer wireframe si demandé
  React.useEffect(() => {
    gltf.scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        if (Array.isArray(child.material)) {
          child.material.forEach(m => {
            if (m instanceof THREE.MeshStandardMaterial) {
              m.wireframe = showWireframe;
            }
          });
        } else if (child.material instanceof THREE.MeshStandardMaterial) {
          child.material.wireframe = showWireframe;
        }
      }
    });
  }, [gltf, showWireframe]);
  
  return (
    <group ref={meshRef}>
      <primitive object={gltf.scene} />
      {showNormals && <NormalsHelper scene={gltf.scene} />}
    </group>
  );
};

/**
 * Vue de comparaison côte à côte.
 */
const CompareView: React.FC<{
  originalUrl: string;
  processedUrl: string;
  showWireframe: boolean;
}> = ({ originalUrl, processedUrl, showWireframe }) => {
  const originalGltf = useLoader(GLTFLoader, originalUrl);
  const processedGltf = useLoader(GLTFLoader, processedUrl);
  
  return (
    <group>
      {/* Original à gauche */}
      <group position={[-3, 0, 0]}>
        <primitive object={originalGltf.scene} />
      </group>
      
      {/* Traité à droite */}
      <group position={[3, 0, 0]}>
        <primitive object={processedGltf.scene} />
      </group>
    </group>
  );
};
```

### 3.8 Module : Mesh Optimizer (C++ avec meshoptimizer)

**Responsabilité** : Optimisation des meshes pour Nanite/GPU

```cpp
// core/include/processors/MeshOptimizer.hpp

#pragma once
#include "types/AssetTypes.hpp"
#include <meshoptimizer.h>

namespace ModelMigrator {

/**
 * Options d'optimisation mesh pour Nanite.
 */
struct MeshOptimizationOptions {
    // Vertex cache optimization
    bool optimizeVertexCache = true;
    
    // Overdraw optimization  
    bool optimizeOverdraw = true;
    float overdrawThreshold = 1.05f;
    
    // Vertex fetch optimization
    bool optimizeVertexFetch = true;
    
    // Simplification
    bool generateLODs = true;
    int lodCount = 4;
    float lodReductionRatio = 0.5f;  // Chaque LOD = 50% du précédent
    float maxError = 0.01f;          // Erreur max tolérée
    
    // Clustering (pour Nanite)
    bool generateClusters = true;
    int targetClusterSize = 128;     // Triangles par cluster
};

/**
 * Optimiseur de mesh utilisant meshoptimizer.
 * Prépare les meshes pour une performance optimale dans UE5/Nanite.
 */
class MeshOptimizer {
public:
    MeshOptimizer();
    ~MeshOptimizer();
    
    /**
     * Optimise un mesh avec toutes les options.
     */
    void Optimize(MeshData& mesh, const MeshOptimizationOptions& options);
    
    /**
     * Optimise l'ordre des indices pour le cache GPU.
     * Algorithme: Tom Forsyth's Linear-Speed Vertex Cache Optimisation
     */
    void OptimizeVertexCache(MeshData& mesh);
    
    /**
     * Optimise pour réduire l'overdraw.
     */
    void OptimizeOverdraw(MeshData& mesh, float threshold = 1.05f);
    
    /**
     * Réordonne les vertices pour optimiser le fetch.
     */
    void OptimizeVertexFetch(MeshData& mesh);
    
    /**
     * Simplifie le mesh en réduisant le nombre de triangles.
     * 
     * @param mesh Mesh à simplifier
     * @param targetTriangleCount Nombre cible de triangles
     * @param maxError Erreur maximum acceptable
     * @return Nombre de triangles après simplification
     */
    size_t Simplify(
        MeshData& mesh,
        size_t targetTriangleCount,
        float maxError = 0.01f
    );
    
    /**
     * Génère une série de LODs.
     * 
     * @param mesh Mesh source (LOD0)
     * @param lodCount Nombre de LODs à générer
     * @param reductionRatio Ratio de réduction par niveau
     * @return Vector de meshes [LOD0, LOD1, ..., LODn]
     */
    std::vector<MeshData> GenerateLODs(
        const MeshData& mesh,
        int lodCount = 4,
        float reductionRatio = 0.5f
    );
    
    /**
     * Analyse et retourne des statistiques d'optimisation.
     */
    struct OptimizationStats {
        float acmr;           // Average Cache Miss Ratio (avant)
        float acmrOptimized;  // ACMR après optimisation
        float overdraw;       // Overdraw estimé
        size_t verticesBefore;
        size_t verticesAfter;
    };
    
    OptimizationStats Analyze(const MeshData& mesh);

private:
    // Conversion vers format meshoptimizer
    void ToMeshoptFormat(
        const SubMesh& subMesh,
        std::vector<unsigned int>& indices,
        std::vector<float>& vertices,
        size_t& vertexCount,
        size_t vertexStride
    );
    
    // Conversion depuis format meshoptimizer
    void FromMeshoptFormat(
        SubMesh& subMesh,
        const std::vector<unsigned int>& indices,
        const std::vector<float>& vertices,
        size_t vertexCount,
        size_t vertexStride
    );
};

} // namespace ModelMigrator
```

---

## 4. Structure des Fichiers

### 4.1 Vue d'Ensemble du Projet

```
model-migrator/
│
├── 📁 core/                          # Core Engine C++
│   ├── 📁 include/
│   │   ├── 📁 interfaces/            # Interfaces communes
│   │   │   ├── IAssetReader.hpp
│   │   │   ├── IAssetWriter.hpp
│   │   │   └── IProcessor.hpp
│   │   ├── 📁 types/                 # Types de données
│   │   │   ├── AssetTypes.hpp
│   │   │   ├── GeometryTypes.hpp
│   │   │   └── TextureTypes.hpp
│   │   ├── 📁 processors/            # Processeurs
│   │   │   ├── GeometryProcessor.hpp
│   │   │   ├── TextureProcessor.hpp
│   │   │   ├── SkeletonProcessor.hpp
│   │   │   └── MeshOptimizer.hpp     # meshoptimizer (Nanite)
│   │   ├── 📁 exporters/             # Exporters
│   │   │   ├── UE5Exporter.hpp
│   │   │   ├── FBXExporter.hpp
│   │   │   └── GLTFExporter.hpp
│   │   └── 📁 bindings/              # Python bindings
│   │       └── PyBindings.hpp
│   │
│   ├── 📁 src/
│   │   ├── 📁 readers/               # Readers par jeu
│   │   │   ├── 📁 eq2/               # EverQuest 2
│   │   │   │   ├── EQ2Reader.cpp
│   │   │   │   ├── VPKParser.cpp
│   │   │   │   ├── TERParser.cpp
│   │   │   │   ├── MDLParser.cpp
│   │   │   │   └── VNBParser.cpp
│   │   │   └── 📁 common/            # Code commun
│   │   │       └── ArchiveReader.cpp
│   │   │
│   │   ├── 📁 processors/
│   │   │   ├── GeometryProcessor.cpp
│   │   │   ├── TextureProcessor.cpp
│   │   │   ├── SkeletonProcessor.cpp
│   │   │   └── MeshOptimizer.cpp     # meshoptimizer
│   │   │
│   │   ├── 📁 exporters/
│   │   │   ├── UE5Exporter.cpp
│   │   │   ├── FBXExporter.cpp
│   │   │   └── GLTFExporter.cpp
│   │   │
│   │   └── 📁 bindings/
│   │       └── PyBindings.cpp        # pybind11
│   │
│   ├── 📁 libs/                      # Dépendances
│   │   ├── 📁 DirectXTex/
│   │   ├── 📁 assimp/
│   │   ├── 📁 meshoptimizer/         # Optimisation mesh
│   │   ├── 📁 tinygltf/              # Export glTF pour preview
│   │   └── 📁 datasmith-sdk/
│   │
│   ├── 📁 tests/
│   │   ├── test_eq2_reader.cpp
│   │   ├── test_geometry_processor.cpp
│   │   └── test_ue5_exporter.cpp
│   │
│   └── CMakeLists.txt
│
├── 📁 backend/                       # Backend Python/FastAPI
│   ├── 📁 app/
│   │   ├── 📁 api/
│   │   │   └── 📁 v1/
│   │   │       ├── 📁 endpoints/
│   │   │       │   ├── archives.py
│   │   │       │   ├── assets.py
│   │   │       │   ├── conversion.py
│   │   │       │   └── ai_enhance.py
│   │   │       ├── deps.py
│   │   │       └── router.py
│   │   │
│   │   ├── 📁 core/
│   │   │   ├── config.py
│   │   │   ├── security.py
│   │   │   ├── celery_app.py
│   │   │   └── plugin_manager.py     # Gestion plugins C++
│   │   │
│   │   ├── 📁 models/
│   │   │   ├── base.py
│   │   │   ├── archive.py
│   │   │   ├── asset.py
│   │   │   └── conversion_job.py
│   │   │
│   │   ├── 📁 schemas/
│   │   │   ├── archive.py
│   │   │   ├── asset.py
│   │   │   └── conversion.py
│   │   │
│   │   ├── 📁 services/
│   │   │   ├── archive_service.py
│   │   │   ├── conversion_service.py
│   │   │   └── ai_service.py         # Upscaling IA
│   │   │
│   │   ├── 📁 tasks/
│   │   │   ├── conversion_tasks.py
│   │   │   └── ai_tasks.py
│   │   │
│   │   └── main.py
│   │
│   ├── 📁 ai_models/                 # Modèles IA
│   │   ├── 📁 esrgan/
│   │   └── 📁 real-esrgan/
│   │
│   ├── 📁 tests/
│   │   ├── 📁 api/
│   │   ├── 📁 services/
│   │   └── conftest.py
│   │
│   ├── pyproject.toml
│   └── requirements.txt
│
├── 📁 frontend/                      # Frontend React
│   ├── 📁 src/
│   │   ├── 📁 components/
│   │   │   ├── 📁 ui/                # shadcn/ui
│   │   │   ├── 📁 layout/
│   │   │   └── 📁 shared/
│   │   │       └── ThreeViewer.tsx   # Prévisualisation 3D
│   │   │
│   │   ├── 📁 features/
│   │   │   ├── 📁 archives/          # Gestion archives
│   │   │   │   ├── 📁 components/
│   │   │   │   ├── 📁 hooks/
│   │   │   │   └── 📁 services/
│   │   │   │
│   │   │   ├── 📁 assets/            # Parcours assets
│   │   │   │   ├── 📁 components/
│   │   │   │   │   ├── AssetBrowser.tsx
│   │   │   │   │   ├── AssetPreview.tsx
│   │   │   │   │   └── AssetTree.tsx
│   │   │   │   └── 📁 hooks/
│   │   │   │
│   │   │   ├── 📁 conversion/        # Conversion
│   │   │   │   ├── 📁 components/
│   │   │   │   │   ├── ConversionWizard.tsx
│   │   │   │   │   ├── ProcessingOptions.tsx
│   │   │   │   │   └── JobMonitor.tsx
│   │   │   │   ├── 📁 stores/
│   │   │   │   │   └── conversionStore.ts
│   │   │   │   └── 📁 services/
│   │   │   │
│   │   │   └── 📁 viewer/            # Visualisation 3D (Three.js)
│   │   │       ├── 📁 components/
│   │   │       │   ├── ModelViewer.tsx       # Composant principal
│   │   │       │   ├── SceneControls.tsx     # Contrôles de scène
│   │   │       │   ├── ModelStats.tsx        # Stats du mesh
│   │   │       │   ├── CompareView.tsx       # Comparaison avant/après
│   │   │       │   ├── WireframeToggle.tsx   # Toggle wireframe
│   │   │       │   └── MaterialEditor.tsx    # Éditeur matériaux
│   │   │       ├── 📁 hooks/
│   │   │       │   ├── useModelLoader.ts     # Chargement glTF
│   │   │       │   └── useViewerControls.ts  # Contrôles caméra
│   │   │       └── 📁 helpers/
│   │   │           └── gltfHelpers.ts        # Utils Three.js
│   │   │
│   │   ├── 📁 lib/
│   │   │   ├── 📁 api/
│   │   │   └── 📁 three/             # Helpers Three.js
│   │   │
│   │   ├── 📁 stores/
│   │   └── 📁 types/
│   │
│   ├── 📁 e2e/
│   ├── package.json
│   └── vite.config.ts
│
├── 📁 docker/
│   ├── docker-compose.yml
│   ├── Dockerfile.core              # Build C++
│   ├── Dockerfile.backend
│   └── Dockerfile.frontend
│
├── 📁 docs/
│   ├── PLAN_PROJET_COMPLET.md       # Ce fichier
│   ├── API.md
│   ├── FILE_FORMATS.md              # Documentation formats EQ2
│   └── CONTRIBUTING.md
│
├── 📁 scripts/
│   ├── setup.sh
│   ├── build_core.sh
│   └── dev.sh
│
├── .cursor/
│   └── rules/                        # Cursor Rules (déjà créés)
│
└── README.md
```

---

## 5. Pipeline de Conversion

### 5.1 Diagramme du Pipeline

```
┌─────────────────────────────────────────────────────────────────────┐
│                         PIPELINE DE CONVERSION                       │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐      │
│  │   1.     │    │   2.     │    │   3.     │    │   4.     │      │
│  │ EXTRACT  │───▶│ PROCESS  │───▶│ ENHANCE  │───▶│ EXPORT   │      │
│  │          │    │          │    │   (IA)   │    │          │      │
│  └──────────┘    └──────────┘    └──────────┘    └──────────┘      │
│       │               │               │               │             │
│       ▼               ▼               ▼               ▼             │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐      │
│  │ RawAsset │    │CleanMesh │    │ HQTexture│    │ UE5Asset │      │
│  │ (binary) │    │ + UVs    │    │ + Maps   │    │ (final)  │      │
│  └──────────┘    └──────────┘    └──────────┘    └──────────┘      │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### 5.2 Étape 1 : Extraction

```
Input: Archive EQ2 (.vpk, .pfs)
│
├─▶ VPKParser
│   ├─ Lire header
│   ├─ Indexer fichiers
│   └─ Décompresser (zlib)
│
├─▶ Pour chaque asset sélectionné:
│   ├─ .ter → TERParser → MeshData (terrain)
│   ├─ .mdl → MDLParser → MeshData (objet)
│   ├─ .dds → DirectXTex → TextureData
│   └─ .vnb → VNBParser → SkeletonData
│
Output: RawAsset[] (données brutes en mémoire)
```

### 5.3 Étape 2 : Traitement Géométrie

```
Input: RawAsset (mesh)
│
├─▶ Soudure des Sommets
│   ├─ EQ2 duplique les sommets aux UVs seams
│   ├─ Fusionner si distance < threshold
│   └─ Reconstruire indices
│
├─▶ Recalcul des Normales
│   ├─ Smooth groups par angle
│   └─ Weighted by face area
│
├─▶ Génération Tangentes
│   └─ Mikktspace algorithm
│
├─▶ Optimisation
│   ├─ Vertex cache optimization (Forsyth)
│   └─ Supprimer dégénérés
│
├─▶ Conversion Coordonnées
│   └─ EQ2 (Y-up?) → UE5 (Z-up)
│
Output: CleanMeshData
```

### 5.4 Étape 3 : Amélioration IA (Optionnel)

```
Input: TextureData (512x512)
│
├─▶ Prétraitement
│   ├─ Décompression DDS → RGBA
│   └─ Détection type (diffuse/normal/spec)
│
├─▶ Upscaling IA (Real-ESRGAN)
│   ├─ 512x512 → 2048x2048 (4x)
│   └─ GPU processing (CUDA/DirectML)
│
├─▶ Génération Maps Additionnelles
│   ├─ Normal from height (Sobel filter)
│   ├─ Roughness from specular (inverse)
│   └─ AO from diffuse (ML model)
│
├─▶ Post-traitement
│   ├─ Seamless tiling fix
│   └─ Compression BC7
│
Output: EnhancedTextureSet
```

### 5.5 Étape 4 : Export UE5

```
Input: ProcessedAssets (mesh, textures, materials, skeleton)
│
├─▶ Préparation Datasmith Scene
│   ├─ Créer DatasmithScene
│   ├─ Ajouter meshes (DatasmithMeshElement)
│   ├─ Ajouter textures (DatasmithTextureElement)
│   └─ Ajouter materials (DatasmithMaterialElement)
│
├─▶ Configuration Matériaux
│   ├─ Master Material (M_Base_PBR)
│   ├─ Material Instances (MI_AssetName)
│   └─ Texture assignments
│
├─▶ Export Datasmith
│   ├─ .udatasmith (scène)
│   └─ /Assets/ (données)
│
├─▶ OU Export FBX (fallback)
│   └─ Via Assimp → FBX SDK
│
Output: Fichiers prêts pour import UE5
```

---

## 6. APIs et Interfaces

### 6.1 API REST Backend

```yaml
# API Endpoints

# === ARCHIVES ===
POST   /api/v1/archives/upload          # Upload archive EQ2
GET    /api/v1/archives                  # Liste archives
GET    /api/v1/archives/{id}             # Détails archive
GET    /api/v1/archives/{id}/scan        # Lancer scan
DELETE /api/v1/archives/{id}             # Supprimer

# === ASSETS ===
GET    /api/v1/archives/{id}/assets      # Liste assets (tree)
GET    /api/v1/assets/{id}               # Détails asset
GET    /api/v1/assets/{id}/preview       # Preview (thumbnail 2D)
GET    /api/v1/assets/{id}/preview3d     # Preview 3D (glTF pour viewer)
GET    /api/v1/assets/{id}/download      # Télécharger brut

# === 3D VIEWER ===
GET    /api/v1/viewer/mesh/{id}          # Mesh en glTF pour Three.js
GET    /api/v1/viewer/texture/{id}       # Texture pour preview
POST   /api/v1/viewer/compare            # Comparer avant/après traitement

# === CONVERSION ===
GET    /api/v1/conversion/readers        # Readers disponibles
GET    /api/v1/conversion/exporters      # Exporters disponibles
POST   /api/v1/conversion/jobs           # Créer job
GET    /api/v1/conversion/jobs           # Liste jobs
GET    /api/v1/conversion/jobs/{id}      # Détails job
GET    /api/v1/conversion/jobs/{id}/progress  # Progression (WebSocket aussi)
POST   /api/v1/conversion/jobs/{id}/cancel    # Annuler
GET    /api/v1/conversion/jobs/{id}/download  # Télécharger résultat

# === AI ENHANCEMENT ===
POST   /api/v1/ai/upscale                # Upscale texture
GET    /api/v1/ai/models                 # Modèles IA disponibles
```

### 6.2 WebSocket Events

```typescript
// WebSocket: /ws/jobs/{job_id}

// Server → Client
interface JobProgressEvent {
  type: 'progress';
  data: {
    phase: 'extracting' | 'processing' | 'enhancing' | 'exporting';
    currentAsset: string;
    progress: number;      // 0-100
    estimatedTimeRemaining: number; // seconds
  };
}

interface JobCompletedEvent {
  type: 'completed';
  data: {
    outputPath: string;
    downloadUrl: string;
    stats: {
      meshesProcessed: number;
      texturesProcessed: number;
      totalSize: number;
      duration: number;
    };
  };
}

interface JobErrorEvent {
  type: 'error';
  data: {
    message: string;
    failedAsset?: string;
    canRetry: boolean;
  };
}
```

### 6.3 Python Bindings (pybind11)

```python
# Usage depuis Python

import model_migrator_core as mmc

# Créer un reader
reader = mmc.EQ2Reader()

# Ouvrir une archive
archive = reader.open_archive("/path/to/eq2.vpk")

# Lister les assets
assets = reader.list_assets(archive)
for asset in assets:
    print(f"{asset.path} - {asset.type} - {asset.size}")

# Extraire un mesh
mesh_asset = reader.extract_asset(archive, "models/character.mdl")
mesh_data = reader.read_mesh(mesh_asset)

# Traiter le mesh
processor = mmc.GeometryProcessor()
options = mmc.GeometryProcessingOptions()
options.weld_vertices = True
options.weld_threshold = 0.0001
options.recalculate_normals = True

clean_mesh = processor.process(mesh_data, options)

# Exporter vers UE5
exporter = mmc.UE5Exporter()
export_options = mmc.UE5ExportOptions()
export_options.method = mmc.ExportMethod.DATASMITH
export_options.enable_nanite = True

result = exporter.export_mesh(clean_mesh, "/output/character.udatasmith")
```

---

## 7. Technologies et Dépendances

### 7.1 Core C++

| Dépendance | Usage | Version |
|------------|-------|---------|
| **CMake** | Build system | 3.20+ |
| **DirectXTex** | Lecture/écriture DDS | Latest |
| **Assimp** | Import/export formats 3D | 5.3+ |
| **meshoptimizer** | Optimisation mesh (Nanite ready) | 0.20+ |
| **glm** | Mathématiques 3D | 0.9.9+ |
| **pybind11** | Python bindings | 2.11+ |
| **spdlog** | Logging | 1.12+ |
| **nlohmann/json** | JSON | 3.11+ |
| **zlib** | Compression | 1.3+ |
| **tinygltf** | Export glTF pour preview | 2.8+ |
| **Datasmith SDK** | Export UE5 (optionnel) | UE5.3+ |

### 7.2 Backend Python

| Dépendance | Usage | Version |
|------------|-------|---------|
| **FastAPI** | API REST | 0.109+ |
| **Uvicorn** | ASGI server | 0.27+ |
| **SQLAlchemy** | ORM | 2.0+ |
| **Celery** | Tâches async | 5.3+ |
| **Redis** | Cache/Queue | 5.0+ |
| **Pydantic** | Validation | 2.5+ |
| **PyTorch** | IA (upscaling) | 2.1+ |
| **Real-ESRGAN** | Upscaling IA | Latest |
| **Open3D** | Traitement mesh (fallback) | 0.18+ |

### 7.3 Frontend React

| Dépendance | Usage | Version |
|------------|-------|---------|
| **React** | Framework UI | 18+ |
| **TypeScript** | Typage | 5.3+ |
| **Vite** | Build tool | 5.0+ |
| **TailwindCSS** | Styling | 3.4+ |
| **shadcn/ui** | Composants UI | Latest |
| **Three.js** | Viewer 3D WebGL | Latest |
| **@react-three/fiber** | React bindings Three.js | 8.15+ |
| **@react-three/drei** | Helpers Three.js | 9.88+ |
| **@react-three/postprocessing** | Effets visuels | Latest |
| **@tanstack/react-query** | Data fetching | 5+ |
| **Zustand** | State management | 4.5+ |
| **Three.js** | Viewer 3D | Latest |
| **@react-three/fiber** | React Three.js | Latest |

---

## 8. Plan de Développement

### 8.1 Phase 1 : Fondations (4 semaines)

```
Semaine 1-2 : Core C++ Base
├─ Setup projet CMake
├─ Interfaces IAssetReader/IAssetWriter
├─ Types de données (AssetTypes.hpp)
├─ Python bindings basic
└─ Tests unitaires setup

Semaine 3-4 : Backend Base
├─ Setup FastAPI + SQLAlchemy
├─ Modèles DB (Archive, Asset, Job)
├─ API endpoints de base
├─ Celery + Redis setup
└─ Tests API
```

### 8.2 Phase 2 : Reader EQ2 (6 semaines)

```
Semaine 5-6 : Archives VPK/PFS
├─ Parser header VPK
├─ Index des fichiers
├─ Décompression
└─ Tests avec vraies archives

Semaine 7-8 : Formats Géométriques
├─ Parser .ter (terrain)
├─ Parser .mdl (modèles)
├─ Parser .vnb (squelettes)
└─ Extraction vertices/indices/UVs

Semaine 9-10 : Textures + Matériaux
├─ Lecture DDS (DirectXTex)
├─ Extraction textures référencées
├─ Parsing matériaux
└─ Mapping textures ↔ meshes
```

### 8.3 Phase 3 : Processing Pipeline (4 semaines)

```
Semaine 11-12 : Geometry Processor
├─ Soudure sommets
├─ Recalcul normales
├─ Génération tangentes
├─ Conversion coordonnées
└─ Tests qualité mesh

Semaine 13-14 : Texture Processor
├─ Décompression DDS
├─ Intégration Real-ESRGAN
├─ Génération normal maps
└─ Compression BC7
```

### 8.4 Phase 4 : Export UE5 (4 semaines)

```
Semaine 15-16 : Export Base
├─ Export FBX via Assimp
├─ Export glTF 2.0
├─ Tests import UE5
└─ Documentation formats

Semaine 17-18 : Datasmith Integration
├─ Setup Datasmith SDK
├─ Export DatasmithScene
├─ Matériaux UE5
├─ Nanite settings
└─ Tests complets
```

### 8.5 Phase 5 : Frontend (4 semaines)

```
Semaine 19-20 : UI Base
├─ Setup Vite + React + TS
├─ Layout principal
├─ File browser (archives)
├─ Asset tree view
└─ Upload system

Semaine 21-22 : Conversion Flow
├─ Conversion wizard
├─ Processing options UI
├─ Job monitor
├─ 3D preview (Three.js)
└─ Download system
```

### 8.6 Phase 6 : Polish + Extensions (4 semaines)

```
Semaine 23-24 : Polish
├─ Error handling complet
├─ Logging détaillé
├─ Performance optimization
├─ Tests E2E
└─ Documentation

Semaine 25-26 : Extensions
├─ Plugin system finalisé
├─ Template pour nouveau reader
├─ Template pour nouveau exporter
└─ Documentation développeur
```

---

## 9. Tests et Validation

### 9.1 Tests Unitaires

```
Core C++ (Google Test)
├─ test_vpk_parser.cpp         # Parsing archives
├─ test_mdl_parser.cpp         # Parsing meshes
├─ test_geometry_processor.cpp  # Traitement mesh
├─ test_texture_processor.cpp   # Traitement textures
└─ test_ue5_exporter.cpp       # Export UE5

Backend Python (pytest)
├─ tests/unit/
│   ├─ test_archive_service.py
│   ├─ test_conversion_service.py
│   └─ test_ai_service.py
└─ tests/integration/
    ├─ test_api_archives.py
    └─ test_api_conversion.py

Frontend (Vitest)
├─ components/
│   ├─ AssetBrowser.test.tsx
│   ├─ ConversionWizard.test.tsx
│   └─ Viewer3D.test.tsx
└─ hooks/
    └─ useConversion.test.ts
```

### 9.2 Tests d'Intégration

```
Scénarios complets :
├─ Upload archive → Scan → Liste assets
├─ Sélection assets → Conversion → Download
├─ Export UE5 → Import dans projet
└─ Upscale IA → Vérification qualité
```

### 9.3 Tests de Performance

```
Benchmarks :
├─ Parsing archive 10GB → < 30s
├─ Traitement mesh 1M triangles → < 5s
├─ Upscale texture 2048x2048 → < 10s
├─ Export 100 meshes → < 2min
└─ Memory usage < 8GB
```

### 9.4 Validation Qualité

```
Critères de qualité mesh :
├─ Pas de triangles dégénérés
├─ Normales cohérentes
├─ UVs dans [0,1] (ou tiled)
├─ Pas de sommets orphelins
└─ Vertex count optimisé

Critères texture :
├─ Power of 2 dimensions
├─ Mipmaps présents
├─ Format BC7/BC5 approprié
└─ Pas d'artefacts de compression

Critères UE5 :
├─ Import sans erreur
├─ Materials fonctionnels
├─ Nanite activable
├─ Lumen compatible
└─ Performance OK en jeu
```

---

## 10. Résumé Exécutif

### Ce que l'IA doit retenir :

1. **Architecture hybride** : C++ (perf) + Python (orchestration) + React (UI)

2. **Pattern Plugin** : Chaque jeu source = 1 IAssetReader, chaque moteur cible = 1 IAssetWriter

3. **Pipeline en 4 étapes** : Extract → Process → Enhance (IA) → Export

4. **Formats EQ2 clés** :
   - `.vpk/.pfs` : Archives (zlib)
   - `.ter` : Terrain meshes
   - `.mdl` : Object meshes
   - `.vnb` : Skeletons
   - `.dds` : Textures (DXT1/3/5)

5. **Bibliothèques sources** :
   - OpenEQ2 / LibEQ2 pour parsing
   - DirectXTex pour textures
   - Assimp pour export fallback
   - Datasmith SDK pour UE5

6. **Problèmes EQ2 connus** :
   - Sommets doublés aux UV seams → Soudure
   - Système de coordonnées → Conversion
   - Textures basse résolution → Upscale IA

7. **Cible principale** : Unreal Engine 5 avec Datasmith

8. **Extensibilité** : Prévoir WoW, FFXIV, Unity comme futurs plugins

