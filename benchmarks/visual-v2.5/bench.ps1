param([string]$Run='r01')
Set-Location $PSScriptRoot
foreach($n in 1..3){
    node --disable-warning=ExperimentalWarning control.mjs $Run "vold$n" 30 3 4
    if($LASTEXITCODE){throw 'Pilot failed'}
    node render.mjs $Run "base$n" story 30 3 balanced cinematic 0 glb 4
    if($LASTEXITCODE){throw '30 fps failed'}
    node render.mjs $Run "native$n" story 60 3 balanced cinematic 0 glb 4
    if($LASTEXITCODE){throw '60 fps failed'}
    node render.mjs $Run "high$n" story 60 3 quality cinematic 0 glb 4
    if($LASTEXITCODE){throw 'Quality failed'}
}
