. "$PSScriptRoot/blender-common.ps1"
Assert-BlenderBinary
Write-Output $exe
& "$PSScriptRoot/run-blender.ps1" --python "$root/tools/blender/verify.py" '--' $version
