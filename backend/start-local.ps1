# Persistent local CMS with no sample content. Production PostgreSQL settings are not used.
$ErrorActionPreference = 'Stop'
$portfolioRoot = Split-Path $PSScriptRoot -Parent
$portfolioDataPath = Join-Path $portfolioRoot '.tmp-preview/local-data'
New-Item -ItemType Directory -Force -Path $portfolioDataPath | Out-Null
$portfolioKeyPath = Join-Path $portfolioDataPath 'jwt.key'
if (-not (Test-Path -LiteralPath $portfolioKeyPath)) {
    [Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(48)) | Set-Content -LiteralPath $portfolioKeyPath -NoNewline
}
$env:Database__Provider = 'Sqlite'
$env:ConnectionStrings__DefaultConnection = "Data Source=$(Join-Path $portfolioDataPath 'portfolio.db')"
$env:Storage__Provider = 'Local'
$env:DataProtection__KeyPath = Join-Path $portfolioDataPath 'identity-keys'
$env:Logging__EventLog__LogLevel__Default = 'None'
${env:Logging__LogLevel__Microsoft.EntityFrameworkCore} = 'Warning'
$env:Jwt__SecretKey = Get-Content -LiteralPath $portfolioKeyPath -Raw
$env:Jwt__Issuer = 'PortfolioLocal'
$env:Jwt__Audience = 'PortfolioFrontendLocal'
$env:ASPNETCORE_URLS = 'http://localhost:5000'
$env:ASPNETCORE_ENVIRONMENT = 'Development'
Push-Location (Join-Path $PSScriptRoot 'Portfolio.API')
try { dotnet run --no-launch-profile @args }
finally { Pop-Location }
