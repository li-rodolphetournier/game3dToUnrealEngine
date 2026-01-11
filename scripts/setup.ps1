# =============================================================================
# Script d'installation Windows PowerShell
# Model Migrator - 3D to UE5
# =============================================================================

param(
    [switch]$SkipCore,
    [switch]$SkipBackend,
    [switch]$SkipFrontend
)

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Model Migrator - Installation" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Vérification des prérequis
Write-Host "[1/5] Vérification des prérequis..." -ForegroundColor Yellow

# Python
try {
    $pythonVersion = python --version 2>&1
    Write-Host "  ✓ Python: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Python non trouvé. Installez Python 3.11+" -ForegroundColor Red
    exit 1
}

# Node.js
try {
    $nodeVersion = node --version 2>&1
    Write-Host "  ✓ Node.js: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Node.js non trouvé. Installez Node.js 20+" -ForegroundColor Red
    exit 1
}

# CMake
try {
    $cmakeVersion = cmake --version 2>&1 | Select-Object -First 1
    Write-Host "  ✓ CMake: $cmakeVersion" -ForegroundColor Green
} catch {
    Write-Host "  ⚠ CMake non trouvé. Le core C++ ne sera pas compilé." -ForegroundColor Yellow
    $SkipCore = $true
}

Write-Host ""

# Installation Backend Python
if (-not $SkipBackend) {
    Write-Host "[2/5] Installation du backend Python..." -ForegroundColor Yellow
    
    Push-Location backend
    
    # Créer l'environnement virtuel
    if (-not (Test-Path ".venv")) {
        Write-Host "  Création de l'environnement virtuel..."
        python -m venv .venv
    }
    
    # Activer et installer
    Write-Host "  Installation des dépendances..."
    & .\.venv\Scripts\Activate.ps1
    pip install -q -r requirements.txt
    
    Pop-Location
    Write-Host "  ✓ Backend installé" -ForegroundColor Green
} else {
    Write-Host "[2/5] Backend ignoré" -ForegroundColor Gray
}

Write-Host ""

# Installation Frontend React
if (-not $SkipFrontend) {
    Write-Host "[3/5] Installation du frontend React..." -ForegroundColor Yellow
    
    Push-Location frontend
    
    Write-Host "  Installation des dépendances npm..."
    npm install --silent
    
    Pop-Location
    Write-Host "  ✓ Frontend installé" -ForegroundColor Green
} else {
    Write-Host "[3/5] Frontend ignoré" -ForegroundColor Gray
}

Write-Host ""

# Compilation Core C++
if (-not $SkipCore) {
    Write-Host "[4/5] Compilation du core C++..." -ForegroundColor Yellow
    
    Push-Location core
    
    if (-not (Test-Path "build")) {
        New-Item -ItemType Directory -Path "build" | Out-Null
    }
    
    Push-Location build
    
    Write-Host "  Configuration CMake..."
    cmake .. -DCMAKE_BUILD_TYPE=Release
    
    Write-Host "  Compilation..."
    cmake --build . --config Release
    
    Pop-Location
    Pop-Location
    
    Write-Host "  ✓ Core C++ compilé" -ForegroundColor Green
} else {
    Write-Host "[4/5] Core C++ ignoré" -ForegroundColor Gray
}

Write-Host ""

# Création des fichiers de configuration
Write-Host "[5/5] Configuration..." -ForegroundColor Yellow

# Fichier .env pour le backend
if (-not (Test-Path "backend\.env")) {
    @"
# Configuration Model Migrator

# Base de données
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/modelmigrator

# Redis
REDIS_URL=redis://localhost:6379/0

# Sécurité
SECRET_KEY=$(New-Guid)

# Fichiers
UPLOAD_DIR=./uploads
OUTPUT_DIR=./output
MAX_UPLOAD_SIZE=524288000

# IA
AI_MODEL_PATH=./models
USE_GPU=true
"@ | Out-File -FilePath "backend\.env" -Encoding UTF8
    Write-Host "  ✓ Fichier backend/.env créé" -ForegroundColor Green
}

# Créer les dossiers
$folders = @("backend/uploads", "backend/output", "backend/models")
foreach ($folder in $folders) {
    if (-not (Test-Path $folder)) {
        New-Item -ItemType Directory -Path $folder | Out-Null
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Installation terminée !" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Pour démarrer l'application:" -ForegroundColor White
Write-Host "  .\scripts\run.ps1" -ForegroundColor Yellow
Write-Host ""
Write-Host "Ou manuellement:" -ForegroundColor White
Write-Host "  Backend:  cd backend && .\.venv\Scripts\Activate.ps1 && uvicorn app.main:app --reload"
Write-Host "  Frontend: cd frontend && npm run dev"
Write-Host ""

