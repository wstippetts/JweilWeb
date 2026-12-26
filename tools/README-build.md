# Build notes: page system

Static site, no build step except two PowerShell helpers. `tools/` and `docs/` are blocked by `.htaccess` and are not deployed.

Run the scripts from the project root. If script execution is disabled on the machine:

    powershell -NoProfile -ExecutionPolicy Bypass -File tools\sync-chrome.ps1

## Content rules (read first)

- Only state facts the owner confirmed: Boise HQ 5907 W Clinton St, Boise, ID 83704; (208) 377-0590; leads@jweil.com; Mon-Fri 8:00 AM to 4:30 PM (from a listing, still to confirm); founded 1897; customers are restaurants, schools, healthcare and senior living, day cares; Idaho and Oregon; towns Baker City, Ontario, Adrian (OR) and Boise/Treasure Valley, McCall, Cascade, Emmett, Mountain Home, Murphy, Twin Falls, Burley (ID).
- Do not invent or imply: truck, route or fleet counts, public sales, awards, certifications, minimum orders, delivery days or cutoffs, prices, stock, credit terms, response times.
- No vendors, suppliers, brand names or co-ops, and no membership or affiliation claims of any kind.
- No other companies by name. No AI or tool attribution anywhere (comments, meta, credits).
- Anything not confirmed stays generic ("delivered from Boise", "call us").

## Conventions

- Every page is `<dir>/index.html`. Internal links use directory URLs (`products/frozen/`), never `index.html`.
- Relative paths only, computed from page depth (`../../css/main.css` on `/products/frozen/`). No root-absolute paths, except `404.html`, which is served at any depth and uses `/`-absolute paths (the sync script does that automatically). Canonical, `og:url` and JSON-LD URLs are absolute `https://jweil.com/...` with a trailing slash.
- Strict CSP: no inline `<script>`, no `<style>`, no `style=""`, no third-party hosts or fonts. JSON-LD (`type="application/ld+json"`) is allowed. Do not add new JS or CSS files; extend `css/main.css` and `js/main.js`.
- One `<h1>` per page (in `.page-hero`), then `h2`, `h3` in order with no skipped levels.
- Informative images need real `alt`; decorative images `alt=""`. Give `<img>` explicit `width` and `height`; add `loading="lazy"` below the fold.
- Icons come from `assets/icons.svg`: `<svg class="card-icon" aria-hidden="true" focusable="false"><use href="{{relative}}assets/icons.svg#i-frozen"/></svg>`. Available: i-restaurant, i-school, i-health, i-home, i-daycare, i-dry, i-frozen, i-fridge, i-produce, i-meat, i-drink, i-globe, i-paper, i-phone, i-mail, i-pin, i-clock, i-check, i-doc. Use `class="icon"` for small inline icons, `card-icon` for card icons.
- Link text is descriptive ("frozen foods for restaurants"), not "click here".
- Unique `<title>` (50-60 chars) and `<meta name="description">` (140-155 chars) per page; keep `og:title`, `og:description`, `og:url` and canonical in step.
- Mark unfinished pages with `<!-- stub -->` inside `<main>`; remove it when the page is real.
- A visual reference of every component is `tools/templates/styleguide.html` (open it through a local server; it is not shipped).

## Shared chrome and the sync script

Shared HTML lives in `tools/templates/`:

| Marker pair | Template | Content |
|---|---|---|
| `chrome:header` | `header.html` | header, nav with Products and Who We Serve submenus, phone, Become a Customer button |
| `chrome:footer` | `footer.html` | 4-column footer and legal row |
| `chrome:bottombar` | `bottom-bar.html` | phone-only fixed Call / Become a Customer bar (hidden above 700 px) |
| `chrome:cta` | `cta-band.html` | closing "Ready to open an account?" band |
| `chrome:form` | `form.html` | the contact form (used on `become-a-customer/`) |

Each page contains the pair, for example:

    <!-- chrome:header:start -->
    <!-- chrome:header:end -->

`tools/sync-chrome.ps1` rewrites everything between each pair, for every `.html` page in the project except `tools/`, `docs/`, `assets/`, `fonts/`. It is idempotent and only writes files that change.

- `{{root}}`: relative prefix from the page depth (`""`, `../`, `../../`). For `404.html` it is `/`.
- `{{home}}`: link to the home page (`./`, `../`, `/`).
- `{{hero}}`: adds `site-header--hero` on the home page only.
- `{{cur:products/frozen/}}`: becomes `aria-current="page"` on that page, `aria-current="true"` on ancestors (Products stays highlighted on every product page).
- Options: `-File products/frozen/index.html` (one page), `-Check` (report only, exit 1 if out of date).

Never edit text between markers by hand; edit the template and re-run the script. Run it after any template change. To give a page its own closing block instead of the shared CTA band, delete the `chrome:cta` markers on that page and write your own.

