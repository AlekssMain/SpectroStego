# Adds --remap-path-prefix flags for machine-specific roots. The flags are
# exported through Cargo's encoded RUSTFLAGS variable, which keeps each flag
# intact even when a path contains spaces. Every Rust crate in the build gets
# the same path mapping. Paths are derived at run time and never stored in the
# repository.
$ErrorActionPreference = "Stop"

$flags = New-Object System.Collections.Generic.List[string]

function Add-RemapRoot([string]$from, [string]$to) {
    if ([string]::IsNullOrWhiteSpace($from)) { return }
    $resolved = [System.IO.Path]::GetFullPath($from).TrimEnd('\', '/')
    if ([string]::IsNullOrEmpty($resolved)) { return }
    $variants = @($resolved, $resolved.Replace('\', '/'))
    if ($resolved.Length -ge 2 -and $resolved[1] -eq ':') {
        $lower = $resolved.Substring(0, 1).ToLowerInvariant() + $resolved.Substring(1)
        $variants += @($lower, $lower.Replace('\', '/'))
    }
    foreach ($variant in ($variants | Select-Object -Unique)) {
        $flag = '--remap-path-prefix={0}={1}' -f $variant, $to
        if (-not $flags.Contains($flag)) { [void]$flags.Add($flag) }
    }
}

$userHome = [Environment]::GetFolderPath("UserProfile")
$root = Split-Path -Parent $PSScriptRoot
Add-RemapRoot $userHome "/build/home"
Add-RemapRoot $root "/build/project"
Add-RemapRoot ([System.IO.Path]::GetTempPath()) "/build/tmp"
if ($env:CARGO_HOME) { Add-RemapRoot $env:CARGO_HOME "/build/cargo" }
else { Add-RemapRoot (Join-Path $userHome ".cargo") "/build/cargo" }
if ($env:RUSTUP_HOME) { Add-RemapRoot $env:RUSTUP_HOME "/build/rustup" }
else { Add-RemapRoot (Join-Path $userHome ".rustup") "/build/rustup" }

$env:RUSTFLAGS = $null
$env:CARGO_ENCODED_RUSTFLAGS = ($flags -join [char]0x1f)
