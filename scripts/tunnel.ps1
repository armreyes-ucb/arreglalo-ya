param(
  [int]$Port = 3000
)

# Tunel de respaldo si Render free esta dormido o la defensa se hace desde
# una red que bloquea el dominio. Requiere cloudflared instalado:
#   winget install Cloudflare.cloudflared
Write-Host "Abriendo tunel Cloudflare hacia http://localhost:$Port"
Write-Host "Copia la URL https://xxxx.trycloudflare.com que aparece abajo."
cloudflared tunnel --url "http://localhost:$Port"
