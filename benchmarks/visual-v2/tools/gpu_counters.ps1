param([int]$GpuProcess)
$ErrorActionPreference = 'Stop'
$items = @()
foreach ($group in 'GPU Engine','GPU Process Memory') {
    $category = [System.Diagnostics.PerformanceCounterCategory]::new($group)
    foreach ($instance in $category.GetInstanceNames()) {
        if (!$instance.StartsWith("pid_${GpuProcess}_")) { continue }
        if ($group -eq 'GPU Engine') {
            if ($instance -notmatch 'engtype_3D$') { continue }
            $names = @('Utilization Percentage')
        } else {
            $names = @('Dedicated Usage','Shared Usage')
        }
        foreach ($name in $names) {
            $items += [System.Diagnostics.PerformanceCounter]::new($group,$name,$instance,$true)
        }
    }
}
if (!$items.Count) { throw 'No GPU process counters' }
while ($true) {
    $sample = @{time=[DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()}
    foreach ($item in $items) {
        $sample[$item.InstanceName + '/' + $item.CounterName] = $item.NextValue()
    }
    Write-Output ($sample | ConvertTo-Json -Compress)
    Start-Sleep -Milliseconds 100
}
