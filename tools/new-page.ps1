<#
.SYNOPSIS
  Scaffolds a new page from tools/templates/page.html at <Slug>/index.html and syncs the chrome.
.EXAMPLE
  .\tools\new-page.ps1 -Slug products/dry-goods -Title "Dry Goods | J Weil Foodservice" -H1 "Dry goods" -Description "..." -Label "Dry Goods"
.PARAMETER Slug         Directory path without leading/trailing slash, e.g. who-we-serve/c-stores (depth is computed from it).
.PARAMETER Title        Browser title (about 50-60 characters).
.PARAMETER H1           Page heading.
.PARAMETER Description  Meta description (about 140-155 characters); also used as the stub lead paragraph.
.PARAMETER Label        Breadcrumb label for this page (defaults to H1).
.PARAMETER Force        Overwrite an existing page.
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory)][string]$Slug,
  [Parameter(Mandatory)][string]$Title,
  [Parameter(Mandatory)][string]$H1,
  [Parameter(Mandatory)][string]$Description,
  [string]$Label,
  [switch]$Force
)
$ErrorActionPreference = 'Stop'
$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$utf8 = New-Object System.Text.UTF8Encoding($false)
$Slug = $Slug.Trim('/', '\')
if (-not $Label) { $Label = $H1 }
$segs = $Slug.Split('/')
$root = '../' * $segs.Length

function HtmlEsc([string]$s) { $s.Replace('&', '&amp;').Replace('<', '&lt;').Replace('>', '&gt;').Replace('"', '&quot;') }
function JsonEsc([string]$s) { $s.Replace('\', '\\').Replace('"', '\"') }

# Trail: Home, each ancestor (label = title-cased directory name), this page.
$trail = @(@{ name = 'Home'; url = 'https://jweil.com/'; href = $root })
for ($n = 1; $n -lt $segs.Length; $n++) {
  $anc = ($segs[0..($n - 1)] -join '/')
  $name = (Get-Culture).TextInfo.ToTitleCase($segs[$n - 1].Replace('-', ' '))
  $trail += @{ name = $name; url = "https://jweil.com/$anc/"; href = ('../' * ($segs.Length - $n)) }
}

$li = ($trail | ForEach-Object { "      <li><a href=`"$($_.href)`">$(HtmlEsc $_.name)</a></li>" }) -join "`n"
$li += "`n      <li aria-current=`"page`">$(HtmlEsc $Label)</li>"
$crumb = "    <nav class=`"breadcrumb`" aria-label=`"Breadcrumb`">`n    <ol>`n$li`n    </ol>`n    </nav>"

$items = @(); $pos = 1
foreach ($t in $trail) { $items += "    { `"@type`": `"ListItem`", `"position`": $pos, `"name`": `"$(JsonEsc $t.name)`", `"item`": `"$($t.url)`" }"; $pos++ }
$items += "    { `"@type`": `"ListItem`", `"position`": $pos, `"name`": `"$(JsonEsc $Label)`", `"item`": `"https://jweil.com/$Slug/`" }"
$json = "{`n  `"@context`": `"https://schema.org`",`n  `"@type`": `"BreadcrumbList`",`n  `"itemListElement`": [`n$($items -join ",`n")`n  ]`n}"

$dir = Join-Path $projectRoot $Slug
$out = Join-Path $dir 'index.html'
if ((Test-Path $out) -and -not $Force) { throw "$out already exists (use -Force)." }
New-Item -ItemType Directory -Force -Path $dir | Out-Null

$html = ([IO.File]::ReadAllText((Join-Path $PSScriptRoot 'templates/page.html'), $utf8) -replace "`r`n", "`n")
$html = $html.Replace('{{title}}', (HtmlEsc $Title)).Replace('{{description}}', (HtmlEsc $Description)).Replace('{{h1}}', (HtmlEsc $H1))
$html = $html.Replace('{{path}}', "$Slug/").Replace('{{root}}', $root).Replace('{{breadcrumb}}', $crumb).Replace('{{jsonld}}', $json)
[IO.File]::WriteAllText($out, $html, $utf8)
& (Join-Path $PSScriptRoot 'sync-chrome.ps1') -File "$Slug/index.html"
Write-Host "Created $Slug/index.html"
