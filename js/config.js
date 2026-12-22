/* ============================================================================
   Online Learning Academy — Central Site Configuration
   ----------------------------------------------------------------------------
   Edit this ONE file to customize the entire website with your real details.
   Everything across navigation, footer, consultation forms,
   pricing payment links, and policy pages reads from window.ACADEMY_CONFIG.
   ============================================================================ */

window.ACADEMY_CONFIG = {
  // Brand & positioning (Section 18 suggests working name "Online Learning Academy")
  brandName: "Online Learning Academy",
  brandShort: "OLA",
  brandTagline: "Personalised Hindi classes for school students, beginners & international learners.",
  hindiWordmark: "हिन्दी शिक्षा",
  city: "Bengaluru, India",

  // Lead Educator (replace with your sister's real name, qualifications & photo)
  teacher: {
    name: "Lead Hindi Educator",
    role: "Founder & Senior Hindi Faculty",
    experienceYears: "12+",
    qualifications: "Graduate & Certified Hindi Educator (update in js/config.js)",
    languages: "Hindi, English",
    regionsTaught: "India (incl. Karnataka & Tamil Nadu) and UAE",
    photo: "assets/images/teacher-portrait.svg",
    introVideoUrl: "" // Optional: paste a YouTube embed URL (e.g. https://www.youtube.com/embed/...)
  },

  // Contact channels (replace placeholders before going live)
  contact: {
    email: "admissions@onlinelearningacademy.in",
    phoneDisplay: "+91 98000 00000",
    phoneHref: "tel:+919800000000",
    hoursIST: "Mon–Sat, 9:00 AM – 8:00 PM IST",
    hoursGST: "Mon–Sat, 7:30 AM – 6:30 PM GST (UAE)",
    grievanceEmail: "privacy@onlinelearningacademy.in",
    siteUrl: "https://your-domain.com" // Update after deploying for SEO canonical/sitemap
  },

  // Free Form Backend (Optional — works out of the box with local preview + Email)
  // Paste a free Formspree endpoint (https://formspree.io/f/xxxxxx) OR Web3Forms access key
  integrations: {
    formspreeEndpoint: "", // e.g. "https://formspree.io/f/abc123xy"
    web3formsKey: "",      // e.g. "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
    calendlyUrl: "",       // Optional: Cal.com or Calendly booking link for 15-min slots
    analyticsId: ""        // Optional: GA4 / Plausible reference note
  },

  // Razorpay / Payment Links (paste live hosted checkout links when approved)
  payments: {
    basicIN: "",      // e.g. "https://rzp.io/l/ola-basic-in"
    standardIN: "",   // e.g. "https://rzp.io/l/ola-standard-in"
    intensiveIN: "",  // e.g. "https://rzp.io/l/ola-intensive-in"
    basicINTL: "",    // e.g. "https://rzp.io/l/ola-basic-intl"
    standardINTL: "", // e.g. "https://rzp.io/l/ola-standard-intl"
    intensiveINTL: "" // e.g. "https://rzp.io/l/ola-intensive-intl"
  },

  // Social links (leave blank to hide link)
  social: {
    instagram: "",
    youtube: "",
    facebook: ""
  },

  // Indicative initial test pricing from Blueprint Section 10
  pricing: {
    currencyNote: "Initial test pricing ranges — final quote confirmed during your free 15-minute consultation.",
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
