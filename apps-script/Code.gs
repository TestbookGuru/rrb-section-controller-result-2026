const SHEET_ID = '1AVxe6vhIQTUWwMuHiDteUL70AT7hlDvNMVPPaulDdD0';
const TAB_NAME = 'Sheet1';
const HEADERS = ['Name','Mobile Number','RRB','Result Status','Date/Time'];
const REGIONS = ['Ahmedabad','Ajmer','Bengaluru','Bhubaneswar','Bilaspur','Chandigarh','Chennai','Gorakhpur','Guwahati','Kolkata','Malda','Mumbai','Muzaffarpur','Patna','Prayagraj','Ranchi','Secunderabad','Siliguri','Thiruvananthapuram'];
function setup() {
  const ss=SpreadsheetApp.openById(SHEET_ID);
  const sh=ss.getSheetByName(TAB_NAME);
  if(!sh) throw Error('Sheet1 not found');
  if(sh.getLastRow()===0){sh.appendRow(HEADERS);sh.setFrozenRows(1);sh.getRange('A1:E1').setFontWeight('bold').setBackground('#eeeeee');sh.getRange('A:D').setNumberFormat('@');sh.getRange('E:E').setNumberFormat('dd-mmm-yyyy hh:mm:ss');sh.setColumnWidths(1,5,180);}
  else if(JSON.stringify(sh.getRange(1,1,1,5).getValues()[0])!==JSON.stringify(HEADERS)) throw Error('Header mismatch');
  ss.setSpreadsheetTimeZone('Asia/Kolkata');return sh;
}
function reply_(obj){return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);}
function safe_(s){return /^[=+\-@\t\r\n]/.test(s)?"'"+s:s;}
function doPost(e){
  let lock;
  try{
    const p=e.parameter,n=String(p.name||'').trim(),m=String(p.mobile||'').trim(),r=String(p.region||''),s=String(p.result||'');
    if(n.length<2||n.length>100||!/[\p{L}]/u.test(n)||!(/^[6-9]\d{9}$/.test(m))||!REGIONS.includes(r.replace(/^RRB /,''))||!['Shortlisted for CBAT','Roll number not found'].includes(s))return reply_({ok:false});
    lock=LockService.getScriptLock();lock.waitLock(10000);
    const sh=SpreadsheetApp.openById(SHEET_ID).getSheetByName(TAB_NAME);
    if(JSON.stringify(sh.getRange(1,1,1,5).getValues()[0])!==JSON.stringify(HEADERS))throw Error('Header mismatch');
    sh.appendRow([safe_(n),"'"+m,r,s,new Date()]);
    SpreadsheetApp.flush();return reply_({ok:true});
  }catch(err){console.error(err.message);return reply_({ok:false});}finally{if(lock&&lock.hasLock())lock.releaseLock();}
}
function doGet(){return reply_({ok:true,service:'RRB result submission endpoint'});}
