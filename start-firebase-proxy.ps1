# Quick Start Script for Firebase Emulator Proxy Setup
# This script helps you quickly start emulators and ngrok

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Firebase Emulator + ngrok Quick Start" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Check if we're in the right directory
$currentDir = Get-Location
$expectedPath = "d:\Ai Assistant App\AIAssistantApp"

if ($currentDir.Path -ne $expectedPath) {
    Write-Host "⚠️  Warning: You should run this script from: $expectedPath" -ForegroundColor Yellow
    Write-Host "Current directory: $currentDir" -ForegroundColor Yellow
    Write-Host ""
    
    $response = Read-Host "Do you want to continue anyway? (y/n)"
    if ($response -ne 'y') {
        Write-Host "Exiting..." -ForegroundColor Red
        exit
    }
}

Write-Host ""
Write-Host "📋 What this script does:" -ForegroundColor Green
Write-Host "   1. Starts Firebase Emulators (Auth, Firestore, Functions)" -ForegroundColor White
Write-Host "   2. Starts ngrok tunnel on port 5001" -ForegroundColor White
Write-Host "   3. Provides instructions for updating your app" -ForegroundColor White
Write-Host ""

# Step 1: Check if Firebase CLI is installed
Write-Host "🔍 Checking Firebase CLI..." -ForegroundColor Yellow
try {
    $firebaseVersion = firebase --version 2>$null
    Write-Host "   ✅ Firebase CLI found: $firebaseVersion" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Firebase CLI not found!" -ForegroundColor Red
    Write-Host "   Please install: npm install -g firebase-tools" -ForegroundColor Red
    exit
}

# Step 2: Check if ngrok is installed
Write-Host "🔍 Checking ngrok..." -ForegroundColor Yellow
try {
    $ngrokVersion = ngrok version 2>$null
    Write-Host "   ✅ ngrok found: $ngrokVersion" -ForegroundColor Green
} catch {
    Write-Host "   ❌ ngrok not found!" -ForegroundColor Red
    Write-Host "   Please install from: https://ngrok.com/download" -ForegroundColor Red
    Write-Host "   Or run: choco install ngrok" -ForegroundColor Red
    exit
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "Starting Services..." -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Create a timestamp for log files
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$logsDir = "logs"

# Create logs directory if it doesn't exist
if (!(Test-Path $logsDir)) {
    New-Item -ItemType Directory -Path $logsDir | Out-Null
}

Write-Host "📝 Logs will be saved to: $logsDir\" -ForegroundColor Yellow
Write-Host ""

# Step 3: Start Firebase Emulators in a new window
Write-Host "🚀 Starting Firebase Emulators..." -ForegroundColor Yellow
Write-Host "   Opening in new window..." -ForegroundColor White

$emulatorsLog = "$logsDir\emulators_$timestamp.log"

Start-Process powershell -ArgumentList "-NoExit", "-Command", @"
cd 'd:\Ai Assistant App\AIAssistantApp\functions'
Write-Host '============================================' -ForegroundColor Cyan
Write-Host 'Firebase Emulators' -ForegroundColor Cyan
Write-Host '============================================' -ForegroundColor Cyan
Write-Host ''
Write-Host 'Starting emulators...' -ForegroundColor Yellow
Write-Host 'Press Ctrl+C to stop' -ForegroundColor Red
Write-Host ''
npm run serve | Tee-Object -FilePath '$emulatorsLog'
"@

Write-Host "   ✅ Emulators starting in new window" -ForegroundColor Green
Write-Host "   📝 Log file: $emulatorsLog" -ForegroundColor Gray
Write-Host ""

# Wait a bit for emulators to start
Write-Host "⏳ Waiting for emulators to initialize (30 seconds)..." -ForegroundColor Yellow
Start-Sleep -Seconds 30

# Step 4: Start ngrok in a new window
Write-Host "🌐 Starting ngrok tunnel..." -ForegroundColor Yellow
Write-Host "   Opening in new window..." -ForegroundColor White

$ngrokLog = "$logsDir\ngrok_$timestamp.log"

Start-Process powershell -ArgumentList "-NoExit", "-Command", @"
Write-Host '============================================' -ForegroundColor Cyan
Write-Host 'ngrok Tunnel' -ForegroundColor Cyan
Write-Host '============================================' -ForegroundColor Cyan
Write-Host ''
Write-Host 'Starting ngrok on port 5001...' -ForegroundColor Yellow
Write-Host 'Press Ctrl+C to stop' -ForegroundColor Red
Write-Host ''
ngrok http 5001 | Tee-Object -FilePath '$ngrokLog'
"@

Write-Host "   ✅ ngrok starting in new window" -ForegroundColor Green
Write-Host "   📝 Log file: $ngrokLog" -ForegroundColor Gray
Write-Host ""

# Wait for ngrok to start
Write-Host "⏳ Waiting for ngrok to start (10 seconds)..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "✅ Services Started!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "📌 Important URLs:" -ForegroundColor Yellow
Write-Host "   🔥 Firebase Emulator UI: http://localhost:4000" -ForegroundColor White
Write-Host "   🌐 ngrok Dashboard:      http://localhost:4040" -ForegroundColor White
Write-Host "   📊 ngrok Web Interface:  http://127.0.0.1:4040" -ForegroundColor White
Write-Host ""

Write-Host "📋 Next Steps:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1️⃣  Open ngrok dashboard: http://localhost:4040" -ForegroundColor Cyan
Write-Host "   Copy the HTTPS forwarding URL (e.g., https://abc123.ngrok-free.app)" -ForegroundColor White
Write-Host ""

Write-Host "2️⃣  Update your React Native app:" -ForegroundColor Cyan
Write-Host "   File: src/config/api.config.ts" -ForegroundColor White
Write-Host "   Update these lines:" -ForegroundColor White
Write-Host @"
   
   export const API_MODE = 'ngrok';
   export const NGROK_URL = 'https://YOUR-NGROK-URL.ngrok-free.app';
   
"@ -ForegroundColor Gray

Write-Host "3️⃣  Test the proxy endpoints:" -ForegroundColor Cyan
Write-Host "   Health check:" -ForegroundColor White
Write-Host "   https://YOUR-NGROK-URL.ngrok-free.app/ai-assistant-app-37d7c/us-central1/proxy/health-proxy" -ForegroundColor Gray
Write-Host ""

Write-Host "4️⃣  Build and run your React Native app" -ForegroundColor Cyan
Write-Host "   npx react-native run-android" -ForegroundColor White
Write-Host "   or" -ForegroundColor White
Write-Host "   npx react-native run-ios" -ForegroundColor White
Write-Host ""

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "📖 Documentation" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "   📄 Setup Guide:      FIREBASE_PROXY_SETUP.md" -ForegroundColor White
Write-Host "   💻 Usage Examples:   src/services/firebaseProxy.examples.ts" -ForegroundColor White
Write-Host "   🔧 Proxy Service:    src/services/firebaseProxy.service.ts" -ForegroundColor White
Write-Host ""

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "🛑 To Stop Services:" -ForegroundColor Red
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "   Press Ctrl+C in each terminal window" -ForegroundColor White
Write-Host "   Or close the terminal windows" -ForegroundColor White
Write-Host ""

Write-Host "✅ Script completed successfully!" -ForegroundColor Green
Write-Host ""

# Keep the window open
Read-Host "Press Enter to exit"
