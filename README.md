# Online Learning Academy — Phase 1 Website

A complete, static, zero-server-cost website implementing **Phase 1** of the *Hindi Learning Academy Business & Website Development Blueprint* — ready to host for free anywhere (Netlify, GitHub Pages, Vercel, Cloudflare Pages).

## What's Included (18 Pages)

**Core Public Pages**
- `index.html` — Homepage ("Learn Hindi with Confidence"), two programme tracks, teacher intro, how it works, sample progress tracker, dedicated landing links, testimonials & FAQ
- `about.html` — Teacher profile, 12+ years experience, philosophy & parent-included communication approach
- `pricing.html` — Monthly packages (Basic 4 / Standard 8 / Intensive 12 / Custom Exam Prep) with **India (₹ INR) / International ($ USD)** toggle & Razorpay link hooks
- `consultation.html` — Free 15-minute consultation & full enquiry form (auto timezone detection, board/level/timing fields, DPDP privacy & marketing consent checkboxes, Email handoff)
- `testimonials.html` — Feedback page (labelled illustrative samples ready to replace with real permissioned quotes)
- `resources.html` — 6 Hindi learning guides in an accessible modal reader
- `contact.html` — Email, phone, IST & GST teaching hours, and enquiry form

**7 Dedicated SEO Landing Pages**
- `hindi-tuition-for-cbse-students.html`
- `hindi-classes-for-icse-students.html`
- `online-hindi-classes-for-kids.html`
- `spoken-hindi-for-beginners.html`
- `hindi-classes-for-kids-in-uae.html`
- `hindi-for-kannada-speakers.html`
- `hindi-for-tamil-speakers.html`

**Policy & Compliance Pages**
- `privacy.html` — Privacy Policy (guardian-led approach aligned with DPDP Act 2023)
- `terms.html` — Terms & Conditions (digital delivery notice, no physical shipping)
- `refund-policy.html` — Refund & Cancellation Policy

**Phase 1 Admin Panel (Password-Protected)**
- `leads.html` — Password-protected Admin Panel with **Lock Panel** button, live Google Sheets sync (when connected), category filter tabs (`All`, `New enquiry`, `Contacted`, `Consultation booked`, `Fee proposal sent`, `Enrolled`, `Lost / follow-up`), one-click **Mark Contacted**, **View / Notes** modal, **Remove** action, follow-up dates, search, and CSV export (`noindex, nofollow`).
  - **Default local preview password:** `OLA@Admin2026` *(change before launching — see below)*

**Free Live Backend for GitHub Pages**
- `backend/google-apps-script.gs` — Copy-paste script to connect **Google Sheets** as a **100% free live database** (no credit card, never pauses!).
  - Public form submissions save directly to your private Google Sheet from any visitor's device.
  - Admin Panel (`leads.html`) checks your secret `ADMIN_PASSCODE` **on Google's server** before returning, updating, or deleting live rows.

**SEO, Performance & Standard Files**
- `sitemap.xml` — Updated XML sitemap with `<lastmod>` for all 17 public pages
- `robots.txt` — Search-engine crawl rules blocking `/leads.html` and `/404.html`
- `_headers` — Security & long-term asset caching headers for Netlify / Cloudflare Pages
- `site.webmanifest` — Web app manifest & theme metadata
- `404.html` — Clean custom not-found page (`noindex, nofollow`)
- Every public page includes unique `<title>`, `<meta name="description">`, `<link rel="canonical">`, `robots`, full Open Graph & Twitter Card tags, single `<h1>`, semantic HTML5 landmarks, and valid **JSON-LD structured data**.

---

## Setting Up Free Live Storage on GitHub Pages (3 Minutes)

1. Go to [sheets.google.com](https://sheets.google.com) and create a new blank sheet (e.g. `Hindi Academy Leads`).
2. Click **Extensions → Apps Script**.
3. Delete the starter code, paste the entire contents of `backend/google-apps-script.gs`, and click **Save**.
4. Open **Project Settings (gear icon) → Script Properties → Add script property**:
   - **Property:** `ADMIN_PASSCODE`
   - **Value:** your strong private admin password
5. Click **Deploy → New deployment → Web app**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
   - Authorise when prompted, then copy the `/exec` URL.
6. Paste that URL into `integrations.googleSheetUrl` inside `js/config.js`, commit, and push to GitHub. Every form submission now saves live to Google Sheets and loads securely in `leads.html`.

> **Security note on static sites:** Before `googleSheetUrl` is connected, `leads.html` uses a client-side SHA-256 check (`admin.localPasswordSha256` in `js/config.js`), which deters casual visitors in preview mode. For true server-side protection on GitHub Pages, connect the Google Apps Script backend above so your password is stored privately in Google **Script Properties** (never in public GitHub code).

---

## 2-Minute Customisation Before Launching

1. **Edit `js/config.js`** — Update `brandName`, `teacher.name`, `teacher.qualifications`, `contact.email`, `contact.grievanceEmail`, `contact.phoneDisplay`, `contact.phoneHref`, `contact.siteUrl`, and `integrations.googleSheetUrl`.
2. **Replace illustrations (optional)** — Swap `assets/images/teacher-portrait.svg` with the educator's real photo whenever ready.
3. **Replace sample testimonials** — Update the example quotes in `index.html` and `testimonials.html` with genuine permissioned feedback.
4. **Review policies** — Have a legal advisor/CA review `privacy.html`, `terms.html`, `refund-policy.html`, and tax/GST rules.
5. **Update canonical/sitemap domain** — Replace `https://your-domain.com` across the HTML files, `sitemap.xml`, and `robots.txt` with your live GitHub Pages URL and submit `sitemap.xml` to Google Search Console.

---

## Free Hosting Options (No Credit Card Needed)

### Option 1: Netlify Drop (Fastest — 1 minute)
1. Go to [https://app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag and drop the `hindi-learning-academy` folder (or unzip `hindi-learning-academy-phase1.zip` first).
3. Your site goes live immediately on a free `*.netlify.app` HTTPS URL!

### Option 2: GitHub Pages
1. Create a new GitHub repository and upload all files inside `hindi-learning-academy/`.
2. Open **Settings → Pages → Build and deployment → Deploy from branch (`main`, `/root`)**.
3. Your site goes live at `https://<username>.github.io/<repo-name>/`.

### Option 3: Cloudflare Pages or Vercel
1. Connect your GitHub repo (or upload folder in Cloudflare Pages).
2. Leave **Build command** empty and **Output directory** as `/` (no build step required!).

> **Note:** Remember to remove or password-protect `leads.html` (or keep it only as a local workflow reference) once you deploy publicly so visitors don't see an internal admin preview link in the footer. When you're ready for Phase 2 (student/parent portal, teacher login, PostgreSQL database & Django backend), this static front end translates directly into Django templates.
