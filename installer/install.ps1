# Goosedeck installer for Windows. Double-click "Install on Windows.cmd" to run it. install.sh is the Mac and Linux twin.
#   -Photos FOLDER   also copy the JPG and PNG pictures in that folder to the display
#   -Calendar        also ask for a private calendar address and send it to the display
#   -NoFirewall      leave the firewall app out
#   -KeepDebugging   leave USB debugging on, for people who work on Goosedeck
#   -AcceptTerms     skip the question below, because you've read TERMS.md and agree to it
param([string]$Photos, [switch]$Calendar, [switch]$NoFirewall, [switch]$KeepDebugging, [switch]$AcceptTerms)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$here = $PSScriptRoot
$cache = Join-Path $env:LOCALAPPDATA 'Goosedeck'
$parts = Get-Content "$here\components.json" -Raw | ConvertFrom-Json
$version = (Get-Content "$here\version.txt" -Raw).Trim()
$far = '/data/local/tmp/goosedeck'
function Say($text) { Write-Host $text }
function Stop-Here($text) { Write-Host "`n$text" -ForegroundColor Yellow; exit 1 }

# Downloads once, and refuses anything that isn't exactly the file this version was tested with.
function Get-Part($url, $sha256, $file) {
  $to = Join-Path $cache $file
  if ((Test-Path $to) -and (Get-FileHash $to).Hash -eq $sha256) { return $to }
  Say "Downloading $file"
  & curl.exe -fL --retry 3 --progress-bar -o "$to.part" $url | Out-Host
  if ($LASTEXITCODE) { Stop-Here "Couldn't download $file. Check your internet and try again." }
  if ((Get-FileHash "$to.part").Hash -ne $sha256) { Remove-Item "$to.part"; Stop-Here "$file isn't the file we expected, so it was thrown away. Nothing was changed on your display." }
  Move-Item -Force "$to.part" $to
  $to
}
function Adb { $ErrorActionPreference = 'Continue'; & $script:adb @args 2>&1 | ForEach-Object { "$_" } }
function Get-State {
  $line = @(Adb devices | Where-Object { $_ -match "`t" })
  if ($line.Count -gt 1) { Stop-Here 'More than one Android device is plugged in. Unplug the others and try again.' }
  if ($line) { return ($line[0] -split "`t")[1] }
  $ErrorActionPreference = 'Continue'
  if (& $script:fastboot devices 2>$null) { return 'fastboot' }
  'none'
}
function Wait-For($wanted, $seconds) {
  $end = (Get-Date).AddSeconds($seconds)
  while ((Get-Date) -lt $end) { if ((Get-State) -eq $wanted) { return $true }; Start-Sleep 2 }
  $false
}

New-Item -ItemType Directory -Force $cache | Out-Null
Say "Goosedeck $version installer`n"
# Nothing happens until the person has agreed to the terms.
Say 'Before you install, read the terms in TERMS.md, next to this installer, or at goosedeck.app/terms.html.'
Say 'In short: you install and use Goosedeck at your own risk, there is no warranty, and you are responsible for the security of your device, network and accounts, and for anything that happens while you use it.'
if (-not $AcceptTerms -and (Read-Host "`nType I AGREE to accept the terms and continue") -notmatch '^\s*i agree\s*$') { Stop-Here 'Goosedeck can only be installed by someone who accepts the terms. Nothing was changed.' }
Say ''
$tools = Get-Part $parts.tools.windows.url $parts.tools.windows.sha256 'platform-tools.zip'
if (-not (Test-Path "$cache\platform-tools\adb.exe")) { Expand-Archive $tools $cache -Force }
$adb = "$cache\platform-tools\adb.exe"; $fastboot = "$cache\platform-tools\fastboot.exe"

switch (Get-State) {
  'none' { Stop-Here "No display found. Plug it into this computer with a micro-USB cable, turn on USB debugging, and run this again.`nIf it still runs Amazon's software, start with docs\UNLOCK.md." }
  'unauthorized' { Stop-Here 'On the display, tap "Always allow from this computer", then Allow. Then run this again.' }
  'offline' { Stop-Here 'The display is not answering. Unplug it, plug it back in, and run this again.' }
  'fastboot' { Stop-Here 'The display is on its fastboot screen. It needs to be unlocked first: see docs\UNLOCK.md.' }
  'recovery' {
    if ("$(Adb shell getprop ro.product.device)".Trim() -ne $parts.android.device) { Stop-Here "This isn't an Echo Show 8 (1st gen), so nothing was changed." }
    Say "Your display is unlocked. The next step ERASES everything on it and installs Android (LineageOS)."
    Say 'It takes about ten minutes. Keep it plugged in the whole time.'
    if ((Read-Host 'Type ERASE to go ahead') -cne 'ERASE') { Stop-Here 'Nothing was changed.' }
    $rom = Get-Part $parts.android.url $parts.android.sha256 $parts.android.file
    Say 'Copying Android to the display'
    Adb push $rom /sdcard/goosedeck-android.zip | Out-Null
    $sum = "$(Adb shell sha256sum /sdcard/goosedeck-android.zip)".Split(' ')[0]
    if ($sum -ne $parts.android.sha256) { Stop-Here 'The copy was damaged. Nothing was erased. Try another cable or USB port.' }
    Say 'Installing Android'
    $log = Adb shell 'twrp wipe cache && twrp wipe data && twrp wipe system && twrp install /sdcard/goosedeck-android.zip; echo EXIT $?'
    $log | Set-Content "$cache\android.log"
    if (($log -join "`n") -notmatch 'EXIT 0' -or ($log -join "`n") -match 'Error installing|Failed to|E:') { Stop-Here "Android didn't install. Don't restart the display. The details are in $cache\android.log" }
    Adb reboot | Out-Null
    Stop-Here "Android is installed and starting. Next, on the display:`n 1. Go through Android's welcome screens and join your Wi-Fi.`n 2. Settings > About tablet > tap Build number 7 times.`n 3. Settings > System > Developer options > turn on USB debugging.`nThen run this installer again."
  }
}
if ("$(Adb shell getprop ro.product.device)".Trim() -ne $parts.android.device) { Stop-Here "This isn't an Echo Show 8 (1st gen), so nothing was changed." }

