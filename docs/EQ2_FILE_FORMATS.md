# 📦 Documentation Formats de Fichiers EverQuest 2

> **Référence technique pour le parsing des assets EQ2**

---

## 1. Archives (.vpk, .pfs)

### 1.1 Format VPK (EQ2 spécifique)

**⚠️ Note** : Ce n'est PAS le format VPK de Valve (Source Engine).

```
┌─────────────────────────────────────────┐
│              VPK HEADER                  │
├─────────────────────────────────────────┤
│ Magic Number    : 4 bytes ("VPK\0")     │
│ Version         : 4 bytes (uint32)      │
│ File Count      : 4 bytes (uint32)      │
│ Header Size     : 4 bytes (uint32)      │
├─────────────────────────────────────────┤
│              FILE ENTRIES                │
├─────────────────────────────────────────┤
│ Entry 1:                                 │
│   Name Length   : 2 bytes (uint16)      │
│   Name          : N bytes (string)      │
│   Offset        : 4 bytes (uint32)      │
│   Size          : 4 bytes (uint32)      │
│   Compressed    : 4 bytes (uint32)      │
│   Flags         : 4 bytes (uint32)      │
│ Entry 2: ...                            │
├─────────────────────────────────────────┤
│              FILE DATA                   │
├─────────────────────────────────────────┤
│ [Données compressées zlib ou raw]       │
└─────────────────────────────────────────┘
```

### 1.2 Code de Parsing VPK

```cpp
// Inspiré de LibEQ2

struct VPKHeader {
    char magic[4];      // "VPK\0"
    uint32_t version;
    uint32_t fileCount;
    uint32_t headerSize;
};

struct VPKEntry {
    std::string name;
    uint32_t offset;
    uint32_t size;
    uint32_t compressedSize;
    uint32_t flags;
    
    bool IsCompressed() const {
        return compressedSize > 0 && compressedSize != size;
    }
};

class VPKParser {
public:
    bool Parse(const std::string& path) {
        std::ifstream file(path, std::ios::binary);
        
        // Lire header
        VPKHeader header;
        file.read(reinterpret_cast<char*>(&header), sizeof(header));
        
        if (strncmp(header.magic, "VPK", 3) != 0) {
            return false; // Pas un fichier VPK
        }
        
        // Lire entries
        for (uint32_t i = 0; i < header.fileCount; ++i) {
            VPKEntry entry;
            
            uint16_t nameLen;
            file.read(reinterpret_cast<char*>(&nameLen), 2);
            
            entry.name.resize(nameLen);
            file.read(entry.name.data(), nameLen);
            
            file.read(reinterpret_cast<char*>(&entry.offset), 4);
            file.read(reinterpret_cast<char*>(&entry.size), 4);
            file.read(reinterpret_cast<char*>(&entry.compressedSize), 4);
            file.read(reinterpret_cast<char*>(&entry.flags), 4);
            
            m_entries.push_back(entry);
        }
        
        return true;
    }
    
    std::vector<uint8_t> Extract(const VPKEntry& entry) {
        // Positionner au bon offset
        m_file.seekg(entry.offset);
        
        std::vector<uint8_t> data;
        
        if (entry.IsCompressed()) {
            // Lire données compressées
            std::vector<uint8_t> compressed(entry.compressedSize);
            m_file.read(reinterpret_cast<char*>(compressed.data()), 
                        entry.compressedSize);
            
            // Décompresser avec zlib
            data.resize(entry.size);
            uLongf destLen = entry.size;
            uncompress(data.data(), &destLen, 
                      compressed.data(), entry.compressedSize);
        } else {
            // Données non compressées
            data.resize(entry.size);
            m_file.read(reinterpret_cast<char*>(data.data()), entry.size);
        }
        
        return data;
    }

private:
    std::vector<VPKEntry> m_entries;
    std::ifstream m_file;
};
```

---

## 2. Terrain (.ter)

### 2.1 Structure du Format

Les fichiers .ter contiennent les meshes de terrain des zones.

