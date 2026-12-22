/**
 * ============================================================================
 * Online Learning Academy — Free Live Backend (Google Sheets + Apps Script)
 * ----------------------------------------------------------------------------
 * Stores all form submissions from GitHub Pages inside your PRIVATE Google Sheet
 * and lets your password-protected Admin Panel (leads.html) fetch, mark
 * Contacted, update stages, add notes, and remove rows LIVE — 100% FREE.
 *
 * SETUP (takes ~3 minutes, zero credit card):
 * 1. Create a new Google Sheet (e.g. "Hindi Academy Leads").
 * 2. Open Extensions -> Apps Script.
 * 3. Delete any starter code, paste this ENTIRE file, and click Save.
 * 4. Click Project Settings (gear icon) -> Script Properties -> Add property:
 *      Property: ADMIN_PASSCODE
 *      Value:    <choose a strong private password>
 * 5. Click Deploy -> New deployment -> Select type: Web app
 *      - Execute as: Me
 *      - Who has access: Anyone
 * 6. Authorize permissions when prompted, then copy the Web App URL
 *    (ends with /exec).
 * 7. Paste that URL into `integrations.googleSheetUrl` inside js/config.js,
 *    commit & push to GitHub. Done!
 * ============================================================================
 */

const SHEET_NAME = "Leads";
const HEADERS = [
  "id",
  "createdAt",
  "submittedPage",
  "name",
  "email",
  "phone",
  "country",
  "grade",
  "board",
  "programme",
  "level",
  "channel",
  "source",
  "privacyConsent",
  "stage",
  "followUpDate",
  "notes",
  "activitiesJson"
];

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function getPasscode() {
  return PropertiesService.getScriptProperties().getProperty("ADMIN_PASSCODE") || "";
}

function isAuthorized(passcode) {
  const expected = getPasscode();
  return Boolean(expected && passcode && String(passcode) === String(expected));
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function rowToLead(row) {
  const obj = {};
  HEADERS.forEach((h, i) => { obj[h] = row[i]; });
  obj.privacyConsent = obj.privacyConsent === true || String(obj.privacyConsent).toLowerCase() === "true";
  try {
    obj.activities = obj.activitiesJson ? JSON.parse(obj.activitiesJson) : [];
  } catch (_) {
    obj.activities = [];
  }
  delete obj.activitiesJson;
  obj.isSample = false;
  return obj;
}

function leadToRow(lead) {
  return [
    lead.id || "",
    lead.createdAt || new Date().toISOString(),
    lead.submittedPage || "",
    lead.name || "",
    lead.email || "",
    lead.phone || "",
    lead.country || "",
    lead.grade || "",
    lead.board || "",
    lead.programme || "",
    lead.level || "",
    lead.channel || "",
    lead.source || "",
    Boolean(lead.privacyConsent),
    lead.stage || "New enquiry",
    lead.followUpDate || "",
    lead.notes || "",
    JSON.stringify(lead.activities || [])
  ];
}

function findRowById(sheet, id) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) return i + 2;
  }
  return -1;
}

// Handles Admin Panel read requests: ?action=list&passcode=...
function doGet(e) {
  try {
    const action = (e.parameter && e.parameter.action) || "";
    const passcode = (e.parameter && e.parameter.passcode) || "";

    if (action === "ping") {
      return jsonOut({ ok: true, service: "OLA Leads API" });
    }

    if (action === "list") {
      if (!isAuthorized(passcode)) {
        return jsonOut({ ok: false, error: "Unauthorized: invalid passcode." });
      }
      const sheet = getSheet();
      const lastRow = sheet.getLastRow();
      if (lastRow < 2) return jsonOut({ ok: true, leads: [] });
      const rows = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
      const leads = rows
        .filter((r) => String(r[0]).trim() !== "")
        .map(rowToLead)
        .reverse(); // newest first
      return jsonOut({ ok: true, leads });
    }

    return jsonOut({ ok: false, error: "Unknown action." });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

// Handles public form submissions + protected admin actions (update / delete)
// Sent as text/plain JSON body so browsers skip CORS preflight OPTIONS checks.
function doPost(e) {
  try {
    const payload = JSON.parse((e.postData && e.postData.contents) || "{}");
    const action = payload.action || "create";
    const sheet = getSheet();

    // Public action: save new enquiry form submission
    if (action === "create") {
      const lead = payload.lead || payload;
      if (!lead.name || !lead.email) {
        return jsonOut({ ok: false, error: "Missing required fields." });
      }
      if (!lead.id) lead.id = "LEAD-" + String(Date.now()).slice(-6);
      if (!lead.createdAt) lead.createdAt = new Date().toISOString();
      if (!lead.stage) lead.stage = "New enquiry";
      if (!Array.isArray(lead.activities)) {
        lead.activities = [{ at: lead.createdAt, text: "Submitted via " + (lead.submittedPage || "website") + "." }];
      }
      sheet.appendRow(leadToRow(lead));
      return jsonOut({ ok: true, id: lead.id });
    }

    // Protected admin actions require ADMIN_PASSCODE
    if (!isAuthorized(payload.passcode)) {
      return jsonOut({ ok: false, error: "Unauthorized: invalid passcode." });
    }

    if (action === "update") {
      const lead = payload.lead;
      if (!lead || !lead.id) return jsonOut({ ok: false, error: "Missing lead ID." });
      const rowNum = findRowById(sheet, lead.id);
      if (rowNum === -1) return jsonOut({ ok: false, error: "Lead not found." });
      sheet.getRange(rowNum, 1, 1, HEADERS.length).setValues([leadToRow(lead)]);
      return jsonOut({ ok: true, id: lead.id });
    }

    if (action === "delete") {
      const rowNum = findRowById(sheet, payload.id);
      if (rowNum === -1) return jsonOut({ ok: false, error: "Lead not found." });
      sheet.deleteRow(rowNum);
      return jsonOut({ ok: true, id: payload.id });
    }

    return jsonOut({ ok: false, error: "Unknown action." });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}
