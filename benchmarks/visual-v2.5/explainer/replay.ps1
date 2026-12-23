# Run from benchmarks/visual-v2.5. Only new run identifiers are accepted.
param([Parameter(Mandatory)][ValidatePattern('^[A-Za-z0-9_-]+$')][string]$Run)
$ErrorActionPreference = 'Stop'
$py=(Resolve-Path '../../.venv/Scripts/python.exe').Path
$finish=(Resolve-Path '../../Stickman Skill/kit/tools/finish_video.py').Path
$dest="explainer/runs/$Run"
$before="runs/$Run"
if ((Test-Path $dest) -or (Test-Path $before)) {throw 'Use a fresh run ID'}
function Assert-ToolExit {
    if ($LASTEXITCODE -ne 0) {throw "External tool failed with $LASTEXITCODE"}
}
foreach($folder in @($dest,$before)){
    New-Item -ItemType Directory $folder | Out-Null
    Copy-Item runs/r01/delivery.glb "$folder/"
}
node --test test.mjs ../visual-v2/tests/*.test.mjs explainer/tests.mjs
Assert-ToolExit
& $py test_time.py
Assert-ToolExit
foreach($job in @('old story 60 8 balanced cinematic 0 glb 15','new ex-film 60 8 balanced cinematic 0 glb 15',
'A ex-machine 60 8','B2 ex-map 60 6','C2 ex-blueprint 60 6','D2 ex-price 60 6','library2 ex-library 60 12',
'delivery ex-film 60 30','seekFilm ex-film 60 30','seekFilmfresh ex-film 60 30',
'seekLegacy ex-film 30 30','seekLegacyfresh ex-film 30 30','seekCPU ex-library 60 12','seekCPUfresh ex-library 60 12',
'seekD story 60 30','seekDfresh story 60 30','soakExp ex-film 60 60','fallback ex-machine 60 1 preview cinematic 0 procedural')){
    $params=$job.Split(' ')
    node render.mjs $Run @params
    Assert-ToolExit
}
node shadow419.mjs $Run
Assert-ToolExit
New-Item -ItemType Directory "$dest/delivery/work" | Out-Null
foreach($file in @('words.json','mix_raw.wav','work/PLAN.md','work/phrases.json')){
    Copy-Item "runs/r01/delivery/$file" "$dest/delivery/$file"
}
Push-Location "$dest/delivery"
try {
    & $py $finish impossible_delivery --episode 7
    Assert-ToolExit
} finally {Pop-Location}
& $py regress.py "../explainer/runs/$Run"
Assert-ToolExit
& $py explainer/media.py $Run
Assert-ToolExit
& $py explainer/check.py $Run $Run
Assert-ToolExit
