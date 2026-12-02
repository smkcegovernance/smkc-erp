# ============================================
# PREPARE DEPLOYMENT PACKAGE - SMKC ERP
# Run this script from the smkc-erp root on your DEV machine.
#
# What it does:
#   1. Builds smkc-erp-shell and deposit-manager
#   2. Packages .next + public + slim package.json for each app
#   3. Creates deployment-package\ ready to copy to the server
#
# Usage:
#   cd C:\Users\ACER\source\repos\SMKC-ERP\smkc-erp
#   .\prepare-deployment.ps1
# ============================================

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  SMKC ERP - PREPARE DEPLOYMENT" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# -----------------------------------------------
# Verify we are at the monorepo root
# -----------------------------------------------
if (-not (Test-Path "package.json") -or -not (Test-Path "apps")) {
    Write-Host "ERROR: Run this script from the smkc-erp root directory!" -ForegroundColor Red
    exit 1
}

# -----------------------------------------------
# Step 1: Install dependencies
# -----------------------------------------------
Write-Host "[1/5] Installing dependencies..." -ForegroundColor Yellow
npm install --legacy-peer-deps
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: npm install failed!" -ForegroundColor Red
    exit 1
}
Write-Host "  Dependencies OK" -ForegroundColor Green

# -----------------------------------------------
# Step 2: Build both apps
# -----------------------------------------------
Write-Host ""
Write-Host "[2/5] Building smkc-erp-shell..." -ForegroundColor Yellow
$previousNodeOptions = $env:NODE_OPTIONS
$buildNodeOptions = '--max-old-space-size=6144'
if ([string]::IsNullOrWhiteSpace($previousNodeOptions)) {
    $env:NODE_OPTIONS = $buildNodeOptions
} else {
    $env:NODE_OPTIONS = "$previousNodeOptions $buildNodeOptions"
}

Write-Host "  Using NODE_OPTIONS=$($env:NODE_OPTIONS)" -ForegroundColor DarkGray

try {
    npm run build --workspace=apps/smkc-erp-shell -- --experimental-build-mode compile
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: smkc-erp-shell build failed!" -ForegroundColor Red
        exit 1
    }
    Write-Host "  smkc-erp-shell built OK" -ForegroundColor Green

    Write-Host ""
    Write-Host "[3/5] Building deposit-manager..." -ForegroundColor Yellow
    npm run build --workspace=apps/deposit-manager
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: deposit-manager build failed!" -ForegroundColor Red
        exit 1
    }
    Write-Host "  deposit-manager built OK" -ForegroundColor Green
}
finally {
    $env:NODE_OPTIONS = $previousNodeOptions
}

# -----------------------------------------------
# Step 4: Create deployment-package folder
# -----------------------------------------------
Write-Host ""
Write-Host "[4/5] Creating deployment-package..." -ForegroundColor Yellow

$deployFolder = ".\deployment-package"
if (Test-Path $deployFolder) {
    Remove-Item -Recurse -Force $deployFolder
}
New-Item -ItemType Directory -Path "$deployFolder\apps\smkc-erp-shell" -Force | Out-Null
New-Item -ItemType Directory -Path "$deployFolder\apps\deposit-manager"  -Force | Out-Null
New-Item -ItemType Directory -Path "$deployFolder\logs" -Force | Out-Null

# --- smkc-erp-shell ---
Write-Host "  Packaging smkc-erp-shell..." -ForegroundColor Cyan

# .next build output (required to run 'next start')
Copy-Item -Path "apps\smkc-erp-shell\.next" -Destination "$deployFolder\apps\smkc-erp-shell\.next" -Recurse

# public assets
if (Test-Path "apps\smkc-erp-shell\public") {
    Copy-Item -Path "apps\smkc-erp-shell\public" -Destination "$deployFolder\apps\smkc-erp-shell\public" -Recurse
}

# next.config.ts (needed by next start for headers/rewrites)
Copy-Item -Path "apps\smkc-erp-shell\next.config.ts" -Destination "$deployFolder\apps\smkc-erp-shell\next.config.ts"

