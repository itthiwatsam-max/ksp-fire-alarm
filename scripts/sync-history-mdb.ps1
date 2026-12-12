param(
    [string]$MdbPath = "D:\KSP Fire Alarm\Program notifier-20261212T064847Z-1-001\Program notifier\6-09-23\Facilities Monitoring\Data\Workstation\History.mdb",
    [string]$OutDir = "D:\KSP Fire Alarm\ksp-fire-dashboard\public\data"
)

$ErrorActionPreference = "Stop"
if (-not (Test-Path $OutDir)) { New-Item -ItemType Directory -Path $OutDir -Force | Out-Null }

$inv = [System.Globalization.CultureInfo]::InvariantCulture
function Format-Iso($val) {
    if ($null -eq $val -or $val -is [System.DBNull]) { return $null }
    $dt = [DateTime]$val
    return $dt.ToString("yyyy-MM-ddTHH:mm:ss", $inv)
}
function Clean-Str($val) {
    if ($null -eq $val -or $val -is [System.DBNull]) { return "" }
    $s = ([string]$val).Trim()
    # Remove stray control chars
    $s = [System.Text.RegularExpressions.Regex]::Replace($s, '[\x00-\x1F\x7F\u0100]', '').Trim()
    return $s
}

Write-Host "Opening History.mdb: $MdbPath"
$conn = New-Object System.Data.OleDb.OleDbConnection("Provider=Microsoft.Jet.OLEDB.4.0;Data Source=$MdbPath;Mode=Read;")
$conn.Open()

$cmd = $conn.CreateCommand()
$cmd.CommandText = @"
SELECT SeqNo, NetNum, NodeAddress, PointAddress, NodeAlias, PointAlias, PointDescription,
       NodeType, PointType, ActualTimeLocal, AckState, EventInfo, StatusClass,
       EventDescription, ActionDescription, Screen
FROM [History]
ORDER BY ActualTimeLocal ASC, SeqNo ASC
"@

$reader = $cmd.ExecuteReader()

$total = 0
$minTime = $null
$maxTime = $null
$statusCounts = @{}
$acked = 0
$unacked = 0
$monthly = @{}
$daily = @{}
$hourly = @(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0)
$nodes = @{}
$pointTypes = @{}
$causes = @{}
$screens = @{}
$devices = @{}

$auditList = New-Object System.Collections.Generic.List[object]
$priorityEvents = New-Object System.Collections.Generic.List[object]
$recentQueue = New-Object System.Collections.Generic.Queue[object]
$maxRecent = 8000