```
┌─────────────────────────────────────────┐
│              TER HEADER                  │
├─────────────────────────────────────────┤
│ Magic           : 4 bytes ("TER\0")     │
│ Version         : 4 bytes               │
│ Bounds Min      : 12 bytes (vec3)       │
│ Bounds Max      : 12 bytes (vec3)       │
│ Chunk Count     : 4 bytes               │
├─────────────────────────────────────────┤
│              CHUNKS                      │
├─────────────────────────────────────────┤
│ Chunk 0:                                 │
│   Position      : 12 bytes (vec3)       │
│   Vertex Count  : 4 bytes               │
│   Index Count   : 4 bytes               │
│   Vertices      : N * 44 bytes          │
│   Indices       : M * 2 bytes (uint16)  │
│ Chunk 1: ...                            │
└─────────────────────────────────────────┘
```

### 2.2 Format Vertex Terrain

```cpp
struct TERVertex {
    float position[3];    // 12 bytes - Position XYZ
    float normal[3];      // 12 bytes - Normal XYZ
    float uv[2];          // 8 bytes  - Texture coords
    float uv2[2];         // 8 bytes  - Lightmap coords
    uint8_t color[4];     // 4 bytes  - Vertex color RGBA
};
// Total: 44 bytes par vertex
```

### 2.3 Parser TER

```cpp
class TERParser {
public:
    std::unique_ptr<MeshData> Parse(const std::vector<uint8_t>& data) {
        const uint8_t* ptr = data.data();
        
        // Header
        if (memcmp(ptr, "TER", 3) != 0) {
            throw std::runtime_error("Invalid TER file");
        }
        ptr += 4;
        
        uint32_t version = *reinterpret_cast<const uint32_t*>(ptr);
        ptr += 4;
        
        glm::vec3 boundsMin, boundsMax;
        memcpy(&boundsMin, ptr, 12); ptr += 12;
        memcpy(&boundsMax, ptr, 12); ptr += 12;
        
        uint32_t chunkCount = *reinterpret_cast<const uint32_t*>(ptr);
        ptr += 4;
        
        auto mesh = std::make_unique<MeshData>();
        mesh->name = "terrain";
        mesh->boundingBoxMin = boundsMin;
        mesh->boundingBoxMax = boundsMax;
        
        // Parse chunks
        for (uint32_t c = 0; c < chunkCount; ++c) {
            SubMesh subMesh;
            
            glm::vec3 chunkPos;
            memcpy(&chunkPos, ptr, 12); ptr += 12;
            
            uint32_t vertCount = *reinterpret_cast<const uint32_t*>(ptr);
            ptr += 4;
            
            uint32_t idxCount = *reinterpret_cast<const uint32_t*>(ptr);
            ptr += 4;
            
            // Parse vertices
            for (uint32_t v = 0; v < vertCount; ++v) {
                const TERVertex* terVert = 
                    reinterpret_cast<const TERVertex*>(ptr);
                ptr += sizeof(TERVertex);
                
                Vertex vert;
                vert.position = glm::vec3(
                    terVert->position[0],
                    terVert->position[1],
                    terVert->position[2]
                );
                vert.normal = glm::vec3(
                    terVert->normal[0],
                    terVert->normal[1],
                    terVert->normal[2]
                );
                vert.uv = glm::vec2(terVert->uv[0], terVert->uv[1]);
                
                subMesh.vertices.push_back(vert);
            }
            
            // Parse indices
            for (uint32_t i = 0; i < idxCount; ++i) {
                uint16_t idx = *reinterpret_cast<const uint16_t*>(ptr);
                ptr += 2;
                subMesh.indices.push_back(idx);
            }
            
            mesh->subMeshes.push_back(std::move(subMesh));
        }
        
        return mesh;
    }
};
```

---

## 3. Modèles (.mdl)

### 3.1 Structure du Format

Les fichiers .mdl contiennent les modèles de personnages, objets et props.

```
┌─────────────────────────────────────────┐
│              MDL HEADER                  │
├─────────────────────────────────────────┤
│ Magic           : 4 bytes ("MDL\0")     │
│ Version         : 4 bytes               │
│ Flags           : 4 bytes               │
│ Bounds          : 24 bytes (AABB)       │
│ Material Count  : 4 bytes               │
│ SubMesh Count   : 4 bytes               │
│ Bone Count      : 4 bytes               │
├─────────────────────────────────────────┤
│              MATERIALS                   │
├─────────────────────────────────────────┤
│ Material 0:                              │
│   Name Length   : 2 bytes               │
│   Name          : N bytes               │
│   Diffuse Tex   : string                │
│   Normal Tex    : string                │
│   Specular Tex  : string                │
│ Material 1: ...                         │
├─────────────────────────────────────────┤
│              SUBMESHES                   │
├─────────────────────────────────────────┤
│ SubMesh 0:                               │
│   Name          : string                │
│   Material ID   : 4 bytes               │
│   Vertex Count  : 4 bytes               │
│   Index Count   : 4 bytes               │
│   Vertex Format : 4 bytes               │
│   Vertices      : N * sizeof(vertex)    │
│   Indices       : M * 4 bytes (uint32)  │
│ SubMesh 1: ...                          │
├─────────────────────────────────────────┤
│              SKELETON (si présent)       │
├─────────────────────────────────────────┤
│ Bones[]: ...                            │
└─────────────────────────────────────────┘
```

