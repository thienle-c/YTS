$ErrorActionPreference='Stop'
$base=Split-Path $PSScriptRoot
$py="$base/.venv/Scripts/python.exe"
if(!(Test-Path $py)){$py='python'}
& $py "$base/tools/maintenance/project.py" export @args
if($LASTEXITCODE){exit $LASTEXITCODE}
