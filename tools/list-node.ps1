$procs = Get-CimInstance Win32_Process -Filter "Name='node.exe'"
foreach ($p in $procs) {
  $cl = $p.CommandLine
  if ($cl -and $cl.Length -gt 100) { $cl = $cl.Substring(0, 100) }
  Write-Output ("PID={0}  {1}" -f $p.ProcessId, $cl)
}
