# Smoke test: run start-trivia.ps1 briefly and fetch JSON + CSS (localhost only).
$ErrorActionPreference = 'Stop'
$RepoRoot = Split-Path -Parent $PSScriptRoot
$Script = Join-Path $RepoRoot 'start-trivia.ps1'

$job = Start-Job -ScriptBlock {
  param($ScriptPath)
  Set-Location (Split-Path -Parent $ScriptPath)
  & $ScriptPath
} -ArgumentList $Script

Start-Sleep -Seconds 2
try {
  $r = Invoke-WebRequest -Uri 'http://localhost:8777/data/categories.json' -UseBasicParsing
  if ($r.Headers['Content-Type'] -notmatch 'application/json') {
    throw "bad json mime: $($r.Headers['Content-Type'])"
  }
  $r2 = Invoke-WebRequest -Uri 'http://localhost:8777/site/style.css' -UseBasicParsing
  if ($r2.Headers['Content-Type'] -notmatch 'text/css') {
    throw "bad css mime: $($r2.Headers['Content-Type'])"
  }
  Write-Output 'test-powershell-server: OK'
} finally {
  Stop-Job $job -ErrorAction SilentlyContinue
  Remove-Job $job -Force -ErrorAction SilentlyContinue
  Get-Process -Name powershell,pwsh -ErrorAction SilentlyContinue | Where-Object {
    $_.CommandLine -like '*start-trivia.ps1*'
  } | Stop-Process -Force -ErrorAction SilentlyContinue
}