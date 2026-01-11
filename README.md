# 🎮 Model Migrator

> **Application de migration de modèles 3D vers Unreal Engine 5**  
> Architecture modulaire extensible pour plusieurs moteurs sources et cibles

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Python](https://img.shields.io/badge/python-3.11+-blue.svg)](https://python.org)
[![C++](https://img.shields.io/badge/C++-17-blue.svg)](https://isocpp.org)
[![React](https://img.shields.io/badge/react-18+-61DAFB.svg)](https://react.dev)

<p align="center">
  <img src="docs/assets/banner.png" alt="Model Migrator Banner" width="800">
</p>

---

## 📋 Table des Matières

- [✨ Fonctionnalités](#-fonctionnalités)
- [🏗️ Architecture](#️-architecture)
- [🚀 Installation](#-installation)
- [💻 Utilisation](#-utilisation)
- [📦 Formats Supportés](#-formats-supportés)
- [🔧 Configuration](#-configuration)
- [🧪 Tests](#-tests)
- [📚 Documentation](#-documentation)
- [🤝 Contribution](#-contribution)
- [📄 Licence](#-licence)

---

## ✨ Fonctionnalités

### 🎯 Extraction & Conversion
- **📦 Lecture archives** - Support multi-formats avec décompression zlib
- **🔷 Parsing meshes** - Terrains, Modèles, Squelettes
- **🖼️ Textures DDS** - Support DXT1/3/5, BC7, décompression GPU

### ⚙️ Traitement
- **🔧 Nettoyage mesh** - Soudure sommets, suppression doublons
- **📐 Recalcul normales** - Smooth/hard edges avec threshold configurable
- **📏 Génération tangentes** - Compatible Mikktspace
- **⚡ Optimisation Nanite** - Via meshoptimizer (vertex cache, LODs)

### 🤖 Amélioration IA
- **🔍 Upscaling 4x** - Real-ESRGAN pour textures basse résolution
- **🗺️ Génération maps** - Normal, Roughness, AO depuis diffuse

### 📤 Export
- **🎮 Unreal Engine 5** - Datasmith SDK direct ou FBX
- **📁 Formats standards** - glTF 2.0, FBX
- **🎨 Materials PBR** - Master Material + Instances automatiques

### 🖥️ Interface
- **🌐 Web UI moderne** - React + Three.js
- **👁️ Prévisualisation 3D** - Viewer WebGL temps réel
- **📊 Monitoring jobs** - Progression en temps réel via WebSocket

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           FRONTEND (React + TypeScript)                  │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐       │
│  │  Dashboard  │ │ File Browser│ │ 3D Viewer   │ │ Job Monitor │       │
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
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐       │
│  │ Source      │ │ Geometry    │ │ Texture     │ │ UE5 Export  │       │
│  │ Readers     │ │ Processor   │ │ Processor   │ │ (Datasmith) │       │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘       │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 🚀 Installation

### Prérequis

| Outil | Version | Description |
|-------|---------|-------------|
| **Python** | 3.11+ | Backend API |
| **Node.js** | 20+ | Frontend build |
| **CMake** | 3.20+ | Build C++ |
| **Visual Studio** | 2022 | Compilateur Windows |
| **Docker** | 24+ | Déploiement (optionnel) |

### Installation Rapide

```bash
# 1. Cloner le projet
git clone https://github.com/votre-username/model-migrator.git
cd model-migrator

# 2. Installation automatique
./scripts/setup.sh        # Linux/macOS
.\scripts\setup.ps1       # Windows PowerShell

# 3. Lancer l'application
./scripts/run.sh          # Linux/macOS
.\scripts\run.ps1         # Windows PowerShell
```

### Installation Manuelle

<details>
<summary>📦 Core C++</summary>

```bash
cd core
mkdir build && cd build
cmake .. -DCMAKE_BUILD_TYPE=Release
cmake --build . --config Release
```

</details>

<details>
<summary>🐍 Backend Python</summary>

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # ou .venv\Scripts\activate sur Windows
pip install -r requirements.txt
```

</details>

<details>
<summary>⚛️ Frontend React</summary>

```bash
cd frontend
npm install
npm run build
```

</details>

### 🐳 Docker (Recommandé)

```bash
docker-compose up -d
```

Accéder à l'application : http://localhost:3000

---

## 💻 Utilisation

### Interface Web

1. **Upload** - Glisser-déposer vos fichiers .vpk ou .pfs
2. **Parcourir** - Explorer le contenu de l'archive
3. **Sélectionner** - Choisir les assets à convertir
4. **Configurer** - Options de traitement (upscale, LODs, etc.)
5. **Exporter** - Lancer la conversion vers UE5

### CLI (Avancé)

```bash
# Lister le contenu d'une archive
python -m model_migrator list archive.vpk

# Convertir un mesh
python -m model_migrator convert models/character.mdl -o output/ --format ue5

# Batch conversion
python -m model_migrator batch archive.vpk -o output/ --filter "*.mdl"
```

### API Python

```python
import model_migrator_core as mmc

# Ouvrir une archive
reader = mmc.Model01Reader()  # Reader pour le premier format supporté
archive = reader.open_archive("path/to/archive.vpk")

# Lister les assets
for asset in reader.list_assets(archive):
    print(f"{asset.name} - {asset.type}")

# Extraire et traiter un mesh
mesh = reader.read_mesh(reader.extract_asset(archive, "models/npc.mdl"))

# Optimiser pour Nanite
optimizer = mmc.MeshOptimizer()
optimizer.optimize_for_nanite(mesh)

# Exporter vers UE5
exporter = mmc.UE5Exporter()
exporter.export_mesh(mesh, "output/npc.udatasmith")
```

---

## 📦 Formats Supportés

### Sources (Import)

| Format | Extension | Description |
|--------|-----------|-------------|
| **Archive VPK** | `.vpk` | Archive compressée |
| **Archive PFS** | `.pfs` | Archive secondaire |
| **Terrain** | `.ter` | Mesh des zones |
| **Model** | `.mdl` | Personnages, objets |
| **Skeleton** | `.vnb` | Squelettes et bones |
| **Texture** | `.dds` | DirectDraw Surface |

### Destinations (Export)

| Format | Extension | Moteur |
|--------|-----------|--------|
| **Datasmith** | `.udatasmith` | Unreal Engine 5 |
| **FBX** | `.fbx` | Universel |
| **glTF** | `.gltf`, `.glb` | Web, Blender |

---

## 🔧 Configuration

### Variables d'Environnement

```bash
# .env
DATABASE_URL=postgresql://user:pass@localhost:5432/modelmigrator
REDIS_URL=redis://localhost:6379
SECRET_KEY=your-secret-key
AI_MODEL_PATH=./models/realesrgan
MAX_UPLOAD_SIZE=500MB
```

### Configuration YAML

```yaml
# config/settings.yaml
processing:
  weld_threshold: 0.0001
  recalculate_normals: true
  generate_tangents: true
  
optimization:
  enable_nanite: true
  generate_lods: true
  lod_count: 4
  
ai:
  upscale_factor: 4
  model: "realesrgan-x4plus"
  
export:
  default_format: "datasmith"
  content_folder: "/Game/Imported"
```

---

## 🧪 Tests

```bash
# Tests unitaires C++
cd core/build && ctest --output-on-failure

# Tests Python
cd backend && pytest -v --cov=app

# Tests Frontend
cd frontend && npm test

# Tests E2E
cd frontend && npm run test:e2e

# Tous les tests
./scripts/test_all.sh
```

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [📋 Plan Projet](docs/PLAN_PROJET_COMPLET.md) | Architecture détaillée |
| [📦 Formats EQ2](docs/EQ2_FILE_FORMATS.md) | Documentation technique des formats |
| [🔌 API Reference](docs/API.md) | Documentation API REST |
| [🤝 Contributing](docs/CONTRIBUTING.md) | Guide de contribution |

---

## 🛠️ Stack Technique

### Core C++
- **CMake** 3.20+ - Build system
- **DirectXTex** - Lecture/écriture DDS
- **Assimp** 5.3+ - Import/export formats 3D
- **meshoptimizer** 0.20+ - Optimisation mesh Nanite
- **glm** - Mathématiques 3D
- **pybind11** - Python bindings
- **spdlog** - Logging
- **Google Test** - Tests unitaires

### Backend Python
- **FastAPI** 0.109+ - API REST async
- **SQLAlchemy** 2.0+ - ORM async
- **Celery** 5.3+ - Tâches async
- **Redis** - Cache et queue
- **PyTorch** 2.1+ - IA
- **Real-ESRGAN** - Upscaling textures

### Frontend React
- **React** 18+ - UI Framework
- **TypeScript** 5.3+ - Typage
- **Vite** 5.0+ - Build tool
- **TailwindCSS** 3.4+ - Styling
- **shadcn/ui** - Composants UI
- **Three.js** - Viewer 3D WebGL
- **React Three Fiber** - React bindings Three.js
- **Zustand** - State management
- **React Query** - Data fetching

---

## 🤝 Contribution

Les contributions sont les bienvenues ! Voir [CONTRIBUTING.md](docs/CONTRIBUTING.md).

```bash
# Fork et clone
git clone https://github.com/votre-username/model-migrator.git

# Créer une branche
git checkout -b feature/ma-feature

# Commit et push
git commit -m "feat: description"
git push origin feature/ma-feature

# Créer une Pull Request
```

---

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier [LICENSE](LICENSE) pour plus de détails.

---

## 🙏 Remerciements

- **meshoptimizer** - Optimisation mesh par Arseny Kapoulkine
- **Real-ESRGAN** - Upscaling IA
- **Assimp** - Import/export multi-formats
- **DirectXTex** - Traitement textures DDS

---

<p align="center">
  Made with ❤️ for the 3D modding community
</p>

