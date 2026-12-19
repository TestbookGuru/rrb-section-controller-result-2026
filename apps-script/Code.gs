const SHEET_ID = "1AVxe6vhIQTUWwMuHiDteUL70AT7hlDvNMVPPaulDdD0";
const SHEET_NAME = "Sheet1";
const HEADERS = ["Name", "Mobile Number", "RRB", "Result Status", "Date/Time", "Roll Number"];

function setup() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) throw new Error("Sheet1 not found");

  if (sheet.getLastRow() === 0) {
    sheet.getRange("A1:F1").setValues([HEADERS]);
  } else {
    const existing = sheet.getRange("A1:F1").getValues()[0];
    if (JSON.stringify(existing.slice(0,5)) !== JSON.stringify(HEADERS.slice(0,5))) {
      throw new Error("Existing first five headers do not match");
    }
    if (existing[5] !== "" && existing[5] !== "Roll Number") {
      throw new Error("Column F is already occupied");
    }
    sheet.getRange("F1").setValue("Roll Number");
  }

  sheet.getRange("A1:F1").setBackground("#0b3d91")
    .setFontColor("#ffffff").setFontWeight("bold");
  sheet.setFrozenRows(1);
  sheet.setColumnWidth(6,200);
  sheet.getRange("B:B").setNumberFormat("@");
  sheet.getRange("F:F").setNumberFormat("@");
  sheet.getRange("E:E").setNumberFormat("dd-MM-yyyy hh:mm:ss");
  ss.setSpreadsheetTimeZone("Asia/Kolkata");
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const data = e.parameter || {};
    const name = String(data.name || "").trim();
    const mobile = String(data.mobile || "").trim();
    const region = String(data.region || "").trim();
    const result = String(data.result || "").trim();
    const roll = String(data.roll || "").trim();

    if (name.length < 2 || name.length > 100 ||
        !/^[6-9]\d{9}$/.test(mobile) ||
        !region || region.length > 80 ||
        !["Shortlisted for CBAT", "Not Shortlisted", "Roll number not found"].includes(result) ||
        !/^\d{14}$/.test(roll)) {
      throw new Error("Invalid submission");
    }

    lock.waitLock(10000);
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
    if (JSON.stringify(sheet.getRange("A1:F1").getValues()[0]) !== JSON.stringify(HEADERS)) {
      throw new Error("Run setup first");
    }

    sheet.appendRow([
      safeText(name), "'" + mobile, safeText(region), result,
      new Date(), "'" + roll
    ]);
    SpreadsheetApp.flush();
    return reply({status:"success", message:"Data saved successfully"});
  } catch (error) {
    return reply({status:"error", message:error.message});
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function safeText(value) {
  return /^[=+\-@\t\r\n]/.test(value) ? "'" + value : value;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return ContentService.createTextOutput("RRB Result Checker API is Active");
}
