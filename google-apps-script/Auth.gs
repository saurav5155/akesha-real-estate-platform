// Admin sign-in. The website is static and holds no secrets: Google proves who the person is, AdminUsers decides
// whether they are an administrator, and the browser gets a random session token that is checked on every request.
const SESSION_MS = 6 * 60 * 60 * 1000;
const SESSION_PREFIX = "SESSION_";

function signIn_(b){
  const clientId=PropertiesService.getScriptProperties().getProperty("GOOGLE_CLIENT_ID");
  if(!clientId) fail_("Administrator sign-in is not configured",503,"AUTH_NOT_CONFIGURED");
  const claims=verifyGoogleToken_(String(b.credential||""),clientId);
  const admin=activeAdmin_(String(claims.email));
  const session=createSession_(admin.email);
  return Object.assign(adminPublic_(admin,true),session);
}

function verifyGoogleToken_(token,clientId){
  // Cheap local check first, so junk requests cannot use up the daily UrlFetch quota. It proves nothing by itself.
  if(!currentClaims_(unverifiedClaims_(token),clientId)) rejectLogin_();
  rateLimit_("google-token-check",30);
  const res=UrlFetchApp.fetch("https://oauth2.googleapis.com/tokeninfo",{method:"post",payload:{id_token:token},muteHttpExceptions:true}),code=res.getResponseCode();
  if(code===400) rejectLogin_();
  if(code!==200) fail_("Google sign-in could not be checked",503,"BACKEND_UNAVAILABLE");
  const claims=JSON.parse(res.getContentText());
  if(!currentClaims_(claims,clientId)||String(claims.email_verified)!=="true"||!claims.email) rejectLogin_();
  // Each Google token starts one session only.
  const cache=CacheService.getScriptCache(),used="login:"+sha256_([claims.sub,claims.iat,claims.jti||""].join("."));
  if(cache.get(used)) rejectLogin_();
  cache.put(used,"1",3900);
  return claims;
}
function rejectLogin_(){ fail_("Google sign-in could not be verified",401,"INVALID_GOOGLE_LOGIN"); }
function currentClaims_(c,clientId){ return !!c&&c.aud===clientId&&["accounts.google.com","https://accounts.google.com"].includes(c.iss)&&Number(c.exp)*1000>Date.now(); }
function unverifiedClaims_(token){
  const parts=token.split(".");
  if(parts.length!==3||token.length>8000) return null;
  try { return JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[1]+"=".repeat((4-parts[1].length%4)%4))).getDataAsString()); } catch(err){ return null; }
}

function createSession_(email){
  const props=PropertiesService.getScriptProperties(),all=props.getProperties(),now=Date.now();
  Object.keys(all).filter(k=>k.startsWith(SESSION_PREFIX)&&!(JSON.parse(all[k]).expiresAt>now)).forEach(k=>props.deleteProperty(k));
  const token=(Utilities.getUuid()+Utilities.getUuid()).replace(/-/g,""),expiresAt=now+SESSION_MS;
  // Only a hash is stored, so reading Script Properties does not reveal usable sessions.
  props.setProperty(sessionKey_(token),JSON.stringify({email,expiresAt}));
  return {token,expiresAt};
}
function sessionEmail_(token){
  if(typeof token!=="string"||!/^[0-9a-f]{64}$/.test(token)) return "";
  const saved=PropertiesService.getScriptProperties().getProperty(sessionKey_(token));
  if(!saved) return "";
  const session=JSON.parse(saved);
  return session.expiresAt>Date.now()?session.email:"";
}
function endSession_(token){ if(sessionEmail_(token)) PropertiesService.getScriptProperties().deleteProperty(sessionKey_(token)); return null; }
function sessionKey_(token){ return SESSION_PREFIX+sha256_(token); }
function sha256_(text){ return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,text,Utilities.Charset.UTF_8).map(x=>(x&255).toString(16).padStart(2,"0")).join(""); }

function activeAdmin_(email){
  const matches=rows_("AdminUsers").filter(r=>String(r.email).toLowerCase()===email.toLowerCase());
  if(!matches.length) fail_("Administrator is not registered",403,"ADMIN_NOT_REGISTERED");
  const admin=matches.find(r=>r.status==="ACTIVE");
  if(!admin) fail_("Administrator is not active",403,"ADMIN_INACTIVE");
  return admin;
}
