# J. Weil Foodservice – Build Plan (draft for approval)

Status: **awaiting Scott's approval**. Nothing gets built until this plan is approved.

## 1. Platform & hosting

| Item | Plan |
|---|---|
| Build | Hand-built static site: semantic HTML, one CSS file, small vanilla JS, no frameworks or CMS |
| Form handler | One small PHP script (`contact.php`). DirectAdmin shared hosting runs PHP |
| Host | Existing account on ny201.whpservers.com (DirectAdmin). Files go in `public_html` |
| SSL | Let's Encrypt from DirectAdmin, with HTTP→HTTPS and www→non-www redirects (canonical: `https://jweil.com`) |
| Staging | `staging.jweil.com` subdomain, password-protected and marked `noindex`, for review before launch |
| Source control | Git, pushed to private GitHub `wstippetts/JweilWeb` and copied to the NAS |

**Why not WordPress:** a brochure page doesn't need a CMS. A static site has nothing to patch, no plugins and no admin login to attack. It loads fast, which helps SEO, and costs nothing to maintain. If the client later wants to edit content themselves, it can be moved to a CMS then.

## 2. Site map

Single brochure page with anchor-linked sections:

1. **Hero**: the building photo, full-bleed. Headline, one-line value statement, and "Become a Customer" and "Call Us" buttons
2. **Who We Serve**: restaurants, schools, healthcare, hospitality, catering and other operators *(confirm)*
3. **What We Carry**: broadline categories as image cards: dry goods, frozen, refrigerated and dairy, produce, meat and seafood, paper and disposables, janitorial, smallwares *(confirm)*
4. **Why J. Weil**: local ownership, reliable delivery, personal service, with placeholder stat counters *(numbers to be supplied)*
5. **Service Area**: Boise and Treasure Valley map, plus a list of towns served *(confirm)*
6. **About**: company story and heritage *(placeholder until the client supplies it)*
7. **Contact**: form, address, phone, hours and an embedded map

Supporting pages: `/privacy`, `/accessibility`, `/thank-you`, and a custom `404`.

> **SEO note:** one page can rank for "foodservice distributor Boise," but separate pages rank better for each category and town. The section layout is built so each section can become its own page later without a redesign.

## 3. Immersive UI/UX

- Full-screen hero with a slow zoom on the building photo and a blue gradient overlay, so white text stays readable
- Sticky header that shrinks on scroll, with active-section highlighting and a mobile menu
- Sections that fade and slide in as you scroll, and stat counters that count up when they come into view
- Category cards with hover and focus lift, and subtle parallax on section backgrounds
- A "delivery route" line that draws itself across the Service Area map on scroll
- Click-to-call on mobile, and a "Become a Customer" button reachable from every section
- **All motion turns off for visitors who set "reduce motion" in their system settings.** No animation libraries; the whole page targets under 1 MB with images.

## 4. Design direction

- **Colors:** blue and white. Exact blues to be confirmed from logo research, all checked for at least 4.5:1 text contrast
- **Typography:** two families at most, both self-hosted rather than loaded from Google, which helps privacy and speed. A strong sans-serif for headings and a readable sans-serif for body text at 16 px or larger
- **Logo:** text placeholder "J. WEIL & CO." styled like the building signage, until real logo files arrive
- **Photos:** the 2 building photos, resized, converted to WebP/AVIF, with **location and camera data stripped**. Category images are stubbed with labeled placeholders until licensed stock or client photos are chosen

## 5. Contact form → leads@jweil.com

- Fields: name, business name, email, phone, city, business type and message
- Spam protection: a hidden honeypot field, a minimum-fill-time check, rate limiting per IP and server-side validation (no CAPTCHA, so there's no third-party script)
- Delivery: sent **from** an address on the domain (e.g. `website@jweil.com`) **to** `leads@jweil.com`, with Reply-To set to the visitor
- Success goes to `/thank-you`. On error, the visitor sees the phone number and email address as a fallback
- **Deliverability:** a forwarder can receive but can't send. For reliable delivery, the site should send through an authenticated mailbox, and the domain needs SPF, DKIM and DMARC records. See decision 4

## 6. SEO pack

- Unique title and meta description, a single H1 and a logical heading order
- schema.org JSON-LD: `Organization` + `LocalBusiness`, with address, phone, hours, area served and geo coordinates
- Open Graph and X card tags with a share image
- `sitemap.xml`, `robots.txt`, canonical tags and descriptive alt text
- Target terms: *foodservice distributor Boise*, *wholesale food distributor Idaho*, *restaurant food supplier Treasure Valley*, *broadline distributor Boise ID*
- Name, address and phone written identically everywhere, matching the Google Business Profile
- Google Search Console verification and sitemap submission at launch

## 7. Security & operations

- `.htaccess`: force HTTPS, HSTS (turned on after SSL is confirmed), CSP, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, frame-ancestors, plus directory listing off and caching and compression
- No secrets in the repository. SMTP credentials, if used, go in a config file outside `public_html`
- Backups: the Git, GitHub and NAS copies of the code, plus DirectAdmin's scheduled backups of the hosting account
- Uptime and SSL-expiry monitoring, with alerts to DCS
- MFA on the DirectAdmin and registrar logins

## 8. Delivery phases

| Phase | Output | Your check |
|---|---|---|
| 1 | Design direction: colors, type, and a hero mockup in the browser | Approve look and feel |
| 2 | Full page with draft copy, stub logo and images, and the form | Review on staging |
| 3 | SEO pack, legal pages, accessibility and performance testing | Approve |
| 4 | Launch: DNS/SSL check, go live, Search Console, monitoring, handoff doc | Client sign-off |

## 9. Decisions needed from you

Public research is in `research.md`. No logo or brand hex colors were found online.

1. **Display name:** "J. Weil & Co." (signage), "J Weil Foodservice" (listings), or another variant? The FMCSA record also shows the legal name as Great Western Frozen Foods, DBA J Weil Foodservice.
2. **Heritage claim:** founded **1903** ("Idaho's oldest broadline foodservice distributor") or **1947** (BBB)? If it's 1903, that's the strongest headline the site could have.
3. **Confirm details found:** phone (208) 377-0590, hours Mon–Fri 8–4:30, service area "Idaho and surrounding states" (which states?)
4. **Customers and products:** use the researched lists (restaurants, schools, hospitals, nursing homes, day cares, and the public; dairy, produce, meat, seafood, frozen, international, Schwan's) as a draft for the client to review?
5. **Form sending:** create a mailbox `website@jweil.com` in DirectAdmin for authenticated sending (recommended), or use the server's built-in mail function?
6. **Analytics:** Google Analytics 4 (needs a cookie notice), a privacy-friendly alternative, or none at launch?
7. **Staging subdomain:** OK to create `staging.jweil.com`?
8. **Launch date**, and who gives client sign-off
9. **Logo and blue shade:** ask the client for a logo file. Until then I'll use a placeholder in a deep "trust" navy with a brighter accent blue, which is easy to swap later.
