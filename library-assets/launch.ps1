# Opens My Library and runs a tiny video helper on this computer (http://localhost:43117) while the library window is open.
# YouTube refuses to play videos inside a page opened from a file, so the library plays them through this helper.
$ErrorActionPreference = 'Stop'
$port = 43117
$root = Split-Path -Parent $PSScriptRoot
$html = Join-Path $root 'Library.html'
$playerFile = Join-Path $PSScriptRoot 'player.html'
$profileDir = Join-Path $env:LOCALAPPDATA 'MyLibrary\app-profile'
New-Item -ItemType Directory -Force -Path $profileDir | Out-Null

$browser = $null
$keys = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe',
        'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe',
        'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe',
        'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe'
foreach ($k in $keys) {
  try { $p = (Get-ItemProperty $k -ErrorAction Stop).'(default)'; if ($p -and (Test-Path $p)) { $browser = $p; break } } catch {}
}
if (-not $browser) {
  foreach ($p in "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") {
    if (Test-Path $p) { $browser = $p; break }
  }
}
if (-not $browser) { exit 1 }
$url = ([System.Uri]$html).AbsoluteUri
$arguments = "--app=`"$url`" --user-data-dir=`"$profileDir`" --allow-file-access-from-files --no-first-run --no-default-browser-check --window-size=1400,900"

# Start the helper. If the port is taken, a helper from an earlier window is already running.
$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $port)
try { $listener.Start() } catch { $listener = $null }
Start-Process -FilePath $browser -ArgumentList $arguments
if (-not $listener) { exit 0 }

function Send($stream, [int]$code, [string]$type, [byte[]]$body) {
  $reason = @{ 200 = 'OK'; 404 = 'Not Found' }[$code]
  $head = "HTTP/1.1 $code $reason`r`nContent-Type: $type`r`nContent-Length: $($body.Length)`r`nCache-Control: no-store`r`nConnection: close`r`n`r`n"
  $h = [System.Text.Encoding]::ASCII.GetBytes($head)
  $stream.Write($h, 0, $h.Length); if ($body.Length) { $stream.Write($body, 0, $body.Length) }
}
function LibraryOpen {
  $procs = Get-CimInstance Win32_Process -Filter "Name='msedge.exe' OR Name='chrome.exe'" -ErrorAction SilentlyContinue
  return [bool]($procs | Where-Object { $_.CommandLine -and $_.CommandLine -like "*MyLibrary\app-profile*" })
}

$started = Get-Date; $lastCheck = Get-Date; $missing = 0
while ($true) {
  if ($listener.Pending()) {
    $client = $listener.AcceptTcpClient()
    try {
      $client.ReceiveTimeout = 3000
      $stream = $client.GetStream()
      $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::ASCII, $false, 4096, $true)
      $first = $reader.ReadLine()
      while ($true) { $l = $reader.ReadLine(); if ($null -eq $l -or $l -eq '') { break } }
      $path = if ($first -match '^GET\s+(\S+)') { ($Matches[1] -split '\?')[0] } else { '' }
      if ($path -eq '/player.html' -or $path -eq '/player') {
        Send $stream 200 'text/html; charset=utf-8' ([System.IO.File]::ReadAllBytes($playerFile))
      } elseif ($path -eq '/ping') {
        Send $stream 200 'text/plain' ([System.Text.Encoding]::ASCII.GetBytes('ok'))
      } else {
        Send $stream 404 'text/plain' ([System.Text.Encoding]::ASCII.GetBytes('not found'))
      }
    } catch {} finally { $client.Close() }
  } else {
    Start-Sleep -Milliseconds 100
  }
  # Stop once the library window has been closed for a little while.
  if (((Get-Date) - $lastCheck).TotalSeconds -ge 5) {
    $lastCheck = Get-Date
    if (((Get-Date) - $started).TotalSeconds -gt 30) {
      if (LibraryOpen) { $missing = 0 } else { $missing++ }
      if ($missing -ge 3) { break }
    }
  }
}
$listener.Stop()
