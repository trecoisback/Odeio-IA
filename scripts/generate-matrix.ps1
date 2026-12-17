$Root = Split-Path -Parent $PSScriptRoot
$Catalog = Join-Path $Root "docs\visual-catalog.md"
$Matrix = Join-Path $Root "docs\parity-matrix.csv"

if (-not (Test-Path $Catalog)) { throw "Missing visual catalog" }
if (-not (Test-Path $Matrix)) { throw "Missing parity matrix" }

$Rows = Import-Csv $Matrix
$Counts = $Rows | Group-Object Status | Sort-Object Name

$Output = @(
  "# Generated parity summary",
  "",
  "Source: docs/parity-matrix.csv",
  ""
) 
$Output += $Counts | ForEach-Object { "- $($_.Name): $($_.Count)" }
$Output | Set-Content (Join-Path $Root "docs\parity-summary.md") -Encoding utf8
