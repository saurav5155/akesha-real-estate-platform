const TABLES = {
  Properties: ["propertyId","title","slug","categoryId","description","shortDescription","location","address","city","price","currency","listingType","propertyType","bedrooms","bathrooms","area","areaUnit","featured","status","availabilityStatus","isDemo","createdAt","updatedAt","createdBy","updatedBy"],
  Categories: ["categoryId","categoryName","slug","description","status","displayOrder","createdAt","updatedAt"],
  PropertyMedia: ["mediaId","propertyId","mediaType","imageKitFileId","filePath","fileUrl","thumbnailUrl","fileName","mimeType","fileSize","width","height","duration","isPrimary","displayOrder","createdAt"],
  Customers: ["customerId","fullName","phoneNumber","email","preferredLocation","budgetMin","budgetMax","notes","status","createdAt","updatedAt"],
  CustomerInterests: ["interestId","customerId","categoryId","createdAt"],
  Enquiries: ["enquiryId","customerId","propertyId","propertyCategory","customerName","phoneNumber","email","message","status","assignedTo","internalNotes","preferredLocation","budget","privacyConsent","consentAt","createdAt","updatedAt"],
  ListingRequests: ["requestId","ownerName","phoneNumber","email","propertyTitle","categoryId","location","description","expectedPrice","offerType","status","adminNotes","createdAt","updatedAt","reviewedBy","createdPropertyId"],
  AdminUsers: ["adminId","name","email","role","status","createdAt","updatedAt","lastLoginAt"],
  ActivityLogs: ["activityId","adminId","adminName","action","entityType","entityId","description","createdAt"],
  WebsiteSettings: ["settingKey","settingValue","updatedAt","updatedBy"],
  MediaDeletionJobs: ["jobId","mediaType","imageKitFileId","attempts","lastError","status","createdAt","updatedAt"]
};
const ADMIN_ROLES = { SUPER_ADMIN: "SUPER_ADMIN", ADMIN: "ADMIN" };
const PUBLIC_READS = new Set(["GET /categories", "GET /categories/{slug}", "GET /properties", "GET /properties/featured", "GET /properties/{slug}", "GET /properties/{id}/media", "GET /website-settings/public"]);
const PUBLIC_FORMS = new Set(["POST /enquiries", "POST /listing-requests"]);
const SHEET_TZ = "Asia/Kolkata";
function nowIso_(){ return new Date().toISOString(); }
function id_(prefix){ return prefix + "_" + Utilities.getUuid().replace(/-/g, ""); }
function json_(data,status){ return ContentService.createTextOutput(JSON.stringify({status:status||200,data:data??null})).setMimeType(ContentService.MimeType.JSON); }
function fail_(message,status,code){ const e=new Error(message); e.status=status||400; if(code)e.code=code; throw e; }
// Only deliberate fail_ messages reach the caller; unexpected runtime errors stay in the execution log.
function publicError_(err){ return err.status?{error:err.message,code:err.code||"REQUEST_FAILED"}:{error:"Request failed",code:"INTERNAL_ERROR"}; }
