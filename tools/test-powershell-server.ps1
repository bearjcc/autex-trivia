# Smoke test: run start-trivia.ps1 on its announced port and fetch JSON + CSS (localhost only).
$ErrorActionPreference = 'Stop'
$RepoRoot = Split-Path -Parent $PSScriptRoot
$Script = Join-Path $RepoRoot 'start-trivia.ps1'
$PsExe = (Get-Process -Id $PID).Path

$psi = New-Object System.Diagnostics.ProcessStartInfo
$psi.FileName = $PsExe
$psi.Arguments = "-NoProfile -ExecutionPolicy Bypass -File `"$Script`""
$psi.WorkingDirectory = $RepoRoot
$psi.UseShellExecute = $false
$psi.RedirectStandardOutput = $true
$psi.RedirectStandardError = $true
$psi.CreateNoWindow = $true
$psi.EnvironmentVariables['AUTEX_TRIVIA_NO_BROWSER'] = '1'

$proc = New-Object System.Diagnostics.Process
$proc.StartInfo = $psi
$null = $proc.Start()

try {
  $announcedUrl = $null
  $deadline = (Get-Date).AddSeconds(12)
  $lineTask = $proc.StandardOutput.ReadLineAsync()
  while (-not $announcedUrl -and (Get-Date) -lt $deadline) {
    if ($lineTask.Wait(250)) {
      $line = $lineTask.Result
      if ($null -eq $line) { break }
      if ($line -match 'Open:\s*(http://localhost:\d+/index\.html)') {
        $announcedUrl = $Matches[1]
        break
      }
      $lineTask = $proc.StandardOutput.ReadLineAsync()
    }
    elseif ($proc.HasExited) {
      break
    }
  }
  if (-not $announcedUrl) {
    $errOut = $proc.StandardError.ReadToEnd()
    throw "start-trivia.ps1 did not announce a URL. stderr: $errOut"
  }

  $base = $announcedUrl -replace 'index\.html$', ''
  $r = Invoke-WebRequest -Uri "${base}data/categories.json" -UseBasicParsing
  $jsonCt = $r.Headers['Content-Type']
  if (-not $jsonCt) { $jsonCt = $r.BaseResponse.ContentType }
  if ($jsonCt -notmatch 'application/json') {
    throw "bad json mime: $jsonCt"
  }
  $r2 = Invoke-WebRequest -Uri "${base}site/style.css" -UseBasicParsing
  $cssCt = $r2.Headers['Content-Type']
  if (-not $cssCt) { $cssCt = $r2.BaseResponse.ContentType }
  if ($cssCt -notmatch 'text/css') {
    throw "bad css mime: $cssCt"
  }
  Write-Output "test-powershell-server: OK ($announcedUrl)"
}
finally {
  if ($proc -and -not $proc.HasExited) {
    try { $proc.Kill() } catch { }
    try { $null = $proc.WaitForExit(3000) } catch { }
  }
  if ($proc) { $proc.Dispose() }
}
