# Opretter en planlagt opgave, der kører report-tokens.mjs én gang om dagen (kl. 22) uden at vise et vindue.
# Kør på hver maskine, der skal tælle med (kræver secret.txt, se setup-token-secret.ps1):
#
#   powershell -ExecutionPolicy Bypass -File scripts\install-token-task.ps1
#
# Seneste kørsels output står i %USERPROFILE%\.maskinjournalen\report.log.

$ErrorActionPreference = 'Stop'
$mappe = Join-Path $env:USERPROFILE '.maskinjournalen'
New-Item -ItemType Directory -Force $mappe | Out-Null

$node = (Get-Command node).Source
$script = Join-Path $PSScriptRoot 'report-tokens.mjs'
$log = Join-Path $mappe 'report.log'
$vbs = Join-Path $mappe 'report-tokens.vbs'

# wscript + Run(..., 0) starter kommandoen skjult, så der ikke blinker et konsolvindue ved hver kørsel.
$kommando = "cmd /c """"$node"" ""$script"" > ""$log"" 2>&1"""
# I VBScript skrives " inde i en streng som "". Det gøres uden for en "..."-streng, hvor PowerShell selv tolker ".
$vbsStreng = $kommando.Replace('"', '""')
Set-Content -Path $vbs -Encoding Default -Value ('CreateObject("WScript.Shell").Run "' + $vbsStreng + '", 0, False')

$handling = New-ScheduledTaskAction -Execute 'wscript.exe' -Argument """$vbs"""
$udloeser = New-ScheduledTaskTrigger -Daily -At 22:00
$indstillinger = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Minutes 5)
Register-ScheduledTask -TaskName 'Maskinjournalen token-tæller' -Action $handling -Trigger $udloeser -Settings $indstillinger -Description 'Indberetter Claude Code-tokens til maskinjournalen.dk én gang om dagen.' -Force | Out-Null
Write-Host "Opgaven 'Maskinjournalen token-tæller' kører nu hver dag kl. 22 (eller ved næste opstart, hvis PC'en var slukket). Log: $log"
