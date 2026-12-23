function doGet(e){
  try {
    const request={method:"GET",path:(e.parameter.path||"/health"),query:e.parameter,body:{}};
    if(request.path==="/health") return json_({ok:true,service:"akesha-google-backend"});
    if(!PUBLIC_READS.has(routeKey_("GET",request.path))) fail_("Use the authenticated application gateway",401);
    return json_(handle_(request,null));
  } catch(err){ console.error("public request failed",String(err.message||err)); return json_(publicError_(err),err.status||500); }
}
function doPost(e){
  try {
    const raw=e.postData&&e.postData.contents||"";
    if(raw.length>1000000) fail_("Request is too large",413);
    const envelope=JSON.parse(raw);
    verifyGateway_(envelope,raw);
    const request=envelope.request||{};
    const actor=authorize_(request,envelope.actorEmail||"");
    rateLimit_(routeKey_(request.method,request.path),request.path.startsWith("/admin/")?300:120);
    const result=actor===null&&String(request.method).toUpperCase()==="GET"?cachedPublic_(request):handle_(request,actor);
    return json_(result,200);
  } catch(err){
    console.error("gateway request failed",String(err.message||err));
    return json_(publicError_(err),err.status||500);
  }
}
function verifyGateway_(env,raw){
  const secret=PropertiesService.getScriptProperties().getProperty("GATEWAY_HMAC_SECRET");
  if(!secret) fail_("Gateway authentication is not configured",503,"GATEWAY_NOT_CONFIGURED");
  const ts=Number(env.timestamp), nonce=String(env.nonce||""), sig=String(env.signature||"");
  if(!ts||Math.abs(Date.now()-ts)>300000||nonce.length<16) fail_("Expired or invalid request",401,"GATEWAY_REJECTED");
  const cache=CacheService.getScriptCache(), key="nonce:"+nonce;
  if(cache.get(key)) fail_("Request replay rejected",401,"GATEWAY_REJECTED");
  const signed=JSON.stringify({request:env.request,actorEmail:env.actorEmail||""});
  // The charset must be explicit so it matches the UTF-8 signature created by Next.js.
  const expected=Utilities.base64Encode(Utilities.computeHmacSha256Signature(ts+"."+nonce+"."+signed,secret,Utilities.Charset.UTF_8));
  if(!constantTimeEqual_(expected,sig)) fail_("Invalid gateway signature",401,"GATEWAY_REJECTED");
  cache.put(key,"1",600);
}
function constantTimeEqual_(a,b){ if(a.length!==b.length)return false;let n=0;for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0; }
function rateLimit_(route,limit){const bucket=Math.floor(Date.now()/60000),key="rl:"+route+":"+bucket,cache=CacheService.getScriptCache(),n=Number(cache.get(key)||0)+1;if(n>limit)fail_("Request limit reached. Please retry shortly.",429);cache.put(key,String(n),90);}
function cachedPublic_(request){const cache=CacheService.getScriptCache(),digest=Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,JSON.stringify(request),Utilities.Charset.UTF_8)).slice(0,40),key="public:"+digest,hit=cache.get(key);if(hit)return JSON.parse(hit);const value=handle_(request,null),encoded=JSON.stringify(value);if(encoded.length<90000)cache.put(key,encoded,30);return value;}
function authorize_(request,email){
  const key=routeKey_(request.method,request.path);
  if(PUBLIC_READS.has(key)||["POST /enquiries","POST /listing-requests"].includes(key)) return null;
  if(!email) fail_("Administrator sign-in required",401);
  const matches=rows_("AdminUsers").filter(r=>String(r.email).toLowerCase()===email.toLowerCase());
  if(!matches.length) fail_("Administrator is not registered",403,"ADMIN_NOT_REGISTERED");
  const admin=matches.find(r=>r.status==="ACTIVE");
  if(!admin) fail_("Administrator is not active",403,"ADMIN_INACTIVE");
  if(key==="POST /auth/authorize") return admin;
  if((request.path.startsWith("/admin/users")||request.path==="/admin/website-settings"||String(request.method).toUpperCase()==="DELETE")&&admin.role!==ADMIN_ROLES.SUPER_ADMIN) fail_("Super Admin access required",403);
  return admin;
}
function handle_(r,actor){
  const m=String(r.method||"GET").toUpperCase(), p=String(r.path||"/"), q=r.query||{}, b=r.body||{};
  if(m==="POST"&&p==="/auth/authorize") return adminPublic_(actor,b.touch===true);
  if(m==="GET"&&p==="/categories"){const properties=rows_("Properties");return rows_("Categories").filter(x=>x.status==="ACTIVE").map(c=>categoryDto_(c,properties));}
  if(m==="GET"&&p.startsWith("/categories/")){const c=findBy_("Categories","slug",decodeURIComponent(p.split("/").pop()));if(!c||c.status!=="ACTIVE")fail_("Category not found",404);return categoryDto_(c);}
  if(m==="GET"&&p==="/website-settings/public") return {settings:settings_()};
  if(m==="GET"&&p==="/properties/featured") return page_(publicProperties_().filter(x=>x.featured),q);
  let mediaMatch=p.match(/^\/properties\/([^/]+)\/media$/);if(m==="GET"&&mediaMatch){const property=rows_("Properties").find(v=>v.propertyId===decodeURIComponent(mediaMatch[1]));if(!property||property.status!=="PUBLISHED")fail_("Property not found",404);const dto=propertyDto_(property);return {images:dto.images,videos:dto.videos};}
  if(m==="GET"&&p==="/properties") return page_(filterProperties_(publicProperties_(),q),q);
  if(m==="GET"&&p.startsWith("/properties/")){const slug=decodeURIComponent(p.split("/").pop());const x=publicProperties_().find(y=>y.slug===slug);if(!x)fail_("Property not found",404);return x;}
  if(m==="POST"&&p==="/enquiries") return createEnquiry_(b);
  if(m==="POST"&&p==="/listing-requests") return createListingRequest_(b);
  return adminRoute_(m,p,q,b,actor);
}
function routeKey_(m,p){p=String(p||"");const method=String(m||"").toUpperCase();if(/^\/categories\/[^/]+$/.test(p))return method+" /categories/{slug}";if(/^\/properties\/[^/]+\/media$/.test(p))return method+" /properties/{id}/media";if(/^\/properties\/[^/]+$/.test(p)&&p!=="/properties/featured")return method+" /properties/{slug}";return method+" "+p;}
function adminPublic_(a,touch){if(touch){a.lastLoginAt=nowIso_();put_("AdminUsers",a.adminId,a);}return {email:a.email,name:a.name,role:a.role,active:true};}
function adminRoute_(m,p,q,b,a){
  if(p==="/admin/dashboard/summary"&&m==="GET")return dashboard_();
  if(p==="/admin/dashboard/activity"&&m==="GET")return page_(rows_("ActivityLogs").sort(desc_("createdAt")).map(v=>({id:v.activityId,actorUsername:v.adminName,action:v.action,entityType:v.entityType,entityId:v.entityId,summary:v.description,createdAt:v.createdAt})),q);
  if(p==="/admin/media/usage"&&m==="GET")return mediaUsage_();
  if(p==="/admin/media/upload-auth"&&m==="POST")return uploadAuth_(b);
  let mediaReg=p.match(/^\/admin\/properties\/([^/]+)\/media\/(IMAGE|VIDEO)$/);if(mediaReg&&m==="POST")return registerMedia_(decodeURIComponent(mediaReg[1]),mediaReg[2],b);
  if(p.startsWith("/admin/media/")&&(m==="PUT"||m==="DELETE"))return manageMedia_(m,p,b);
  if(p==="/admin/categories"&&m==="GET"){const properties=rows_("Properties");return rows_("Categories").map(c=>categoryDto_(c,properties));}
  if(p==="/admin/categories"&&m==="POST"){const row=categoryInput_(b,a);if(findBy_("Categories","slug",row.slug))fail_("Category slug already exists",409);insert_("Categories",row);log_(a,"CATEGORY_CREATED","Category",row.categoryId,row.categoryName);return categoryDto_(row);}
  let x=p.match(/^\/admin\/categories\/([^/]+)$/);if(x){const id=decodeURIComponent(x[1]);const old=findBy_("Categories","categoryId",id);if(!old)fail_("Category not found",404);if(m==="PUT"){const row=categoryInput_(b,a,old);put_("Categories",id,row);log_(a,"CATEGORY_UPDATED","Category",id,row.categoryName);return categoryDto_(row);}if(m==="DELETE"){old.status="INACTIVE";old.updatedAt=nowIso_();put_("Categories",id,old);return null;}}
  if(p==="/admin/properties"&&m==="GET"){let list=rows_("Properties");if(q.publicationStatus)list=list.filter(v=>v.status===q.publicationStatus);if(q.includeDemo==="false")list=list.filter(v=>v.isDemo!==true);return page_(propertyDtos_(list.sort(desc_("updatedAt"))),q);}
  if(p==="/admin/properties"&&m==="POST"){const row=propertyInput_(b,a);insert_("Properties",row);log_(a,"PROPERTY_CREATED","Property",row.propertyId,row.title);return propertyDto_(row);}
  x=p.match(/^\/admin\/properties\/([^/]+)(?:\/(featured|availability|publication-status))?$/);if(x){const id=decodeURIComponent(x[1]),old=findBy_("Properties","propertyId",id);if(!old)fail_("Property not found",404);if(m==="GET")return propertyDto_(old);if(m==="PUT"){const row=propertyInput_(b,a,old);put_("Properties",id,row);log_(a,"PROPERTY_UPDATED","Property",id,row.title);return propertyDto_(row);}if(m==="DELETE"){old.status="ARCHIVED";old.updatedAt=nowIso_();put_("Properties",id,old);return null;}if(m==="PATCH"){if(x[2]==="featured")old.featured=!!b.featured;else if(x[2]==="availability")old.availabilityStatus=enum_(b.availabilityStatus,["AVAILABLE","UNDER_OFFER","SOLD","RENTED","UNAVAILABLE"]);else if(x[2]==="publication-status")old.status=enum_(b.publicationStatus,["DRAFT","PUBLISHED","ARCHIVED"]);old.updatedAt=nowIso_();old.updatedBy=a.email;put_("Properties",id,old);log_(a,"PROPERTY_"+x[2].toUpperCase(),"Property",id,old.title);return propertyDto_(old);}}
  if(p==="/admin/customers"&&m==="GET"){let list=rows_("Customers").filter(c=>c.status!=="ARCHIVED"&&(!q.q||String(c.fullName).toLowerCase().includes(String(q.q).toLowerCase())||String(c.phoneNumber).includes(q.q)));if(q.categoryId)list=list.filter(v=>rows_("CustomerInterests").some(i=>i.customerId===v.customerId&&i.categoryId===q.categoryId));return page_(list.map(customerDto_),q);}
  if(p==="/admin/customers"&&m==="POST"){const row=customerInput_(b);insert_("Customers",row);syncInterests_(row.customerId,b.categoryIds||b.interestCategoryIds||[]);log_(a,"CUSTOMER_CREATED","Customer",row.customerId,"Customer record created");return customerDto_(row);}
  x=p.match(/^\/admin\/customers\/([^/]+)$/);if(x){const id=decodeURIComponent(x[1]),old=findBy_("Customers","customerId",id);if(!old)fail_("Customer not found",404);if(m==="PUT"){const row=customerInput_(b,old);put_("Customers",id,row);syncInterests_(id,b.categoryIds||b.interestCategoryIds||[]);return customerDto_(row);}if(m==="DELETE"){old.status="ARCHIVED";old.updatedAt=nowIso_();put_("Customers",id,old);return null;}if(m==="GET")return customerDto_(old);}
  if(p==="/admin/enquiries"&&m==="GET")return page_(rows_("Enquiries").sort(desc_("createdAt")).map(enquiryDto_),q);
  x=p.match(/^\/admin\/enquiries\/([^/]+)\/(status|notes)$/);if(x&&m==="PATCH"){const id=decodeURIComponent(x[1]),row=findBy_("Enquiries","enquiryId",id);if(!row)fail_("Enquiry not found",404);if(x[2]==="status")row.status=enum_(b.status,["NEW","CONTACTED","IN_PROGRESS","CLOSED","SPAM"]);else row.internalNotes=String(b.internalNotes||"").slice(0,5000);row.updatedAt=nowIso_();put_("Enquiries",id,row);log_(a,"ENQUIRY_"+x[2].toUpperCase(),"Enquiry",id,"Enquiry "+x[2]+" updated");return enquiryDto_(row);}
  if(p==="/admin/listing-requests"&&m==="GET")return page_(rows_("ListingRequests").filter(v=>!q.status||v.status===q.status).sort(desc_("createdAt")).map(listingRequestDto_),q);
  x=p.match(/^\/admin\/listing-requests\/([^/]+)\/(decision|convert)$/);if(x){const id=decodeURIComponent(x[1]),row=findBy_("ListingRequests","requestId",id);if(!row)fail_("Listing request not found",404);if(x[2]==="decision"&&m==="PATCH"){row.status=enum_(b.status,["APPROVED","REJECTED","PENDING"]);row.adminNotes=String(b.reviewNote||"").slice(0,5000);row.reviewedBy=a.email;row.updatedAt=nowIso_();put_("ListingRequests",id,row);log_(a,"LISTING_REQUEST_"+row.status,"ListingRequest",id,row.propertyTitle);return row;}if(x[2]==="convert"&&m==="POST"){if(row.status!=="APPROVED")fail_("Approve request before conversion",409);if(row.createdPropertyId)return propertyDto_(findBy_("Properties","propertyId",row.createdPropertyId));const property=propertyInput_({title:row.propertyTitle,slug:slug_(row.propertyTitle),categoryId:row.categoryId,location:row.location,price:row.expectedPrice,offerType:row.offerType,description:row.description,status:"DRAFT"},a);insert_("Properties",property);row.createdPropertyId=property.propertyId;row.updatedAt=nowIso_();put_("ListingRequests",id,row);return propertyDto_(property);}}
  if(p==="/admin/website-settings"&&m==="PUT"){Object.keys(b.settings||{}).forEach(k=>setSetting_(k,String(b.settings[k]),a.email));return {settings:settings_()};}
  if(p==="/admin/users"&&m==="GET")return rows_("AdminUsers").map(({adminId,name,email,role,status,createdAt,lastLoginAt})=>({adminId,name,email,role,status,createdAt,lastLoginAt}));
  if(p==="/admin/users"&&m==="POST"){const email=String(b.email||"").trim().toLowerCase();if(!email.includes("@"))fail_("Valid email required");if(findBy_("AdminUsers","email",email))fail_("Admin already exists",409);const row={adminId:id_("adm"),name:String(b.name||email).slice(0,140),email,role:enum_(b.role,["ADMIN","SUPER_ADMIN"]),status:"ACTIVE",createdAt:nowIso_(),updatedAt:nowIso_(),lastLoginAt:""};insert_("AdminUsers",row);log_(a,"ADMIN_CREATED","AdminUser",row.adminId,email);return row;}
  x=p.match(/^\/admin\/users\/([^/]+)$/);if(x&&m==="PATCH"){const id=decodeURIComponent(x[1]),row=findBy_("AdminUsers","adminId",id);if(!row)fail_("Admin not found",404);if(id===a.adminId&&(b.status==="INACTIVE"||b.role==="ADMIN"))fail_("You cannot deactivate or demote your own account",403);if(row.role==="SUPER_ADMIN"&&rows_("AdminUsers").filter(u=>u.role==="SUPER_ADMIN"&&u.status==="ACTIVE").length===1&&(b.status==="INACTIVE"||b.role==="ADMIN"))fail_("Keep at least one active Super Admin",409);row.status=enum_(b.status||row.status,["ACTIVE","INACTIVE"]);row.role=enum_(b.role||row.role,["ADMIN","SUPER_ADMIN"]);row.updatedAt=nowIso_();put_("AdminUsers",id,row);log_(a,"ADMIN_UPDATED","AdminUser",id,row.email+" "+row.role+" "+row.status);return row;}
  fail_("Operation not found",404);
}