## Adding a page

    powershell -NoProfile -ExecutionPolicy Bypass -File tools\new-page.ps1 `
      -Slug who-we-serve/schools -Title "School Food Distributor in Idaho and Oregon | J Weil" `
      -H1 "Food distribution for schools" -Description "..." -Label "Schools"

It creates `<slug>/index.html` with head, canonical, OG tags, favicons, skip link, chrome markers, breadcrumb, hero with H1, a `<!-- stub -->` block, and a filled-in BreadcrumbList. Ancestors in the breadcrumb are the title-cased directory names ("Who We Serve"). Then:

1. Replace the stub `<section>` in `<main>`; keep the `page-hero` section.
2. Add the URL to `sitemap.xml` (absolute, trailing slash).
3. If it needs a nav entry, add it to `tools/templates/header.html` and `footer.html` and re-run `sync-chrome.ps1`.

## Page skeleton (what the scaffold produces)

    <main id="main">
    <section class="page-hero" aria-labelledby="page-title">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb"><ol>
          <li><a href="../../">Home</a></li>
          <li><a href="../">Products</a></li>
          <li aria-current="page">Frozen</li>
        </ol></nav>
        <h1 id="page-title">Frozen foods</h1>
        <p class="lead">One sentence.</p>
        <!-- optional: <div class="btn-row"><a class="btn btn--accent btn--lg" href="...">...</a></div> -->
      </div>
    </section>
    ... content sections ...
    <!-- chrome:cta:start --><!-- chrome:cta:end -->
    </main>

Optional hero image: add `<img class="page-hero-img" src="..." width=".." height=".." alt="">` as the first child of `.page-hero` and the class `page-hero--image`.

Content sections alternate `<section class="section">`, `<section class="section section--tint">`, `<section class="section section--navy">`. Section header: `<header class="section-head"><p class="eyebrow">Label</p><h2>Heading</h2><p class="section-lead">Intro</p></header>`. Prose blocks: `<div class="prose">`. Animate-on-scroll (optional): add `reveal` to a block.

## Component reference

- Cards (whole card clickable, one link per card, the link is the `h3`):

      <ul class="card-grid card-grid--3">      <!-- or --4; default is 2 columns -->
        <li class="card card--link">
          <svg class="card-icon" aria-hidden="true" focusable="false"><use href="../../assets/icons.svg#i-school"/></svg>
          <h3><a href="../schools/">Schools</a></h3>
          <p>Short sentence.</p>
          <span class="card-more" aria-hidden="true">School supply</span>
        </li>
      </ul>

  Category tile variant: `<li class="product product--link"><div class="product-art" aria-hidden="true"><svg focusable="false"><use href="...#i-frozen"/></svg></div><h3><a href="...">Frozen</a></h3><p>Scope.</p></li>`.
- Split: `<div class="split"><div class="prose">...</div><figure class="split-media"><img ...><figcaption>...</figcaption></figure></div>`; add `split--reverse` to put the media first on wide screens.
- Feature list: `<ul class="feature-list"><li><strong>Title</strong><span>Support line.</span></li></ul>`.
- Steps: `<ol class="steps"><li><h3>Step</h3><p>Text.</p></li></ol>` (numbers are automatic; use three or fewer for a clean row).
- FAQ / accordion (native details, caret icon):

      <div class="faq">
        <details><summary>Question?</summary><div class="faq-body"><p>First sentence answers it.</p></div></details>
      </div>

- Callout: `<div class="callout"><span class="callout-title">Title</span><p>Text.</p></div>` (`callout--accent` for red edge). Badge: `<span class="badge">Since 1897</span>`. Tags: `<ul class="tag-list"><li>Boise</li><li><a href="...">Linked</a></li></ul>`.
- Tables: wrap in `<div class="table-wrap" tabindex="0" role="region" aria-label="..."><table class="table">` with `<caption>`, `<th scope="col">`, and `<th scope="row">` for the first cell of each row. Add `table--stack` and `data-label="Pack"` on `td`s to stack rows on phones.
- Item list (category drill-down). Group heading is an `h3` inside `summary`; keep group tables to three columns Item / Description / Pack. The filter UI is hidden without JS and is wired by `js/main.js` automatically; include it only when a page has about 60 or more items:

      <h2>Item list</h2>
      <div class="item-list">
        <div class="item-filter">
          <label for="item-filter">Filter this list</label>
          <div class="item-filter-row">
            <input class="item-filter-input" id="item-filter" type="search" autocomplete="off">
            <button class="btn btn--primary btn--small item-filter-clear" type="button" hidden>Clear filter</button>
          </div>
          <p class="item-filter-status" role="status" aria-live="polite"></p>
        </div>
        <details class="item-group" open>
          <summary><h3 class="item-group-title">Group</h3><span class="item-count">12 items</span></summary>
          <div class="table-wrap" tabindex="0" role="region" aria-label="Group items">
            <table class="table table--stack">
              <caption class="sr-only">Group items</caption>
              <thead><tr><th scope="col">Item</th><th scope="col">Description</th><th scope="col">Pack</th></tr></thead>
              <tbody><tr><th scope="row">Name</th><td data-label="Description">...</td><td data-label="Pack">...</td></tr></tbody>
            </table>
          </div>
        </details>
      </div>

  Only list items and fields the owner supplied. No prices, no brand names.
