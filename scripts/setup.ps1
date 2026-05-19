# setup.ps1 — Script de configuration automatique NTOTO NKULU
# Usage: powershell -ExecutionPolicy Bypass -File scripts\setup.ps1

Write-Host "`n🌱 Configuration NTOTO NKULU..." -ForegroundColor Green

# Créer le dossier fonts
$fontsDir = "assets\fonts"
if (-not (Test-Path $fontsDir)) {
    New-Item -ItemType Directory -Path $fontsDir -Force | Out-Null
}

# Télécharger les fonts depuis GitHub Google Fonts
$fonts = @{
    "Poppins-Regular.ttf"  = "https://github.com/google/fonts/raw/main/ofl/poppins/Poppins-Regular.ttf"
    "Poppins-SemiBold.ttf" = "https://github.com/google/fonts/raw/main/ofl/poppins/Poppins-SemiBold.ttf"
    "Poppins-Bold.ttf"     = "https://github.com/google/fonts/raw/main/ofl/poppins/Poppins-Bold.ttf"
    "Roboto-Regular.ttf"   = "https://github.com/google/fonts/raw/main/apache/roboto/Roboto-Regular.ttf"
    "Roboto-Medium.ttf"    = "https://github.com/google/fonts/raw/main/apache/roboto/Roboto-Medium.ttf"
    "Roboto-Bold.ttf"      = "https://github.com/google/fonts/raw/main/apache/roboto/Roboto-Bold.ttf"
}

Write-Host "`n📥 Téléchargement des fonts..." -ForegroundColor Cyan
foreach ($font in $fonts.GetEnumerator()) {
    $dest = Join-Path $fontsDir $font.Key
    if (Test-Path $dest) {
        Write-Host "  ✅ $($font.Key) (déjà présente)" -ForegroundColor Green
        continue
    }
    Write-Host "  ⬇️  $($font.Key)..." -NoNewline
    try {
        Invoke-WebRequest -Uri $font.Value -OutFile $dest -UseBasicParsing -ErrorAction Stop
        Write-Host " ✅" -ForegroundColor Green
    } catch {
        Write-Host " ❌ Erreur: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`n📋 Copier le fichier .env.example en .env..." -ForegroundColor Cyan
if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "  ✅ .env créé — pensez à remplir vos clés Supabase et OpenWeatherMap" -ForegroundColor Yellow
} else {
    Write-Host "  ✅ .env déjà présent" -ForegroundColor Green
}

Write-Host "`n🎉 Configuration terminée !" -ForegroundColor Green
Write-Host "👉 Prochaines étapes:" -ForegroundColor Cyan
Write-Host "   1. Éditer .env avec vos clés Supabase et OpenWeatherMap"
Write-Host "   2. Exécuter le SQL dans supabase\schema.sql sur votre projet Supabase"
Write-Host "   3. Lancer: npx expo start"
Write-Host ""
