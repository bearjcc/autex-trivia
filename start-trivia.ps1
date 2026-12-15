# Serve Autex trivia from this folder (no Node/Python). Close this window to stop.
# Windows PowerShell 5.1 compatible; ASCII only.
$ErrorActionPreference = 'Stop'
$Root = $PSScriptRoot
if ([string]::IsNullOrEmpty($Root)) {
  $Root = Split-Path -Parent $MyInvocation.MyCommand.Path
}

$Mime = @{
  '.html' = 'text/html; charset=utf-8'
  '.htm'  = 'text/html; charset=utf-8'
  '.js'   = 'text/javascript; charset=utf-8'
  '.mjs'  = 'text/javascript; charset=utf-8'
  '.css'  = 'text/css; charset=utf-8'
  '.json' = 'application/json; charset=utf-8'
  '.svg'  = 'image/svg+xml'
  '.png'  = 'image/png'
  '.jpg'  = 'image/jpeg'
  '.jpeg' = 'image/jpeg'
  '.gif'  = 'image/gif'
  '.webp' = 'image/webp'
  '.woff2' = 'font/woff2'
  '.ico'  = 'image/x-icon'
  '.txt'  = 'text/plain; charset=utf-8'
  '.md'   = 'text/plain; charset=utf-8'
}

function Get-LocalFilePath([string]$UriPath) {
  $raw = [System.Uri]::UnescapeDataString($UriPath)
  if ($raw.IndexOf('..', [StringComparison]::Ordinal) -ge 0) { return $null }
  $rel = $raw.TrimStart('/')
  $rel = $rel.Replace('/', [IO.Path]::DirectorySeparatorChar)
  if ([string]::IsNullOrWhiteSpace($rel)) { $rel = 'index.html' }
  $full = [IO.Path]::GetFullPath((Join-Path $Root $rel))
  $rootFull = [IO.Path]::GetFullPath($Root)
  if (-not $full.StartsWith($rootFull, [StringComparison]::OrdinalIgnoreCase)) { return $null }
  if (-not (Test-Path -LiteralPath $full -PathType Leaf)) { return $null }
  return $full
}

function Send-File([System.Net.HttpListenerResponse]$Response, [string]$FilePath) {
  $ext = [IO.Path]::GetExtension($FilePath).ToLowerInvariant()
  $ctype = $Mime[$ext]
  if (-not $ctype) { $ctype = 'application/octet-stream' }
  $bytes = [IO.File]::ReadAllBytes($FilePath)
  $Response.StatusCode = 200
  $Response.ContentType = $ctype
  $Response.ContentLength64 = $bytes.LongLength
  $Response.OutputStream.Write($bytes, 0, $bytes.Length)
  $Response.OutputStream.Close()
}

function Get-HttpListenerException([object]$Err) {
  if ($Err -is [System.Net.HttpListenerException]) { return $Err }
  $ex = $null
  if ($Err -is [System.Management.Automation.ErrorRecord]) {
    $ex = $Err.Exception
  } else {
    $ex = $Err
  }
  while ($null -ne $ex) {
    if ($ex -is [System.Net.HttpListenerException]) { return $ex }
    if ($null -ne $ex.InnerException) {
      $ex = $ex.InnerException
    } else {
      break
    }
  }
  return $null
}

function Test-IsAccessDenied([System.Net.HttpListenerException]$Ex) {
  if ($Ex.ErrorCode -eq 5) { return $true }
  $msg = $Ex.Message
  if ($null -eq $msg) { return $false }
  if ($msg -match 'access is denied') { return $true }
  if ($msg -match 'Access is denied') { return $true }
  return $false
}

function Test-IsPortInUse([System.Net.HttpListenerException]$Ex) {
  if ($Ex.ErrorCode -eq 32) { return $true }
  if ($Ex.ErrorCode -eq 183) { return $true }
  if ($Ex.ErrorCode -eq 10048) { return $true }
  $msg = $Ex.Message
  if ($null -eq $msg) { return $false }
  if ($msg -match 'already in use') { return $true }
  if ($msg -match 'conflicts with an existing registration') { return $true }
  return $false
}

$port = 8777
$listener = $null
$lastAccessDenied = $null
$lastPortInUse = $null
while ($port -le 8799) {
  $tryListener = $null
  try {
    $tryListener = New-Object System.Net.HttpListener
    $prefix = "http://localhost:${port}/"
    $null = $tryListener.Prefixes.Add($prefix)
    $tryListener.Start()
    $listener = $tryListener
    break
  } catch {
    $listenerEx = Get-HttpListenerException $_
    if ($null -ne $listenerEx) {
      if ($tryListener) {
        $tryListener.Close()
        $tryListener = $null
      }
      if (Test-IsAccessDenied $listenerEx) {
        $lastAccessDenied = "Port ${port}: access denied (ErrorCode $($listenerEx.ErrorCode)). On Windows use only http://localhost:PORT/ without admin urlacl."
        Write-Error $lastAccessDenied
      }
      if (Test-IsPortInUse $listenerEx) {
        $lastPortInUse = "Port ${port}: already in use (ErrorCode $($listenerEx.ErrorCode))."
        $port = $port + 1
        continue
      }
    }
    throw
  }
}
if (-not $listener) {
  if ($lastPortInUse) {
    Write-Error "No free port between 8777 and 8799. Last port-in-use: $lastPortInUse"
  } else {
    Write-Error 'No free port between 8777 and 8799.'
  }
}

$url = "http://localhost:${port}/index.html"
Write-Host "Autex trivia - serving $Root"
Write-Host "Open: $url"
Write-Host 'Close this window to stop.'
if (-not $env:AUTEX_TRIVIA_NO_BROWSER) {
  try { Start-Process $url } catch { }
}

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response
    try {
      $path = $req.Url.AbsolutePath
      if ($path.EndsWith('/')) { $path = $path + 'index.html' }
      $file = Get-LocalFilePath $path
      if ($file) {
        Send-File $res $file
      } else {
        $res.StatusCode = 404
        $buf = [Text.Encoding]::UTF8.GetBytes('Not found')
        $res.ContentType = 'text/plain; charset=utf-8'
        $res.ContentLength64 = $buf.Length
        $res.OutputStream.Write($buf, 0, $buf.Length)
        $res.OutputStream.Close()
      }
    } catch {
      try {
        $res.StatusCode = 500
        $res.OutputStream.Close()
      } catch {
        # ignore close errors
      }
    }
  }
} finally {
  $listener.Stop()
  $listener.Close()
}