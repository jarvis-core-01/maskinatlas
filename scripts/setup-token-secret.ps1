# Laver hemmeligheden, som token-indberetningen bruger, og giver den til workeren på Cloudflare.
# Kør én gang fra projektmappen, efter `npx wrangler login`:
#
#   powershell -ExecutionPolicy Bypass -File scripts\setup-token-secret.ps1
#
# På en ekstra maskine: kør med -Ekstra. Så får den sin egen kode (TOKENS_SECRET_2), og den første maskines kode bliver
# stående. Uden -Ekstra ville en ny kode erstatte den gamle, og så blev den første maskines tal afvist.
#
#   powershell -ExecutionPolicy Bypass -File scripts\setup-token-secret.ps1 -Ekstra
#
# Hemmeligheden gemmes i %USERPROFILE%\.maskinjournalen\secret.txt og vises aldrig på skærmen.
# Findes filen allerede, genbruges den.

param([switch]$Ekstra)

$ErrorActionPreference = 'Stop'
$mappe = Join-Path $env:USERPROFILE '.maskinjournalen'
$fil = Join-Path $mappe 'secret.txt'
$navn = if ($Ekstra) { 'TOKENS_SECRET_2' } else { 'TOKENS_SECRET' }
New-Item -ItemType Directory -Force $mappe | Out-Null

if (Test-Path $fil) {
    $hemmelighed = (Get-Content $fil -Raw).Trim()
    Write-Host "Bruger den eksisterende hemmelighed i $fil"
} else {
    $bytes = New-Object byte[] 32
    [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    $hemmelighed = -join ($bytes | ForEach-Object { $_.ToString('x2') })
    [System.IO.File]::WriteAllText($fil, $hemmelighed)
    Write-Host "Ny hemmelighed gemt i $fil"
}

Set-Location (Split-Path $PSScriptRoot -Parent)
$hemmelighed | npx wrangler secret put $navn
if ($LASTEXITCODE -ne 0) { throw 'wrangler secret put fejlede. Er du logget ind med "npx wrangler login"?' }
Write-Host "$navn er sat på workeren maskinjournalen."
