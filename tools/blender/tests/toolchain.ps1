$ErrorActionPreference='Stop'
. "$PSScriptRoot/../../../scripts/blender-common.ps1"
Assert-BlenderBinary
$before=(Get-Item $exe).LastWriteTimeUtc
& "$root/scripts/setup-blender.ps1"
if((Get-Item $exe).LastWriteTimeUtc -ne $before){throw 'Installation was rewritten'}
& {
 $exe="$root/assets/blender/manifests/version.json"
 $rejected=$false
 try {Assert-BlenderBinary} catch {$rejected=$_.Exception.Message.StartsWith('Invalid ')}
 if(!$rejected){throw 'Mismatched binary accepted'}
}
if($expected -notmatch '^[a-f0-9]{64}$'){throw 'Malformed checksum'}
if((Test-Path "$root/benchmarks/visual-v2.5/runs/r01/blender.zip") -and (Get-FileHash "$root/benchmarks/visual-v2.5/runs/r01/blender.zip").Hash -ne $expected){throw 'Bad archive'}
Write-Output 'PASS pinned version, background bpy, idempotence, rejection and local ZIP if present'
