# =============================================================================
# Script de démarrage Windows PowerShell
# Model Migrator - 3D to UE5
# =============================================================================

param(
    [switch]$BackendOnly,
    [switch]$FrontendOnly,
    [switch]$Docker
)

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Model Migrator - Démarrage" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Mode Docker
if ($Docker) {
    Write-Host "Démarrage avec Docker Compose..." -ForegroundColor Yellow
    Push-Location docker
    docker-compose up -d
    Pop-Location
    Write-Host ""
    Write-Host "Services démarrés:" -ForegroundColor Green
    Write-Host "  Frontend:  http://localhost:3000"
    Write-Host "  Backend:   http://localhost:8000"
    Write-Host "  API Docs:  http://localhost:8000/docs"
    Write-Host "  Flower:    http://localhost:5555"
    Write-Host ""
    exit 0
}

# Démarrage manuel
$jobs = @()

# Backend
if (-not $FrontendOnly) {
    Write-Host "Démarrage du backend..." -ForegroundColor Yellow
    
    $backendJob = Start-Job -ScriptBlock {
        Set-Location $using:PWD\backend
        & .\.venv\Scripts\Activate.ps1
        uvicorn app.main:app --reload --port 8000
    }
    $jobs += $backendJob
    
    Write-Host "  ✓ Backend démarré (port 8000)" -ForegroundColor Green
}

# Attendre que le backend soit prêt
Start-Sleep -Seconds 2

# Frontend
if (-not $BackendOnly) {
    Write-Host "Démarrage du frontend..." -ForegroundColor Yellow
    
    $frontendJob = Start-Job -ScriptBlock {
        Set-Location $using:PWD\frontend
        npm run dev
    }
    $jobs += $frontendJob
    
    Write-Host "  ✓ Frontend démarré (port 3000)" -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Application démarrée !" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "URLs:" -ForegroundColor White
if (-not $FrontendOnly) {
    Write-Host "  Backend:   http://localhost:8000"
    Write-Host "  API Docs:  http://localhost:8000/docs"
}
if (-not $BackendOnly) {
    Write-Host "  Frontend:  http://localhost:3000"
}
Write-Host ""
Write-Host "Appuyez sur Ctrl+C pour arrêter..." -ForegroundColor Gray
Write-Host ""

# Attendre les jobs
try {
    while ($true) {
        foreach ($job in $jobs) {
            Receive-Job -Job $job -ErrorAction SilentlyContinue
        }
        Start-Sleep -Seconds 1
    }
} finally {
    Write-Host ""
    Write-Host "Arrêt des services..." -ForegroundColor Yellow
    $jobs | Stop-Job
    $jobs | Remove-Job
    Write-Host "Services arrêtés." -ForegroundColor Green
}