Write-Host "Streaming records..."
while ($reader.Read()) {
    $total++
    $seqNo = [int]$reader["SeqNo"]
    $nodeAddr = Clean-Str $reader["NodeAddress"]
    $pointAddr = Clean-Str $reader["PointAddress"]
    $nodeAlias = Clean-Str $reader["NodeAlias"]
    $pointAlias = Clean-Str $reader["PointAlias"]
    $pointDesc = Clean-Str $reader["PointDescription"]
    $nodeType = Clean-Str $reader["NodeType"]
    $pointType = Clean-Str $reader["PointType"]
    $rawTime = $reader["ActualTimeLocal"]
    $ack = [bool]$reader["AckState"]
    $eventInfo = Clean-Str $reader["EventInfo"]
    $status = Clean-Str $reader["StatusClass"]
    if (-not $status) { $status = "Other" }
    $eventDesc = Clean-Str $reader["EventDescription"]
    $actionDesc = Clean-Str $reader["ActionDescription"]
    $screen = Clean-Str $reader["Screen"]

    $iso = Format-Iso $rawTime
    if ($rawTime -isnot [System.DBNull]) {
        $dt = [DateTime]$rawTime
        if ($null -eq $minTime -or $dt -lt $minTime) { $minTime = $dt }
        if ($null -eq $maxTime -or $dt -gt $maxTime) { $maxTime = $dt }

        $mKey = $dt.ToString("yyyy-MM", $inv)
        if (-not $monthly.ContainsKey($mKey)) {
            $monthly[$mKey] = @{ month = $mKey; total = 0; fire = 0; supervisory = 0; trouble = 0; disabled = 0; normal = 0; other = 0 }
        }
        $mObj = $monthly[$mKey]
        $mObj.total++
        switch ($status) {
            "Fire" { $mObj.fire++ }
            "Supervisory" { $mObj.supervisory++ }
            "Trouble" { $mObj.trouble++ }
            "Disabled" { $mObj.disabled++ }
            "Normal" { $mObj.normal++ }
            default { $mObj.other++ }
        }

        $dKey = $dt.ToString("yyyy-MM-dd", $inv)
        if (-not $daily.ContainsKey($dKey)) {
            $daily[$dKey] = @{ date = $dKey; total = 0; fire = 0; supervisory = 0; trouble = 0; disabled = 0 }
        }
        $dObj = $daily[$dKey]
        $dObj.total++
        switch ($status) {
            "Fire" { $dObj.fire++ }
            "Supervisory" { $dObj.supervisory++ }
            "Trouble" { $dObj.trouble++ }
            "Disabled" { $dObj.disabled++ }
        }

        $hourly[$dt.Hour]++
    }

    if (-not $statusCounts.ContainsKey($status)) { $statusCounts[$status] = 0 }
    $statusCounts[$status]++
    if ($ack) { $acked++ } else { $unacked++ }

    # Node stats
    $nKey = if ($nodeAddr) { $nodeAddr } else { "Unknown" }
    if (-not $nodes.ContainsKey($nKey)) {
        $nodes[$nKey] = @{
            nodeAddress = $nKey
            nodeAlias = $nodeAlias
            nodeType = $nodeType
            total = 0; fire = 0; supervisory = 0; trouble = 0; disabled = 0; normal = 0; other = 0
            points = New-Object System.Collections.Generic.HashSet[string]
            lastTime = $iso
        }
    }
    $nObj = $nodes[$nKey]
    if ($nodeAlias -and $nodeAlias -ne $nKey -and $nodeAlias -notlike "Node *") { $nObj.nodeAlias = $nodeAlias }
    if ($nodeType -and $nodeType -ne "Node Not Defined") { $nObj.nodeType = $nodeType }
    $nObj.total++
    $nObj.lastTime = $iso
    if ($pointAddr) { [void]$nObj.points.Add($pointAddr) }
    switch ($status) {
        "Fire" { $nObj.fire++ }
        "Supervisory" { $nObj.supervisory++ }
        "Trouble" { $nObj.trouble++ }
        "Disabled" { $nObj.disabled++ }
        "Normal" { $nObj.normal++ }
        default { $nObj.other++ }
    }

    # PointType stats
    $ptKey = if ($pointType) { $pointType } else { "Unknown" }
    if (-not $pointTypes.ContainsKey($ptKey)) { $pointTypes[$ptKey] = 0 }
    $pointTypes[$ptKey]++

    # Cause stats (EventDescription when present, else EventInfo for Trouble/Supervisory/Fire)
    if ($eventDesc) {
        if (-not $causes.ContainsKey($eventDesc)) { $causes[$eventDesc] = 0 }
        $causes[$eventDesc]++
    }

    # Screen stats
    if ($screen) {
        if (-not $screens.ContainsKey($screen)) {
            $screens[$screen] = @{
                screen = $screen
                total = 0; fire = 0; supervisory = 0; trouble = 0; disabled = 0; normal = 0
                points = New-Object System.Collections.Generic.HashSet[string]
                nodes = New-Object System.Collections.Generic.HashSet[string]
                lastTime = $iso
            }
        }
        $sObj = $screens[$screen]
        $sObj.total++
        $sObj.lastTime = $iso
        [void]$sObj.points.Add("$nKey|$pointAddr")
        [void]$sObj.nodes.Add($nKey)
        switch ($status) {
            "Fire" { $sObj.fire++ }
            "Supervisory" { $sObj.supervisory++ }
            "Trouble" { $sObj.trouble++ }
            "Disabled" { $sObj.disabled++ }
            "Normal" { $sObj.normal++ }
        }
    }

    # Device profile
    $devKey = "$nKey|$pointAddr"
    if (-not $devices.ContainsKey($devKey)) {
        $devices[$devKey] = @{
            id = $devKey
            nodeAddress = $nKey
            nodeAlias = $nodeAlias
            nodeType = $nodeType
            pointAddress = $pointAddr
            pointAlias = $pointAlias
            pointDescription = $pointDesc
            pointType = $pointType
            screen = $screen
            totalEvents = 0; fireCount = 0; supervisoryCount = 0; troubleCount = 0; disabledCount = 0; normalCount = 0
            lastStatusClass = $status
            lastEventInfo = $eventInfo
            lastEventDescription = $eventDesc
            lastTime = $iso
        }
    }
    $dev = $devices[$devKey]
    if ($pointAlias) { $dev.pointAlias = $pointAlias }
    if ($pointDesc) { $dev.pointDescription = $pointDesc }
    if ($pointType -and $pointType -ne "Device Type Unavailable") { $dev.pointType = $pointType }
    if ($screen) { $dev.screen = $screen }
    $dev.totalEvents++
    $dev.lastStatusClass = $status
    $dev.lastEventInfo = $eventInfo
    if ($eventDesc) { $dev.lastEventDescription = $eventDesc }
    $dev.lastTime = $iso
    switch ($status) {
        "Fire" { $dev.fireCount++ }
        "Supervisory" { $dev.supervisoryCount++ }
        "Trouble" { $dev.troubleCount++ }
        "Disabled" { $dev.disabledCount++ }
        "Normal" { $dev.normalCount++ }
    }

    # Collect audit actions
    if ($actionDesc) {
        $auditList.Add([PSCustomObject]@{
            seqNo = $seqNo
            time = $iso
            node = $nKey
            point = $pointAddr
            alias = $pointAlias
            screen = $screen
            status = $status
            eventInfo = $eventInfo
            action = $actionDesc
            ack = $ack
        })
    }

    # Collect priority events (Fire, Supervisory, Disabled, Advise, Other) or recent queue
    $isPriority = ($status -eq "Fire" -or $status -eq "Supervisory" -or $status -eq "Disabled" -or $status -eq "Advise" -or $status -eq "Other" -or $actionDesc -ne "")
    $evObj = [PSCustomObject]@{
        seqNo = $seqNo
        time = $iso
        node = $nKey
        point = $pointAddr
        alias = $pointAlias
        pointType = $pointType
        screen = $screen
        status = $status
        eventInfo = $eventInfo
        eventDesc = $eventDesc
        action = $actionDesc
        ack = $ack
    }
    if ($isPriority) {
        $priorityEvents.Add($evObj)
    } else {
        $recentQueue.Enqueue($evObj)
        if ($recentQueue.Count -gt $maxRecent) {
            [void]$recentQueue.Dequeue()
        }
    }
}

