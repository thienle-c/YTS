$ErrorActionPreference='Stop'
$root=Split-Path $PSScriptRoot
$lock=Get-Content "$root/assets/blender/manifests/version.json" -Raw | ConvertFrom-Json
$version=$lock.version
$target="$root/.tools/blender/$version"
$exe="$target/blender.exe"
$cache="$root/.tools/cache"
$zipName=Split-Path $lock.url -Leaf
$line=Get-Content "$root/assets/blender/manifests/blender-$version.sha256" | Where-Object { $_.EndsWith("  $zipName") }
if (@($line).Count -ne 1 -or $line -notmatch '^([a-f0-9]{64})  '){throw 'Missing checksum'}
$expected=$Matches[1]
function Assert-BlenderBinary {
 if (!(Test-Path -LiteralPath $exe -PathType Leaf) -or (Get-FileHash -LiteralPath $exe).Hash -ne $lock.exeSha256){throw "Invalid $exe. Use setup-blender.ps1 with an empty target."}
}