### 3.2 Format Vertex MDL

```cpp
// Format de base (sans skinning)
struct MDLVertexStatic {
    float position[3];    // 12 bytes
    float normal[3];      // 12 bytes
    float uv[2];          // 8 bytes
    float tangent[4];     // 16 bytes (xyz + handedness)
};
// Total: 48 bytes

// Format skinné (avec bones)
struct MDLVertexSkinned {
    float position[3];    // 12 bytes
    float normal[3];      // 12 bytes
    float uv[2];          // 8 bytes
    float tangent[4];     // 16 bytes
    uint8_t boneIds[4];   // 4 bytes  - Indices des bones
    float boneWeights[4]; // 16 bytes - Poids
};
// Total: 68 bytes
```

### 3.3 Parser MDL

```cpp
class MDLParser {
public:
    std::unique_ptr<MeshData> Parse(const std::vector<uint8_t>& data) {
        BinaryReader reader(data);
        
        // Header
        char magic[4];
        reader.Read(magic, 4);
        if (memcmp(magic, "MDL", 3) != 0) {
            throw std::runtime_error("Invalid MDL file");
        }
        
        uint32_t version = reader.ReadUInt32();
        uint32_t flags = reader.ReadUInt32();
        
        glm::vec3 boundsMin = reader.ReadVec3();
        glm::vec3 boundsMax = reader.ReadVec3();
        
        uint32_t materialCount = reader.ReadUInt32();
        uint32_t subMeshCount = reader.ReadUInt32();
        uint32_t boneCount = reader.ReadUInt32();
        
        bool hasSkeleton = boneCount > 0;
        
        auto mesh = std::make_unique<MeshData>();
        mesh->boundingBoxMin = boundsMin;
        mesh->boundingBoxMax = boundsMax;
        
        // Matériaux
        std::vector<MaterialData> materials;
        for (uint32_t m = 0; m < materialCount; ++m) {
            MaterialData mat;
            mat.name = reader.ReadString();
            mat.diffuseTexture = reader.ReadString();
            mat.normalTexture = reader.ReadString();
            mat.specularTexture = reader.ReadString();
            materials.push_back(mat);
        }
        
        // SubMeshes
        for (uint32_t s = 0; s < subMeshCount; ++s) {
            SubMesh subMesh;
            
            subMesh.name = reader.ReadString();
            uint32_t matId = reader.ReadUInt32();
            subMesh.materialName = materials[matId].name;
            
            uint32_t vertCount = reader.ReadUInt32();
            uint32_t idxCount = reader.ReadUInt32();
            uint32_t vertFormat = reader.ReadUInt32();
            
            // Vertices
            for (uint32_t v = 0; v < vertCount; ++v) {
                Vertex vert;
                vert.position = reader.ReadVec3();
                vert.normal = reader.ReadVec3();
                vert.uv = reader.ReadVec2();
                
                glm::vec4 tan = reader.ReadVec4();
                vert.tangent = tan;
                
                if (hasSkeleton) {
                    uint8_t bones[4];
                    reader.Read(bones, 4);
                    vert.boneIndices = glm::ivec4(
                        bones[0], bones[1], bones[2], bones[3]
                    );
                    vert.boneWeights = reader.ReadVec4();
                }
                
                subMesh.vertices.push_back(vert);
            }
            
            // Indices
            for (uint32_t i = 0; i < idxCount; ++i) {
                subMesh.indices.push_back(reader.ReadUInt32());
            }
            
            mesh->subMeshes.push_back(std::move(subMesh));
        }
        
        return mesh;
    }
};
```

---

## 4. Squelettes (.vnb)

### 4.1 Structure du Format

