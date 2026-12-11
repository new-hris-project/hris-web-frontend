# Starts HRIS full-api on port 3388 (database hris_api on 127.0.0.1:3308). Only this computer can open it. Stop with Ctrl+C.
# Folder layout: full-api\hris-backend (settings .env.hrisapi), full-api\hris-web-frontend, full-api\tools (php, mariadb).
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot; $base = Split-Path $root
$tools = Join-Path $base 'tools'; $app = Join-Path $base 'hris-backend'; $php = Join-Path $tools 'php\php.exe'
foreach ($p in $php, "$tools\start-db.ps1", "$app\artisan", "$app\.env.hrisapi") { if (-not (Test-Path $p)) { throw "Not found: $p" } }
if (Test-Path "$app\.env") { throw 'A general .env file was found in the backend folder. Nothing was started.' }
# the PHP processes of 3388 use 3375-3380 (no port of another HRIS, and not 3389)
if (Get-NetTCPConnection -State Listen -LocalPort (@(3388) + (3375..3380)) -ErrorAction SilentlyContinue) { throw 'Port 3388 or a port from 3375 to 3380 is already in use. Close the other HRIS full-api window.' }
& "$tools\start-db.ps1"
$env:APP_ENV = 'hrisapi'
Push-Location $app
try { & $php artisan hris:migrate; if ($LASTEXITCODE) { throw 'The database tables could not be prepared.' } }
finally { Pop-Location }
& node (Join-Path $PSScriptRoot 'build-hris-server.mjs')
if ($LASTEXITCODE) { throw 'The HRIS screens could not be prepared.' }
$env:HRIS_ENV = 'hrisapi'; $env:HRIS_PORT = '3388'; $env:HRIS_API_PORT = '3375'; $env:HRIS_PHP_WORKERS = '6'
$env:HRIS_BACKEND = $app; $env:HRIS_PHP = $php
& node (Join-Path $PSScriptRoot 'serve-hris.mjs')