$reader.Close()
$conn.Close()
Write-Host "Processed $total records. Building JSON outputs..."

# Finalize node summary
$nodeSummary = $nodes.Values | ForEach-Object {
    [PSCustomObject]@{
        nodeAddress = $_.nodeAddress
        nodeAlias = $_.nodeAlias
        nodeType = $_.nodeType
        total = $_.total
        fire = $_.fire
        supervisory = $_.supervisory
        trouble = $_.trouble
        disabled = $_.disabled
        normal = $_.normal
        other = $_.other
        uniquePoints = $_.points.Count
        lastTime = $_.lastTime
    }
} | Sort-Object -Property total -Descending

# Finalize screen summary
$screenSummary = $screens.Values | ForEach-Object {
    [PSCustomObject]@{
        screen = $_.screen
        total = $_.total
        fire = $_.fire
        supervisory = $_.supervisory
        trouble = $_.trouble
        disabled = $_.disabled
        normal = $_.normal
        uniquePoints = $_.points.Count
        nodes = @($_.nodes)
        lastTime = $_.lastTime
    }
} | Sort-Object -Property total -Descending

$deviceList = $devices.Values | Sort-Object -Property totalEvents -Descending
$topNoisy = $deviceList | Select-Object -First 30

$causeSummary = $causes.GetEnumerator() | Sort-Object Value -Descending | Select-Object -First 20 | ForEach-Object {
    [PSCustomObject]@{ cause = $_.Key; count = $_.Value }
}

$pointTypeSummary = $pointTypes.GetEnumerator() | Sort-Object Value -Descending | ForEach-Object {
    [PSCustomObject]@{ pointType = $_.Key; count = $_.Value }
}

$monthlyTrend = $monthly.Keys | Sort-Object | ForEach-Object { [PSCustomObject]$monthly[$_] }
$dailyTrend = $daily.Keys | Sort-Object | ForEach-Object { [PSCustomObject]$daily[$_] }
$hourlyPattern = for ($h = 0; $h -lt 24; $h++) { [PSCustomObject]@{ hour = ("{0:D2}:00" -f $h); count = $hourly[$h] } }

$analytics = [PSCustomObject]@{
    meta = [PSCustomObject]@{
        totalEvents = $total
        minDate = (Format-Iso $minTime)
        maxDate = (Format-Iso $maxTime)
        uniquePoints = $devices.Count
        uniqueScreens = $screens.Count
        auditCount = $auditList.Count
        extractedAt = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss", $inv)
    }
    statusCounts = $statusCounts
    ackCounts = [PSCustomObject]@{ acked = $acked; unacked = $unacked }
    monthlyTrend = @($monthlyTrend)
    dailyTrend = @($dailyTrend)
    hourlyPattern = @($hourlyPattern)
    nodeSummary = @($nodeSummary)
    pointTypeSummary = @($pointTypeSummary)
    eventCauseSummary = @($causeSummary)
    topNoisyDevices = @($topNoisy)
    screenSummary = @($screenSummary)
}

# Merge priority + recent events, dedup by seqNo, sort newest first
$mergedMap = @{}
foreach ($e in $priorityEvents) { $mergedMap[$e.seqNo] = $e }
foreach ($e in $recentQueue) { $mergedMap[$e.seqNo] = $e }
$eventsOut = $mergedMap.Values | Sort-Object -Property time, seqNo -Descending

$auditOut = $auditList | Sort-Object -Property time, seqNo -Descending

function Write-Utf8Json($obj, $filePath) {
    $json = $obj | ConvertTo-Json -Depth 6 -Compress
    [System.IO.File]::WriteAllText($filePath, $json, [System.Text.UTF8Encoding]::new($false))
    Write-Host "Wrote $filePath ($((Get-Item $filePath).Length) bytes)"
}

Write-Utf8Json $analytics (Join-Path $OutDir "analytics.json")
Write-Utf8Json @($deviceList) (Join-Path $OutDir "devices.json")
Write-Utf8Json @($auditOut) (Join-Path $OutDir "audit.json")
Write-Utf8Json @($eventsOut) (Join-Path $OutDir "events.json")
Write-Host "DONE!"
