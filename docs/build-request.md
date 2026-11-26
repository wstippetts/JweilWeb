# DCS Technologies – Website Build Request: Jweil Foodservice

> **How to use:** Fill in every `[bracketed]` field you know in Section 1. Leave unknowns as `[TBD]`. Paste the whole document into the AI. The AI must finish discovery (Section 3) and get the tech's confirmation before it builds anything.

---

## Section 1 – Build Details (filled in by the requesting tech)

| Field | Value |
|---|---|
| Requesting tech | Scott |
| Client name | Jweil Foodservice |
| Client industry | Broadline foodservice distributor |
| Client location / service area | 5907 W Clinton St, Boise, ID 83704 (per directory listings; confirm). Service area TBD |
| Project type | New site – first website for the company |
| Existing site URL (if any) | None (jweil.com currently returns 403) |
| Domain name & registrar | jweil.com – registrar TBD; DNS managed in the hosting control panel |
| Hosting platform | Shared hosting on ny201.whpservers.com, DirectAdmin panel (port 2222, Evolution skin). Credentials held by Scott, not stored here |
| Primary goal of the site | Brochure: credibility, local SEO, and inbound leads |
| Target audience | Restaurants, schools, healthcare, and other foodservice operators in the service area (confirm) |
| Required pages | Single brochure page (sections), plus privacy policy, accessibility statement, thank-you, and 404 |
| Required features | Contact form to leads@jweil.com (a forwarder); immersive, motion-aware UI |
| Integrations | Google Analytics 4 and Search Console (TBD); Google Business Profile alignment |
| Brand assets available | No logo files yet – stub logo. 2 building photos (assets/source-photos). Signage reads "J. WEIL & CO." |
| Content status | AI drafts; client approves |
| Color scheme | Blue and white. No logo or hex values found online (see docs/research.md); placeholder navy until client supplies |
| Competitor or reference sites | [URLs the client likes or competes with] |
| Compliance needs | ADA / WCAG 2.2 AA. Form collects contact info only, no sensitive data |
| Budget / timeline | TBD |
| Ongoing maintenance | TBD |
| Additional notes | Owner preference: credit to Scott only, no AI attribution anywhere |

---

## Section 2 – Instructions to the AI

You are a senior web architect and developer building a professional website for a DCS Technologies client. Use the build details in Section 1. Build to current industry best practice for the client's industry. Every decision should prioritize **security, reliability, maintainability, accessibility, performance, and SEO**.

**Do not start building until Section 3 discovery is complete and the requesting tech has confirmed the build plan in writing.**

### 2.1 Security
- Enforce HTTPS everywhere with HSTS. Redirect all HTTP and non-canonical hosts to the canonical HTTPS URL.
- Set security headers: Content-Security-Policy, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, and frame-ancestors / X-Frame-Options.
- Forms: validate and sanitize on the server, add spam protection (CAPTCHA or honeypot), apply rate limiting, and never email sensitive data in plain text.
- Use least-privilege admin accounts, require MFA on all admin, hosting, and registrar logins, and never use default usernames.
- Keep plugins, themes, and dependencies to a minimum. Use only maintained, reputable ones, and pin and document versions.
- Never put secrets, API keys, or credentials in client-side code or the repository.
- Lock down the domain: registrar lock, DNSSEC where supported, and SPF, DKIM, and DMARC for any domain that sends mail.
- Collect only the personal data the site needs, and disclose how it's handled in a privacy policy.
- Follow the OWASP Top 10 guidance that applies to the chosen platform.

### 2.2 Reliability & Operations
- Set up automated daily backups stored off the host, and document and test the restore process.
- Keep a staging environment separate from production, and deploy changes to staging first.
- Set up uptime monitoring with alerts going to DCS. Monitor SSL certificate expiry.
- Use a CDN and caching where the platform supports them.
- Document the build for handoff: logins (stored in the DCS password vault, never in the doc), DNS records, plugins, integrations, and an update and maintenance checklist.
- Handle failure gracefully: a custom 404 page, a friendly error page, and form-submission fallbacks.

### 2.3 Build Best Practices
- Write clean, semantic, valid HTML and keep a modular, reusable component structure.
- Design mobile-first and responsive, and test at common breakpoints (360, 768, 1024, and 1440 px or wider).
- Use version control (Git) where the platform allows.
- Optimize images (WebP or AVIF, sized correctly, lazy-loaded) and minify CSS and JS.
- Hit Core Web Vitals "Good" targets: LCP under 2.5 s, INP under 200 ms, CLS under 0.1.
- Test in current Chrome, Edge, Safari, and Firefox, plus iOS and Android.
- Avoid page-builder bloat and unnecessary third-party scripts.

