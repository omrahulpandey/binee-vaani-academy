/* ============================================================================
   Online Learning Academy — Central Site Configuration
   ----------------------------------------------------------------------------
   Edit this ONE file to customize the entire website with your real details.
   Everything across navigation, footer, consultation forms, pricing links,
   admin panel access, and live backend reads from window.ACADEMY_CONFIG.
   ============================================================================ */

window.ACADEMY_CONFIG = {
  // Brand & positioning
  brandName: "Online Learning Academy",
  brandShort: "OLA",
  brandTagline: "Personalised Hindi classes for school students, beginners & international learners.",
  hindiWordmark: "हिन्दी शिक्षा",
  city: "Bengaluru, India",

  // Lead Educator (replace with real name, qualifications & photo)
  teacher: {
    name: "Lead Hindi Educator",
    role: "Founder & Senior Hindi Faculty",
    experienceYears: "12+",
    qualifications: "Graduate & Certified Hindi Educator",
    languages: "Hindi, English",
    regionsTaught: "India (incl. Karnataka & Tamil Nadu) and UAE",
    photo: "assets/images/teacher-portrait.svg",
    introVideoUrl: ""
  },

  // Contact channels (replace placeholders before going live)
  contact: {
    email: "admissions@onlinelearningacademy.in",
    phoneDisplay: "+91 98000 00000",
    phoneHref: "tel:+919800000000",
    hoursGST: "Mon–Sat, 7:30 AM – 6:30 PM GST (UAE)",
    grievanceEmail: "privacy@onlinelearningacademy.in",
    siteUrl: "https://your-domain.com"
  },

  // Free Live Backend Integrations (recommended: Google Sheets + Apps Script)
  integrations: {
    // Paste your deployed Google Apps Script Web App URL (ends with /exec)
    // Setup guide: backend/google-apps-script.gs & README.md
    googleSheetUrl: "https://script.google.com/macros/s/AKfycbzKbGevRXvUu0Cndf5iNe1Bf-5yiKzJuFAiQA-yrSh4ueXoXLhauBcyCNJw_UP6o5gOTQ/exec",
    // Optional email-only fallback (if you don't use Google Sheets):
    formspreeEndpoint: "",
    web3formsKey: "",
    calendlyUrl: "",
    analyticsId: ""
  },

  // Admin Panel (leads.html) access control
  // NOTE: When `googleSheetUrl` is set, the passcode is verified on Google's
  // servers (Script Property ADMIN_PASSCODE). When running in local browser
  // preview mode (no Google Sheet URL yet), leads.html checks against the
  // SHA-256 hash below.
  // Default preview password:  OLA@Admin2026
  // To generate a new SHA-256 hash in your browser console:
  //   crypto.subtle.digest("SHA-256", new TextEncoder().encode("YourNewPass"))
  //     .then(b => console.log([...new Uint8Array(b)].map(x => x.toString(16).padStart(2,"0")).join("")));
  admin: {
    localPasswordSha256: "88c506693c3a1d17e4fc9725b960948236798e95fa6005053403e651d6181fe6"
  },

  // Optional Razorpay / Payment Links
  payments: {
    basicIN: "",
    standardIN: "",
    intensiveIN: "",
    basicINTL: "",
    standardINTL: "",
    intensiveINTL: ""
  },

  // Social links (leave blank to hide link)
  social: {
    instagram: "",
    youtube: "",
    facebook: ""
  },

  // Pricing display values
  pricing: {
    currencyNote: "Final fees confirmed after your free 15-minute consultation.",
    india: {
      symbol: "₹",
      schoolPerClass: "500–650",
      spokenPerClass: "450–600",
      basicMonthly: "2,200",
      standardMonthly: "4,400",
      intensiveMonthly: "6,300"
    },
    intl: {
      symbol: "$",
      schoolPerClass: "12–16",
      spokenPerClass: "12–16",
      basicMonthly: "56",
      standardMonthly: "108",
      intensiveMonthly: "156"
    }
  }
};
