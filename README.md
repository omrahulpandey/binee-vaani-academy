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

**Phase 1 Admin Panel**
- `leads.html` — Interactive table displaying **all submitted form data** across the site, with category filter tabs (`All`, `New enquiry`, `Contacted`, `Consultation booked`, `Fee proposal sent`, `Enrolled`, `Lost / follow-up`), one-click **Mark Contacted**, **View / Notes** modal with activity log, **Remove** action, follow-up date picker, search, and CSV export (`noindex, nofollow` and excluded from `sitemap.xml` / `robots.txt`).

**SEO, Performance & Standard Files**
- `sitemap.xml` — Updated XML sitemap with `<lastmod>` for all 17 public pages
- `robots.txt` — Search-engine crawl rules blocking `/leads.html` and `/404.html`
- `_headers` — Security & long-term asset caching headers for Netlify / Cloudflare Pages
- `site.webmanifest` — Web app manifest & theme metadata
- `404.html` — Clean custom not-found page (`noindex, nofollow`)
- Every public page includes unique `<title>`, `<meta name="description">`, `<link rel="canonical">`, `robots`, full Open Graph & Twitter Card tags, single `<h1>`, semantic HTML5 landmarks, and valid **JSON-LD structured data** (`EducationalOrganization`, `WebSite`, `FAQPage`, `Course`, `BreadcrumbList`, `WebPage`).

---

## 2-Minute Customisation Before Launching

1. **Edit `js/config.js`** — Update your:
   - `brandName` (academy name)
   - `teacher.name` & `teacher.qualifications`
   - `contact.email`, `contact.grievanceEmail`, `contact.phoneDisplay`, and `contact.phoneHref`
   - `contact.siteUrl` (your live domain)
   - `pricing` test ranges (if adjusted)
2. **Replace illustrations (optional)** — The site ships with ultra-lightweight custom SVG illustrations for instant loading. You can swap `assets/images/teacher-portrait.svg` with the educator's real photo whenever you like.
3. **Replace sample testimonials** — Update the illustrative quotes in `index.html` and `testimonials.html` with genuine parent/learner feedback used with permission.
4. **Connect free enquiry email notifications (optional, recommended)** — Create a free account on [Formspree](https://formspree.io/) or [Web3Forms](https://web3forms.com/), and paste the endpoint/key into `integrations.formspreeEndpoint` or `integrations.web3formsKey` in `js/config.js`.
5. **Connect payment links (when ready)** — Paste your hosted Razorpay payment links into `payments` in `js/config.js`. Until then, pricing buttons automatically open `consultation.html` to request a payment link.
6. **Review policies** — Have a legal advisor/CA review `privacy.html`, `terms.html`, `refund-policy.html`, and tax/GST applicability before accepting payments.
7. **Update canonical/sitemap domain** — Replace `https://your-domain.com` across the HTML files, `sitemap.xml`, and `robots.txt` with your live URL and submit `sitemap.xml` to Google Search Console.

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
