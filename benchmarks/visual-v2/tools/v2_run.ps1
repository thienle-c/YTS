param([Parameter(Mandatory=$true)][ValidatePattern('^rc[0-9]+$')][string]$Candidate)
$ErrorActionPreference = 'Stop'
Push-Location (Split-Path $PSScriptRoot)
$previous = $env:MT_RC
try {
    if (Test-Path -LiteralPath "versions/v2.9-integrated/$Candidate") { throw 'Choose an unused RC identifier' }
    $py = (Resolve-Path '../../.venv/Scripts/python.exe').Path
    $env:MT_RC = $Candidate
    node --test --test-isolation=none tests/v2.test.mjs
    if ($LASTEXITCODE) { throw 'Failed unit tests' }
    & $py -c "import sys,pathlib;sys.path.insert(0,'tools');from compare_versions import verify,digest;m=verify(pathlib.Path('baseline/v1.1-rtx3060'));assert len(m['outputs'])==792 and all(digest(pathlib.Path('../..')/k)==v for k,v in m['hashes'].items())"
    if ($LASTEXITCODE) { throw 'V1 reference mismatch' }
    foreach ($mode in 'locked','cinematic') {
        node tools/v2_render.mjs $mode
        if ($LASTEXITCODE) { throw $mode }
    }
    node tests/v2_browser.mjs
    if ($LASTEXITCODE) { throw 'Flag smoke failed' }
    node tools/v2_library.mjs
    if ($LASTEXITCODE) { throw 'Library failed' }
    node tools/v2_actions.mjs
    if ($LASTEXITCODE) { throw 'Actions failed' }
    foreach ($tool in 'v2_metrics','v2_sheets','v2_video','v2_clips') {
        & $py "tools/$tool.py"
        if ($LASTEXITCODE) { throw $tool }
    }
    & $py tools/v2_verify.py --seal
    if ($LASTEXITCODE) { throw 'Check QA' }
} finally {
    $env:MT_RC = $previous
    Pop-Location
}
