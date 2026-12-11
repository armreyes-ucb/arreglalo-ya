param(
  [Parameter(Mandatory = $true)]
  [string]$BaseUrl
)

# Rutina previa a la defensa:
# 1) despierta el servicio free de Render con GET /health,
# 2) ejecuta el smoke test de los 4 roles desde la URL publica,
# 3) deja el comando del tunel listo si el servicio no responde.
$BaseUrl = $BaseUrl.TrimEnd('/')
Write-Host "1) Despertando $BaseUrl/health ..."
try {
  $salud = Invoke-RestMethod -Uri "$BaseUrl/health" -TimeoutSec 60
  Write-Host "   health: $($salud.status) / db: $($salud.checks.database)"
} catch {
  Write-Host "   El servicio no respondio: $($_.Exception.Message)"
  Write-Host "   Respaldo: .\scripts\tunnel.ps1 -Port 3000"
  exit 1
}

Write-Host "2) Smoke test de los 4 roles ..."
$env:SMOKE_BASE_URL = $BaseUrl
Push-Location (Join-Path $PSScriptRoot '..\backend')
try {
  npm run smoke:deploy
  if ($LASTEXITCODE -ne 0) {
    Write-Host "   Smoke test fallido. Revisa logs de Render y CORS_ORIGIN."
    exit $LASTEXITCODE
  }
} finally {
  Pop-Location
}

Write-Host "3) Listo para la defensa."
