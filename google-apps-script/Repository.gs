function book_(){const id=PropertiesService.getScriptProperties().getProperty("DATABASE_SPREADSHEET_ID");if(!id)fail_("Database spreadsheet is not configured",503);return SpreadsheetApp.openById(id);}
function sheet_(name){const sh=book_().getSheetByName(name);if(!sh)fail_("Database sheet missing: "+name,503);return sh;}
function rows_(name){const sh=sheet_(name),values=sh.getDataRange().getValues();if(values.length<2)return[];const headers=values[0].map(String);return values.slice(1).filter(row=>row.some(v=>v!==""&&v!==null)).map(row=>{const out={};headers.forEach((h,i)=>out[h]=value_(row[i]));return out;});}
function value_(v){if(v instanceof Date)return v.toISOString();return v;}
// Sheets parses strings like typed input ("=..." runs, "+91..." becomes a number). A leading apostrophe
// marks the cell as literal text; Sheets drops it, so getValues() returns the original string.
function cell_(v){if(v===null||v===undefined||v==="")return"";if(typeof v==="boolean"||(typeof v==="number"&&Number.isFinite(v)))return v;return"'"+String(v);}
function insert_(name,row){const lock=LockService.getScriptLock();lock.waitLock(10000);try{const sh=sheet_(name);const headers=sh.getRange(1,1,1,sh.getLastColumn()).getValues()[0].map(String);sh.appendRow(headers.map(h=>cell_(row[h])));}finally{lock.releaseLock();}}
function put_(name,id,row){const lock=LockService.getScriptLock();lock.waitLock(10000);try{const sh=sheet_(name),data=sh.getDataRange().getValues(),headers=data[0].map(String),key=headers[0];for(let i=1;i<data.length;i++){if(String(data[i][0])===String(id)){sh.getRange(i+1,1,1,headers.length).setValues([headers.map(h=>cell_(row[h]))]);return;}}fail_(name+" record not found",404);}finally{lock.releaseLock();}}
function findBy_(name,key,val){return rows_(name).find(r=>String(r[key])===String(val))||null;}
function enum_(v,allowed){if(!allowed.includes(String(v)))fail_("Invalid value");return String(v);}
function slug_(s){return String(s||"").normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,190);}
function page_(items,q){const page=Math.max(0,Number(q.page)||0),size=Math.min(100,Math.max(1,Number(q.size)||12));return {content:items.slice(page*size,(page+1)*size),page,size,totalElements:items.length,totalPages:Math.ceil(items.length/size)};}
function desc_(key){return(a,b)=>String(b[key]||"").localeCompare(String(a[key]||""));}