# Slim package.json: only runtime deps, strip @smkc/* workspace packages
$shellPkg = Get-Content "apps\smkc-erp-shell\package.json" -Raw | ConvertFrom-Json
$slimShellDeps = [ordered]@{}
foreach ($prop in $shellPkg.dependencies.PSObject.Properties) {
    if ($prop.Name -notlike '@smkc/*' -and $prop.Name -notmatch '^@smkc/') {
        $slimShellDeps[$prop.Name] = $prop.Value
    }
}
$slimShellPkg = [ordered]@{
    name         = $shellPkg.name
    version      = $shellPkg.version
    private      = $true
    scripts      = [ordered]@{ start = "next start" }
    dependencies = $slimShellDeps
}
$slimShellPkg | ConvertTo-Json -Depth 5 | Set-Content "$deployFolder\apps\smkc-erp-shell\package.json" -Encoding UTF8

# --- deposit-manager ---
Write-Host "  Packaging deposit-manager..." -ForegroundColor Cyan

# .next build output
Copy-Item -Path "apps\deposit-manager\.next" -Destination "$deployFolder\apps\deposit-manager\.next" -Recurse

# public assets (if any)
if (Test-Path "apps\deposit-manager\public") {
    Copy-Item -Path "apps\deposit-manager\public" -Destination "$deployFolder\apps\deposit-manager\public" -Recurse
}

# next.config.ts
Copy-Item -Path "apps\deposit-manager\next.config.ts" -Destination "$deployFolder\apps\deposit-manager\next.config.ts"

# postcss (needed by tailwind at runtime in some setups)
if (Test-Path "apps\deposit-manager\postcss.config.mjs") {
    Copy-Item -Path "apps\deposit-manager\postcss.config.mjs" -Destination "$deployFolder\apps\deposit-manager\postcss.config.mjs"
}

# Slim package.json: only runtime deps, no devDependencies
$depositPkg = Get-Content "apps\deposit-manager\package.json" -Raw | ConvertFrom-Json
$slimDepositDeps = [ordered]@{}
foreach ($prop in $depositPkg.dependencies.PSObject.Properties) {
    $slimDepositDeps[$prop.Name] = $prop.Value
}
$slimDepositPkg = [ordered]@{
    name         = $depositPkg.name
    version      = $depositPkg.version
    private      = $true
    scripts      = [ordered]@{ start = "next start -p 3002" }
    dependencies = $slimDepositDeps
}
$slimDepositPkg | ConvertTo-Json -Depth 5 | Set-Content "$deployFolder\apps\deposit-manager\package.json" -Encoding UTF8

# deposit-manager web.config (app-level IIS config)
if (Test-Path "apps\deposit-manager\web.config") {
    Copy-Item -Path "apps\deposit-manager\web.config" -Destination "$deployFolder\apps\deposit-manager\web.config"
}

# --- Root deployment files ---
Write-Host "  Copying deployment scripts..." -ForegroundColor Cyan
Copy-Item -Path "deployment-package-src\ecosystem.config.js" -Destination "$deployFolder\ecosystem.config.js" -ErrorAction SilentlyContinue
Copy-Item -Path "deployment-package-src\deploy.ps1"          -Destination "$deployFolder\deploy.ps1"          -ErrorAction SilentlyContinue
Copy-Item -Path "deployment-package-src\web.config"          -Destination "$deployFolder\web.config"          -ErrorAction SilentlyContinue

# Root IIS web.config - route ALL traffic to port 3000 (shell) using URL Rewrite + ARR.
# /depositmanager is proxied internally by Next.js rewrites in smkc-erp-shell.
# /public/disability-registration is served directly by smkc-erp-shell.
@'
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
  <system.webServer>
    <rewrite>
      <allowedServerVariables>
        <add name="HTTP_X_FORWARDED_PROTO" />
        <add name="HTTP_X_FORWARDED_HOST" />
      </allowedServerVariables>
      <rules>
        <rule name="ReverseProxyToErpShell" stopProcessing="true">
          <match url="(.*)" />
          <serverVariables>
            <set name="HTTP_X_FORWARDED_PROTO" value="https" />
            <set name="HTTP_X_FORWARDED_HOST" value="{HTTP_HOST}" />
          </serverVariables>
          <action type="Rewrite" url="http://localhost:3000/{R:1}" appendQueryString="true" />
        </rule>
      </rules>
    </rewrite>
    <httpErrors existingResponse="PassThrough" />
    <directoryBrowse enabled="false" />
  </system.webServer>
</configuration>
'@ | Set-Content "$deployFolder\web.config" -Encoding UTF8

# --- .env production templates ---
@"
# ERP Shell - production environment variables
# This file is automatically placed at apps\smkc-erp-shell\.env.production by deploy.ps1

# Backend .NET API base URL (no trailing slash)
SMKC_API_BASE_URL=https://localhost:5443
ALLOW_INSECURE_LOCALHOST_TLS=true

