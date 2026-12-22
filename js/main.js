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
    document.querySelectorAll("[data-cfg-year]").forEach((el) => {
      el.textContent = String(new Date().getFullYear());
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

  // Enquiry / Free Consultation Form Handling (streamlined mobile-friendly fields)
  function initEnquiryForms() {
    const forms = document.querySelectorAll("form[data-enquiry-form]");
    if (!forms.length) return;

    const params = new URLSearchParams(window.location.search);

    forms.forEach((form) => {
      const progInput = form.querySelector("[name='programme']");
      if (progInput && params.get("programme")) {
        for (const opt of progInput.options) {
          if (opt.value.toLowerCase().includes(params.get("programme").toLowerCase())) {
            opt.selected = true;
            break;
          }
        }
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

        const planParam = params.get("plan");
        const lead = {
          id: `LEAD-${Date.now().toString().slice(-6)}`,
          createdAt: new Date().toISOString(),
          name: String(fd.get("name") || "").trim(),
          email: String(fd.get("email") || "").trim(),
          phone: String(fd.get("phone") || "").trim(),
          country: String(fd.get("country") || "").trim(),
          grade: String(fd.get("grade") || "").trim(),
          board: String(fd.get("board") || "").trim(),
          programme: String(fd.get("programme") || "").trim(),
          level: String(fd.get("level") || "").trim(),
          channel: String(fd.get("preferred_channel") || "Email").trim(),
          source: String(fd.get("source") || "").trim(),
          submittedPage: window.location.pathname.split("/").pop() || "index.html",
          formId: form.id || "enquiry-form",
          notes: planParam ? `Interested in the ${planParam} plan.` : "",
          privacyConsent: fd.get("privacy_consent") === "on",
          stage: "New enquiry",
          followUpDate: "",
          isSample: false,
          activities: [
            { at: new Date().toISOString(), text: `Submitted via ${window.location.pathname.split("/").pop() || "website"}.` }
          ]
        };

        // 1. Always keep a local copy for instant preview
        addLead(lead);

        // 2. Send live to free Google Sheets Apps Script (preferred) or Formspree/Web3Forms
        let remoteSent = false;
        let remoteNote = "";
        const sheetUrl = (CFG.integrations?.googleSheetUrl || "").trim();
        try {
          if (sheetUrl) {
            // text/plain avoids CORS preflight OPTIONS failure on Google Apps Script
            const resp = await fetch(sheetUrl, {
              method: "POST",
              headers: { "Content-Type": "text/plain;charset=utf-8" },
              body: JSON.stringify({ action: "create", lead })
            });
            if (resp.ok) {
              const data = await resp.json().catch(() => ({ ok: true }));
              remoteSent = data.ok !== false;
            }
          } else if (CFG.integrations?.formspreeEndpoint) {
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
        } catch (_) {
          remoteNote = "Could not reach the online sheet right now. Your enquiry is saved locally — please try again shortly.";
        }

        const resultBox = form.querySelector("[data-form-result]") || form.parentElement.querySelector("[data-form-result]");
        if (resultBox) {
          resultBox.innerHTML = `
            <h4>Enquiry received — Reference ${lead.id}</h4>
            <p class="small">${remoteSent
              ? "Thank you! Your enquiry has been saved securely and our team will reach out shortly to schedule your free 15-minute consultation."
              : "Thank you! Your enquiry has been recorded. Our team will reach out shortly to schedule your free 15-minute consultation."}</p>
            ${remoteNote ? `<p class="small muted">${remoteNote}</p>` : ""}
          `;
          resultBox.classList.add("visible");
          resultBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = origLabel;
        }
        form.reset();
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

  // Helper: SHA-256 hex digest using Web Crypto API
  async function sha256Hex(text) {
    const data = new TextEncoder().encode(text);
    const hash = await crypto.subtle.digest("SHA-256", data);
    return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  // Admin Panel — Password-Protected Live Google Sheets + Local Preview (leads.html)
  function initLeadCRM() {
    const tableBody = document.getElementById("crm-table-body");
    const authGate = document.getElementById("crm-auth-gate");
    const panelWrap = document.getElementById("crm-panel-content");
    if (!tableBody || !authGate || !panelWrap) return;

    const SESSION_KEY = "ola_admin_session_pass_v1";
    const sheetUrl = (CFG.integrations?.googleSheetUrl || "").trim();
    const isLiveMode = Boolean(sheetUrl);

    const authForm = document.getElementById("crm-auth-form");
    const pwInput = document.getElementById("crm-password-input");
    const pwToggle = document.getElementById("crm-password-toggle");
    const authErr = document.getElementById("crm-auth-error");
    const authModeNote = document.getElementById("crm-auth-mode-note");
    const lockBtn = document.getElementById("crm-lock-btn");
    const refreshBtn = document.getElementById("crm-refresh-btn");
    const modeBadge = document.getElementById("crm-mode-badge");
    const modeNotice = document.getElementById("crm-mode-notice");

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
    let currentPasscode = "";
    let liveLeadsCache = [];

    if (modeBadge) {
      modeBadge.textContent = isLiveMode ? "Live Google Sheet Connected" : "Local Preview Mode";
      modeBadge.className = `status-tag ${isLiveMode ? "status-good" : "status-practice"}`;
    }
    if (modeNotice) {
      modeNotice.innerHTML = isLiveMode
        ? "<strong>Live data active:</strong> Showing enquiries fetched directly from your private Google Sheet. Changes made here sync live to Google Sheets."
        : "<strong>Local preview mode:</strong> Form submissions are currently stored only in <strong>this browser</strong>. To store &amp; fetch live data across all devices for free on GitHub Pages, follow the 3-minute setup in <code>backend/google-apps-script.gs</code> and paste the Web App URL into <code>js/config.js</code>.";
    }
    if (isLiveMode) {
      if (resetBtn) resetBtn.style.display = "none";
      if (clearBtn) clearBtn.style.display = "none";
    } else if (refreshBtn) {
      refreshBtn.style.display = "none";
    }

    function showToast(msg) {
      if (!toastEl) return;
      toastEl.textContent = msg;
      toastEl.classList.add("show");
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
    }

    function showAuthError(msg) {
      if (!authErr) return;
      authErr.textContent = msg;
      authErr.classList.add("visible");
    }

    function clearAuthError() {
      if (!authErr) return;
      authErr.textContent = "";
      authErr.classList.remove("visible");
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
          grade: "Grade 7",
          board: "CBSE",
          programme: "Hindi School Tuition",
          level: "Intermediate (needs grammar help)",
          channel: "Email",
          submittedPage: "hindi-tuition-for-cbse-students.html",
          notes: "Illustrative sample row — preparing for annual exams.",
          privacyConsent: true,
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
          grade: "Grade 4",
          board: "CBSE",
          programme: "Hindi Classes for Kids Abroad",
          level: "Beginner reading & writing",
          channel: "Email",
          submittedPage: "hindi-classes-for-kids-in-uae.html",
          notes: "Illustrative sample row — non-Hindi-speaking home.",
          privacyConsent: true,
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
          grade: "Adult Beginner",
          board: "N/A",
          programme: "Spoken Hindi for Beginners",
          level: "Complete beginner",
          channel: "Phone call",
          submittedPage: "hindi-for-tamil-speakers.html",
          notes: "Illustrative sample row — conversational Hindi for work.",
          privacyConsent: true,
          stage: "Consultation booked",
          followUpDate: "2026-12-25",
          isSample: true,
          activities: [{ at: "2026-12-22T06:00:00Z", text: "Awaiting 15-min consultation slot." }]
        }
      ];
    }

    function getLocalLeads() {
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

    function getLeads() {
      return isLiveMode ? liveLeadsCache : getLocalLeads();
    }

    async function fetchLiveLeads(passcode) {
      const url = `${sheetUrl}${sheetUrl.includes("?") ? "&" : "?"}action=list&passcode=${encodeURIComponent(passcode)}`;
      const resp = await fetch(url, { method: "GET" });
      if (!resp.ok) throw new Error("Unable to reach Google Sheet Web App.");
      const data = await resp.json();
      if (!data.ok) throw new Error(data.error || "Invalid passcode.");
      liveLeadsCache = Array.isArray(data.leads) ? data.leads : [];
      return liveLeadsCache;
    }

    async function syncLiveUpdate(lead) {
      if (!isLiveMode) return true;
      const resp = await fetch(sheetUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "update", passcode: currentPasscode, lead })
      });
      const data = await resp.json();
      if (!data.ok) throw new Error(data.error || "Update failed.");
      return true;
    }

    async function syncLiveDelete(id) {
      if (!isLiveMode) return true;
      const resp = await fetch(sheetUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "delete", passcode: currentPasscode, id })
      });
      const data = await resp.json();
      if (!data.ok) throw new Error(data.error || "Delete failed.");
      return true;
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
      const l = getLeads().find((x) => x.id === leadId);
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
          <div class="detail-item"><dt>Country</dt><dd>${escapeHtml(l.country || "—")}</dd></div>
          <div class="detail-item"><dt>Preferred Channel</dt><dd>${escapeHtml(l.channel || "—")}</dd></div>
          <div class="detail-item"><dt>Programme</dt><dd>${escapeHtml(l.programme || "—")}</dd></div>
          <div class="detail-item"><dt>Grade / Board</dt><dd>${escapeHtml([l.grade, l.board && l.board !== "N/A" ? l.board : ""].filter(Boolean).join(" · ") || "—")}</dd></div>
          <div class="detail-item"><dt>Current Level</dt><dd>${escapeHtml(l.level || "—")}</dd></div>
          <div class="detail-item"><dt>Privacy Consent</dt><dd>${l.privacyConsent ? "Yes (recorded)" : "No"}</dd></div>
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
            <label for="modal-notes-input">Admin Notes</label>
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

      modalBody.querySelector("#modal-save-changes")?.addEventListener("click", async () => {
        const list = getLeads();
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
        try {
          if (isLiveMode) {
            await syncLiveUpdate(item);
          } else {
            saveLeads(list);
          }
          render();
          openDetailModal(leadId);
          showToast(`Saved updates for ${item.name}.`);
        } catch (err) {
          showToast(`Sync failed: ${err.message}`);
        }
      });

      modalBody.querySelector("#modal-mark-contacted")?.addEventListener("click", async () => {
        await moveLeadStage(leadId, "Contacted");
        openDetailModal(leadId);
      });

      modalBody.querySelector("#modal-remove-lead")?.addEventListener("click", async () => {
        if (await removeLead(leadId)) closeModal();
      });

      modal.classList.add("open");
      document.body.style.overflow = "hidden";
    }

    async function moveLeadStage(id, newStage) {
      const all = getLeads();
      const target = all.find((x) => x.id === id);
      if (!target || target.stage === newStage) return;
      const old = target.stage;
      target.stage = newStage;
      target.activities = target.activities || [];
      target.activities.push({ at: new Date().toISOString(), text: `Moved from "${old}" to "${newStage}".` });
      try {
        if (isLiveMode) {
          await syncLiveUpdate(target);
        } else {
          saveLeads(all);
        }
        render();
        showToast(`Moved "${target.name}" to ${newStage}.`);
      } catch (err) {
        target.stage = old;
        target.activities.pop();
        render();
        showToast(`Could not update: ${err.message}`);
      }
    }

    async function removeLead(id) {
      const all = getLeads();
      const target = all.find((x) => x.id === id);
      if (!target) return false;
      try {
        if (isLiveMode) {
          await syncLiveDelete(id);
          liveLeadsCache = all.filter((x) => x.id !== id);
        } else {
          saveLeads(all.filter((x) => x.id !== id));
        }
        render();
        showToast(`Removed lead "${target.name}".`);
        return true;
      } catch (err) {
        showToast(`Could not remove: ${err.message}`);
        return false;
      }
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
      const leads = getLeads();
      const q = (searchInput?.value || "").toLowerCase().trim();
      const st = stageFilter?.value || activeTab || "all";
      activeTab = st;

      renderTabs(leads);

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
        const blob = `${l.id} ${l.name} ${l.email} ${l.phone} ${l.country} ${l.programme} ${l.grade} ${l.board} ${l.level} ${l.notes}`.toLowerCase();
        return matchStage && (!q || blob.includes(q));
      });

      if (!filtered.length) {
        tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:36px; color:var(--ink-muted);">No leads in this view. Try switching category tabs, clearing search, or submitting a form on the <a href="consultation.html">Consultation page</a>.</td></tr>`;
        return;
      }

      tableBody.innerHTML = filtered.map((l) => {
        const options = LEAD_STAGES.map((stage) => `<option value="${escapeHtml(stage)}"${stage === l.stage ? " selected" : ""}>${escapeHtml(stage)}</option>`).join("");
        const isContacted = l.stage === "Contacted";
        return `
          <tr>
            <td>
              <strong>${escapeHtml(l.name)}</strong>
              ${l.isSample ? '<span class="status-tag status-neutral" style="margin-left:5px;">Sample</span>' : '<span class="status-tag status-good" style="margin-left:5px;">Live</span>'}
              <div class="small muted">${escapeHtml(l.id)}</div>
              <div class="small muted">${escapeHtml(formatDate(l.createdAt))}</div>
            </td>
            <td>
              <div><a href="mailto:${encodeURIComponent(l.email || "")}">${escapeHtml(l.email || "—")}</a></div>
              <div class="small muted">${escapeHtml(l.phone || "—")}</div>
              <div class="small muted">Pref: ${escapeHtml(l.channel || "Email")}</div>
            </td>
            <td>${escapeHtml(l.country || "—")}</td>
            <td>
              <strong>${escapeHtml(l.programme || "—")}</strong>
              <div class="small muted">${escapeHtml([l.grade, l.board && l.board !== "N/A" ? l.board : ""].filter(Boolean).join(" · ") || "—")}</div>
              <div class="small muted">${escapeHtml(l.level || "")}</div>
            </td>
            <td>
              <span class="status-tag ${l.privacyConsent ? "status-good" : "status-practice"}">${l.privacyConsent ? "Privacy ✓" : "No consent"}</span>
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
        inp.addEventListener("change", async () => {
          const all = getLeads();
          const target = all.find((x) => x.id === inp.getAttribute("data-lead-followup"));
          if (!target) return;
          target.followUpDate = inp.value;
          try {
            if (isLiveMode) {
              await syncLiveUpdate(target);
            } else {
              saveLeads(all);
            }
            showToast(`Follow-up date updated for ${target.name}.`);
          } catch (err) {
            showToast(`Could not update date: ${err.message}`);
          }
        });
      });
      tableBody.querySelectorAll("[data-lead-delete]").forEach((btn) => {
        btn.addEventListener("click", () => removeLead(btn.getAttribute("data-lead-delete")));
      });
    }

    function unlockUI() {
      authGate.style.display = "none";
      panelWrap.classList.remove("crm-panel-hidden");
      render();
    }

    function lockUI() {
      sessionStorage.removeItem(SESSION_KEY);
      currentPasscode = "";
      liveLeadsCache = [];
      panelWrap.classList.add("crm-panel-hidden");
      authGate.style.display = "block";
      if (pwInput) pwInput.value = "";
      clearAuthError();
    }

    async function verifyAndUnlock(passcode, silent) {
      if (!passcode) {
        if (!silent) showAuthError("Please enter the admin passcode.");
        return false;
      }
      try {
        if (isLiveMode) {
          await fetchLiveLeads(passcode);
        } else {
          const expectedHash = (CFG.admin?.localPasswordSha256 || "").toLowerCase();
          const enteredHash = (await sha256Hex(passcode)).toLowerCase();
          if (!expectedHash || enteredHash !== expectedHash) {
            if (!silent) showAuthError("Incorrect password. Please try again.");
            return false;
          }
        }
        currentPasscode = passcode;
        sessionStorage.setItem(SESSION_KEY, passcode);
        clearAuthError();
        unlockUI();
        return true;
      } catch (err) {
        if (!silent) showAuthError(err.message || "Authentication failed.");
        return false;
      }
    }

    if (pwToggle && pwInput) {
      pwToggle.addEventListener("click", () => {
        const show = pwInput.type === "password";
        pwInput.type = show ? "text" : "password";
        pwToggle.textContent = show ? "Hide" : "Show";
      });
    }

    if (authForm) {
      authForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const btn = authForm.querySelector("button[type='submit']");
        const orig = btn ? btn.textContent : "";
        if (btn) { btn.disabled = true; btn.textContent = "Verifying…"; }
        await verifyAndUnlock((pwInput?.value || "").trim(), false);
        if (btn) { btn.disabled = false; btn.textContent = orig; }
      });
    }

    if (lockBtn) lockBtn.addEventListener("click", () => { lockUI(); showToast("Admin Panel locked."); });

    if (refreshBtn) {
      refreshBtn.addEventListener("click", async () => {
        try {
          refreshBtn.disabled = true;
          refreshBtn.textContent = "Refreshing…";
          await fetchLiveLeads(currentPasscode);
          render();
          showToast("Synced latest leads from Google Sheets.");
        } catch (err) {
          showToast(`Refresh failed: ${err.message}`);
        } finally {
          refreshBtn.disabled = false;
          refreshBtn.textContent = "Refresh Live";
        }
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
        const leads = getLeads();
        const headers = ["ID", "SubmittedAt", "SubmittedPage", "Name", "Email", "Phone", "Country", "Grade", "Board", "Programme", "Level", "Channel", "Stage", "FollowUpDate", "PrivacyConsent", "Notes"];
        const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
        const rows = leads.map((l) => [l.id, l.createdAt, l.submittedPage, l.name, l.email, l.phone, l.country, l.grade, l.board, l.programme, l.level, l.channel, l.stage, l.followUpDate, l.privacyConsent, l.notes].map(csvCell).join(","));
        const csv = [headers.join(","), ...rows].join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `academy-leads-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        showToast("Exported leads to CSV.");
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        const existing = getLocalLeads();
        const existingIds = new Set(existing.map((l) => l.id));
        const samples = getSampleLeads().filter((s) => !existingIds.has(s.id));
        saveLeads([...existing, ...samples]);
        render();
        showToast(samples.length ? `Loaded ${samples.length} sample row(s).` : "Sample rows already present.");
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        saveLeads([]);
        render();
        showToast("All local leads cleared.");
      });
    }

    // Auto-unlock only for the current browser tab session if already signed in
    const savedPass = sessionStorage.getItem(SESSION_KEY);
    if (savedPass) {
      verifyAndUnlock(savedPass, true).then((ok) => {
        if (!ok) lockUI();
      });
    }
  }

  // Interactive Hindi Mini Practice (Letter -> Word pronunciation modal)
  function initMiniPractice() {
    const openBtn = document.getElementById("open-mini-practice");
    const modal = document.getElementById("mini-practice-modal");
    if (!openBtn || !modal) return;

    const CARDS = [
      { letter: "अ", type: "vowel", sound: "a (as in America)", word: "अनार", translit: "Anaar", meaning: "Pomegranate", tip: "Short, relaxed open mouth sound — say 'uh-naar'." },
      { letter: "आ", type: "vowel", sound: "aa (as in father)", word: "आम", translit: "Aam", meaning: "Mango", tip: "Hold the vowel slightly longer than अ." },
      { letter: "इ", type: "vowel", sound: "i (as in sit)", word: "इमली", translit: "Imli", meaning: "Tamarind", tip: "Quick, crisp smile sound — don't stretch it." },
      { letter: "ई", type: "vowel", sound: "ee (as in tree)", word: "ईख", translit: "Eekh", meaning: "Sugarcane", tip: "Stretch the 'ee' sound gently." },
      { letter: "उ", type: "vowel", sound: "u (as in put)", word: "उल्लू", translit: "Ulloo", meaning: "Owl", tip: "Short rounded-lip sound." },
      { letter: "ऊ", type: "vowel", sound: "oo (as in moon)", word: "ऊन", translit: "Oon", meaning: "Wool", tip: "Rounded lips held a beat longer." },
      { letter: "क", type: "consonant", sound: "ka (clean, soft k)", word: "कमल", translit: "Kamal", meaning: "Lotus", tip: "Keep it crisp without an extra puff of air." },
      { letter: "ख", type: "consonant", sound: "kha (aspirated k)", word: "खरगोश", translit: "Khargosh", meaning: "Rabbit", tip: "Feel a light puff of air on your palm after 'k'." },
      { letter: "ग", type: "consonant", sound: "ga (as in go)", word: "गमला", translit: "Gamla", meaning: "Flower pot", tip: "Voiced soft sound from the back of the throat." },
      { letter: "च", type: "consonant", sound: "cha (as in chair)", word: "चम्मच", translit: "Chammach", meaning: "Spoon", tip: "Touch the tip of your tongue behind top teeth." },
      { letter: "ज", type: "consonant", sound: "ja (as in jam)", word: "जहाज", translit: "Jahaaz", meaning: "Ship", tip: "Smooth voiced 'j' sound." },
      { letter: "त", type: "consonant", sound: "ta (soft dental t)", word: "तरबूज", translit: "Tarbooz", meaning: "Watermelon", tip: "Touch tongue gently to back of front teeth (softer than English 't')." },
      { letter: "प", type: "consonant", sound: "pa (clean p)", word: "पतंग", translit: "Patang", meaning: "Kite", tip: "Lips pop cleanly without extra breath." },
      { letter: "म", type: "consonant", sound: "ma (as in mother)", word: "मछली", translit: "Machhli", meaning: "Fish", tip: "Gentle humming 'm' sound." },
      { letter: "र", type: "consonant", sound: "ra (light tap r)", word: "रस्सी", translit: "Rassi", meaning: "Rope", tip: "Give the tongue tip a single quick tap." },
      { letter: "स", type: "consonant", sound: "sa (as in sun)", word: "सेब", translit: "Seb", meaning: "Apple", tip: "Clean crisp 's' sound." },
      { letter: "ह", type: "consonant", sound: "ha (as in hat)", word: "हाथी", translit: "Haathi", meaning: "Elephant", tip: "Light airy 'h' sound." }
    ];

    const closeBtn = modal.querySelector(".modal-close");
    const letterEl = document.getElementById("practice-letter");
    const soundEl = document.getElementById("practice-sound");
    const wordEl = document.getElementById("practice-word");
    const meaningEl = document.getElementById("practice-word-meaning");
    const countEl = document.getElementById("practice-counter");
    const starsEl = document.getElementById("practice-stars");
    const tipEl = document.getElementById("practice-tip");
    const hearLetterBtn = document.getElementById("practice-hear-letter");
    const hearWordBtn = document.getElementById("practice-hear-word");
    const markBtn = document.getElementById("practice-mark-btn");
    const prevBtn = document.getElementById("practice-prev");
    const nextBtn = document.getElementById("practice-next");
    const shuffleBtn = document.getElementById("practice-shuffle");
    const slowToggle = document.getElementById("practice-slow-toggle");
    const tabBtns = modal.querySelectorAll("[data-practice-filter]");

    let filter = "all";
    let list = CARDS.slice();
    let idx = 0;
    const practised = new Set();

    function pickHindiVoice() {
      if (!("speechSynthesis" in window)) return null;
      const voices = window.speechSynthesis.getVoices() || [];
      return voices.find((v) => v.lang === "hi-IN") || voices.find((v) => v.lang.toLowerCase().startsWith("hi")) || null;
    }

    function speakText(text, label) {
      if (!("speechSynthesis" in window)) {
        tipEl.textContent = `Audio isn't supported here — say "${label}" aloud using the guide above!`;
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        const hv = pickHindiVoice();
        if (hv) u.voice = hv;
        u.lang = "hi-IN";
        u.rate = slowToggle?.checked ? 0.62 : 0.88;
        u.pitch = 1.02;
        u.onerror = () => {
          tipEl.textContent = `Tip: Say "${label}" aloud following the phonetic guide above.`;
        };
        window.speechSynthesis.speak(u);
        tipEl.textContent = hv
          ? `Playing ${label} (${slowToggle?.checked ? "slow" : "normal"} speed). Now say it out loud!`
          : `Playing ${label} — if your device lacks a Hindi voice, follow the phonetic guide above!`;
      } catch (_) {
        tipEl.textContent = `Say "${label}" aloud following the phonetic guide above!`;
      }
    }

    function renderCard() {
      const c = list[idx];
      if (!c) return;
      letterEl.textContent = c.letter;
      soundEl.textContent = `Sound: ${c.sound}`;
      wordEl.textContent = c.word;
      meaningEl.textContent = `${c.translit} — ${c.meaning}`;
      countEl.textContent = `${idx + 1} / ${list.length}`;
      starsEl.textContent = `⭐ ${practised.size} practised`;
      tipEl.textContent = c.tip;
      if (markBtn) {
        const done = practised.has(c.letter);
        markBtn.textContent = done ? "✓ Practised" : "Mark Practised";
        markBtn.className = `btn btn-sm ${done ? "btn-sage" : "btn-outline"}`;
      }
    }

    function setFilter(nextFilter) {
      filter = nextFilter;
      list = filter === "all" ? CARDS.slice() : CARDS.filter((c) => c.type === filter);
      idx = 0;
      tabBtns.forEach((b) => {
        const active = b.getAttribute("data-practice-filter") === filter;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      renderCard();
    }

    function openModal() {
      renderCard();
      modal.classList.add("open");
      document.body.style.overflow = "hidden";
      if ("speechSynthesis" in window) window.speechSynthesis.getVoices();
    }

    function closeModal() {
      modal.classList.remove("open");
      document.body.style.overflow = "";
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    }

    openBtn.addEventListener("click", openModal);
    closeBtn?.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
    document.addEventListener("keydown", (e) => {
      if (!modal.classList.contains("open")) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowRight") { idx = (idx + 1) % list.length; renderCard(); }
      if (e.key === "ArrowLeft") { idx = (idx - 1 + list.length) % list.length; renderCard(); }
    });

    tabBtns.forEach((b) => b.addEventListener("click", () => setFilter(b.getAttribute("data-practice-filter"))));
    hearLetterBtn?.addEventListener("click", () => {
      const c = list[idx];
      speakText(c.letter, `${c.letter} (${c.sound})`);
    });
    hearWordBtn?.addEventListener("click", () => {
      const c = list[idx];
      speakText(c.word, `${c.word} (${c.translit})`);
    });
    markBtn?.addEventListener("click", () => {
      const c = list[idx];
      if (practised.has(c.letter)) practised.delete(c.letter);
      else practised.add(c.letter);
      renderCard();
    });
    prevBtn?.addEventListener("click", () => { idx = (idx - 1 + list.length) % list.length; renderCard(); });
    nextBtn?.addEventListener("click", () => { idx = (idx + 1) % list.length; renderCard(); });
    shuffleBtn?.addEventListener("click", () => {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      idx = 0;
      renderCard();
    });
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
    initMiniPractice();
  });
})();
