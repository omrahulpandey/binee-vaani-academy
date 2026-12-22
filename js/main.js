/* ============================================================================
   Online Learning Academy — Core JavaScript Interactions
   No frameworks, no build step, zero server cost.
   ============================================================================ */

(function () {
  "use strict";

  const CFG = window.ACADEMY_CONFIG || {};
  const STORAGE_KEY = "ola_phase1_leads_v1";

  const LEAD_STAGES = [
    "New enquiry",
    "Lead assigned",
    "Contacted",
    "Consultation booked",
    "Consultation completed",
    "Fee proposal sent",
    "Enrolled",
    "Lost / follow-up"
  ];


  // Hydrate dynamic fields from config.js
  function hydrateConfig() {
    document.querySelectorAll("[data-cfg-brand]").forEach((el) => {
      if (CFG.brandName) el.textContent = CFG.brandName;
    });
    document.querySelectorAll("[data-cfg-teacher-name]").forEach((el) => {
      if (CFG.teacher?.name) el.textContent = CFG.teacher.name;
    });
    document.querySelectorAll("[data-cfg-teacher-qual]").forEach((el) => {
      if (CFG.teacher?.qualifications) el.textContent = CFG.teacher.qualifications;
    });
    document.querySelectorAll("[data-cfg-email]").forEach((el) => {
      if (CFG.contact?.email) {
        el.textContent = CFG.contact.email;
        if (el.tagName === "A") el.href = `mailto:${CFG.contact.email}`;
      }
    });
    document.querySelectorAll("[data-cfg-grievance-email]").forEach((el) => {
      const addr = CFG.contact?.grievanceEmail || CFG.contact?.email;
      if (addr) {
        el.textContent = addr;
        if (el.tagName === "A") el.href = `mailto:${addr}`;
      }
    });
    document.querySelectorAll("[data-cfg-phone-display]").forEach((el) => {
      if (CFG.contact?.phoneDisplay) el.textContent = CFG.contact.phoneDisplay;
    });
    document.querySelectorAll("[data-cfg-phone-link]").forEach((el) => {
      if (CFG.contact?.phoneHref) el.href = CFG.contact.phoneHref;
    });
    document.querySelectorAll("[data-cfg-year]").forEach((el) => {
      el.textContent = String(new Date().getFullYear());
    });
    document.querySelectorAll("[data-cfg-hours-ist]").forEach((el) => {
      if (CFG.contact?.hoursIST) el.textContent = CFG.contact.hoursIST;
    });
    document.querySelectorAll("[data-cfg-hours-gst]").forEach((el) => {
      if (CFG.contact?.hoursGST) el.textContent = CFG.contact.hoursGST;
    });
  }

  // Mobile Menu Toggle
  function initMobileNav() {
    const toggle = document.getElementById("nav-toggle");
    const drawer = document.getElementById("mobile-nav");
    if (!toggle || !drawer) return;
    toggle.addEventListener("click", () => {
      const isOpen = drawer.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
      document.body.style.overflow = isOpen ? "hidden" : "";
    });
    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        drawer.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
  }

  // Desktop Dropdown keyboard/click support
  function initDropdowns() {
    document.querySelectorAll(".nav-dropdown").forEach((dd) => {
      const trigger = dd.querySelector(".nav-dropdown-trigger");
      if (!trigger) return;
      trigger.addEventListener("click", (e) => {
        e.preventDefault();
        const open = dd.classList.toggle("open");
        trigger.setAttribute("aria-expanded", String(open));
      });
      document.addEventListener("click", (e) => {
        if (!dd.contains(e.target)) {
          dd.classList.remove("open");
          trigger.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  // Active nav highlighting
  function initActiveNav() {
    const page = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
    document.querySelectorAll(".nav-links a").forEach((a) => {
      const href = (a.getAttribute("href") || "").toLowerCase();
      if (href === page || (page === "" && href === "index.html")) {
        a.classList.add("active");
      }
    });
  }

  // FAQ Accordion
  function initFAQ() {
    document.querySelectorAll(".faq-item").forEach((item) => {
      const btn = item.querySelector(".faq-question");
      const ans = item.querySelector(".faq-answer");
      if (!btn || !ans) return;
      btn.addEventListener("click", () => {
        const isOpen = item.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(isOpen));
        ans.style.maxHeight = isOpen ? `${ans.scrollHeight}px` : "0px";
      });
    });
  }

  // Scroll Reveal Animation
  function initReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("visible"));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => obs.observe(el));
  }

  // Currency Toggle on Pricing Page
  function initCurrencyToggle() {
    const buttons = document.querySelectorAll("[data-currency-btn]");
    if (!buttons.length) return;

    function applyCurrency(region) {
      const data = region === "intl" ? CFG.pricing?.intl : CFG.pricing?.india;
      const sym = data?.symbol || (region === "intl" ? "$" : "₹");
      document.querySelectorAll("[data-price-key]").forEach((el) => {
        const key = el.getAttribute("data-price-key");
        if (data && data[key] !== undefined) {
          el.textContent = `${sym}${data[key]}`;
        }
      });
      document.querySelectorAll("[data-price-region-label]").forEach((el) => {
        el.textContent = region === "intl"
          ? "International rates (USD) — UAE, UK, USA, Canada, Australia & worldwide"
          : "India rates (INR) — CBSE, ICSE, State Boards & spoken learners";
      });
      // Wire Razorpay payment links if configured
      const payMap = region === "intl"
        ? { basic: CFG.payments?.basicINTL, standard: CFG.payments?.standardINTL, intensive: CFG.payments?.intensiveINTL }
        : { basic: CFG.payments?.basicIN, standard: CFG.payments?.standardIN, intensive: CFG.payments?.intensiveIN };
      document.querySelectorAll("[data-pay-plan]").forEach((btn) => {
        const plan = btn.getAttribute("data-pay-plan");
        const url = payMap[plan];
        if (url) {
          btn.href = url;
          btn.target = "_blank";
          btn.rel = "noopener noreferrer";
          btn.textContent = "Proceed to Payment";
        } else {
          btn.href = `consultation.html?plan=${encodeURIComponent(plan)}&region=${encodeURIComponent(region)}`;
          btn.removeAttribute("target");
          btn.textContent = "Request Payment Link";
        }
      });
      buttons.forEach((b) => {
        b.classList.toggle("active", b.getAttribute("data-currency-btn") === region);
        b.setAttribute("aria-pressed", String(b.getAttribute("data-currency-btn") === region));
      });
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => applyCurrency(btn.getAttribute("data-currency-btn")));
    });
    // Default to India unless browser timezone is clearly outside Asia/Kolkata
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const defaultRegion = tz && tz !== "Asia/Kolkata" && tz !== "Asia/Calcutta" ? "intl" : "in";
    applyCurrency(defaultRegion);
  }

  // Leads LocalStorage Helpers
  function loadLeads() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return null;
  }

  function saveLeads(leads) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
    } catch (_) {}
  }

  function addLead(record) {
    const existing = loadLeads() || [];
    existing.unshift(record);
    saveLeads(existing);
  }

  // Enquiry / Free Consultation Form Handling (Section 6.2 fields)
  function initEnquiryForms() {
    const forms = document.querySelectorAll("form[data-enquiry-form]");
    if (!forms.length) return;

    const detectedTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata";
    const params = new URLSearchParams(window.location.search);

    forms.forEach((form) => {
      const tzInput = form.querySelector("[name='timezone']");
      if (tzInput && !tzInput.value) tzInput.value = detectedTz;

      const progInput = form.querySelector("[name='programme']");
      if (progInput && params.get("programme")) {
        for (const opt of progInput.options) {
          if (opt.value.toLowerCase().includes(params.get("programme").toLowerCase())) {
            opt.selected = true;
            break;
          }
        }
      }

      const planNote = form.querySelector("[name='notes']");
      if (planNote && params.get("plan")) {
        planNote.value = `Interested in the ${params.get("plan")} monthly package (${params.get("region") === "intl" ? "International USD" : "India INR"}).`;
      }

      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!form.reportValidity()) return;

        const fd = new FormData(form);
        const submitBtn = form.querySelector("button[type='submit']");
        const origLabel = submitBtn ? submitBtn.textContent : "";
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Submitting enquiry…";
        }

        const lead = {
          id: `LEAD-${Date.now().toString().slice(-6)}`,
          createdAt: new Date().toISOString(),
          name: String(fd.get("name") || "").trim(),
          email: String(fd.get("email") || "").trim(),
          phone: String(fd.get("phone") || "").trim(),
          country: String(fd.get("country") || "").trim(),
          city: String(fd.get("city") || "").trim(),
          timezone: String(fd.get("timezone") || detectedTz).trim(),
          studentAge: String(fd.get("student_age") || "").trim(),
          grade: String(fd.get("grade") || "").trim(),
          board: String(fd.get("board") || "").trim(),
          programme: String(fd.get("programme") || "").trim(),
          level: String(fd.get("level") || "").trim(),
          timing: String(fd.get("preferred_timing") || "").trim(),
          channel: String(fd.get("preferred_channel") || "Email").trim(),
          source: String(fd.get("source") || document.title).trim(),
          submittedPage: window.location.pathname.split("/").pop() || "index.html",
          formId: form.id || "enquiry-form",
          notes: String(fd.get("notes") || "").trim(),
          privacyConsent: fd.get("privacy_consent") === "on",
          marketingConsent: fd.get("marketing_consent") === "on",
          stage: "New enquiry",
          followUpDate: "",
          isSample: false,
          activities: [
            { at: new Date().toISOString(), text: `Submitted via ${window.location.pathname.split("/").pop() || "website"}.` }
          ]
        };

        // 1. Always save locally so the owner can inspect in leads.html
        addLead(lead);

        // 2. If Formspree or Web3Forms is configured, send real email notification!
        let remoteSent = false;
        let remoteNote = "";
        try {
          if (CFG.integrations?.formspreeEndpoint) {
            const resp = await fetch(CFG.integrations.formspreeEndpoint, {
              method: "POST",
              headers: { "Content-Type": "application/json", Accept: "application/json" },
              body: JSON.stringify(lead)
            });
            remoteSent = resp.ok;
          } else if (CFG.integrations?.web3formsKey) {
            const resp = await fetch("https://api.web3forms.com/submit", {
              method: "POST",
              headers: { "Content-Type": "application/json", Accept: "application/json" },
              body: JSON.stringify({ access_key: CFG.integrations.web3formsKey, subject: `New Hindi Academy Enquiry — ${lead.name}`, ...lead })
            });
            remoteSent = resp.ok;
          }
        } catch (err) {
          remoteNote = "Could not reach the configured form service right now; you can send directly via Email below.";
        }

        // 3. Build instant Email follow-up link with prefilled summary
        const summaryLines = [
          `Namaste! I submitted an enquiry (${lead.id}) for a free 15-minute Hindi consultation.`,
          `Parent/Learner: ${lead.name}`,
          `Location/Timezone: ${[lead.city, lead.country].filter(Boolean).join(", ")} (${lead.timezone})`,
          `Programme: ${lead.programme || "Hindi Classes"}`,
          lead.grade ? `Grade/Age: ${lead.grade} ${lead.studentAge ? `(${lead.studentAge})` : ""}` : "",
          lead.board ? `Board: ${lead.board}` : "",
          lead.level ? `Current Level: ${lead.level}` : "",
          lead.timing ? `Preferred Timing: ${lead.timing}` : "",
          lead.notes ? `Goal: ${lead.notes}` : ""
        ].filter(Boolean).join("\n");

        const mailHref = `mailto:${CFG.contact?.email || "admissions@onlinelearningacademy.in"}?subject=${encodeURIComponent(`Free Hindi Consultation Enquiry — ${lead.name} (${lead.id})`)}&body=${encodeURIComponent(summaryLines)}`;

        const resultBox = form.querySelector("[data-form-result]") || form.parentElement.querySelector("[data-form-result]");
        if (resultBox) {
          resultBox.innerHTML = `
            <h4>Enquiry recorded — Reference ${lead.id}</h4>
            <p class="small">${remoteSent
              ? "Thank you! Your enquiry has been sent to our admissions email and logged locally. We will confirm your free 15-minute consultation shortly."
              : "Your enquiry is saved in this browser's Lead Tracker preview. To notify the academy immediately (before connecting a free Formspree/Web3Forms endpoint in <code>js/config.js</code>), tap Email below:"}</p>
            ${remoteNote ? `<p class="small muted">${remoteNote}</p>` : ""}
            <div class="btn-row" style="margin-top:14px;">
              <a class="btn btn-outline btn-sm" href="${mailHref}">Send via Email</a>
              <a class="btn btn-navy btn-sm" href="leads.html">View in Admin Panel</a>
            </div>
          `;
          resultBox.classList.add("visible");
          resultBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = origLabel;
        }
        form.reset();
        if (tzInput) tzInput.value = detectedTz;
      });
    });
  }

  // Resource / Blog Modal Reader
  function initArticleModals() {
    const backdrop = document.getElementById("article-modal");
    if (!backdrop) return;
    const titleEl = backdrop.querySelector("[data-modal-title]");
    const metaEl = backdrop.querySelector("[data-modal-meta]");
    const bodyEl = backdrop.querySelector("[data-modal-body]");
    const closeBtn = backdrop.querySelector(".modal-close");

    function close() {
      backdrop.classList.remove("open");
      document.body.style.overflow = "";
    }

    document.querySelectorAll("[data-open-article]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-open-article");
        const tpl = document.getElementById(`article-content-${key}`);
        if (!tpl) return;
        titleEl.textContent = btn.getAttribute("data-article-title") || "";
        metaEl.textContent = btn.getAttribute("data-article-meta") || "";
        bodyEl.innerHTML = tpl.innerHTML;
        backdrop.classList.add("open");
        document.body.style.overflow = "hidden";
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", close);
    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  }

  // Admin Panel — Interactive Leads & Enquiries Table (leads.html)
  function initLeadCRM() {
    const tableBody = document.getElementById("crm-table-body");
    if (!tableBody) return;

    const searchInput = document.getElementById("crm-search");
    const stageFilter = document.getElementById("crm-stage-filter");
    const tabsWrap = document.getElementById("crm-tabs");
    const exportBtn = document.getElementById("crm-export-csv");
    const resetBtn = document.getElementById("crm-reset-demo");
    const clearBtn = document.getElementById("crm-clear-all");
    const toastEl = document.getElementById("crm-toast");
    const modal = document.getElementById("lead-detail-modal");
    const modalTitle = modal?.querySelector("[data-lead-modal-title]");
    const modalMeta = modal?.querySelector("[data-lead-modal-meta]");
    const modalBody = modal?.querySelector("[data-lead-modal-body]");
    const modalClose = modal?.querySelector(".modal-close");

    let activeTab = "all";
    let toastTimer = null;

    function showToast(msg) {
      if (!toastEl) return;
      toastEl.textContent = msg;
      toastEl.classList.add("show");
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
    }

    function getSampleLeads() {
      return [
        {
          id: "SAMPLE-101",
          createdAt: "2026-12-20T09:15:00Z",
          name: "Sample Parent — Bengaluru",
          email: "parent.example@demo.local",
          phone: "+91 98XXX XXXXX",
          country: "India",
          city: "Bengaluru",
          timezone: "Asia/Kolkata",
          studentAge: "12",
          grade: "Grade 7",
          board: "CBSE",
          programme: "Hindi School Tuition",
          level: "Intermediate (needs grammar help)",
          timing: "Weekday evenings 6 PM IST",
          channel: "Email",
          source: "Google Search",
          submittedPage: "hindi-tuition-for-cbse-students.html",
          formId: "form-hindi-tuition-for-cbse-students",
          notes: "Illustrative sample lead — preparing for annual exams.",
          privacyConsent: true,
          marketingConsent: false,
          stage: "New enquiry",
          followUpDate: "2026-12-23",
          isSample: true,
          activities: [{ at: "2026-12-20T09:15:00Z", text: "Illustrative record created to demonstrate pipeline stages." }]
        },
        {
          id: "SAMPLE-102",
          createdAt: "2026-12-21T13:40:00Z",
          name: "Sample Family — Dubai",
          email: "family.uae@demo.local",
          phone: "+971 50 XXX XXXX",
          country: "UAE",
          city: "Dubai",
          timezone: "Asia/Dubai",
          studentAge: "9",
          grade: "Grade 4",
          board: "CBSE",
          programme: "Hindi Classes for Kids Abroad",
          level: "Beginner reading & writing",
          timing: "Tue/Thu 5:30 PM GST",
          channel: "Email",
          source: "Parent / Friend Referral",
          submittedPage: "hindi-classes-for-kids-in-uae.html",
          formId: "form-hindi-classes-for-kids-in-uae",
          notes: "Illustrative sample lead — non-Hindi-speaking home.",
          privacyConsent: true,
          marketingConsent: true,
          stage: "Contacted",
          followUpDate: "2026-12-24",
          isSample: true,
          activities: [
            { at: "2026-12-21T13:40:00Z", text: "Submitted enquiry from UAE Landing Page." },
            { at: "2026-12-21T16:10:00Z", text: "Moved to Contacted — intro email sent (illustrative)." }
          ]
        },
        {
          id: "SAMPLE-103",
          createdAt: "2026-12-22T06:00:00Z",
          name: "Sample Adult Learner — Chennai",
          email: "learner.chennai@demo.local",
          phone: "+91 94XXX XXXXX",
          country: "India",
          city: "Chennai",
          timezone: "Asia/Kolkata",
          studentAge: "Adult",
          grade: "Adult Beginner",
          board: "N/A",
          programme: "Spoken Hindi for Beginners",
          level: "Complete beginner",
          timing: "Weekend mornings IST",
          channel: "Phone call",
          source: "Instagram / YouTube / Facebook",
          submittedPage: "hindi-for-tamil-speakers.html",
          formId: "form-hindi-for-tamil-speakers",
          notes: "Illustrative sample lead — conversational Hindi for work.",
          privacyConsent: true,
          marketingConsent: false,
          stage: "Consultation booked",
          followUpDate: "2026-12-25",
          isSample: true,
          activities: [{ at: "2026-12-22T06:00:00Z", text: "Awaiting 15-min consultation slot." }]
        }
      ];
    }

    function ensureLeadsLoaded() {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) {
        const samples = getSampleLeads();
        saveLeads(samples);
        return samples;
      }
      try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        return [];
      }
    }

    function escapeHtml(s) {
      return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    }

    function formatDate(iso) {
      if (!iso) return "—";
      try {
        return new Date(iso).toLocaleString(undefined, { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
      } catch (_) {
        return iso;
      }
    }

    function stageBadgeClass(stage) {
      if (stage === "Enrolled" || stage === "Contacted") return "status-good";
      if (stage === "Consultation booked" || stage === "Consultation completed" || stage === "Lead assigned") return "status-improving";
      if (stage === "New enquiry" || stage === "Fee proposal sent") return "status-practice";
      return "status-neutral";
    }

    function closeModal() {
      if (!modal) return;
      modal.classList.remove("open");
      document.body.style.overflow = "";
    }

    function openDetailModal(leadId) {
      if (!modal || !modalBody) return;
      const all = ensureLeadsLoaded();
      const l = all.find((x) => x.id === leadId);
      if (!l) return;

      modalTitle.textContent = l.name || "Lead Details";
      modalMeta.textContent = `${l.id} · Submitted ${formatDate(l.createdAt)}${l.submittedPage ? ` via ${l.submittedPage}` : ""}`;

      const options = LEAD_STAGES.map((s) => `<option value="${escapeHtml(s)}"${s === l.stage ? " selected" : ""}>${escapeHtml(s)}</option>`).join("");
      const activities = (l.activities || []).slice().reverse().map((a) => `<li>${escapeHtml(a.text)}<time>${escapeHtml(formatDate(a.at))}</time></li>`).join("") || "<li>No activity recorded yet.</li>";

      modalBody.innerHTML = `
        <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center; margin-bottom:14px;">
          <span class="status-tag ${stageBadgeClass(l.stage)}">${escapeHtml(l.stage)}</span>
          ${l.isSample ? '<span class="status-tag status-neutral">Sample row</span>' : '<span class="status-tag status-good">Form submission</span>'}
          ${l.stage !== "Contacted" ? `<button class="btn btn-sage btn-sm" type="button" id="modal-mark-contacted">Mark Contacted</button>` : ""}
          <button class="btn btn-danger-outline btn-sm" type="button" id="modal-remove-lead" style="margin-left:auto;">Remove Lead</button>
        </div>

        <dl class="detail-grid">
          <div class="detail-item"><dt>Email</dt><dd>${escapeHtml(l.email || "—")}</dd></div>
          <div class="detail-item"><dt>Phone</dt><dd>${escapeHtml(l.phone || "—")}</dd></div>
          <div class="detail-item"><dt>Location</dt><dd>${escapeHtml([l.city, l.country].filter(Boolean).join(", ") || "—")}</dd></div>
          <div class="detail-item"><dt>Timezone</dt><dd>${escapeHtml(l.timezone || "—")}</dd></div>
          <div class="detail-item"><dt>Programme</dt><dd>${escapeHtml(l.programme || "—")}</dd></div>
          <div class="detail-item"><dt>Age / Grade / Board</dt><dd>${escapeHtml([l.studentAge, l.grade, l.board].filter(Boolean).join(" · ") || "—")}</dd></div>
          <div class="detail-item"><dt>Current Level</dt><dd>${escapeHtml(l.level || "—")}</dd></div>
          <div class="detail-item"><dt>Preferred Timing</dt><dd>${escapeHtml(l.timing || "—")}</dd></div>
          <div class="detail-item"><dt>Preferred Channel</dt><dd>${escapeHtml(l.channel || "—")}</dd></div>
          <div class="detail-item"><dt>Lead Source</dt><dd>${escapeHtml(l.source || "—")}</dd></div>
          <div class="detail-item"><dt>Privacy Consent</dt><dd>${l.privacyConsent ? "Yes (recorded)" : "No"}</dd></div>
          <div class="detail-item"><dt>Marketing Opt-in</dt><dd>${l.marketingConsent ? "Yes" : "No"}</dd></div>
        </dl>

        <div class="form-grid" style="margin-bottom:16px;">
          <div class="form-group">
            <label for="modal-stage-select">Pipeline Stage</label>
            <select id="modal-stage-select" class="form-control">${options}</select>
          </div>
          <div class="form-group">
            <label for="modal-followup-input">Follow-Up Date</label>
            <input id="modal-followup-input" type="date" class="form-control" value="${escapeHtml(l.followUpDate || "")}">
          </div>
          <div class="form-group full">
            <label for="modal-notes-input">Learning Goals / Admin Notes</label>
            <textarea id="modal-notes-input" class="form-control" rows="3">${escapeHtml(l.notes || "")}</textarea>
          </div>
        </div>
        <div class="btn-row" style="margin-bottom:20px;">
          <button class="btn btn-primary btn-sm" type="button" id="modal-save-changes">Save Changes</button>
          ${l.email ? `<a class="btn btn-outline btn-sm" href="mailto:${encodeURIComponent(l.email)}?subject=${encodeURIComponent(`Hindi Learning Consultation — ${l.id}`)}">Email Parent/Learner</a>` : ""}
        </div>

        <h4 style="font-size:0.9rem; margin-bottom:4px;">Activity Log</h4>
        <ul class="activity-list">${activities}</ul>
      `;

      modalBody.querySelector("#modal-save-changes")?.addEventListener("click", () => {
        const list = ensureLeadsLoaded();
        const item = list.find((x) => x.id === leadId);
        if (!item) return;
        const newStage = modalBody.querySelector("#modal-stage-select").value;
        const newFollow = modalBody.querySelector("#modal-followup-input").value;
        const newNotes = modalBody.querySelector("#modal-notes-input").value.trim();
        item.activities = item.activities || [];
        if (newStage !== item.stage) {
          item.activities.push({ at: new Date().toISOString(), text: `Stage moved from "${item.stage}" to "${newStage}".` });
          item.stage = newStage;
        }
        if (newNotes !== (item.notes || "")) {
          item.activities.push({ at: new Date().toISOString(), text: "Admin notes updated." });
          item.notes = newNotes;
        }
        item.followUpDate = newFollow;
        saveLeads(list);
        render();
        openDetailModal(leadId);
        showToast(`Saved updates for ${item.name}.`);
      });

      modalBody.querySelector("#modal-mark-contacted")?.addEventListener("click", () => {
        moveLeadStage(leadId, "Contacted");
        openDetailModal(leadId);
      });

      modalBody.querySelector("#modal-remove-lead")?.addEventListener("click", () => {
        if (removeLead(leadId)) closeModal();
      });

      modal.classList.add("open");
      document.body.style.overflow = "hidden";
    }

    function moveLeadStage(id, newStage) {
      const all = ensureLeadsLoaded();
      const target = all.find((x) => x.id === id);
      if (!target) return;
      if (target.stage === newStage) return;
      const old = target.stage;
      target.stage = newStage;
      target.activities = target.activities || [];
      target.activities.push({ at: new Date().toISOString(), text: `Moved from "${old}" to "${newStage}".` });
      saveLeads(all);
      render();
      showToast(`Moved "${target.name}" to ${newStage}.`);
    }

    function removeLead(id) {
      const all = ensureLeadsLoaded();
      const target = all.find((x) => x.id === id);
      if (!target) return false;
      const updated = all.filter((x) => x.id !== id);
      saveLeads(updated);
      render();
      showToast(`Removed lead "${target.name}".`);
      return true;
    }

    function renderTabs(leads) {
      if (!tabsWrap) return;
      const tabDefs = [
        { key: "all", label: "All Leads" },
        { key: "New enquiry", label: "New enquiry" },
        { key: "Contacted", label: "Contacted" },
        { key: "Consultation booked", label: "Consultation booked" },
        { key: "Fee proposal sent", label: "Fee proposal sent" },
        { key: "Enrolled", label: "Enrolled" },
        { key: "Lost / follow-up", label: "Lost / follow-up" }
      ];
      tabsWrap.innerHTML = tabDefs.map((t) => {
        const count = t.key === "all" ? leads.length : leads.filter((l) => l.stage === t.key).length;
        return `<button type="button" class="crm-tab${activeTab === t.key ? " active" : ""}" data-crm-tab="${escapeHtml(t.key)}" role="tab" aria-selected="${activeTab === t.key}">${escapeHtml(t.label)} <span class="crm-tab-count">${count}</span></button>`;
      }).join("");

      tabsWrap.querySelectorAll("[data-crm-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeTab = btn.getAttribute("data-crm-tab");
          if (stageFilter) stageFilter.value = activeTab;
          render();
        });
      });
    }

    function render() {
      const leads = ensureLeadsLoaded();
      const q = (searchInput?.value || "").toLowerCase().trim();
      const st = stageFilter?.value || activeTab || "all";
      activeTab = st;

      renderTabs(leads);

      // Update summary tiles
      const elTotal = document.getElementById("stat-total");
      const elNew = document.getElementById("stat-new");
      const elContacted = document.getElementById("stat-contacted");
      const elEnrolled = document.getElementById("stat-enrolled");
      if (elTotal) elTotal.textContent = String(leads.length);
      if (elNew) elNew.textContent = String(leads.filter((l) => l.stage === "New enquiry").length);
      if (elContacted) elContacted.textContent = String(leads.filter((l) => l.stage === "Contacted").length);
      if (elEnrolled) elEnrolled.textContent = String(leads.filter((l) => l.stage === "Enrolled").length);

      const filtered = leads.filter((l) => {
        const matchStage = st === "all" || l.stage === st;
        const blob = `${l.id} ${l.name} ${l.email} ${l.phone} ${l.country} ${l.city} ${l.timezone} ${l.programme} ${l.grade} ${l.board} ${l.level} ${l.timing} ${l.source} ${l.submittedPage} ${l.notes}`.toLowerCase();
        const matchQuery = !q || blob.includes(q);
        return matchStage && matchQuery;
      });

      if (!filtered.length) {
        tableBody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:36px; color:var(--ink-muted);">No leads in this view. Try switching category tabs, clearing search, or submitting a form on the <a href="consultation.html">Consultation page</a>.</td></tr>`;
        return;
      }

      tableBody.innerHTML = filtered.map((l) => {
        const options = LEAD_STAGES.map((stage) => `<option value="${escapeHtml(stage)}"${stage === l.stage ? " selected" : ""}>${escapeHtml(stage)}</option>`).join("");
        const isContacted = l.stage === "Contacted";
        return `
          <tr>
            <td>
              <strong>${escapeHtml(l.name)}</strong>
              ${l.isSample ? '<span class="status-tag status-neutral" style="margin-left:5px;">Sample</span>' : '<span class="status-tag status-good" style="margin-left:5px;">New form</span>'}
              <div class="small muted">${escapeHtml(l.id)}</div>
              <div class="small muted">${escapeHtml(formatDate(l.createdAt))}</div>
            </td>
            <td>
              <div><a href="mailto:${encodeURIComponent(l.email || "")}">${escapeHtml(l.email || "—")}</a></div>
              <div class="small muted">${escapeHtml(l.phone || "—")}</div>
              <div class="small muted">Pref: ${escapeHtml(l.channel || "Email")}</div>
            </td>
            <td>
              ${escapeHtml([l.city, l.country].filter(Boolean).join(", ") || "—")}
              <div class="small muted">${escapeHtml(l.timezone || "")}</div>
            </td>
            <td>
              <strong>${escapeHtml(l.programme || "—")}</strong>
              <div class="small muted">${escapeHtml([l.studentAge, l.grade, l.board && l.board !== "N/A" ? l.board : ""].filter(Boolean).join(" · ") || "—")}</div>
              <div class="small muted">${escapeHtml(l.level || "")}</div>
            </td>
            <td>
              <div>${escapeHtml(l.timing || "—")}</div>
              <div class="small muted">Source: ${escapeHtml(l.source || "—")}</div>
              <div class="small muted">Page: ${escapeHtml(l.submittedPage || "—")}</div>
            </td>
            <td>
              <span class="status-tag ${l.privacyConsent ? "status-good" : "status-practice"}">${l.privacyConsent ? "Privacy ✓" : "No consent"}</span>
              <div class="small muted" style="margin-top:4px;">Mktg: ${l.marketingConsent ? "Opt-in" : "No"}</div>
            </td>
            <td>
              <select class="form-control" style="padding:6px 10px; font-size:0.83rem; min-width:168px;" data-lead-stage="${escapeHtml(l.id)}" aria-label="Stage for ${escapeHtml(l.name)}">
                ${options}
              </select>
              <input type="date" class="form-control" style="padding:5px 8px; font-size:0.82rem; min-width:142px; margin-top:6px;" value="${escapeHtml(l.followUpDate || "")}" data-lead-followup="${escapeHtml(l.id)}" aria-label="Follow-up date for ${escapeHtml(l.name)}" />
            </td>
            <td>
              <div class="crm-actions">
                ${isContacted
                  ? `<span class="status-tag status-good" style="text-align:center;">✓ Contacted</span>`
                  : `<button class="btn btn-sage btn-sm" type="button" data-lead-contacted="${escapeHtml(l.id)}">Mark Contacted</button>`
                }
                <button class="btn btn-outline btn-sm" type="button" data-lead-view="${escapeHtml(l.id)}">View / Notes</button>
                <button class="btn btn-danger-outline btn-sm" type="button" data-lead-delete="${escapeHtml(l.id)}">Remove</button>
              </div>
            </td>
          </tr>
        `;
      }).join("");

      tableBody.querySelectorAll("[data-lead-stage]").forEach((sel) => {
        sel.addEventListener("change", () => moveLeadStage(sel.getAttribute("data-lead-stage"), sel.value));
      });

      tableBody.querySelectorAll("[data-lead-contacted]").forEach((btn) => {
        btn.addEventListener("click", () => moveLeadStage(btn.getAttribute("data-lead-contacted"), "Contacted"));
      });

      tableBody.querySelectorAll("[data-lead-view]").forEach((btn) => {
        btn.addEventListener("click", () => openDetailModal(btn.getAttribute("data-lead-view")));
      });

      tableBody.querySelectorAll("[data-lead-followup]").forEach((inp) => {
        inp.addEventListener("change", () => {
          const all = ensureLeadsLoaded();
          const target = all.find((x) => x.id === inp.getAttribute("data-lead-followup"));
          if (target) {
            target.followUpDate = inp.value;
            saveLeads(all);
            showToast(`Follow-up date updated for ${target.name}.`);
          }
        });
      });

      tableBody.querySelectorAll("[data-lead-delete]").forEach((btn) => {
        btn.addEventListener("click", () => removeLead(btn.getAttribute("data-lead-delete")));
      });
    }

    if (searchInput) searchInput.addEventListener("input", render);
    if (stageFilter) stageFilter.addEventListener("change", () => { activeTab = stageFilter.value; render(); });
    if (modalClose) modalClose.addEventListener("click", closeModal);
    if (modal) {
      modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
    }

    if (exportBtn) {
      exportBtn.addEventListener("click", () => {
        const leads = ensureLeadsLoaded();
        const headers = ["ID", "SubmittedAt", "SubmittedPage", "Name", "Email", "Phone", "Country", "City", "Timezone", "Age", "Grade", "Board", "Programme", "Level", "Timing", "Channel", "Source", "Stage", "FollowUpDate", "PrivacyConsent", "MarketingConsent", "Notes"];
        const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
        const rows = leads.map((l) => [l.id, l.createdAt, l.submittedPage, l.name, l.email, l.phone, l.country, l.city, l.timezone, l.studentAge, l.grade, l.board, l.programme, l.level, l.timing, l.channel, l.source, l.stage, l.followUpDate, l.privacyConsent, l.marketingConsent, l.notes].map(csvCell).join(","));
        const csv = [headers.join(","), ...rows].join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `academy-leads-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        showToast("Exported all leads to CSV.");
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        const existing = ensureLeadsLoaded();
        const existingIds = new Set(existing.map((l) => l.id));
        const samples = getSampleLeads().filter((s) => !existingIds.has(s.id));
        saveLeads([...existing, ...samples]);
        render();
        showToast(samples.length ? `Loaded ${samples.length} sample row(s).` : "Sample rows are already present.");
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        saveLeads([]);
        render();
        showToast("All leads cleared from local browser storage.");
      });
    }

    render();
  }

  document.addEventListener("DOMContentLoaded", () => {
    hydrateConfig();
    initMobileNav();
    initDropdowns();
    initActiveNav();
    initFAQ();
    initReveal();
    initCurrencyToggle();
    initEnquiryForms();
    initArticleModals();
    initLeadCRM();
  });
})();
