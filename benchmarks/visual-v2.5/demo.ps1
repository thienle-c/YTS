param([string]$Run='r01')
Set-Location $PSScriptRoot
$specs=@(
 'turn turn 60 8',
 'actionsB actions 60 18',
 'face face 60 8',
 'sequenceB sequence 60 10',
 'lightingLock lights 24 9',
 'stress stress 60 3',
 'physics physics 60 4',
 'lift physics 60 4',
 'handoffB handoff 60 4',
 'camera camera 60 8',
 'directorLab director 60 12',
 'simple story 60 2 balanced cinematic 0 procedural 4',
 'locked story 60 2 balanced locked 0 glb 4',
 'blur90 story 60 2 balanced cinematic 90 glb 4',
 'blur180 story 60 2 balanced cinematic 180 glb 4',
 'soak story 60 60',
 'seekD story 60 30',
 'seekDfresh story 60 30',
 'profile story 60 1'
)
foreach($spec in $specs){
 $args25=$spec.Split(' ')
 node render.mjs $Run @args25
 if($LASTEXITCODE){throw $spec}
}
