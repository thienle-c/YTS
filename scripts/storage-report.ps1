$ErrorActionPreference='Stop'
$base=Split-Path $PSScriptRoot
$py="$base/.venv/Scripts/python.exe"
if(!(Test-Path $py)){$py='python'}
& $py "$base/tools/maintenance/storage_report.py" @args
if($LASTEXITCODE){exit $LASTEXITCODE}
