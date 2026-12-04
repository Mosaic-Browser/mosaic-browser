# Mosaic Browser's branding for Firefox, made from the logo (tools\logo.png and
# logo.ico, kept here):
#
#   powershell -File tools\branding.ps1 [-Logo <png, 256 px or more>] [-Ico <ico>]
#
# Firefox is told where its branding is (build/mozconfig.common:
# --with-branding=mosaic/branding) and looks there for the same files as
# in its own (browser/branding/unofficial): these, in branding/, made here
# from the logo at each size. The installer's pictures (wiz*.bmp, the stub
# installer's) are Firefox's unofficial ones, which carry no logo.
param(
  [string]$Logo = (Join-Path $PSScriptRoot 'logo.png'),
  [string]$Ico = (Join-Path $PSScriptRoot 'logo.ico')
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$branding = Join-Path (Split-Path -Parent $PSScriptRoot) 'branding'
$source = [System.Drawing.Image]::FromFile((Resolve-Path $Logo))

# The logo drawn at `size` px, centred on a `width` x `height` canvas
# (transparent, or `background`), saved as PNG at `path`.
function Save-Logo([string]$path, [int]$size, [int]$width = $size, [int]$height = $size, [string]$background = $null) {
  $bitmap = New-Object System.Drawing.Bitmap $width, $height
  $g = [System.Drawing.Graphics]::FromImage($bitmap)
  $g.InterpolationMode = 'HighQualityBicubic'; $g.SmoothingMode = 'HighQuality'; $g.PixelOffsetMode = 'HighQuality'
  if ($background) { $g.Clear([System.Drawing.ColorTranslator]::FromHtml($background)) }
  $g.DrawImage($source, [int](($width - $size) / 2), [int](($height - $size) / 2), $size, $size)
  $g.Dispose()
  $bitmap.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $bitmap.Dispose()
}

foreach ($size in 16, 22, 24, 32, 48, 64, 128, 256) { Save-Logo (Join-Path $branding "default$size.png") $size }
# The Start menu's tiles: the logo with room round it, as Windows shows them.
Save-Logo (Join-Path $branding 'VisualElements_150.png') 180 300 300
Save-Logo (Join-Path $branding 'VisualElements_70.png') 86 142 142
Save-Logo (Join-Path $branding 'PrivateBrowsing_150.png') 180 300 300
Save-Logo (Join-Path $branding 'PrivateBrowsing_70.png') 86 142 142
# About, and the pages that show the logo.
$content = Join-Path $branding 'content'
Save-Logo (Join-Path $content 'about-logo.png') 192
Save-Logo (Join-Path $content 'about-logo@2x.png') 384
Save-Logo (Join-Path $content 'about-logo-private.png') 192
Save-Logo (Join-Path $content 'about-logo-private@2x.png') 384
Save-Logo (Join-Path $content 'about.png') 200 300 236

# The logo as SVG (Firefox's pages take it so): the PNG inside one.
$png = [Convert]::ToBase64String([IO.File]::ReadAllBytes((Join-Path $content 'about-logo@2x.png')))
$svg = "<svg xmlns=`"http://www.w3.org/2000/svg`" xmlns:xlink=`"http://www.w3.org/1999/xlink`" width=`"512`" height=`"512`" viewBox=`"0 0 384 384`"><image width=`"384`" height=`"384`" xlink:href=`"data:image/png;base64,$png`"/></svg>"
[IO.File]::WriteAllText((Join-Path $content 'about-logo.svg'), $svg)
# The name, where Firefox shows its wordmark.
$wordmark = '<svg xmlns="http://www.w3.org/2000/svg" fill="context-fill light-dark(#1f1f1f, #e8e8ea)" viewBox="0 0 590 99"><text x="0" y="74" font-family="Segoe UI Variable Display, Segoe UI, system-ui, sans-serif" font-size="78" font-weight="600">Mosaic Browser</text></svg>'
[IO.File]::WriteAllText((Join-Path $content 'firefox-wordmark.svg'), $wordmark)
[IO.File]::WriteAllText((Join-Path $content 'about-wordmark.svg'), $wordmark)

# Windows' icons: the program's, and the documents' and shortcuts' (all ours).
foreach ($name in 'firefox.ico', 'firefox64.ico', 'document.ico', 'newtab.ico', 'newwindow.ico', 'pbmode.ico') {
  Copy-Item -Force $Ico (Join-Path $branding $name)
}
$source.Dispose()
Write-Output "Branding: made in $branding"
