param(
  [int]$WaitSeconds = 35
)
# Starts the app detached and waits for the health endpoint to answer.
Start-Process -FilePath "cmd.exe" `
  -ArgumentList "/c", "npm start > app.log 2>&1" `
  -WorkingDirectory (Get-Location).Path `
  -WindowStyle Minimized

$deadline = (Get-Date).AddSeconds($WaitSeconds)
while ((Get-Date) -lt $deadline) {
  Start-Sleep -Seconds 2
  try {
    $r = Invoke-WebRequest -Uri "http://localhost:3100/api/exposure/summary" -UseBasicParsing -TimeoutSec 5
    if ($r.StatusCode -eq 200) {
      Write-Output "APP UP after $([int]((Get-Date) - $deadline.AddSeconds(-$WaitSeconds)).TotalSeconds)s (HTTP $($r.StatusCode))"
      exit 0
    }
  } catch {
    # not up yet
  }
}
Write-Output "APP DID NOT START within $WaitSeconds s"
Get-Content app.log -Tail 30 -ErrorAction SilentlyContinue
exit 1