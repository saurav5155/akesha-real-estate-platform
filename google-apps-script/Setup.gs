function initializeDatabase(){
  const id=PropertiesService.getScriptProperties().getProperty("DATABASE_SPREADSHEET_ID");if(!id)throw new Error("Set DATABASE_SPREADSHEET_ID in Script Properties first");
  const ss=SpreadsheetApp.openById(id);
  Object.keys(TABLES).forEach(name=>{let sh=ss.getSheetByName(name);if(!sh)sh=ss.insertSheet(name);const current=sh.getLastRow()?sh.getRange(1,1,1,sh.getLastColumn()).getValues()[0].map(String):[];if(current.length&&current.join("|")!==TABLES[name].join("|"))throw new Error("Unexpected columns in "+name);if(!current.length)sh.getRange(1,1,1,TABLES[name].length).setValues([TABLES[name]]);sh.setFrozenRows(1);});
  const cats=rows_("Categories");if(cats.length===0)["Residential","Commercial","Flats / Apartments","Rental Properties","Warehouse"].forEach((name,i)=>insert_("Categories",{categoryId:id_("cat"),categoryName:name,slug:slug_(name),description:"",status:"ACTIVE",displayOrder:i+1,createdAt:nowIso_(),updatedAt:nowIso_()}));
  return "Akesha Sheets schema is ready";
}
function createDatabaseBackup(){
  const p=PropertiesService.getScriptProperties(),dbId=p.getProperty("DATABASE_SPREADSHEET_ID"),folderId=p.getProperty("BACKUP_FOLDER_ID");
  if(!dbId||!folderId)throw new Error("Set DATABASE_SPREADSHEET_ID and BACKUP_FOLDER_ID before backup");
  const folder=DriveApp.getFolderById(folderId),source=DriveApp.getFileById(dbId),stamp=Utilities.formatDate(new Date(),SHEET_TZ,"yyyyMMdd-HHmmss");
  return source.makeCopy("Akesha database backup "+stamp,folder).getId();
}
function enableScheduledBackups(){
  const props=PropertiesService.getScriptProperties(),days=Math.max(1,Math.min(30,Number(props.getProperty("BACKUP_FREQUENCY_DAYS")||1))),triggers=ScriptApp.getProjectTriggers();
  triggers.filter(t=>t.getHandlerFunction()==="createDatabaseBackup").forEach(t=>ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("createDatabaseBackup").timeBased().everyDays(days).atHour(2).create();
  if(!triggers.some(t=>t.getHandlerFunction()==="processMediaDeletionJobs"))ScriptApp.newTrigger("processMediaDeletionJobs").timeBased().everyDays(1).atHour(3).create();
}
function enableDailyBackup(){enableScheduledBackups();}
function bootstrapSuperAdmin(){
  const props=PropertiesService.getScriptProperties(),email=String(props.getProperty("BOOTSTRAP_SUPER_ADMIN_EMAIL")||"").trim().toLowerCase();
  if(!email||!email.includes("@"))throw new Error("Set BOOTSTRAP_SUPER_ADMIN_EMAIL in Script Properties first");
  if(rows_("AdminUsers").some(u=>u.role==="SUPER_ADMIN"&&u.status==="ACTIVE"))throw new Error("An active Super Admin already exists");
  const row={adminId:id_("adm"),name:email,email,role:"SUPER_ADMIN",status:"ACTIVE",createdAt:nowIso_(),updatedAt:nowIso_(),lastLoginAt:""};insert_("AdminUsers",row);props.deleteProperty("BOOTSTRAP_SUPER_ADMIN_EMAIL");return "Bootstrap complete; remove the temporary property and sign in with Google.";
}
