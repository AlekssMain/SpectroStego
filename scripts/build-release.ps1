$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
. (Join-Path $PSScriptRoot "set-remap.ps1")

& npm run build
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

# Force the application crate to re-embed the freshly built frontend.
(Get-Item (Join-Path $root "src-tauri\src\lib.rs")).LastWriteTime = Get-Date
& cargo build --manifest-path (Join-Path $root "src-tauri\Cargo.toml") --release --features custom-protocol
exit $LASTEXITCODE
