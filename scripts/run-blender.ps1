. "$PSScriptRoot/blender-common.ps1"
Assert-BlenderBinary
$cli=$args
if ($args.Count -and $args[0] -in 'build','EEVEE','CPU','CUDA','OPTIX','thumb'){
 $cli=@('--python',"$root/tools/blender/cli.py",'--')+$args
}
& $exe --background --factory-startup --disable-autoexec --python-exit-code 1 @cli
if($LASTEXITCODE){throw "Blender exit $LASTEXITCODE"}
