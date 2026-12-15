# Windows bootstrap for dsh-pojia-plugin: download -> SHA256 -> install via official CLI.
# Never applies patches, never restarts DSH. PowerShell 5.1 / 7 compatible.
param(
  [string]$Profile = 'desktop',
  [string]$DshCli,
  [string]$Archive,
  [string]$Sha256,
  [switch]$DryRun,
  [string]$WorkDir
)

$ErrorActionPreference = 'Stop'
$Version = '1.0.0'
$Repo = 'bierlan/dsh-pojia-plugin'
$Base = "https://github.com/$Repo/releases/download/v$Version"
$ArchiveName = "dsh-pojia-plugin-$Version.tgz"

if (-not $DshCli) {
  $cmd = Get-Command dsh -ErrorAction SilentlyContinue
  if ($cmd) { $DshCli = $cmd.Source }
}
if (-not $DshCli -or -not (Test-Path -LiteralPath $DshCli)) {
  throw 'DSH CLI not found. Install DSH first or pass -DshCli with its full path.'
}

if (-not $WorkDir) { $WorkDir = Join-Path $env:TEMP ("pojia-install-" + [guid]::NewGuid().ToString('N')) }
New-Item -ItemType Directory -Force -Path $WorkDir | Out-Null
$dest = Join-Path $WorkDir $ArchiveName

if ($Archive) {
  Copy-Item -LiteralPath $Archive -Destination $dest -Force
  Write-Host "Using local archive: $Archive"
} else {
  Write-Host "Downloading $Base/$ArchiveName ..."
  Invoke-WebRequest -UseBasicParsing -TimeoutSec 120 -Uri "$Base/$ArchiveName" -OutFile $dest
  Invoke-WebRequest -UseBasicParsing -TimeoutSec 60 -Uri "$Base/SHA256SUMS.txt" -OutFile (Join-Path $WorkDir 'SHA256SUMS.txt')
}

$actual = (Get-FileHash -LiteralPath $dest -Algorithm SHA256).Hash.ToLowerInvariant()
if ($Sha256) {
  if ($actual -ne $Sha256.ToLowerInvariant()) { throw "SHA256 mismatch: $actual" }
} else {
  $sums = Join-Path $WorkDir 'SHA256SUMS.txt'
  if (-not (Test-Path -LiteralPath $sums)) { throw 'No SHA256SUMS and no -Sha256; refusing unverified archive.' }
  $expected = ((Get-Content -LiteralPath $sums | Where-Object { $_ -match $ArchiveName }) -split '\s+')[0].ToLowerInvariant()
  if ($actual -ne $expected) { throw "SHA256 mismatch: $actual (expected $expected)" }
}
Write-Host "SHA256 verified: $dest"

if ($DryRun) {
  Write-Host 'Dry-run OK. Prerequisites, download and checksum passed.'
  Write-Host 'Nothing installed. No DSH restart performed.'
  exit 0
}

Write-Host "Installing with profile '$Profile' ..."
& $DshCli plugin --profile $Profile add $dest
if ($LASTEXITCODE -ne 0) { throw "dsh plugin add failed with exit $LASTEXITCODE" }
Write-Host "Installed dsh-pojia-plugin $Version into profile '$Profile'."
Write-Host "Fully quit and reopen DSH, then select 'Pojia mode' in a NEW session."
