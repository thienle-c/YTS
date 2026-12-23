param([Parameter(Mandatory)][string]$Out)
. "$PSScriptRoot/blender-common.ps1"
Assert-BlenderBinary
$outPath=(Resolve-Path $Out).Path
# Windows can take several seconds to initialize the first PDH query.
$category=[Diagnostics.PerformanceCounterCategory]::new('GPU Process Memory')
try {[void]$category.GetInstanceNames()} catch {Write-Verbose $_}
foreach($mode in 'EEVEE','CPU','CUDA','OPTIX','thumb'){
 if(Test-Path "$outPath/$mode.log"){throw "Use a fresh benchmark folder"}
 $cmd=@('--background','--factory-startup','--disable-autoexec','--python-exit-code','1','--debug-cycles','--python',('"' + $root + '/tools/blender/cli.py"'),'--',$mode,('"'+$outPath+'"'))
 $process=Start-Process -FilePath $exe -ArgumentList $cmd -WindowStyle Hidden -PassThru -RedirectStandardOutput "$outPath/$mode.log" -RedirectStandardError "$outPath/$mode.err"
 $handle=$process.Handle
 $peak=0
 $dedicated=@{}
 $samples=0
 while(!$process.HasExited){
  $process.Refresh()
  $samples++
  $peak=[Math]::Max([long]$peak,[long]$process.PeakWorkingSet64)
  try {
   foreach($entry in $category.GetInstanceNames()){
    if($entry -notlike "pid_$($process.Id)_luid_*"){continue}
    $counter=[Diagnostics.PerformanceCounter]::new('GPU Process Memory','Dedicated Usage',$entry,$true)
    try {$dedicated[$entry]=[Math]::Max([long]$dedicated[$entry],[long]$counter.RawValue)}
    finally {$counter.Dispose()}
   }
  } catch {Write-Verbose $_}
  Start-Sleep -Milliseconds 90
 }
 $process.WaitForExit()
 $status=if((Test-Path "$outPath/$mode.json") -and (Test-Path "$outPath/$mode.png") -and (Select-String -Path "$outPath/$mode.log" -Pattern 'Blender quit' -Quiet)){'complete'}else{'failed'}
 Write-Output "$mode $status peak $peak"
 [IO.File]::WriteAllText("$outPath/$mode.memory.json",(@{samples=$samples;peakWorkingSet=$peak;dedicatedBytes=$dedicated;exitCode=$process.ExitCode;status=$status}|ConvertTo-Json))
 if($process.ExitCode -or $status -ne "complete"){Get-Content "$outPath/$mode.log" -Tail 6;Get-Content "$outPath/$mode.err" -Tail 3;throw "Failure in $mode"}
}
