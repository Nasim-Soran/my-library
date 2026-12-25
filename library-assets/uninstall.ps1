# Removes the "My Library" shortcuts. Books are never touched.
$places = @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))
foreach ($dir in $places) { $f = Join-Path $dir 'My Library.lnk'; if (Test-Path $f) { Remove-Item $f -Force } }
$data = Join-Path $env:LOCALAPPDATA 'MyLibrary'
if (Test-Path $data) {
  $a = Read-Host 'Also delete reading progress, bookmarks and notes? (y/N)'
  if ($a -eq 'y') { Remove-Item $data -Recurse -Force }
}
Write-Host 'My Library was removed. Your books are still in the Books folder.'
