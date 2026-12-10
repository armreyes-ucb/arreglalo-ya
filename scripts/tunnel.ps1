param(
  [int]$Port = 3000
)

# Tunel de respaldo si Render free esta dormido o la defensa se hace desde
# una red que bloquea el dominio. Requiere cloudflared instalado:
#   winget install Cloudflare.cloudflared
$cloudflared = Get-Command cloudflared -ErrorAction SilentlyContinue
if (-not $cloudflared) {
  $candidato = Join-Path ${env:ProgramFiles(x86)} 'cloudflared\cloudflared.exe'
  if (Test-Path $candidato) {
    $cloudflared = Get-Item $candidato
  } else {
    Write-Error 'No se encontro cloudflared. Instalalo con: winget install Cloudflare.cloudflared'
    exit 1
  }
}

Write-Host "Abriendo tunel Cloudflare hacia http://localhost:$Port"
Write-Host "Copia la URL https://xxxx.trycloudflare.com que aparece abajo."
& $cloudflared tunnel --url "http://localhost:$Port"
