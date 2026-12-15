# Serve Autex trivia from this folder (no Node/Python). Close this window to stop.
$ErrorActionPreference = 'Stop'
$Root = $PSScriptRoot
if ($Root -ne $Root.TrimEnd('\', '/')) { $Root = Split-Path -Parent $MyInvocation.MyCommand.Path }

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
  '.woff2'= 'font/woff2'
  '.ico'  = 'image/x-icon'
  '.txt'  = 'text/plain; charset=utf-8'
  '.md'   = 'text/plain; charset=utf-8'
}

function Get-LocalFilePath([string]$UriPath) {
  $raw = [System.Uri]::UnescapeDataString($UriPath)
  if ($raw.Contains('..')) { return $null }
  $rel = $raw.TrimStart('/').Replace('/', [IO.Path]::DirectorySeparatorChar)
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

$port = 8777
$listener = $null
while ($port -le 8799) {
  try {
    $listener = [System.Net.HttpListener]::new()
    $listener.Prefixes.Add("http://localhost:${port}/")
    $listener.Prefixes.Add("http://127.0.0.1:${port}/")
    $listener.Start()
    break
  } catch {
    if ($listener) { $listener.Close(); $listener = $null }
    $port++
  }
}
if (-not $listener) {
  Write-Error 'No free port between 8777 and 8799.'
}

$url = "http://localhost:${port}/index.html"
Write-Host "Autex trivia — serving $Root"
Write-Host "Open: $url"
Write-Host 'Close this window to stop.'
try { Start-Process $url } catch { }

try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response
    try {
      $path = $req.Url.AbsolutePath
      if ($path.EndsWith('/')) { $path += 'index.html' }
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
      } catch { }
    }
  }
} finally {
  $listener.Stop()
  $listener.Close()
}