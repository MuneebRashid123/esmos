# ESMOS - School Management System (Supabase edition)

Static site (index.html, style.css, script.js). Open `index.html` or host on GitHub Pages / any static host.

Backend: Supabase project **esmos** (ap-south-1). URL and anon key are set at the top of `script.js` (`const SB=`).

- **Data**: one row per school in `school_data`, saved automatically a moment after every change. Green badge bottom-left shows "Saved to Supabase <time>".
- **Logins**: school admin, owner, teachers, parents and students are all Supabase Auth users. Passwords are never stored in school data (the server strips them). Portal accounts are created by the `esmos-users` Edge Function when the admin sets a password in Portal Logins.
- **Images**: logo and background are uploaded to the public Storage bucket `esmos-images/<school-code>/...`; only the link is saved in school data.
- **Backups**: automatic copy while working (every 6 h), daily copy (cron 21:30 UTC), safety copy before a big delete. Settings > Backup: Back up now, Download JSON, Restore.
- **Demo**: "Try live demo" and demo schools run in the browser only. The server never saves or backs up demo data.

First time: open `index.html?setup=YOUR-ONE-TIME-CODE#owner-login`, press "Create owner account" with graphicdynamix.co@gmail.com, then Add school (enter the school admin's email). The admin opens the school's login page, chooses Admin, and creates a password.

The owner account can only be created with the one-time setup code (stored hashed in the `setup_codes` table, single use, expires). Never commit the code to GitHub. Passwords must be at least 8 characters.


**Visible logins (v27)**: when the admin sets or generates a password, an encrypted copy is stored in `portal_credentials` (pgp_sym_encrypt, key in `app_secrets`; readable only by that school's admin through `cred_load`). Portal Logins shows username + password for every student, parent and teacher, sorted by class, with Class-wise sheet (print) and CSV export. Passwords set before v27 are hashed in Supabase Auth and cannot be recovered: use "Show hidden: new password for N" to give them a new visible one.


## Speed + SEO build (v28)

Deploy the files in this folder as they are (GitHub Pages / any static host). `style.css` and `script.js` here are minified.
Readable sources are `style.src.css` and `script.src.js` (edit these, then rebuild with `assemble.py`, `capture.py`, `crit.py`, `cv.css`, `serve.js` in this same folder).

- Landing page is pre-rendered inside `index.html` (with inline critical CSS), so the first screen appears immediately and Google can read it.
- `script.js` and the full `style.css` load on the first tap / key press / scroll-wheel, on a hash change, or about 6 seconds after load. A first tap on a button is replayed automatically once the script is ready. Pages opened with a `#hash` or a signed-in session load everything immediately.
- Added: meta description, canonical, Open Graph/Twitter tags, JSON-LD, `robots.txt`, `sitemap.xml`.
- Logos are now real files (`logo.png`, `logo-white.png`) with width/height instead of base64 inside script.js. Hero images are re-compressed.
- `_headers` sets long browser caching (works on Netlify / Cloudflare Pages; on GitHub Pages cache time is fixed by the host).
- Accessibility fixes: button label, contrast on step badges, heading order, main landmark.
- Owner dashboard (mobile): new search card with one-row filter chips, Export row, and school cards with accent bar, FEE / PAID UNTIL / STUDENTS-STAFF panel and compact action buttons.

## v29
- Parent and student portals: every fee row has a Challan button that opens the real school challan (A5, uses the school's challan setup) with Print / Save PDF. It is built from the fee records already stored in Supabase, so no new table is needed.
- Attendance: Daily / Monthly / Yearly in one row, "1 day" no longer wraps.
- Owner dashboard mobile cards: cleaner header, stats panel, 3-column action buttons; a wrong paid-until date (e.g. year 3693) shows "Wrong date"; Months paid is limited to 1-60 when recording a payment.

## v30
- Parent and student portal, Fees: "Get my challan" lets them generate a monthly challan (pick a month) or a yearly challan (pick a year, lists unpaid months) and print / save as PDF.
- Admin Fees: "Send" on each unpaid challan and "Send challans to parents" for all. This queues the WhatsApp fee notice; the challan is already in the parent and student portal.
- Challan design refreshed (banner, status chip, payable box).

## ESMOS AI Guide (added Dec 2026)
- Code is appended to the end of `script.js` / `script.src.js` (marker `/*ESMOS-GUIDE*/`), styles at the end of `style.css`.
- Floating "AI Guide" button appears after sign-in in all four portals. Answers follow the signed-in role and only link to routes visible in the user's own menu.
- Knowledge base = `TASKS`, `APPD`, `GLOSS` arrays inside the guide block (edit there to add or fix topics).
- Voice uses the browser Web Speech API (Chrome/Edge recommended, HTTPS, microphone permission required).
- Public website: a small launcher button (in index.html, `.eg-pre`) shows on the landing page right away; tapping it loads the app script and opens the guide in visitor mode (features, live demo, setup, login, contact). Visitor answers are the `VIS` list in the guide block. Prices are not stated anywhere; the guide sends visitors to WhatsApp for the exact amount.
- Ask bar: a pill-shaped "Search or Ask ESMOS AI" bar (mascot + mic, rotating suggestions) sits under the header in every portal and on the public site. On mobile it collapses when the page is scrolled and the floating AI Guide button appears. Edit suggestions in `BARS` inside the guide block.

## Latest update (Dec 2026)
- AI bar: looping slide animation (enters from left, exits to right), pauses on hover/focus, respects reduced-motion. Defined in the `<style id="eg-loop">` block in index.html `<head>`.
- AI bar is hidden on desktop (761px+); the floating AI Guide button stays.
- Inside a school portal the bar, panel header and greeting show "<School name> AI" instead of "ESMOS AI" (script.js / script.src.js).
- New sparkle icon in a blue circle for the AI bar and panel avatar.
- Mobile: AI hidden on the "Choose your portal" screen.
- Footer logo no longer stretched (`.fbr img` fix in the `eg-loop` block).
- Cache version in index.html bumped to `c7e41d09`.
