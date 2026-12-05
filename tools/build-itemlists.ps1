# Builds the "Item list" section on each products/<slug>/index.html from tools/itemlists.txt.
# Replaces everything from <section ... id="item-list"> to its closing </section>. Re-run any time the list changes.
$root = Split-Path -Parent $PSScriptRoot
$src  = Join-Path $PSScriptRoot 'itemlists.txt'
$utf8 = New-Object System.Text.UTF8Encoding($false)

function Esc([string]$s) { $s.Replace('&','&amp;').Replace('<','&lt;').Replace('>','&gt;') }

$data = [ordered]@{}; $cat = $null; $grp = $null
foreach ($line in [IO.File]::ReadAllLines($src, $utf8)) {
  $t = $line.Trim()
  if ($t -eq '' -or $t.StartsWith('#') -and -not ($t.StartsWith('## ') -or $t.StartsWith('# '))) { continue }
  if ($t.StartsWith('## ')) { $cat = $t.Substring(3).Trim(); $data[$cat] = [ordered]@{}; continue }
  if ($t.StartsWith('# '))  {
    $name = $t.Substring(2).Trim()
    if ($null -eq $cat) { continue }   # file header comments
    $grp = $name; $data[$cat][$grp] = New-Object System.Collections.ArrayList; continue
  }
  if ($null -eq $grp) { continue }
  foreach ($i in $t.Split(';')) { $i = $i.Trim(); if ($i) { [void]$data[$cat][$grp].Add($i) } }
}

$total = 0
foreach ($slug in $data.Keys) {
  $file = Join-Path $root "products\$slug\index.html"
  $html = [IO.File]::ReadAllText($file, $utf8)
  $m = [regex]::Match($html, '(?s)<section class="section" id="item-list">.*?</section>')
  if (-not $m.Success) { Write-Warning "no item-list section in $slug"; continue }
  $groups = $data[$slug]
  $n = 0; foreach ($g in $groups.Keys) { $n += $groups[$g].Count }
  $total += $n
  $sb = New-Object System.Text.StringBuilder
  [void]$sb.AppendLine('<section class="section" id="item-list">')
  [void]$sb.AppendLine('  <div class="container">')
  [void]$sb.AppendLine('    <h2>Item list</h2>')
  [void]$sb.AppendLine('    <p>These are the kinds of items we carry in this category. Selection changes, so ask us what is on hand today or request our current list.</p>')
  [void]$sb.AppendLine('    <div class="item-list">')
  if ($n -ge 60) {
    [void]$sb.AppendLine('      <div class="item-filter">')
    [void]$sb.AppendLine('        <label for="item-filter">Filter this list</label>')
    [void]$sb.AppendLine('        <div class="item-filter-row">')
    [void]$sb.AppendLine('          <input class="item-filter-input" id="item-filter" type="search" autocomplete="off">')
    [void]$sb.AppendLine('          <button class="btn btn--primary btn--small item-filter-clear" type="button" hidden>Clear filter</button>')
    [void]$sb.AppendLine('        </div>')
    [void]$sb.AppendLine('        <p class="item-filter-status" role="status" aria-live="polite"></p>')
    [void]$sb.AppendLine('      </div>')
  }
  $first = $true
  foreach ($g in $groups.Keys) {
    $open = if ($first) { ' open' } else { '' }; $first = $false
    $ge = Esc $g
    [void]$sb.AppendLine("      <details class=`"item-group`"$open>")
    [void]$sb.AppendLine("        <summary><h3 class=`"item-group-title`">$ge</h3></summary>")
    [void]$sb.AppendLine("        <div class=`"table-wrap`" tabindex=`"0`" role=`"region`" aria-label=`"$ge`">")
    [void]$sb.AppendLine('          <table class="table">')
    [void]$sb.AppendLine("            <caption class=`"sr-only`">$ge</caption>")
    [void]$sb.AppendLine('            <thead><tr><th scope="col">Item</th></tr></thead>')
    [void]$sb.AppendLine('            <tbody>')
    foreach ($i in $groups[$g]) { [void]$sb.AppendLine("              <tr><th scope=`"row`">$(Esc $i)</th></tr>") }
    [void]$sb.AppendLine('            </tbody>')
    [void]$sb.AppendLine('          </table>')
    [void]$sb.AppendLine('        </div>')
    [void]$sb.AppendLine('      </details>')
  }
  [void]$sb.AppendLine('    </div>')
  [void]$sb.AppendLine('    <div class="btn-row">')
  [void]$sb.AppendLine('      <a class="btn btn--accent" href="../../become-a-customer/">Become a customer</a>')
  [void]$sb.AppendLine('      <a class="btn btn--ghost-dark" href="tel:+12083770590">Call (208) 377-0590</a>')
  [void]$sb.AppendLine('      <a class="btn btn--ghost-dark" href="mailto:leads@jweil.com">Email leads@jweil.com</a>')
  [void]$sb.AppendLine('    </div>')
  [void]$sb.AppendLine('  </div>')
  [void]$sb.Append('</section>')
  $out = $html.Substring(0, $m.Index) + $sb.ToString().Replace("`r`n","`n") + $html.Substring($m.Index + $m.Length)
  [IO.File]::WriteAllText($file, $out, $utf8)
  "$slug : $($groups.Count) groups, $n names"
}