# HMAC authentication keys (matches built-in apismkc test keys)
SMKC_API_KEY=TEST_API_KEY_12345678901234567890123456789012
SMKC_SECRET_KEY=TEST_SECRET_KEY_67890ABCDEFGHIJ1234567890
"@ | Set-Content "$deployFolder\.env.shell.production" -Encoding UTF8

@"
# Deposit Manager - production environment variables
# This file is automatically placed at apps\deposit-manager\.env.production by deploy.ps1

# Backend .NET API base URL (no trailing slash)
BASE_URL=https://localhost:5443/api
ALLOW_INSECURE_LOCALHOST_TLS=true

# HMAC authentication keys (matches built-in apismkc test keys)
API_KEY=TEST_API_KEY_12345678901234567890123456789012
SECRET_KEY=TEST_SECRET_KEY_67890ABCDEFGHIJ1234567890
"@ | Set-Content "$deployFolder\.env.deposit.production" -Encoding UTF8

# --- ecosystem.config.js (written directly so this script is self-contained) ---
@'
// PM2 ecosystem configuration - SMKC ERP
// Each app has its own node_modules installed by deploy.ps1
module.exports = {
  apps: [
    {
      name: 'smkc-erp-shell',
      cwd: './apps/smkc-erp-shell',
      script: 'node_modules/next/dist/bin/next',
      args: 'start',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
        HOSTNAME: '0.0.0.0',
        // Allow self-signed cert on https://localhost:5443 (.NET dev API)
        NODE_TLS_REJECT_UNAUTHORIZED: '0',
      },
      error_file: '../../logs/shell-err.log',
      out_file: '../../logs/shell-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
    },
    {
      name: 'smkc-deposit-manager',
      cwd: './apps/deposit-manager',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3002',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: 3002,
        HOSTNAME: '0.0.0.0',
      },
      error_file: '../../logs/deposit-err.log',
      out_file: '../../logs/deposit-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
    },
  ],
};
'@ | Set-Content "$deployFolder\ecosystem.config.js" -Encoding UTF8

# This block is intentionally left empty - web.config is already written above.

# --- deploy.ps1 (written directly so this script is fully self-contained) ---
@'
# ============================================
# DEPLOYMENT SCRIPT FOR WINDOWS SERVER 2012 R2
# SMKC ERP - smkc-erp-shell + deposit-manager
# ============================================

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   SMKC ERP DEPLOYMENT" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

function Write-Step {
    param([string]$text)
    Write-Host ""
    Write-Host $text -ForegroundColor Yellow
}

function Fail-AndExit {
    param(
        [string]$message,
        [string[]]$nextActions
    )

    Write-Host ""
    Write-Host "[ERROR] $message" -ForegroundColor Red
    if ($nextActions -and $nextActions.Count -gt 0) {
        Write-Host "What you should do next:" -ForegroundColor Yellow
        foreach ($action in $nextActions) {
            Write-Host "  - $action" -ForegroundColor White
        }
    }
    exit 1
}

