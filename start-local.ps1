# Port 3001 avoids other local apps on 3000. Google OAuth needs the matching callback URL registered.
param([ValidateRange(1024, 65535)][int]$Port = 3001)

$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$frontendDirectory = Join-Path $repoRoot "frontend"
$envFile = Join-Path $frontendDirectory ".env.local"
$exampleFile = Join-Path $frontendDirectory ".env.example"

Set-Location $frontendDirectory

if (-not (Get-Command node -ErrorAction SilentlyContinue) -or -not (Get-Command npm -ErrorAction SilentlyContinue)) {
    throw "Node.js and npm are required. Install the current Node.js LTS release, then rerun this script."
}

if (-not (Test-Path $envFile)) {
    Copy-Item -LiteralPath $exampleFile -Destination $envFile
    Write-Host "Created frontend/.env.local from the safe example. Add the Google and Apps Script settings for live data and admin sign-in." -ForegroundColor Yellow
}

$requiredSettings = @("AUTH_SECRET", "AUTH_GOOGLE_ID", "AUTH_GOOGLE_SECRET", "GOOGLE_APPS_SCRIPT_URL", "GATEWAY_HMAC_SECRET")
$configuredNames = @{}
Get-Content -LiteralPath $envFile | ForEach-Object {
    if ($_ -match '^\s*([^#=\s]+)\s*=(.*)$' -and -not [string]::IsNullOrWhiteSpace($matches[2])) {
        $configuredNames[$matches[1]] = $true
    }
}
$missingSettings = @($requiredSettings | Where-Object { -not $configuredNames.ContainsKey($_) })
if ($missingSettings.Count -gt 0) {
    Write-Host "The website UI can start, but Google backend/admin features need these settings in frontend/.env.local: $($missingSettings -join ', ')" -ForegroundColor Yellow
}

if (-not (Test-Path (Join-Path $frontendDirectory "node_modules"))) {
    Write-Host "Installing frontend packages..." -ForegroundColor Cyan
    & npm ci
    if ($LASTEXITCODE -ne 0) { throw "npm ci failed. Check the npm error above and try again." }
}

if (Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue) {
    throw "Port $Port is already in use. Choose another with: .\start-local.ps1 -Port <number>"
}

# Applies to this run only; .env.local is not changed.
$env:PORT = "$Port"
$env:NEXT_PUBLIC_SITE_URL = "http://localhost:$Port"

Write-Host "Starting Akesha Real Estate at http://localhost:$Port" -ForegroundColor Green
Write-Host "Google sign-in needs this authorized redirect URI: http://localhost:$Port/api/auth/callback/google" -ForegroundColor DarkGray
Write-Host "Press Ctrl+C to stop the local server." -ForegroundColor DarkGray
& npm run dev
exit $LASTEXITCODE
