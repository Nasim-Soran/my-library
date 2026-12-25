# Installs "My Library" as an app window (Microsoft Edge app mode) with Desktop and Start menu shortcuts.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$html = Join-Path $root 'Library.html'
if (-not (Test-Path $html)) { throw "Library.html was not found in $root" }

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
if (-not $browser) { throw 'Microsoft Edge or Google Chrome was not found on this computer.' }

# A separate profile keeps the app's reading progress apart from normal browsing.
$profileDir = Join-Path $env:LOCALAPPDATA 'MyLibrary\app-profile'
New-Item -ItemType Directory -Force -Path $profileDir | Out-Null
$url = ([System.Uri]$html).AbsoluteUri
$arguments = "--app=`"$url`" --user-data-dir=`"$profileDir`" --allow-file-access-from-files --no-first-run --no-default-browser-check --window-size=1400,900"
$icon = Join-Path $PSScriptRoot 'library.ico'
# The shortcut runs launch.ps1, which opens the library and a small helper that lets YouTube videos play inside it.
$ps = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
$launch = Join-Path $PSScriptRoot 'launch.ps1'
$launchArgs = "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$launch`""

$shell = New-Object -ComObject WScript.Shell
$places = @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))
foreach ($dir in $places) {
  $lnk = $shell.CreateShortcut((Join-Path $dir 'My Library.lnk'))
  $lnk.TargetPath = $ps
  $lnk.Arguments = $launchArgs
  $lnk.WindowStyle = 7
  $lnk.IconLocation = "$icon,0"
  $lnk.WorkingDirectory = $root
  $lnk.Description = 'My Library'
  $lnk.Save()
}
$old = Join-Path ([Environment]::GetFolderPath('Desktop')) 'My Library.url'
if (Test-Path $old) { Remove-Item $old -Force }

Write-Host ''
Write-Host 'My Library is installed. Shortcuts were added to the Desktop and the Start menu.'
Start-Process -FilePath $ps -ArgumentList $launchArgs -WindowStyle Hidden
