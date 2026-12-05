# Deploy notes (DirectAdmin)

## 1. Upload
Upload the site files into `public_html` (File Manager, SFTP or git pull). Do not upload `docs/`, `tools/`, `assets/source-photos/`, `README.md` or `.git` (the `.htaccess` blocks them if they slip through).

## 2. Config outside the web root
1. Copy `config.example.php` to `config.php` and fill in the values.
2. Put it **one level above** `public_html`, e.g. `/home/USER/domains/jweil.com/config.php`.
3. `contact.php` loads `../config.php` (relative to `public_html`) first, then `./config.php` as a local-dev fallback. The fallback is blocked from the web by `.htaccess`, but do not use it in production.
4. Generate the secret: `openssl rand -hex 32`.
5. Create the `rate_dir` folder outside `public_html` (e.g. `/home/USER/domains/jweil.com/ratelimit`), writable by the PHP user (mode 0700). It is created automatically if the parent is writable.
6. Defaults: `to = leads@jweil.com`, `from = website@jweil.com` (the mailbox or forwarder must exist on the server), 5 submissions per IP per hour.

## 3. SSL and HSTS
1. DirectAdmin > SSL Certificates > Let's Encrypt. Include `jweil.com` and `www.jweil.com` (the www host must serve a valid cert so its redirect works).
2. Confirm `https://jweil.com` and `https://www.jweil.com` load without warnings and `http://` redirects to `https://jweil.com`.
3. Then uncomment the `Strict-Transport-Security` line in `.htaccess`. Add `preload` only if you intend to submit to the preload list.

## 4. DNS: SPF, DKIM, DMARC
The server is the MX and signs DKIM itself.
- **SPF** (TXT on `jweil.com`): `v=spf1 mx ip4:<SERVER_IP> ~all` (use `-all` once mail is confirmed working). Include any other sender (e.g. Google Workspace) if used.
- **DKIM**: enable DKIM for the domain in DirectAdmin (Email Accounts > DKIM, or DNS management); the record `x._domainkey.jweil.com` is created by the server. Verify it exists in DNS.
- **DMARC** (TXT on `_dmarc.jweil.com`): `v=DMARC1; p=none; rua=mailto:<DMARC_REPORT_ADDRESS>; fo=1`. Move to `p=quarantine` after a few weeks of clean reports.

## 5. Form endpoints (for the front-end)
- `GET /contact.php?token=1` returns `{"ts":"<signed timestamp>"}` (`Cache-Control: no-store`). `js/main.js` fetches it on page load and fills the hidden `ts` input. The form must be open at least 3 seconds and at most 2 hours after that fetch.
- `POST /contact.php`, fields: `name`, `business`, `email`, `phone`, `city`, `type`, `message`, hidden `ts`, honeypot `website_url` (hidden, must stay empty).
- `type` must be one of: Restaurant, School/District, Healthcare/Senior living, Day care, Hotel/Hospitality, Caterer, Other.
- Without JavaScript: 303 to `/thank-you.html` on success, or to `/?error=1#contact` on error.
- With header `X-Requested-With: fetch`: JSON `{ok:true, redirect:"/thank-you.html"}` or `{ok:false, errors:{field:code}}` (field keys above plus `form`: `expired`, `too_fast`, `rate_limited`, `send_failed`). If the token was expired, refetch it and retry.
- Requests must carry an `Origin` or `Referer` on https and the jweil.com host, otherwise 403.

## 6. Form test checklist
- [ ] `/contact.php?token=1` returns JSON; `/contact.php` (GET) returns 405.
- [ ] Valid submission: lands in leads@jweil.com, From `website@jweil.com`, Reply-To is the visitor, subject and accents render correctly.
- [ ] Submitting within 3 seconds is rejected; stale page (>2 h) is rejected.
- [ ] Filling `website_url` redirects to thank-you but sends no mail.
- [ ] Invalid email, empty required fields, bad `type` are rejected; overlong message rejected.
- [ ] A name containing `%0d%0aBcc:` or a newline does not add headers.
- [ ] 6th submission within an hour from one IP is rejected.
- [ ] POST from another origin (curl with no Origin) returns 403.
- [ ] Message not in spam; check headers show `spf=pass`, `dkim=pass`, `dmarc=pass`.
- [ ] `https://jweil.com/config.php`, `/docs/`, `/.git/`, `/README.md` return 403/404.
- [ ] Security headers present (securityheaders.com), no CSP violations in the browser console.

## 7. Staging
The GitHub-hosted staging copy cannot execute PHP, so the form is only testable on the real host. Locally, with PHP installed: create `config.php` beside `contact.php` and run `php -S localhost:8000`; set `allowed_hosts` to include `localhost` and note the https-only origin check will need a temporary tweak or a tunnel, so the host remains the reliable test.
