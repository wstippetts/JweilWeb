<#
.SYNOPSIS
  Rewrites the shared page chrome (header, footer, bottom bar, CTA band, form) in every project .html page.
.DESCRIPTION
  Each page holds marker pairs such as <!-- chrome:header:start --> ... <!-- chrome:header:end -->.
  This script replaces what sits between a pair with the matching file from tools/templates/.
  Tokens: {{root}} relative prefix ("", "../", "../../"; "/" for 404.html), {{home}} link to the home page,
  {{hero}} " site-header--hero" on the home page only, {{cur:PATH}} aria-current for the nav link to PATH.
  Safe to run repeatedly; files are only written when their content changes.
.PARAMETER File
  Optional. Only process this one page (path relative to the project root or absolute).
.PARAMETER Check
  Report which pages are out of date without writing. Exit code 1 if any are.
#>
[CmdletBinding()]
param([string]$File, [switch]$Check)

$ErrorActionPreference = 'Stop'
$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$tplDir = Join-Path $PSScriptRoot 'templates'
$utf8 = New-Object System.Text.UTF8Encoding($false)

# marker name -> template file
$map = [ordered]@{
  'header'    = 'header.html'
  'footer'    = 'footer.html'
  'bottombar' = 'bottom-bar.html'
  'cta'       = 'cta-band.html'
  'form'      = 'form.html'
}
$tpl = @{}
foreach ($k in $map.Keys) {
  $tpl[$k] = ([IO.File]::ReadAllText((Join-Path $tplDir $map[$k]), $utf8) -replace "`r`n", "`n").TrimEnd("`n")
}

$skipDirs = @('tools', 'docs', 'assets', '.git', '.claude', 'node_modules', 'fonts')

if ($File) {
  $p = if ([IO.Path]::IsPathRooted($File)) { $File } else { Join-Path $projectRoot $File }
  $pages = @(Get-Item -LiteralPath $p)
} else {
  $pages = Get-ChildItem -Path $projectRoot -Recurse -Filter '*.html' -File | Where-Object {
    $rel = $_.FullName.Substring($projectRoot.Length).TrimStart('\', '/') -replace '\\', '/'
    $top = $rel.Split('/')[0]
    -not (($rel.Contains('/')) -and ($skipDirs -contains $top))
  }
}

function Get-Render([string]$template, [string]$rel) {
  # $rel: project-relative path with forward slashes, e.g. products/dry-goods/index.html
  if ($rel -eq '404.html') { $root = '/'; $homeHref = '/' }
  else {
    $depth = ($rel.Split('/').Length - 1)
    $root = '../' * $depth
    $homeHref = if ($depth -eq 0) { './' } else { $root }
  }
  $pagePath = $rel
  if ($pagePath -eq 'index.html') { $pagePath = '' }
  elseif ($pagePath.EndsWith('/index.html')) { $pagePath = $pagePath.Substring(0, $pagePath.Length - 10) }

  $out = $template.Replace('{{root}}', $root).Replace('{{home}}', $homeHref)
  $out = $out.Replace('{{hero}}', $(if ($rel -eq 'index.html') { ' site-header--hero' } else { '' }))
  $out = [regex]::Replace($out, '\{\{cur:([^}]*)\}\}', {
    param($m)
    $key = $m.Groups[1].Value
    if ($pagePath -eq $key) { ' aria-current="page"' }
    elseif ($key.EndsWith('/') -and $key.Length -gt 0 -and $pagePath.StartsWith($key)) { ' aria-current="true"' }
    else { '' }
  })
  return $out
}

$changed = 0; $total = 0
foreach ($f in $pages) {
  $rel = $f.FullName.Substring($projectRoot.Length).TrimStart('\', '/') -replace '\\', '/'
  $orig = [IO.File]::ReadAllText($f.FullName, $utf8)
  $eol = if ($orig.Contains("`r`n")) { "`r`n" } else { "`n" }
  $text = $orig -replace "`r`n", "`n"
  $touched = @()
  foreach ($k in $map.Keys) {
    $s = "<!-- chrome:${k}:start -->"; $e = "<!-- chrome:${k}:end -->"
    $i = $text.IndexOf($s); if ($i -lt 0) { continue }
    $j = $text.IndexOf($e, $i); if ($j -lt 0) { Write-Warning "$rel : missing $e"; continue }
    $body = Get-Render $tpl[$k] $rel
    $text = $text.Substring(0, $i + $s.Length) + "`n" + $body + "`n" + $text.Substring($j)
    $touched += $k
  }
  $total++
  if ($touched.Count -eq 0) { Write-Host ("no markers   {0}" -f $rel); continue }
  $new = if ($eol -eq "`r`n") { $text -replace "`n", "`r`n" } else { $text }
  if ($new -ne $orig) {
    $changed++
    if ($Check) { Write-Host ("OUT OF DATE  {0}" -f $rel) }
    else { [IO.File]::WriteAllText($f.FullName, $new, $utf8); Write-Host ("updated      {0}  [{1}]" -f $rel, ($touched -join ',')) }
  } else { Write-Host ("unchanged    {0}" -f $rel) }
}
Write-Host ("{0} page(s) checked, {1} {2}." -f $total, $changed, $(if ($Check) { 'out of date' } else { 'updated' }))
if ($Check -and $changed -gt 0) { exit 1 }