```
┌─────────────────────────────────────────┐
│              VNB HEADER                  │
├─────────────────────────────────────────┤
│ Magic           : 4 bytes ("VNB\0")     │
│ Version         : 4 bytes               │
│ Bone Count      : 4 bytes               │
├─────────────────────────────────────────┤
│              BONES                       │
├─────────────────────────────────────────┤
│ Bone 0:                                  │
│   Name          : string                │
│   Parent Index  : 4 bytes (int32, -1=root)│
│   Bind Pose     : 64 bytes (mat4x4)     │
│ Bone 1: ...                             │
└─────────────────────────────────────────┘
```

### 4.2 Parser VNB

```cpp
class VNBParser {
public:
    std::unique_ptr<SkeletonData> Parse(const std::vector<uint8_t>& data) {
        BinaryReader reader(data);
        
        char magic[4];
        reader.Read(magic, 4);
        if (memcmp(magic, "VNB", 3) != 0) {
            throw std::runtime_error("Invalid VNB file");
        }
        
        uint32_t version = reader.ReadUInt32();
        uint32_t boneCount = reader.ReadUInt32();
        
        auto skeleton = std::make_unique<SkeletonData>();
        
        for (uint32_t b = 0; b < boneCount; ++b) {
            Bone bone;
            bone.name = reader.ReadString();
            bone.parentIndex = reader.ReadInt32();
            bone.bindPose = reader.ReadMat4();
            
            // Calculer inverse bind pose
            bone.inverseBindPose = glm::inverse(bone.bindPose);
            
            skeleton->bones.push_back(bone);
            skeleton->boneNameToIndex[bone.name] = b;
        }
        
        return skeleton;
    }
};
```

---

## 5. Textures (.dds)

### 5.1 Formats DDS Utilisés par EQ2

| Format | Usage | Compression |
|--------|-------|-------------|
| DXT1 (BC1) | Diffuse sans alpha | 4 bpp |
| DXT3 (BC2) | Diffuse avec alpha sharp | 8 bpp |
| DXT5 (BC3) | Diffuse avec alpha smooth | 8 bpp |
| ATI2 (BC5) | Normal maps | 8 bpp |

### 5.2 Lecture avec DirectXTex

```cpp
#include <DirectXTex.h>

class DDSReader {
public:
    std::unique_ptr<TextureData> Read(const std::vector<uint8_t>& data) {
        DirectX::ScratchImage image;
        
        HRESULT hr = DirectX::LoadFromDDSMemory(
            data.data(),
            data.size(),
            DirectX::DDS_FLAGS_NONE,
            nullptr,
            image
        );
        
        if (FAILED(hr)) {
            throw std::runtime_error("Failed to load DDS");
        }
        
        const auto& metadata = image.GetMetadata();
        
        auto texture = std::make_unique<TextureData>();
        texture->width = static_cast<uint32_t>(metadata.width);
        texture->height = static_cast<uint32_t>(metadata.height);
        texture->mipLevels = static_cast<uint32_t>(metadata.mipLevels);
        
        // Détecter le format
        switch (metadata.format) {
            case DXGI_FORMAT_BC1_UNORM:
                texture->format = TextureFormat::DXT1;
                break;
            case DXGI_FORMAT_BC2_UNORM:
                texture->format = TextureFormat::DXT3;
                break;
            case DXGI_FORMAT_BC3_UNORM:
                texture->format = TextureFormat::DXT5;
                break;
            case DXGI_FORMAT_BC5_UNORM:
                texture->format = TextureFormat::BC5;
                break;
            default:
                texture->format = TextureFormat::RGBA8;
        }
        
        // Décompresser si nécessaire
        if (DirectX::IsCompressed(metadata.format)) {
            DirectX::ScratchImage decompressed;
            hr = DirectX::Decompress(
                image.GetImages(),
                image.GetImageCount(),
                metadata,
                DXGI_FORMAT_R8G8B8A8_UNORM,
                decompressed
            );
            
            if (SUCCEEDED(hr)) {
                const auto* img = decompressed.GetImage(0, 0, 0);
                texture->data.resize(img->slicePitch);
                memcpy(texture->data.data(), img->pixels, img->slicePitch);
            }
        }
        
        return texture;
    }
};
```

---

## 6. Problèmes Connus et Solutions

### 6.1 Sommets Dupliqués aux UV Seams

**Problème** : EQ2 duplique les sommets à chaque frontière d'UV pour permettre des UVs différents.

**Solution** : Soudure des sommets par position avec un threshold.

