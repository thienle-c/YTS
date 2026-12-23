. "$PSScriptRoot/blender-common.ps1"
if(![Environment]::Is64BitOperatingSystem){throw 'Windows x64 required'}
foreach($folder in @('.tools/blender','.tools/cache','assets/blender/source','assets/blender/generated','assets/blender/glb','assets/blender/textures','assets/blender/environments','assets/blender/mechanical','assets/blender/vehicles','assets/blender/props','tools/blender/generators','tools/blender/exporters','tools/blender/validators','tools/blender/materials','tools/blender/presets','tools/blender/tests')){
 [void][IO.Directory]::CreateDirectory("$root/$folder")
}
if(!(Test-Path -LiteralPath $target)){
 $zip=$null
 foreach($candidate in @("$cache/$zipName","$root/benchmarks/visual-v2.5/runs/r01/blender.zip")){
  if((Test-Path -LiteralPath $candidate) -and (Get-FileHash -LiteralPath $candidate).Hash -eq $expected){$zip=$candidate;break}
 }
 if(!$zip){
  if(Test-Path "$cache/$zipName"){throw 'Cache checksum mismatch. Existing file preserved.'}
  $tmp="$cache/$([guid]::NewGuid()).part"
  curl.exe --fail --location --proto '=https' --retry 2 --output $tmp $lock.url
  if($LASTEXITCODE -or (Get-FileHash $tmp).Hash -ne $expected){throw 'Download failed or SHA-256 mismatch'}
  [IO.File]::Move($tmp,"$cache/$zipName")
  $zip="$cache/$zipName"
 }
 Write-Output "Verified $zip SHA256 $expected"
 $stage="$root/.tools/blender/$([guid]::NewGuid())"
 [void][IO.Directory]::CreateDirectory($stage)
 tar.exe -xf $zip -C $stage --strip-components 1
 if($LASTEXITCODE -or (Get-FileHash "$stage/blender.exe").Hash -ne $lock.exeSha256){throw 'Extraction failed'}
 [void][IO.Directory]::CreateDirectory("$stage/portable")
 [IO.Directory]::Move($stage,$target)
}
& "$PSScriptRoot/verify-blender.ps1"