$stage = Join-Path $cache 'stage'
if (Test-Path $stage) { Remove-Item -Recurse -Force $stage }
New-Item -ItemType Directory $stage | Out-Null
Copy-Item "$here\echo\*" $stage
Copy-Item "$here\goosedeck.tar.gz" $stage
$list = foreach ($app in $parts.apps.PSObject.Properties.Value) {
  if (-not ($app.optional -and $NoFirewall)) { Copy-Item (Get-Part $app.url $app.sha256 $app.file) $stage }
  "$($app.id),$($app.code),$($app.file)"
}
[IO.File]::WriteAllText("$stage\apps.txt", ($list -join "`n") + "`n")

foreach ($name in 'vosk', 'model', 'english', 'slt') { # understanding speech and reading aloud, which happen on the display itself
  $piece = $parts.speech.$name
  Copy-Item (Get-Part $piece.url $piece.sha256 $piece.file) "$stage\$name.zip"
}

Say 'Copying Goosedeck to the display'
Adb shell "rm -rf $far" | Out-Null
$sent = Adb push $stage $far
if ($LASTEXITCODE) { Stop-Here "Couldn't copy to the display: $sent" }
$ok = $false
Adb shell "sh $far/on-echo.sh $version" | ForEach-Object { Say $_; if ($_ -like 'INSTALLED*') { $ok = $true } }
if (-not $ok) { Stop-Here 'It stopped before it was finished. It is safe to run this again.' }

# Personal things go straight to the display over the cable, and are never kept on this computer.
$port = 18088
function Send-Display($path, $body, $type) { Invoke-RestMethod "http://127.0.0.1:$port/api/$path" -Method Post -Body $body -ContentType $type -Headers @{ 'x-pass' = $pass } | Out-Null }
Adb forward "tcp:$port" tcp:8088 | Out-Null
if ($LASTEXITCODE) { Stop-Here "Port $port is already in use on this computer. Restart it and run this again." }
$pass = "$(Adb shell cat /data/local/tmp/goosedeck-pass)".Trim()
try {
  if ($Calendar) {
    $secret = Read-Host 'Paste your private calendar address (it stays hidden)' -AsSecureString
    $address = [Net.NetworkCredential]::new('', $secret).Password.Trim()
    try { Send-Display 'settings' (@{ calendarUrl = $address } | ConvertTo-Json) 'application/json'; Say 'Your calendar is connected' }
    catch { Say "That calendar address didn't work. Check it and run this again with -Calendar." }
  }
  if ($Photos) {
    Add-Type -AssemblyName System.Drawing
    $jpeg = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
    $quality = [Drawing.Imaging.EncoderParameters]::new(1)
    $quality.Param[0] = [Drawing.Imaging.EncoderParameter]::new([Drawing.Imaging.Encoder]::Quality, 85L)
    $done = 0
    foreach ($f in Get-ChildItem $Photos -File | Where-Object Extension -in '.jpg', '.jpeg', '.png') {
      try {
        $image = [Drawing.Image]::FromFile($f.FullName)
        # Phones save sideways pictures with a note saying which way is up.
        if ($image.PropertyIdList -contains 274) {
          switch ([int]$image.GetPropertyItem(274).Value[0]) { 3 { $image.RotateFlip('Rotate180FlipNone') } 6 { $image.RotateFlip('Rotate90FlipNone') } 8 { $image.RotateFlip('Rotate270FlipNone') } }
        }
        $scale = [Math]::Min(1.0, [Math]::Max(1280.0 / $image.Width, 800.0 / $image.Height))
        $small = [Drawing.Bitmap]::new($image, [int]($image.Width * $scale), [int]($image.Height * $scale)) # a new picture, so its location isn't copied
        $memory = [IO.MemoryStream]::new()
        $small.Save($memory, $jpeg, $quality)
        Send-Display "photo?name=$([uri]::EscapeDataString($f.BaseName + '.jpg'))" $memory.ToArray() 'image/jpeg'
        $done++
      } catch { Say "Skipped $($f.Name): $($_.Exception.Message)" } finally { if ($small) { $small.Dispose() }; if ($image) { $image.Dispose() }; $small = $image = $null }
    }
    Say "$done photos added"
  }
} finally { Adb forward --remove "tcp:$port" | Out-Null; Remove-Item -Recurse -Force $stage }
# While it's on, Android listens on the home Wi-Fi too, and one tap on Allow would hand over the whole display.
if (-not $KeepDebugging) {
  Adb shell settings put global adb_enabled 0 | Out-Null # this also ends the connection
  Say 'Remote control by cable or Wi-Fi is now off on the display. To run this again, first turn on USB debugging: Settings > System > Developer options.'
}
Say "`nDone. The rest of the setup is on the display. You can unplug the cable from this computer."
