# The verification gate on Windows: the same checks as `make check` and CI.
#   powershell -ExecutionPolicy Bypass -File scripts/check.ps1
# Exits non-zero on the first failure.

$ErrorActionPreference = 'Stop'
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    foreach ($c in @(
        'uvx ruff@0.17.6 check .',
        'uvx ruff@0.17.6 format --check .',
        'python -m unittest discover -s tests',
        'python scripts/skills.py check'
    )) {
        Write-Host "== $c" -ForegroundColor Cyan
        cmd /c $c
        if ($LASTEXITCODE -ne 0) { throw "Failed: $c" }
    }
} finally {
    Pop-Location
}
Write-Host 'All checks passed.' -ForegroundColor Green