```cpp
void WeldVertices(SubMesh& mesh, float threshold) {
    std::unordered_map<glm::vec3, uint32_t> positionToIndex;
    std::vector<Vertex> newVertices;
    std::vector<uint32_t> indexRemap(mesh.vertices.size());
    
    for (size_t i = 0; i < mesh.vertices.size(); ++i) {
        const auto& pos = mesh.vertices[i].position;
        
        // Chercher un sommet proche
        bool found = false;
        for (const auto& [existingPos, idx] : positionToIndex) {
            if (glm::distance(pos, existingPos) < threshold) {
                indexRemap[i] = idx;
                found = true;
                break;
            }
        }
        
        if (!found) {
            uint32_t newIdx = static_cast<uint32_t>(newVertices.size());
            indexRemap[i] = newIdx;
            positionToIndex[pos] = newIdx;
            newVertices.push_back(mesh.vertices[i]);
        }
    }
    
    // Remap indices
    for (auto& idx : mesh.indices) {
        idx = indexRemap[idx];
    }
    
    mesh.vertices = std::move(newVertices);
}
```

### 6.2 Système de Coordonnées

**EQ2** : Système non-standard (à déterminer empiriquement)
**UE5** : Z-up, left-handed

```cpp
void ConvertToUE5Coordinates(MeshData& mesh) {
    // Rotation -90° autour de X pour passer de Y-up à Z-up
    glm::mat4 transform = glm::rotate(
        glm::mat4(1.0f),
        glm::radians(-90.0f),
        glm::vec3(1.0f, 0.0f, 0.0f)
    );
    
    for (auto& subMesh : mesh.subMeshes) {
        for (auto& vertex : subMesh.vertices) {
            vertex.position = glm::vec3(
                transform * glm::vec4(vertex.position, 1.0f)
            );
            vertex.normal = glm::vec3(
                transform * glm::vec4(vertex.normal, 0.0f)
            );
        }
    }
    
    // Flip UVs verticalement si nécessaire
    for (auto& subMesh : mesh.subMeshes) {
        for (auto& vertex : subMesh.vertices) {
            vertex.uv.y = 1.0f - vertex.uv.y;
        }
    }
}
```

### 6.3 Textures Basse Résolution

**Problème** : Textures EQ2 souvent en 256x256 ou 512x512.

**Solution** : Upscaling IA avec Real-ESRGAN.

```python
# backend/app/services/ai_service.py
import torch
from basicsr.archs.rrdbnet_arch import RRDBNet
from realesrgan import RealESRGANer

class AIUpscaleService:
    def __init__(self):
        model = RRDBNet(
            num_in_ch=3,
            num_out_ch=3,
            num_feat=64,
            num_block=23,
            num_grow_ch=32,
            scale=4
        )
        
        self.upsampler = RealESRGANer(
            scale=4,
            model_path='weights/RealESRGAN_x4plus.pth',
            model=model,
            tile=256,
            tile_pad=10,
            pre_pad=0,
            half=True  # FP16 pour GPU
        )
    
    def upscale(self, image_path: str, output_path: str) -> str:
        """Upscale 4x une texture."""
        import cv2
        
        img = cv2.imread(image_path, cv2.IMREAD_UNCHANGED)
        output, _ = self.upsampler.enhance(img, outscale=4)
        cv2.imwrite(output_path, output)
        
        return output_path
```

---

## 7. Ressources et Références

### 7.1 Projets Open Source

| Projet | URL | Usage |
|--------|-----|-------|
| OpenEQ2 | github.com/OpenEQ2 | Référence parsing |
| EQ2Emu | github.com/EQ2Emu | Code serveur |
| LibEQ2 | (dans EQ2Emu) | Bibliothèque C++ |
| EQ2MeshToObj | GitHub | Conversion MDL→OBJ |

### 7.2 Documentation Technique

| Ressource | Description |
|-----------|-------------|
| DirectXTex | github.com/microsoft/DirectXTex |
| Assimp | github.com/assimp/assimp |
| Datasmith SDK | docs.unrealengine.com/datasmith |
| Real-ESRGAN | github.com/xinntao/Real-ESRGAN |

### 7.3 Outils de Debug

| Outil | Usage |
|-------|-------|
| RenderDoc | Debug shaders et géométrie |
| HxD | Éditeur hexadécimal |
| Noesis | Viewer universel de modèles |
| PIX | Profiling DirectX |