function Install-WithProgress {
    param(
        [string]$AppName,
        [string]$AppPath
    )

    Push-Location $AppPath

    $pkgRaw  = Get-Content "package.json" -Raw -ErrorAction SilentlyContinue
    $pkgJson = if ($pkgRaw) { $pkgRaw | ConvertFrom-Json } else { $null }
    $deps    = if ($pkgJson -and $pkgJson.dependencies) {
                   $pkgJson.dependencies.PSObject.Properties |
                   ForEach-Object { [PSCustomObject]@{ Name = $_.Name; Version = $_.Value } }
               } else { @() }
    $total   = $deps.Count

    Write-Host ""
    Write-Host ("  [{0}] Installing {1} production package(s)..." -f $AppName, $total) -ForegroundColor Cyan

    if (Test-Path "node_modules") {
        Write-Host "  [$AppName] Removing old node_modules..." -ForegroundColor DarkGray
        Remove-Item -Recurse -Force "node_modules" -ErrorAction SilentlyContinue
    }

    $installPath = (Get-Location).Path
    $job = Start-Job -ScriptBlock {
        param($p)
        Set-Location $p
        npm install --legacy-peer-deps --omit=dev 2>&1 | Out-Null
        $LASTEXITCODE
    } -ArgumentList $installPath

    $seen = New-Object 'System.Collections.Generic.HashSet[string]'
    $lastPkg = ""

    while ($job.State -eq 'Running') {
        if (Test-Path "node_modules") {
            Get-ChildItem "node_modules" -Directory -ErrorAction SilentlyContinue |
                Where-Object { $_.Name -notlike ".*" -and $_.Name -notlike "@*" } |
                ForEach-Object { if ($seen.Add($_.Name)) { $lastPkg = $_.Name } }

            Get-ChildItem "node_modules" -Directory -ErrorAction SilentlyContinue |
                Where-Object { $_.Name -like "@*" } |
                ForEach-Object {
                    $scope = $_.Name
                    Get-ChildItem $_.FullName -Directory -ErrorAction SilentlyContinue |
                        ForEach-Object {
                            $full = "$scope/$($_.Name)"
                            if ($seen.Add($full)) { $lastPkg = $full }
                        }
                }
        }

        $done = $seen.Count
        $remaining = [math]::Max(0, $total - $done)
        $pct = if ($total -gt 0) { [math]::Min(99, [math]::Round($done / $total * 100)) } else { 50 }
        $filled = [math]::Round($pct / 5)
        $bar = ("=" * $filled).PadRight(20)

        if ($lastPkg) {
            Write-Host ("`r  [{0}/{1}] {2,3}%  [{3}]  Last: {4,-35}  ({5} remaining)   " -f `
                $done, $total, $pct, $bar, $lastPkg, $remaining) -NoNewline -ForegroundColor White
        } else {
            Write-Host "`r  Waiting for npm to start...                                      " -NoNewline -ForegroundColor DarkGray
        }

        Start-Sleep -Milliseconds 400
    }

    Write-Host ""

    $exitCode = Receive-Job -Job $job
    Remove-Job -Job $job -Force

    if ($exitCode -ne 0) {
        Pop-Location
        return $false
    }

    Write-Host ("  [OK] {0} dependencies installed." -f $AppName) -ForegroundColor Green
    Pop-Location
    return $true
}

function Test-LocalUrl {
    param(
        [string]$Url,
        [string]$DisplayName
    )

    try {
        $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 25
        if ($response.StatusCode -ge 200 -and $response.StatusCode -lt 500) {
            Write-Host ("  [OK] {0} responded with HTTP {1}" -f $DisplayName, $response.StatusCode) -ForegroundColor Green
            return $true
        }

        Write-Host ("  [ERROR] {0} returned unexpected HTTP status {1}" -f $DisplayName, $response.StatusCode) -ForegroundColor Red
        return $false
    }
    catch {
        Write-Host ("  [ERROR] Could not reach {0} ({1})" -f $DisplayName, $Url) -ForegroundColor Red
        Write-Host ("          Technical detail: {0}" -f $_.Exception.Message) -ForegroundColor DarkYellow
        return $false
    }
}

Write-Step "[1/7] Checking required files..."
$missingItems = @()
if (-not (Test-Path "apps\smkc-erp-shell\.next")) { $missingItems += "apps\smkc-erp-shell\.next" }
if (-not (Test-Path "apps\deposit-manager\.next")) { $missingItems += "apps\deposit-manager\.next" }
if (-not (Test-Path "ecosystem.config.js")) { $missingItems += "ecosystem.config.js" }
if (-not (Test-Path "web.config")) { $missingItems += "web.config" }

if ($missingItems.Count -gt 0) {
    $missingText = ($missingItems -join ", ")
    Fail-AndExit -message "Deployment package is incomplete. Missing: $missingText" -nextActions @(
        "Copy the full deployment-package folder again.",
        "Do not copy files one by one. Extract/copy the full ZIP."
    )
}
Write-Host "[OK] Required files are present." -ForegroundColor Green

Write-Step "[2/7] Checking software prerequisites..."
$nodeVersion = node -v 2>$null
if (-not $nodeVersion) {
    Fail-AndExit -message "Node.js is not installed." -nextActions @(
        "Install Node.js 20.x LTS from https://nodejs.org/",
        "Re-run this script after installation."
    )
}
$nodeMajorVersion = [int]($nodeVersion -replace "v(\d+)\..*", '$1')
if ($nodeMajorVersion -lt 20) {
    Fail-AndExit -message "Node.js version is $nodeVersion. Version 20.x or higher is required." -nextActions @(
        "Upgrade Node.js to 20.x LTS.",
        "Re-run this script."
    )
}
Write-Host "[OK] Node.js detected: $nodeVersion" -ForegroundColor Green

$pm2Version = pm2 -v 2>$null
if (-not $pm2Version) {
    Fail-AndExit -message "PM2 is not installed." -nextActions @(
        "Run: npm install -g pm2",
        "Then re-run this script."
    )
}
Write-Host "[OK] PM2 detected: v$pm2Version" -ForegroundColor Green

Write-Step "[3/7] Preparing environment files..."
if (-not (Test-Path "apps\smkc-erp-shell\.env.production")) {
    if (Test-Path ".env.shell.production") {
        Copy-Item ".env.shell.production" "apps\smkc-erp-shell\.env.production"
        Write-Host "[OK] Created apps\smkc-erp-shell\.env.production from template." -ForegroundColor Green
    } else {
        Write-Host "[WARN] Shell env file is missing; defaults may be used." -ForegroundColor Yellow
    }
} else {
    Write-Host "[OK] Shell environment file already exists." -ForegroundColor Green
}

if (-not (Test-Path "apps\deposit-manager\.env.production")) {
    if (Test-Path ".env.deposit.production") {
        Copy-Item ".env.deposit.production" "apps\deposit-manager\.env.production"
        Write-Host "[OK] Created apps\deposit-manager\.env.production from template." -ForegroundColor Green
    } else {
        Write-Host "[WARN] Deposit env file is missing; defaults may be used." -ForegroundColor Yellow
    }
} else {
    Write-Host "[OK] Deposit environment file already exists." -ForegroundColor Green
}

Write-Step "[4/7] Stopping old processes..."
pm2 stop smkc-erp-shell 2>$null | Out-Null
pm2 stop smkc-deposit-manager 2>$null | Out-Null
pm2 delete smkc-erp-shell 2>$null | Out-Null
pm2 delete smkc-deposit-manager 2>$null | Out-Null
Write-Host "[OK] Old PM2 processes stopped/removed." -ForegroundColor Green

Write-Step "[5/7] Installing runtime dependencies..."
npm config set ignore-scripts false | Out-Null
npm config set engine-strict false | Out-Null

if (-not (Install-WithProgress -AppName "smkc-erp-shell" -AppPath "apps\smkc-erp-shell")) {
    Fail-AndExit -message "Dependency installation failed for smkc-erp-shell." -nextActions @(
        "Run: pm2 logs smkc-erp-shell",
        "Check internet access from server.",
        "Run this script again."
    )
}

if (-not (Install-WithProgress -AppName "deposit-manager" -AppPath "apps\deposit-manager")) {
    Fail-AndExit -message "Dependency installation failed for deposit-manager." -nextActions @(
        "Run: pm2 logs smkc-deposit-manager",
        "Check internet access from server.",
        "Run this script again."
    )
}

Write-Host "[OK] Runtime dependencies installed for both apps." -ForegroundColor Green

Write-Step "[6/7] Starting applications with PM2..."
if (-not (Test-Path "logs")) { New-Item -ItemType Directory -Path "logs" | Out-Null }

pm2 start ecosystem.config.js
if ($LASTEXITCODE -ne 0) {
    Fail-AndExit -message "PM2 failed to start applications." -nextActions @(
        "Run: pm2 logs",
        "Fix the reported error and run this script again."
    )
}
pm2 save | Out-Null
Start-Sleep -Seconds 4
Write-Host "[OK] PM2 started applications." -ForegroundColor Green

Write-Step "[7/7] Running health checks..."
$shellHealthy = Test-LocalUrl -Url "http://localhost:3000" -DisplayName "ERP Shell"
$depositHealthy = Test-LocalUrl -Url "http://localhost:3000/depositmanager" -DisplayName "Deposit Manager route"

if (-not $shellHealthy) {
    Fail-AndExit -message "Local ERP Shell is not reachable on http://localhost:3000" -nextActions @(
        "Run: pm2 logs smkc-erp-shell",
        "Check if port 3000 is already in use: netstat -ano | findstr :3000",
        "Fix the issue and rerun this script."
    )
}

if (-not $depositHealthy) {
    Write-Host "[WARN] Deposit route check failed. Shell is up, but /depositmanager may have issues." -ForegroundColor Yellow
    Write-Host "       Run: pm2 logs smkc-deposit-manager" -ForegroundColor White
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  DEPLOYMENT COMPLETED (LOCAL CHECKS)" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "PM2 Status:" -ForegroundColor Cyan
pm2 list
Write-Host ""
Write-Host "Local URLs:" -ForegroundColor Cyan
Write-Host "  ERP Shell:        http://localhost:3000" -ForegroundColor White
Write-Host "  Deposit Manager:  http://localhost:3000/depositmanager" -ForegroundColor White
Write-Host ""
Write-Host "If public URL (https://your-domain:8443) still fails:" -ForegroundColor Yellow
Write-Host "  1) Install IIS URL Rewrite module." -ForegroundColor White
Write-Host "  2) Install IIS Application Request Routing (ARR)." -ForegroundColor White
Write-Host "  3) In ARR Server Proxy Settings, enable proxy." -ForegroundColor White
Write-Host "  4) Verify IIS site binding is present for HTTPS port 8443 with valid certificate." -ForegroundColor White
Write-Host "  5) Restart IIS: iisreset" -ForegroundColor White
Write-Host ""
Write-Host "Useful commands:" -ForegroundColor Cyan
Write-Host "  pm2 logs" -ForegroundColor White
Write-Host "  pm2 logs smkc-erp-shell" -ForegroundColor White
Write-Host "  pm2 logs smkc-deposit-manager" -ForegroundColor White
Write-Host ""
'@ | Set-Content "$deployFolder\deploy.ps1" -Encoding UTF8

# --- README.txt ---
@"
SMKC ERP - Deployment Instructions
====================================

PREREQUISITES
-------------
1. Node.js 20.x LTS      https://nodejs.org/
2. PM2:
     npm install -g pm2
     npm install -g pm2-windows-startup
     pm2-startup install
3. IIS components for public HTTPS access on 8443:
   - URL Rewrite module
   - Application Request Routing (ARR)
   - ARR Proxy enabled at server level


STEP 1 - Allow PowerShell scripts (first time only, run as Administrator)
--------------------------------------------------------------------------
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

   Or one-time bypass:
   powershell -ExecutionPolicy Bypass -File .\deploy.ps1


STEP 2 - Copy this deployment-package folder to the server
------------------------------------------------------------
   e.g.  C:\smkc-erp\


STEP 3 - Update production API keys
--------------------------------------
   Edit .env.shell.production:
     SMKC_API_BASE_URL  = production API URL
     SMKC_API_KEY       = production API key
     SMKC_SECRET_KEY    = production secret

   Edit .env.deposit.production:
     BASE_URL   = production API URL
     API_KEY    = production API key
     SECRET_KEY = production secret

   deploy.ps1 copies these automatically to the correct app folders.


STEP 4 - Run deployment script
-------------------------------
   cd C:\smkc-erp
   .\deploy.ps1

   The script will:
   - Check Node.js 20+ and PM2
   - Copy env files to each app
   - Install runtime npm deps for each app (no build needed - already built)
   - Start both apps via PM2
   - Run local health checks and show clear fix guidance if something fails


STEP 5 - Open firewall ports
------------------------------
   New-NetFirewallRule -DisplayName "SMKC ERP Shell"    -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
   New-NetFirewallRule -DisplayName "SMKC ERP Deposit"  -Direction Inbound -LocalPort 3002 -Protocol TCP -Action Allow


URLS
----
   Local ERP Shell:         http://localhost:3000
   Local Deposit Manager:   http://localhost:3000/depositmanager
   Public URL via IIS:      https://smkc.gov.in:8443


PM2 COMMANDS
------------
   pm2 status
   pm2 logs
   pm2 logs smkc-erp-shell
   pm2 logs smkc-deposit-manager
   pm2 restart all
   pm2 stop all
   pm2 monit


TROUBLESHOOTING
---------------
   Script blocked      ->  See STEP 1 (execution policy)
   Apps not starting   ->  pm2 logs
   Port in use         ->  netstat -ano | findstr :3000
   PM2 not auto-start  ->  pm2-startup install  then  pm2 save
   Public 8443 fails   ->  Verify URL Rewrite + ARR + ARR Proxy enabled, then iisreset
"@ | Set-Content "$deployFolder\README.txt" -Encoding UTF8

Write-Host "  deployment-package created" -ForegroundColor Green

# -----------------------------------------------
# Step 5: Summary
# -----------------------------------------------
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  DEPLOYMENT PACKAGE READY!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Location: $((Resolve-Path $deployFolder).Path)" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "  1. Edit deployment-package\.env.shell.production   with production API keys" -ForegroundColor White
Write-Host "  2. Edit deployment-package\.env.deposit.production with production API keys" -ForegroundColor White
Write-Host "  3. Copy the deployment-package\ folder to C:\smkc-erp\ on the server" -ForegroundColor White
Write-Host "  4. On the server run: .\deploy.ps1" -ForegroundColor White
Write-Host ""