- CTA band: use the `chrome:cta` marker.
- Buttons: `btn btn--accent` (blue), `btn--primary`, `btn--ghost` (on navy), `btn--ghost-dark` (on white), sizes `btn--lg`, `btn--small`. Wrap in `<div class="btn-row">`.

## Section skeletons by page type

Category (`products/<slug>/`): hero; intro `.prose` (what the range covers, in generic terms); optional jump nav; `item-list` if items exist; "Who buys this" card grid linking 2-3 segment pages; "Also in the line" tag-list linking sibling categories; CTA band.

    <section class="section"><div class="container">
      <div class="prose"><h2>What this range covers</h2><p>...</p></div>
    </div></section>
    <section class="section section--tint"><div class="container">
      <header class="section-head"><h2>Who buys this</h2></header>
      <ul class="card-grid card-grid--3"> ...card--link to ../../who-we-serve/restaurants/ etc... </ul>
    </div></section>
    <section class="section"><div class="container">
      <h2>Also in the line</h2>
      <ul class="tag-list"><li><a href="../dry-goods/">Dry goods</a></li> ...</ul>
    </div></section>

Segment (`who-we-serve/<slug>/`): hero; "What [segment] need" `card-grid` (benefit cards, plain `.card`); "What we supply" card-grid linking 4-6 categories; split with how we work (generic, call us); 3-4 item `.faq`; CTA band with segment wording (own CTA block, markers removed).

Service (`service-area/`): hero; split with intro text and the SVG map (copy the `<figure class="area-map">` block from `index.html`, it needs `.map` styles already in `main.css`); `town-groups` with `town-chips` (Idaho, Oregon); callout "Don't see your town? Call us"; address/hours info card; CTA band. Do not add a delivery-days table or cutoffs unless the owner supplies them. No per-town pages.

About (`about/`): hero; split (story text + building photo `assets/img/hero-1280.jpg` or `hero-800.webp`, with alt); feature-list of confirmed facts only; CTA band. Stats only if confirmed.

FAQ (`faq/`): hero; jump links (`<ul class="tag-list"><li><a href="#accounts">Accounts</a></li>...`); per group `<section class="section" id="accounts"><div class="container"><h2>Accounts</h2><div class="faq">...</div></div></section>`; CTA band. 10 to 15 questions maximum, answers only from confirmed facts.

Apply (`become-a-customer/`): hero; `.steps` (what to expect, no promised timelines); `.contact-grid` with the form (`chrome:form` marker, already on the page) and the info card plus map embed; `.faq` of 3 account questions. Do not collect SSN, bank numbers or tax IDs in the form. The form keeps ids `contact-form`, `form-error`, `form-status` (the JS depends on them); it reads `data-token-url` and `data-thank-you-url` from the `<form>`, which the sync script fills with relative paths. `contact.php` redirects failures to `/become-a-customer/?error=1` and successes to `/thank-you.html`.

## JSON-LD patterns

BreadcrumbList (generated by `new-page.ps1`; must match the visible breadcrumb):

    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://jweil.com/" },
        { "@type": "ListItem", "position": 2, "name": "Products", "item": "https://jweil.com/products/" },
        { "@type": "ListItem", "position": 3, "name": "Frozen", "item": "https://jweil.com/products/frozen/" }
      ]
    }
    </script>

FAQPage (optional; only if every question and answer is visible on the page). Combine with the breadcrumb in one `@graph`, or use a second `<script>` block:

    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        { "@type": "Question", "name": "Question text?",
          "acceptedAnswer": { "@type": "Answer", "text": "Answer text, plain text only." } }
      ]
    }
    </script>

Other types: `AboutPage` on About, `ContactPage` on Become a Customer, `WebPage` with `"provider": { "@id": "https://jweil.com/#localbusiness" }` on segment pages. Never add Product, Offer, Review or rating markup. The home page already carries WebSite, Organization and LocalBusiness.

## Local preview

Any static server works. Preview must work both at the domain root and under a subfolder (`/JweilWeb/`), which is why paths are relative. `.js-reveal .reveal` content stays invisible until scrolled into view, so force `is-visible` or use reduced motion when screenshotting.

## Other files

- `sitemap.xml`: add every new indexable page. `thank-you.html` and `404.html` are `noindex` and not listed.
- `llms.txt`: plain-language summary of the business and page index for AI assistants (llmstxt.org format). Update it with any new page, or any change to contact details, hours, service area, customer types or product categories.
- `.htaccess`: serves `index.html` for directories, 301s `/index.html` to the directory URL, denies `/tools/`, `/docs/` and `*.ps1`; CSP unchanged.
- `assets/icons.svg`, `css/main.css`, `js/main.js` are cached for a year: add `?v=N` to the link/script URLs (in `page.html`, `index.html` and the other pages) when changing them in production.
