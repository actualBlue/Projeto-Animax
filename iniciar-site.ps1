$ErrorActionPreference = 'Stop'
Push-Location (Join-Path $PSScriptRoot 'backend')
try {
    go run ./cmd/site
} finally {
    Pop-Location
}
