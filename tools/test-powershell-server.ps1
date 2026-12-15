# Quick MIME check for start-trivia.ps1 (run on Linux with pwsh or Windows).
$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
. {
  $port = 8765
  $listener = [System.Net.HttpListener]::new()
  $listener.Prefixes.Add("http://127.0.0.1:${port}/")
  $listener.Start()
  $job = Start-Job -ScriptBlock {
    param($Root, $port)
    $ErrorActionPreference = 'SilentlyContinue'
    $Mime = @{
      '.json' = 'application/json; charset=utf-8'
      '.css'  = 'text/css; charset=utf-8'
      '.js'   = 'text/javascript; charset=utf-8'
    }
    $listener = [System.Net.HttpListener]::new()
    $listener.Prefixes.Add("http://127.0.0.1:${port}/")
    $listener.Start()
    $ctx = $listener.GetContext()
    $path = $ctx.Request.Url.AbsolutePath.TrimStart('/')
    if ([string]::IsNullOrWhiteSpace($path)) { $path = 'index.html' }
    $file = Join-Path $Root $path.Replace('/', [IO.Path]::DirectorySeparatorChar)
    $ext = [IO.Path]::GetExtension($file).ToLowerInvariant()
    $ctype = $Mime[$ext]
    if (-not $ctype) { $ctype = 'application/octet-stream' }
    $bytes = [IO.File]::ReadAllBytes($file)
    $res = $ctx.Response
    $res.StatusCode = 200
    $res.ContentType = $ctype
    $res.OutputStream.Write($bytes, 0, $bytes.Length)
    $res.OutputStream.Close()
    $listener.Stop()
  } -ArgumentList $Root, $port
  Start-Sleep -Milliseconds 200
  $r = Invoke-WebRequest -Uri "http://127.0.0.1:${port}/data/categories.json" -UseBasicParsing
  if ($r.Headers['Content-Type'] -notmatch 'application/json') { throw "bad json mime: $($r.Headers['Content-Type'])" }
  $r2 = Invoke-WebRequest -Uri "http://127.0.0.1:${port}/site/style.css" -UseBasicParsing
  if ($r2.Headers['Content-Type'] -notmatch 'text/css') { throw "bad css mime: $($r2.Headers['Content-Type'])" }
  $listener.Stop()
  Write-Output 'test-powershell-server: OK'
}