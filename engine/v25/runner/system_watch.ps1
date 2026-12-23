param([int]$GpuProcess, [string]$Ids, [string]$Adapter)
$ErrorActionPreference = 'Stop'
$items = @()
foreach ($group in 'GPU Engine','GPU Process Memory') {
    $category = [System.Diagnostics.PerformanceCounterCategory]::new($group)
    foreach ($instance in $category.GetInstanceNames()) {
        if ($instance -notlike "pid_${GpuProcess}_luid_${Adapter}_*") { continue }
        if ($group -eq 'GPU Engine') {
            if ($instance -notmatch 'engtype_3D$') { continue }
            $names = @('Utilization Percentage')
        } else { $names = @('Dedicated Usage','Shared Usage') }
        foreach ($name in $names) {
            $items += [System.Diagnostics.PerformanceCounter]::new($group,$name,$instance,$true)
        }
    }
}
if (!$items.Count) { throw 'GPU counters unavailable' }
$cpu = [System.Diagnostics.PerformanceCounter]::new('Processor','% Processor Time','_Total',$true)
$procs = foreach ($n in $Ids.Split(',')) { Get-Process -Id ([int]$n) -ErrorAction SilentlyContinue }
while ($true) {
    $s = @{time=[DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds(); cpu=$cpu.NextValue(); rss=0; procMs=0}
    foreach ($p in $procs) {
        $p.Refresh()
        if (!$p.HasExited) { $s.rss+=$p.WorkingSet64; $s.procMs+=$p.TotalProcessorTime.TotalMilliseconds }
    }
    foreach ($c in $items) {
        $k=$c.CounterName
        $s[$k]=[Math]::Max([double]$s[$k],[double]$c.NextValue())
    }
    Write-Output ($s | ConvertTo-Json -Compress)
    Start-Sleep -Milliseconds 75
}
