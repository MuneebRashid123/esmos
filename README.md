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
