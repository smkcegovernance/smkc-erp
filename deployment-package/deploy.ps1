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
