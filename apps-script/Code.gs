// Use this script for EXACTLY the five requested columns. Do not publish the sheet.
const SHEET_ID = 'PASTE_SPREADSHEET_ID_HERE';
const TAB_NAME = 'Result Checks';
const HEADERS = ['Name','Mobile Number','RRB','Result Status','Date/Time'];
function setup() {
  const ss=SpreadsheetApp.openById(SHEET_ID);
  const sh=ss.getSheetByName(TAB_NAME)||ss.insertSheet(TAB_NAME);
  if(sh.getLastRow()===0){
    sh.appendRow(HEADERS);sh.setFrozenRows(1);
    sh.getRange('A1:E1').setFontWeight('bold').setBackground('#e3efff');
    sh.getRange('A:D').setNumberFormat('@');
    sh.getRange('E:E').setNumberFormat('dd-mmm-yyyy hh:mm:ss');
  }else if(JSON.stringify(sh.getRange(1,1,1,5).getValues()[0])!==JSON.stringify(HEADERS)){
    throw Error('The tab already has different columns. Select a new tab name.');
  }
  return sh;
}
function reply_(obj){return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);}
function safe_(s){return /^[=+\-@\t\r\n]/.test(s)?"'"+s:s;}
function doPost(e){
  let lock;
  try{
    const p=e.parameter;
    const name=String(p.name||'').trim(),mobile=String(p.mobile||'').trim(),region=String(p.region||''),status=String(p.result||'');
    const board=region.replace(/^RRB /,'');
    if(!name||name.length<2||name.length>100||!/[\p{L}]/u.test(name)||!/^\d{10}$/.test(mobile)||!(/^[6-9]/.test(mobile))||!Object.prototype.hasOwnProperty.call(RESULT_DATA.boards,board)||!RESULT_DATA.boards[board]||!['Shortlisted for CBAT','Roll number not found'].includes(status))return reply_({ok:false});
    lock=LockService.getScriptLock();lock.waitLock(10000);
    setup().appendRow([safe_(name),"'"+mobile,region,status,new Date()]);
    SpreadsheetApp.flush();return reply_({ok:true});
  } catch(err){console.error('Submission failed',err.message);return reply_({ok:false});}
  finally{if(lock&&lock.hasLock())lock.releaseLock();}
}
function doGet(){return reply_({ok:true,service:'RRB result submission endpoint'});}
