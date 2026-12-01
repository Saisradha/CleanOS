param([Parameter(Mandatory=$true,Position=0)][string]$ImagePath, [switch]$PrepareOnly)
$ErrorActionPreference = 'Stop'
$source = (Resolve-Path -LiteralPath $ImagePath).Path
Add-Type -AssemblyName System.Drawing
$photo = [Drawing.Image]::FromFile($source)
try {
    if ($photo.RawFormat.Guid -notin @([Drawing.Imaging.ImageFormat]::Jpeg.Guid, [Drawing.Imaging.ImageFormat]::Png.Guid)) {
        throw 'Choose a JPG or PNG photo.'
    }
    if ($photo.PropertyIdList -contains 274) {
        $orientation = [BitConverter]::ToUInt16($photo.GetPropertyItem(274).Value, 0)
        $rotations = @(0,0,4,2,6,5,1,7,3)
        if ($orientation -ge 2 -and $orientation -le 8) {
            $photo.RotateFlip([Drawing.RotateFlipType]$rotations[$orientation])
        }
    }
    $scale = [Math]::Min(1, [Math]::Min(1920 / $photo.Width, 1080 / $photo.Height))
    $bitmap = [Drawing.Bitmap]::new([Math]::Max(1,[int]($photo.Width*$scale)), [Math]::Max(1,[int]($photo.Height*$scale)))
    try {
        $graphics = [Drawing.Graphics]::FromImage($bitmap)
        try {
            $graphics.Clear([Drawing.Color]::Black)
            $graphics.InterpolationMode = 'HighQualityBicubic'
            $graphics.DrawImage($photo, 0, 0, $bitmap.Width, $bitmap.Height)
        } finally { $graphics.Dispose() }
        $folder = [IO.Directory]::CreateDirectory((Join-Path $PSScriptRoot '../.local-wallpaper')).FullName
        $temp = Join-Path $folder ([guid]::NewGuid().ToString() + '.jpg')
        $bitmap.Save($temp, [Drawing.Imaging.ImageFormat]::Jpeg)
        Move-Item -Force -LiteralPath $temp -Destination (Join-Path $folder 'photo.jpg')
    } finally { $bitmap.Dispose() }
} finally { $photo.Dispose() }
if ($PrepareOnly) { return }
foreach ($task in 'package','install:tv','launch:tv') {
    & npm.cmd run $task
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
