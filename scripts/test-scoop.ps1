param([string]$ManifestPath = "$PSScriptRoot/../packaging/scoop/lurkn.json.in")

$ErrorActionPreference = 'Stop'
$manifest = Get-Content -LiteralPath $ManifestPath -Raw | ConvertFrom-Json
$temporary = Join-Path ([IO.Path]::GetTempPath()) ("lurkn-scoop-hooks-" + [guid]::NewGuid())
$savedRuntime = $env:WEBVIEW2_BROWSER_EXECUTABLE_FOLDER
$script:RuntimeVersions = @{}
$runtimeKey = '{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}'

# Supply registry results without changing the machine's real WebView2 install.
function Get-ItemPropertyValue {
    [CmdletBinding()]
    param([string]$LiteralPath, [string]$Name)
    if ($Name -ne 'pv') { throw 'Unexpected registry value requested.' }
    if ($script:RuntimeVersions.ContainsKey($LiteralPath)) { $script:RuntimeVersions[$LiteralPath] }
}

function Assert-PreInstall([bool]$ShouldSucceed) {
    $succeeded = $false
    try {
        & ([scriptblock]::Create(($manifest.pre_install -join "`n")))
        $succeeded = $true
    } catch {
        if ($_.Exception.Message -notmatch 'requires Microsoft Edge WebView2 Runtime') { throw }
    }
    if ($succeeded -ne $ShouldSucceed) { throw "Unexpected WebView2 check result: $succeeded" }
}

try {
    New-Item -ItemType Directory -Path $temporary | Out-Null
    $env:WEBVIEW2_BROWSER_EXECUTABLE_FOLDER = $null
    Assert-PreInstall $false

    $machineKey = "HKLM:\SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\$runtimeKey"
    $userKey = "HKCU:\Software\Microsoft\EdgeUpdate\Clients\$runtimeKey"
    foreach ($version in @('', '0.0.0.0', 'invalid-version')) {
        $script:RuntimeVersions = @{ $machineKey = $version }
        Assert-PreInstall $false
    }
    $script:RuntimeVersions = @{ $machineKey = '156.0.0.0' }
    Assert-PreInstall $true
    $script:RuntimeVersions = @{ $userKey = '156.0.0.0' }
    Assert-PreInstall $true

    $script:RuntimeVersions = @{}
    $env:WEBVIEW2_BROWSER_EXECUTABLE_FOLDER = Join-Path $temporary 'runtime'
    New-Item -ItemType Directory -Path $env:WEBVIEW2_BROWSER_EXECUTABLE_FOLDER | Out-Null
    Assert-PreInstall $false
    Set-Content (Join-Path $env:WEBVIEW2_BROWSER_EXECUTABLE_FOLDER 'msedgewebview2.exe') 'runtime fixture'
    Assert-PreInstall $true

    $dir = Join-Path $temporary 'app'
    New-Item -ItemType Directory -Path (Join-Path $dir '$PLUGINSDIR') -Force | Out-Null
    foreach ($name in @('lurkn.exe', 'LICENSE', 'THIRD_PARTY_LICENSES.md', 'uninstall.exe')) {
        Set-Content -LiteralPath (Join-Path $dir $name) -Value "fixture: $name"
    }
    & ([scriptblock]::Create(($manifest.post_install -join "`n")))
    if ((Get-Content (Join-Path $dir 'lurkn-package-manager') -Raw).Trim() -ne 'scoop') {
        throw 'Scoop ownership marker was not written.'
    }
    foreach ($name in @('$PLUGINSDIR', 'uninstall.exe')) {
        if (Test-Path -LiteralPath (Join-Path $dir $name)) { throw "Installer helper remains: $name" }
    }
    foreach ($name in @('lurkn.exe', 'LICENSE', 'THIRD_PARTY_LICENSES.md')) {
        if ((Get-Content (Join-Path $dir $name) -Raw).Trim() -ne "fixture: $name") {
            throw "App payload changed: $name"
        }
    }
    Write-Output 'PASS: WebView2 prerequisite checks, Scoop marker and installer-helper cleanup.'
} finally {
    $env:WEBVIEW2_BROWSER_EXECUTABLE_FOLDER = $savedRuntime
    Remove-Item -LiteralPath $temporary -Recurse -Force -ErrorAction SilentlyContinue
}