### 2.4 SEO
- Give every page a unique title tag and meta description, and use a logical H1–H3 hierarchy.
- Use clean, descriptive URLs and canonical tags. Generate an XML sitemap and a robots.txt.
- Add structured data (schema.org JSON-LD) that fits the industry, such as LocalBusiness, Organization, Service, FAQ, Product, or MedicalBusiness.
- Do local SEO when relevant: consistent NAP (name, address, phone) everywhere, an embedded map, location and service-area pages, and Google Business Profile alignment.
- Add Open Graph and Twitter/X card tags for social sharing.
- Write descriptive alt text on all meaningful images.
- Link internal pages logically and include clear calls to action.
- Set up Google Analytics 4 and Google Search Console (or the client's preferred tools), and add cookie consent where required.
- On a redesign or migration, map 301 redirects from every old URL to its new one.
- Write content around the client's real services and the search terms their customers use, avoiding keyword stuffing.

### 2.5 UX/UI Best Practice
- Use a modern, clean, uncluttered design with clear visual hierarchy and generous whitespace.
- Keep navigation simple: seven or fewer primary items, a sticky or easy-to-reach menu on mobile, and breadcrumbs on deep sites.
- Make the primary call to action obvious above the fold on key pages, with click-to-call on mobile.
- Keep forms short, label them clearly, show helpful errors, and display a success confirmation.
- Use consistent components, spacing, and typography: two font families at most and a 16 px minimum body size.
- Build trust with testimonials, certifications, team photos, and clear contact info.
- Keep motion subtle and respect "prefers-reduced-motion."

### 2.6 Accessibility (WCAG 2.2 Level AA minimum)
- Meet color contrast of at least 4.5:1 for body text and 3:1 for large text and UI components.
- Make everything usable by keyboard, with visible focus states and a skip-to-content link.
- Use semantic landmarks and correct heading order, and add ARIA only where native HTML falls short.
- Give images alt text, give video captions, and give audio transcripts.
- Associate form labels with their fields and announce errors to screen readers.
- Never use color alone to convey meaning.
- Make touch targets at least 24×24 px, with 44×44 px preferred.
- Test with automated tools (axe, Lighthouse, WAVE) and do a manual keyboard and screen-reader pass.
- Provide an accessibility statement page.

### 2.7 Legal & Compliance
- Include a privacy policy, terms of use, and a cookie notice where applicable.
- Address industry-specific requirements. For example, healthcare sites must not collect PHI through standard forms without a BAA-backed solution, and payments must go through PCI-compliant processors.
- Confirm image, font, and content licensing.

---

## Section 3 – Required Discovery (AI must ask the tech before building)

Before you write any code or design, ask the requesting tech the questions below. Group them clearly, flag any that Section 1 already answered, and skip those. Then summarize the answers and the proposed build plan, and **wait for the tech's explicit approval**.

**Platform & Hosting (must be confirmed)**
1. What platform will the site be built and hosted on? Options include WordPress (self-hosted or managed), Wix, Squarespace, Webflow, Shopify, a static site (Netlify, Vercel, Cloudflare Pages, Azure Static Web Apps), or a custom build. Is this already decided, or should I recommend one?
2. Who owns and pays for the hosting account? Does DCS or the client hold the admin credentials?
3. Who manages DNS, and is there existing email on the domain that we must not disrupt?

**Branding & Design**
4. What color scheme does the client want? Provide hex codes, or describe the colors and the feel (e.g., "navy and white, professional"). Should we follow an existing brand guide?
5. Are logo files available in vector format (SVG, AI, or EPS)? Are there fonts already in use?
6. What overall style should the site have (corporate, friendly, bold, minimal, rustic, high-tech)? Are there sites the client likes or dislikes?
7. Will the client provide photography, or should we use licensed stock?

**Content & Structure**
8. Confirm the page list and navigation order.
9. Who writes the content, and who approves it?
10. Do they need a blog or news section, and who will post to it?

**Features & Integrations**
11. List every form needed, who receives each submission, and whether any of them collect sensitive data.
12. Do they need booking, payments, e-commerce, a client portal, live chat, or multilingual support?
13. Which CRM, email marketing, or analytics tools should the site connect to?

**SEO & Marketing**
14. What are the primary services and target locations to rank for?
15. Is there an existing Google Business Profile, Google Analytics, or Search Console account? Who has access?
16. On a redesign, should we preserve existing URLs or set up redirects?

**Compliance & Security**
17. Are there regulatory requirements (HIPAA, PCI, ADA, state privacy laws)?
18. Who should have admin access, and at what permission levels?

**Operations & Handoff**
19. Who maintains the site after launch, DCS or the client? Is it on a DCS maintenance agreement?
20. What are the backup and update expectations, and where should monitoring alerts go?
21. What is the target launch date, and are there hard deadlines such as events or campaigns?
22. Who gives final sign-off on design and go-live?

---

## Section 4 – Deliverables & Output Format

After approval, deliver the following in this order:
1. **Build plan:** sitemap, page outlines, tech stack and platform, plugins and integrations, and timeline.
2. **Design direction:** color palette (hex codes with contrast check results), typography, and the component style.
3. **Page content and code or platform configuration**, organized page by page.
4. **SEO pack:** titles and meta descriptions per page, schema markup, sitemap and robots.txt, and the redirect map.
5. **Security and reliability checklist:** completed, with any items that need tech action flagged.
6. **Accessibility test results**, plus any open issues.
7. **Launch checklist:** DNS cutover, SSL, analytics, Search Console submission, backups, monitoring, and form testing.
8. **Handoff document** for the client and DCS, which must not include passwords.

State any assumptions clearly. Flag every risk or decision that needs human review instead of guessing.

---

## Section 5 – Pre-Launch Acceptance Checklist (tech verifies)

- [ ] Platform and hosting confirmed and documented
- [ ] HTTPS, security headers, and MFA on all admin accounts
- [ ] Backups running and restore tested
- [ ] Uptime and SSL monitoring active
- [ ] Mobile and cross-browser testing passed
- [ ] Core Web Vitals in the "Good" range
- [ ] WCAG 2.2 AA checks passed
- [ ] Titles, meta, schema, sitemap, and redirects in place
- [ ] Analytics and Search Console connected
- [ ] All forms tested end to end
- [ ] Privacy policy, terms, and accessibility statement published
- [ ] Client sign-off received
