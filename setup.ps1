# CompareIQ Setup Script
Write-Host "Setting up CompareIQ..." -ForegroundColor Cyan

# Install dependencies
Write-Host "`nInstalling dependencies..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) { Write-Host "npm install failed" -ForegroundColor Red; exit 1 }

# Push database schema
Write-Host "`nCreating database..." -ForegroundColor Yellow
npx prisma db push
if ($LASTEXITCODE -ne 0) { Write-Host "Database creation failed" -ForegroundColor Red; exit 1 }

# Seed with example data
Write-Host "`nSeeding database with examples..." -ForegroundColor Yellow
npx tsx prisma/seed.ts
if ($LASTEXITCODE -ne 0) { Write-Host "Seed failed" -ForegroundColor Red; exit 1 }

Write-Host "`nSetup complete!" -ForegroundColor Green
Write-Host "Run 'npm run dev' to start the development server." -ForegroundColor Cyan
Write-Host "Open http://localhost:3000 in your browser." -ForegroundColor Cyan
