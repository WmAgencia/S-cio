import {campaignGoals} from './traffic-campaign-goals.mjs';
import {readAdsTool,readSelectedAdMedia,uploadAdImage,uploadAdVideo,waitForAdVideoReady,prepareAdsPlan,executeAdsPlan,adsToolHistory,inspectOfficialCampaign} from './meta-ads-tools.mjs';
import {listTenantVideoChannels,findLastOutgoingVideo,importLastOutgoingVideo} from './socio-whatsapp-meta-video.mjs';
import {runVideoPilotOnce} from './socio-whatsapp-meta-video-pilot.mjs';
import {readAdvancedMetaTool,META_TOOL_CATALOG} from './meta-ads-advanced.mjs';
import {previewMetaCommand} from './meta-ads-commands.mjs';
import {SOCIO_AD_SKILLS,readCampaignProgress} from './socio-ad-skills.mjs';
import {listExpertSkills,getExpertSkillGuide} from './socio-expert-skills.mjs';
import {speakToSocioSkill} from './socio-skill-router.mjs';
import {processOwnerSkillInbox} from './socio-owner-skill-inbox.mjs';
import {processOwnerSkillMedia} from './socio-owner-skill-media.mjs';
import {ownerWhatsAppReadiness} from './socio-owner-skill-readiness.mjs';
import {metaConnectionPreflight} from './meta-integration-preflight.mjs';
import {saveMetaReportSchedule,listMetaReportSchedule,processDueMetaReport} from './meta-report-schedules.mjs';
import {processDueDailyOwnerReport} from './socio-daily-owner-report.mjs';
import {createTrackingLink,listTrackingLinks,deactivateTrackingLink,scanTrackingAttribution,trackingReport} from './whatsapp-attribution.mjs';
import {readWhatsAppFunnel} from './whatsapp-funnel.mjs';
import {whatsappWebhookItems,saveCtwaAttribution,readCtwaReport,resolvePendingCtwaAds} from './whatsapp-ctwa.mjs';
import {sendPendingCtwaEvents} from './whatsapp-ctwa-events.mjs';
import {sendPendingSaleEvents} from './socio-sales-events.mjs';
import {startOfficial,finishOfficial,officialStatus,officialAccounts,disconnectOfficial,selectOfficialAccount,handleMetaRemoval,metaRemovalStatus} from './meta-official.mjs';

import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {getStaticAsset} from './static-assets.mjs';
import {randomBytes,randomUUID,createHmac} from 'node:crypto';
import {Pool} from 'pg';
import {createWorkerBackoff} from './socio-worker-backoff.mjs';
import {createOriginGuard} from './socio-origin-guard.mjs';
import {validateTenantFeatures,parseTenantFeatures,filterPermissions,assertApiFeature} from './tenant-features.mjs';
import {startPipeboardOAuth,finishPipeboardOAuth,listPipeboardOAuth,revokePipeboardOAuth,oauthClientMetadata,testPipeboardConnection} from './marketing-oauth.mjs';
import {instagramHostedReady,beginInstagramHosted,instagramHostedStatus,disconnectInstagramHosted} from './instagram-hosted.mjs';
import {connectPipeboard,listMarketing,disconnectMarketing} from './marketing-integrations.mjs';
import {instagramReady,beginInstagramOAuth,completeInstagramOAuth,ingestInstagramWebhook,revokeInstagramAccount} from './instagram-integration.mjs';
import {maintenanceEnabled,writesBlocked,workersBlocked} from './migration-guard.mjs';
import {TABLES as MIGRATION_TABLES} from './scripts/socio-supabase-migrate.mjs';
import {applyPendingMigrations,schemaVersionStatus} from './schema-migrations.mjs';
import {hashToken,secureEqual,hashPassword,verifyPassword,parseWhatsAppExport,buildTrainingMarkdown,slugify,emailOk,normalizeLoginPhone,loginIdentifier,clientIp,createLimiter} from './lib.mjs';
import {permissionsFor,requirePermission,allowed,allowedNewMemberRole,validateMemberPatch} from './team-permissions.mjs';
import {extractWhatsAppZip} from './zip-import.mjs';
import {createTrainingAnalysis,processNextAnalysisJob} from './analysis-jobs.mjs';
import {buildConversationTrainingMarkdown} from './socio-training-import.mjs';
import {gatewayConfigured,gatewayRead,getSessionStatus,validSessionId,ensureSessionProvisioned,getSessionQr,sessionLifecycle} from './waakg-adapter.mjs';
import {processNextWaakgScan} from './waakg-history.mjs';
import {startAutoTraining,autoTrainingStatus,cancelAutoTraining,processNextAutoTraining} from './training-auto.mjs';
import {getSocioInterview,startSocioInterview,advanceSocioInterview,resetSocioInterview,transcribeSocioTraining} from './socio-training-interview.mjs';
import {createVoiceVocabulary} from './socio-voice-context.mjs';
import {synthesizeCachedThalitaVoice,prewarmThalitaAcknowledgements,SOCIO_TRAINING_VOICE} from './socio-training-tts.mjs';
import {groqReady,groqResponse,groqModel} from './groq-client.mjs';
import {brainResponse,brainReady,brainProvider,brainModel} from './ai-brain.mjs';
import {lookupCompany,validCnpj,normalizeCnpj} from './cnpj-lookup.mjs';
import {normalizeTaxId,validCpf,taxIdType as taxIdTypeOf,claimTrial,trialEndFrom,readTrial} from './socio-trial.mjs';
import {handleInboxApi} from './inbox-api.mjs';
import {processLiveInboxSync} from './inbox-live-sync.mjs';
import {auditLiveWhatsAppBindings,diagnoseTenantWhatsApp} from './socio-wa-live-diagnostics.mjs';
import {processNextAiReply,buildAiInstructions,recoverInterruptedAiReplies} from './ai-replies.mjs';
import {normalizeLabHistory,buildLabInput,polishCustomerReply,reviewReplyStyle} from './socio-intelligence.mjs';
import {analyzeSocioContinuity} from './socio-prospector-continuity.mjs';
import {knowledgeV3Enabled,loadTenantApprovedKnowledge,retrieveApprovedKnowledge} from './socio-knowledge-retrieval.mjs';
import {readConversationMemory,clearConversationMemory,purgeExpiredConversationMemories} from './socio-conversation-memory.mjs';
import {reconcileConfirmedOutbox,outboundEnabled,recoverInterruptedOutbox} from './socio-outbound.mjs';
import {readOwnerChannel,updateOwnerChannelSettings,retryOwnerGroup,provisionOwnerGroups,pollOwnerGroups,processOwnerCommands,runOwnerTrafficAutopilot,notifySaleQuestion} from './socio-owner-channel.mjs';
import {detectSaleCandidate,recordSaleCandidate,listSales,createManualSale,
 confirmSale,rejectSale} from './socio-sales.mjs';
import {salesPerformance} from './socio-sales-report.mjs';
import {salesSummary} from './socio-sales-summary.mjs';
import {periodSummary,resolvePeriod} from './socio-period-summary.mjs';
import {runTrafficManager,approveTrafficDecisions,listTrafficDecisions,reviewIsDue,
 recordTrafficReview,resolveTrafficDecision,listPendingDecisions} from './socio-traffic-manager.mjs';
import {encodeHistoryCursor,decodeHistoryCursor} from './inbox-cursor.mjs';
import {getOperationalReadiness} from './operational-readiness.mjs';
import {getTenantBusinessMonitor,getMasterSaasMonitor} from './socio-business-monitor.mjs';
import {getExecutiveMetrics} from './socio-executive-metrics.mjs';
import {askThalita,confirmThalita} from './socio-thalita-assistant.mjs';
import {readSubscriptionStatus,createSubscriptionCheckout,createBillingPortal,processSubscriptionWebhook} from './socio-subscriptions.mjs';
import {startGoogleAdsOAuth,finishGoogleAdsOAuth,googleAdsStatus,listGoogleAdsAccounts,selectGoogleAdsAccount,disconnectGoogleAds,readGoogleAdsCampaigns} from './socio-google-ads.mjs';
import {createTrackingSite,listTrackingSites,enableTrackingSite,receiveSignedSiteEvent} from './socio-site-tracking.mjs';
import {integrationReadiness} from './socio-integrations-readiness.mjs';
import {validateProduct,validateVariants,validateCampaign,catalogPrompt,matchCatalogProducts} from './catalog.mjs';
import {draftProductFromSpeech} from './catalog-voice.mjs';
import {syncProductKnowledge} from './product-knowledge.mjs';
import {mediaConfigured,normalizeImage,imageKey,putPrivateImage,getPrivateImage,deletePrivateImage,checkMediaStorage} from './media-storage.mjs';
import {reserveAdVideo,listAdVideos,storeAdVideo,readAdVideoBytes,recordMetaVideoUpload,purgeDeliveredAdVideos,adVideoExportUrl,resolveSignedAsset,serveSignedVideo,importWhatsAppAdVideo,createMediaMcpToken,revokeMediaMcpTokens,MAX_AD_VIDEO_BYTES} from './ads-media.mjs';
import {handleAdsMediaMcp} from './ads-media-mcp.mjs';
import {handleMediaOAuth} from './ads-media-oauth.mjs';
import {createMetaBrowser} from './meta-browser.mjs';
import {saveMetaBillingObservation,metaBillingStatus,monitorMetaBilling} from './meta-billing-observations.mjs';
import {createFlowImages} from './flow-images.mjs';
import {startLocalPairing,claimLocalPairing,authorizeLocalConnector,localHeartbeat,pollLocalJob,finishLocalJob,localConnectionStatus,enqueueLocalJob,getLocalJob,disconnectLocalConnector} from './meta-local.mjs';
import {connectorBundle} from './meta-connector/bundle.mjs';
const metaBrowser=createMetaBrowser();
const flowImages=createFlowImages();

const PORT=Number(process.env.PORT||3000);
const DATABASE_URL=process.env.DATABASE_URL;
if(!DATABASE_URL){console.error('DATABASE_URL não configurada');process.exit(1);}
// Production cookies are always Secure; refuse to boot in an environment that
// would serve session cookies over plain HTTP because NODE_ENV was forgotten.
if(process.env.NODE_ENV!=='production'&&process.env.NODE_ENV!=='test'){
 console.error('NODE_ENV must be production (test is reserved for the test suite)');
 process.exit(1);
}
// Railway remains the live source until data is copied and validated.
// Supabase uses the private socio_app schema; never create the runtime tables
// in the public Data API schema during a future database cutover.
const dbHost=new URL(DATABASE_URL).hostname;
const isSupabaseDb=dbHost.endsWith('.supabase.co')||dbHost.endsWith('.pooler.supabase.com');
const dbSchema=process.env.SOCIO_DB_SCHEMA||'public';
if(!['public','socio_app'].includes(dbSchema)||(isSupabaseDb&&dbSchema!=='socio_app')){
 console.error('SOCIO_DB_SCHEMA must be socio_app for a Supabase database');
 process.exit(1);
}
// The Supabase pooler runs in session mode and caps the whole project at 15
// clients (schema migrations and other workers share it). Four made parallel
// screens queue; going to twelve hit EMAXCONNSESSION. Six is the balance: it
// serves the dashboard's parallel reads and still leaves room for jobs, the
// migration path and any second replica. Override only knowing the pool size.
const dbPoolRequested=Number(process.env.SOCIO_DB_POOL_MAX||6);
const dbPoolMax=Number.isInteger(dbPoolRequested)?Math.min(10,Math.max(2,dbPoolRequested)):6;
const pool=new Pool({connectionString:DATABASE_URL,max:dbPoolMax,connectionTimeoutMillis:12000,idleTimeoutMillis:20000,
 options:dbSchema==='socio_app'?'-c search_path=socio_app,pg_catalog':undefined});
// Supabase's pooler closes idle connections; without this listener the error
// event would be unhandled and Node would end the whole process.
pool.on('error',error=>{
 console.error('[socio-db] idle connection failed',String(error?.code||error?.message||'error').slice(0,80));
});
const query=(sql,values=[])=>pool.query(sql,values);
// Speech recognition is told the tenant's own vocabulary (company, catalog and
// campaign names) plus the question just asked, so a spoken answer is decoded
// against the business it belongs to instead of generic Portuguese.
const voiceVocabulary=createVoiceVocabulary(pool,{readAds:(p,a,kind,input)=>readAdsTool(p,a,kind,input)});
// The product document is derived data: it is always rebuilt from committed
// rows, so a failure here never rolls back the product change itself.
const refreshProductKnowledge=async(tenantId,productId)=>{
 try{await syncProductKnowledge(pool,{tenantId,productId});}
 catch(error){console.warn('[product-knowledge]',String(error?.message||error).slice(0,160));}
};
async function fullCatalog(tenantId){
 const [items,variants,media,campaigns]=await Promise.all([
  query('SELECT id,name,description,sku,price_cents,stock_quantity,compare_at_price_cents,active FROM products WHERE tenant_id=$1 ORDER BY created_at DESC LIMIT 500',[tenantId]),
  query('SELECT id,product_id,name,sku,price_cents,stock_quantity,active FROM product_variants WHERE tenant_id=$1 ORDER BY created_at ASC',[tenantId]),
  query('SELECT id,product_id,alt,bytes FROM product_media WHERE tenant_id=$1 ORDER BY created_at ASC',[tenantId]),
  query('SELECT id,product_id,provider,campaign_id,label,verified FROM product_campaign_links WHERE tenant_id=$1 ORDER BY created_at DESC',[tenantId])
 ]);
 const byId=new Map(items.rows.map(p=>[p.id,{...p,variants:[],media:[],campaigns:[]}]));
 for(const variant of variants.rows){const p=byId.get(variant.product_id);if(p)p.variants.push(variant);}
 for(const m of media.rows){const p=byId.get(m.product_id);
  if(p)p.media.push({id:m.id,alt:m.alt,bytes:m.bytes,url:'/api/products/'+m.product_id+'/media/'+m.id+'/file'});
 }
 for(const c of campaigns.rows){const p=byId.get(c.product_id);if(p)p.campaigns.push(c);}
 return [...byId.values()];
}

const json=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));};
const fail=(status,message)=>Object.assign(new Error(message),{status});
const id=()=>randomUUID();
const now=()=>new Date();
const validText=(v,max=500)=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
const trimmed=(v,max=500)=>typeof v==='string'?v.trim().slice(0,max):'';
const money=v=>Number.isInteger(v)&&v>=0&&v<100000000;
const safeDetail=e=>[400,401,403,404,409,413,422,429,503].includes(e.status)?e.message:'Erro interno. Tente novamente.';
// Readiness includes the schema, so a forgotten migration cannot look green.
// Cached briefly: /health is polled by the platform and by the UI.
let schemaHealthCache={at:0,state:{ok:false,error:'schema_not_checked'}};
async function schemaHealth(){
 const at=Date.now();
 if(at-schemaHealthCache.at<15000)return schemaHealthCache.state;
 let state;
 try{
  if(dbSchema!=='socio_app')state={ok:true,version:null};
  else{
   const version=await schemaVersionStatus(pool,{schema:'socio_app'});
   if(!version.ok)throw Object.assign(new Error('schema version not applied'),{reason:'schema_version_missing'});
   const critical=await query(
    "SELECT count(*)::int AS found FROM information_schema.columns WHERE table_schema='socio_app' AND "+
    "(table_name,column_name) IN (('users','active'),('sessions','csrf'),('messages','direction'),"+
    "('meta_ads_plans','status'),('socio_owner_commands','state'),('socio_traffic_decisions','reason'))");
   if((critical.rows[0]?.found||0)<6)throw Object.assign(new Error('critical columns missing'),{reason:'schema_incomplete'});
   state={ok:true,version:version.version};
  }
 }catch(error){
  state={ok:false,error:String(error?.reason||error?.code||'schema_check_failed')};
 }
 schemaHealthCache={at,state};
 return state;
}
const cnpjCache=new Map();
const limiter=createLimiter(query);
const resetLimit=(bucket,key)=>query('DELETE FROM rate_limits WHERE bucket=$1 AND key=$2',[bucket,key]).catch(()=>{});
function sessionCookie(token,clear=false){
 return 'socio_session='+(clear?'':encodeURIComponent(token))+'; Path=/; HttpOnly; SameSite=Strict; Secure'+(clear?'; Max-Age=0':'; Max-Age=604800');
}
async function body(req,limit=900000){
 let size=0,parts=[];
 for await(const piece of req){
  size+=piece.length;if(size>limit)throw fail(413,'Arquivo ou solicitação muito grande.');
  parts.push(piece);
 }
 const raw=Buffer.concat(parts);
 let data;
 try{data=raw.length?JSON.parse(raw.toString('utf8')):{};}catch{throw fail(400,'JSON inválido.');}
 if(!data||typeof data!=='object'||Array.isArray(data))throw fail(400,'Envie um objeto JSON válido.');
 return {raw,data};
}
// CSRF guard for browser mutations, with the proxy-aware host list living in
// its own module so the rule itself can be tested without a database.
const sameOrigin=createOriginGuard(process.env);
// Authorization is always read from PostgreSQL. Never cache tenant, role,
// revocation or feature state in process memory: a switch or permission change
// must be visible immediately, including across replicas.
async function sessionFor(req){
 const match=String(req.headers.cookie||'').match(/(?:^|;\s*)socio_session=([^;]+)/);
 if(!match)return null;
 let token;try{token=decodeURIComponent(match[1]);}catch{return null;}
 if(!token||token.length>256)return null;
 const key=hashToken(token);
 const result=await query("SELECT s.token_hash,s.csrf,s.active_tenant_id,u.id AS user_id,u.name,u.email,u.phone,u.role,u.platform_owner,u.tenant_id,t.name AS tenant_name,t.plan,t.status AS tenant_status,t.features FROM sessions s JOIN users u ON u.id=s.user_id JOIN tenants t ON t.id=s.active_tenant_id WHERE s.token_hash=$1 AND s.expires_at>now() AND u.active=true AND (u.platform_owner=true OR u.tenant_id=s.active_tenant_id)",[key]);
 return result.rows[0]||null;
}
async function createSession(userId,tenantId,res){
 const token=randomBytes(32).toString('hex'),csrf=randomBytes(24).toString('hex');
 await query("INSERT INTO sessions(token_hash,user_id,active_tenant_id,csrf,expires_at) VALUES($1,$2,$3,$4,now()+interval '7 days')",[hashToken(token),userId,tenantId,csrf]);
 res.setHeader('Set-Cookie',sessionCookie(token));
 return csrf;
}
async function audit(a,action,metadata={}){
 await query('INSERT INTO audit(id,tenant_id,actor_id,action,metadata) VALUES($1,$2,$3,$4,$5)',[id(),a.active_tenant_id,a.user_id,action,JSON.stringify(metadata)]);
}
const mutations=new Set(['POST','PUT','PATCH','DELETE']);
async function handle(req,res){
 const pathname=new URL(req.url||'/', 'http://local').pathname;
 const method=req.method||'GET';
 if(process.env.SOCIO_INSTAGRAM_ENABLED!=='true'&&(pathname.startsWith('/api/instagram/')||pathname==='/webhooks/instagram'))return json(res,404,{error:'Integração Instagram indisponível.'});
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('X-Frame-Options','DENY');
 res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data: blob: https://*.fbcdn.net https://*.fbsbx.com https://*.cdninstagram.com; style-src 'self'; script-src 'self'; connect-src 'self'; media-src 'self' blob: https://*.fbcdn.net https://*.fbsbx.com https://*.cdninstagram.com; frame-src https://www.facebook.com; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
 if(method==='GET'&&pathname==='/health'){
  // Railway only considers the app ready when the tenant database is usable.
  // A static 200 here used to hide Postgres outages from the healthcheck.
  await query('SELECT 1');
  const schema=await schemaHealth();
  if(!schema.ok)return json(res,503,{ok:false,app:'socio',database:'connected',
   schema:dbSchema,schemaError:schema.error,readOnly:maintenanceEnabled()});
  return json(res,200,{ok:true,app:'socio',database:'connected',schema:dbSchema,
   schemaVersion:schema.version,readOnly:maintenanceEnabled()});
 }
 // Migration safety: every state-changing endpoint is blocked, including
 // login/session writes, public buyer acceptance and external webhooks.
 // The read barrier is evaluated BEFORE any webhook or authenticated route.
 if(writesBlocked(method)){
  res.setHeader('Retry-After','120');
  return json(res,503,{error:'Manutenção do Sócio em andamento. Novas alterações estão temporariamente bloqueadas.'});
 }
 // Public OAuth metadata for clients that support CIMD instead of dynamic registration.
 if(method==='GET'&&pathname==='/.well-known/oauth-client'){
  res.setHeader('Cache-Control','public,max-age=1800');
  return json(res,200,oauthClientMetadata());
 }
 if(method==='POST'&&['/api/marketing/official/deauthorize','/api/marketing/official/data-deletion'].includes(pathname)){
  let raw='';for await(const chunk of req){raw+=chunk.toString('utf8');if(Buffer.byteLength(raw)>20000)throw fail(413,'Solicitação muito grande.');}
  const signed=new URLSearchParams(raw).get('signed_request');
  return json(res,200,await handleMetaRemoval(pool,signed));
 }
 if(method==='GET'&&pathname==='/meta-exclusao-status'){
  const qs=new URL(req.url,'http://local').searchParams;
  return json(res,200,await metaRemovalStatus(pool,qs.get('code')));
 }
 if(method==='GET'&&pathname==='/api/marketing/official/callback'){
  const qs=new URL(req.url,'http://local').searchParams;
  let outcome='failed';
  if(qs.get('error'))outcome='cancelled';
  else try{await finishOfficial(pool,qs.get('state'),qs.get('code'));outcome='authorized';}catch{}
  res.writeHead(303,{Location:'/?meta_official='+outcome,'Cache-Control':'no-store'});return res.end();
 }
 if(method==='GET'&&pathname==='/api/marketing/oauth/callback'){
  const qs=new URL(req.url,'http://local').searchParams;
  const isDenied=Boolean(qs.get('error'));
  let provider=null;
  if(!isDenied){
   try{
    const completed=await finishPipeboardOAuth(pool,qs.get('state'),qs.get('code'));
    provider=completed.provider==='meta'?'meta':null;
   }catch(error){
    console.warn('[marketing-oauth]',String(error?.status||'OAUTH_ERROR').slice(0,24));
    res.writeHead(303,{Location:'/?marketing=failed','Cache-Control':'no-store','Referrer-Policy':'no-referrer'});
    return res.end();
   }
  }
  res.writeHead(303,{Location:isDenied?'/?marketing=cancelled':
   '/?marketing=authorized'+(provider?'&provider='+provider:''),
   'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});
  return res.end();
 }

 // Signed private video export for Meta fetch (never exposes S3 credentials).
 const assetExport=pathname.match(/^\/media\/ads\/([0-9a-f-]{36})$/i);
 if(assetExport&&['GET','HEAD'].includes(method)){
  const q=new URL(req.url,'http://local').searchParams;
  return serveSignedVideo(pool,assetExport[1],q.get('expires'),q.get('signature'),req,res);
 }
 const uploadPath=pathname.match(/^\/ads-upload\/([0-9a-f-]{36})$/i);
 if(uploadPath){
  const q=new URL(req.url,'http://local').searchParams;
  const asset=await resolveSignedAsset(pool,uploadPath[1],q.get('expires'),q.get('signature'),'upload');
  res.setHeader('X-Robots-Tag','noindex,nofollow,noarchive');
  res.setHeader('Cache-Control','private,no-store');
  if(method==='GET'){
   if(asset.status!=='reserved')throw fail(409,'Este link já foi utilizado.');
   res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'");
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
   return res.end(await readFile(new URL('./public/ads-upload.html',import.meta.url)));
  }
  if(method==='POST'){
   sameOrigin(req);
   if(asset.status!=='reserved')throw fail(409,'Vídeo já enviado.');
   const bytes=Number(req.headers['content-length']||0);
   if(bytes>MAX_AD_VIDEO_BYTES)throw fail(413,'Vídeo excede 90 MB.');
   if(!['video/mp4','video/quicktime'].includes(String(req.headers['content-type'])))throw fail(422,'Envie MP4 ou MOV.');
   return json(res,201,await storeAdVideo(pool,asset.tenant_id,asset.id,req,{declaredBytes:bytes||undefined}));
  }
  throw fail(405,'Método não permitido.');
 }
 if(pathname==='/mcp/ads-media')return handleAdsMediaMcp(pool,req,res);
 // OAuth 2.1 for ChatGPT custom MCP: discovery, DCR, login+consent, token exchange.
 // All endpoints precede the normal tenant cookie/CSRF router by design.
 if(pathname==='/.well-known/oauth-protected-resource'||
    pathname==='/.well-known/oauth-protected-resource/mcp/ads-media'||
    pathname==='/.well-known/oauth-authorization-server'||
    pathname==='/oauth/register'||pathname==='/oauth/authorize'||pathname==='/oauth/token'){
   return handleMediaOAuth(pool,req,res,{sessionFor,limiter});
 }
 if(method==='GET'&&pathname==='/api/bootstrap'){
  const r=await query('SELECT EXISTS(SELECT 1 FROM users WHERE platform_owner=true) AS initialized');
  return json(res,200,{initialized:r.rows[0].initialized,groqConfigured:groqReady(),groqModel:groqModel()});
 }
 if(method==='GET'&&['/','/index.html','/legal.css','/privacidade.html','/termos.html','/exclusao-dados.html','/app.js','/flow-images-ui.js','/flow-owner-ui.js','/inbox.js','/socio-ux.js','/app.css','/neo-theme.css','/cloud-theme.css','/ember-theme.css','/inbox.css','/socio-ux.css','/prospector-socio.css','/socio-interview-ui.js','/socio-francisca-live.mjs','/socio-semantic-turn.mjs','/socio-workspace-ui.js','/socio-thalita-ui.js','/socio-orb-ui.js','/socio-orb-mesh.js','/socio-executive.css','/socio-glass-motion.css','/socio-glass-motion.js','/socio-glass-enforced.css','/socio-premium-polish.css','/socio-contrast-audit.css','/socio-product-features.js','/socio-icons.js','/socio-entry-motion.js','/socio-motion.js','/socio-motion.css','/socio-motion-refined.css','/socio-luminous-glass.css','/socio-stripe-system.css','/socio-ethereal.css','/socio-reference.css','/socio-logo.svg','/socio-master.css','/socio-master-dashboard.js','/meta-billing-ui.js','/ads-upload.js','/ads-media-ui.js','/meta-browser-ui.js','/meta-local-ui.js','/meta-official-ui.js','/meta-ads-tools-ui.js','/meta-advanced-ui.js','/meta-command-ui.js','/socio-ad-skills-ui.js','/meta-report-schedule-ui.js','/attribution-ui.js','/socio-integrations-ui.js','/owner-channel-ui.js','/socio-autopilot-ui.js','/socio-autopilot.css','/socio-overview.css','/socio-new-recommendation.mp3','/trial-input.js','/meta-browser.css'].includes(pathname)){
  const file=pathname==='/'?'/index.html':pathname;
  const asset=await getStaticAsset(file,String(req.headers['accept-encoding']||''));
  const versioned=new URL(req.url||'/', 'http://local').searchParams.has('v');
  const headers={
   'Content-Type':(file.endsWith('.js')||file.endsWith('.mjs'))?'application/javascript; charset=utf-8':file.endsWith('.css')?'text/css; charset=utf-8':file.endsWith('.svg')?'image/svg+xml':file.endsWith('.mp3')?'audio/mpeg':'text/html; charset=utf-8',
   'Cache-Control':file.endsWith('.html')?'no-cache':versioned?'public,max-age=86400':'no-cache',
   'ETag':asset.etag,'Vary':'Accept-Encoding'
  };
  if(asset.encoding)headers['Content-Encoding']=asset.encoding;
  if(req.headers['if-none-match']===asset.etag){res.writeHead(304,headers);return res.end();}
  res.writeHead(200,headers);
  return res.end(asset.body);
 }
 if(pathname==='/webhooks/whatsapp'&&method==='GET'){
  const url=new URL(req.url,'http://local'),mode=url.searchParams.get('hub.mode'),verify=url.searchParams.get('hub.verify_token'),challenge=url.searchParams.get('hub.challenge');
  if(mode==='subscribe'&&process.env.META_WEBHOOK_VERIFY_TOKEN&&secureEqual(verify,process.env.META_WEBHOOK_VERIFY_TOKEN)&&/^\d+$/.test(challenge||'')){res.writeHead(200,{'Content-Type':'text/plain'});return res.end(challenge);}
  throw fail(403,'Verificação rejeitada.');
 }
 if(pathname==='/webhooks/whatsapp'&&method==='POST')return receiveWhatsApp(req,res);
 // Instagram has a separate verified webhook; it can never claim WA-AKG channels.
 if(pathname==='/webhooks/instagram'&&method==='GET'){
  const url=new URL(req.url,'http://local');
  const challenge=url.searchParams.get('hub.challenge')||'';
  if(url.searchParams.get('hub.mode')==='subscribe'&&
   process.env.INSTAGRAM_WEBHOOK_VERIFY_TOKEN&&
   secureEqual(url.searchParams.get('hub.verify_token'),process.env.INSTAGRAM_WEBHOOK_VERIFY_TOKEN)&&
   /^\d{1,100}$/.test(challenge)){
   res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'});
   return res.end(challenge);
  }
  throw fail(403,'Verificação Instagram rejeitada.');
 }
 if(pathname==='/webhooks/instagram'&&method==='POST'){
  const {raw}=await body(req,250000);
  const result=await ingestInstagramWebhook(pool,raw,req.headers['x-hub-signature-256']);
  return json(res,200,result);
 }
 // OAuth callback is server-to-server; CSRF lives in the one-use hashed state
 // stored with the initiating authorized user, not in a cross-site cookie.
 if(pathname==='/api/instagram/oauth/callback'&&method==='GET'){
  const url=new URL(req.url,'http://local');
  try{
   await completeInstagramOAuth(pool,url.searchParams.get('state'),url.searchParams.get('code'));
   res.writeHead(303,{'Location':'/?instagram=connected','Cache-Control':'no-store','Referrer-Policy':'no-referrer'});
  }catch(error){
   console.warn('[instagram-oauth]',String(error?.status||'PROVIDER_ERROR').slice(0,20));
   res.writeHead(303,{'Location':'/?instagram=failed','Cache-Control':'no-store','Referrer-Policy':'no-referrer'});
  }
  return res.end();
 }
 if(method==='GET'&&pathname==='/api/google-ads/oauth/callback'){
  const params=new URL(req.url,'http://local').searchParams;
  let result='failed';
  if(params.get('error'))result='cancelled';
  else try{await finishGoogleAdsOAuth(pool,params.get('state'),params.get('code'));result='connected';}
  catch(error){console.warn('[google-ads-oauth]',String(error?.status||'OAUTH_FAILED').slice(0,20));}
  res.writeHead(303,{Location:'/?google_ads='+result,'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});
  return res.end();
 }
 // Retired Google Ads Scripts receiver is intentionally closed.
 if(/^\/webhooks\/google-ads\/[0-9a-f-]{36}$/i.test(pathname))
  throw fail(410,'O conector Google Ads foi desativado.');
 // Stripe server-to-server webhook validates its raw signature before using JSON.
 if(pathname==='/webhooks/site-events'&&method==='POST'){
  const {raw}=await body(req,10000);
  if(!await limiter('auth','site-events:'+clientIp(req),60000,120))
   throw fail(429,'Limite de eventos temporariamente atingido.');
  return json(res,200,await receiveSignedSiteEvent(pool,raw,req.headers));
 }
 if(pathname==='/webhooks/stripe-saas'&&method==='POST'){
  const {raw}=await body(req,200000);
  if(!await limiter('auth','stripe-billing:'+clientIp(req),60000,250))
   throw fail(429,'Limite de eventos do Stripe atingido.');
  return json(res,200,await processSubscriptionWebhook(pool,raw,req.headers['stripe-signature']));
 }
 if(mutations.has(method))sameOrigin(req);
 if(pathname==='/downloads/socio-meta-connector.zip'&&method==='GET'){
  const archive=await connectorBundle();
  res.writeHead(200,{'Content-Type':'application/zip','Content-Disposition':'attachment; filename="socio-meta-connector.zip"','Cache-Control':'no-store'});
  return res.end(archive);
 }
 if(pathname.startsWith('/api/meta-connector/')){
  if(method!=='POST')throw fail(405,'Método não permitido.');
  if(pathname==='/api/meta-connector/pair'){
   if(!await limiter('auth','local-pair:'+clientIp(req),600000,40))throw fail(429,'Aguarde para conectar novamente.');
   const {data}=await body(req,2000);return json(res,200,await claimLocalPairing(pool,data));
  }
  const connection=await authorizeLocalConnector(pool,req.headers.authorization);
  if(!await limiter('auth','connector:'+connection.id,60000,90))throw fail(429,'Aguarde antes de consultar novamente.');
  if(pathname==='/api/meta-connector/heartbeat'){
   const {data}=await body(req,2000);return json(res,200,await localHeartbeat(pool,connection,data));
  }
  if(pathname==='/api/meta-connector/poll')return json(res,200,await pollLocalJob(pool,connection));
  if(pathname==='/api/meta-connector/result'){
   const {data}=await body(req,500000);return json(res,200,await finishLocalJob(pool,connection,data));
  }
  throw fail(404,'Operação não encontrada.');
 }
 if(method==='POST'&&pathname==='/api/setup'){
  if(!await limiter('auth','setup:'+clientIp(req),600000,8))throw fail(429,'Muitas tentativas.');
  const {data}=await body(req);
  if(!process.env.SETUP_TOKEN||process.env.SETUP_TOKEN.length<32)throw fail(503,'Configure SETUP_TOKEN com pelo menos 32 caracteres no Railway.');
  if(!secureEqual(String(data.setupToken||''),process.env.SETUP_TOKEN))throw fail(403,'Token de instalação incorreto.');
  if(!emailOk(data.email)||!validText(data.name,100)||!validText(data.company,120))throw fail(422,'Informe nome, empresa e e-mail válidos.');
  const accountPhone=String(data.phone||'').trim();
  const phone=accountPhone?normalizeLoginPhone(accountPhone):null;
  if(accountPhone&&!phone)throw fail(422,'Informe um celular válido com DDD.');
  const pw=await hashPassword(data.password);
  const c=await pool.connect(),tenant=id(),user=id();
  try{
   await c.query('BEGIN');
   await c.query('SELECT pg_advisory_xact_lock(2026110301)');
   const exists=await c.query('SELECT 1 FROM users WHERE platform_owner=true LIMIT 1');
   if(exists.rowCount)throw fail(409,'Instalação já concluída.');
   await c.query("INSERT INTO tenants(id,name,slug,plan,status) VALUES($1,$2,$3,'essencial','trial')",[tenant,data.company.trim(),slugify(data.company)+'-'+tenant.slice(0,6)]);
   await c.query('INSERT INTO users(id,tenant_id,email,phone,name,password_hash,role,platform_owner) VALUES($1,$2,$3,$4,$5,$6,$7,true)',[user,tenant,String(data.email).toLowerCase().trim(),phone,data.name.trim(),pw,'owner']);
   await c.query('INSERT INTO agents(tenant_id) VALUES($1)',[tenant]);
   await c.query('COMMIT');
  }catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}
  const csrf=await createSession(user,tenant,res);
  return json(res,201,{ok:true,csrf});
 }
 if(method==='POST'&&pathname==='/api/login'){
  const {data}=await body(req);
  const identity=loginIdentifier(data.identifier??data.email);
  const key='login:'+hashToken(identity?identity.type+':'+identity.value:'invalid');
  if(!await limiter('auth','login-source:'+clientIp(req),600000,300)||
     !await limiter('auth',key,600000,15))throw fail(429,'Muitas tentativas de login. Tente mais tarde.');
  const result=identity?await query(
   identity.type==='email'
    ?'SELECT id,tenant_id,password_hash FROM users WHERE email=$1 AND active=true'
    :'SELECT id,tenant_id,password_hash FROM users WHERE phone=$1 AND active=true',[identity.value]
  ):{rows:[]};
  const u=result.rows[0];
  if(!u||!(await verifyPassword(data.password||'',u.password_hash)))throw fail(401,'E-mail, número ou senha incorretos.');
  await resetLimit('auth',key);
  const csrf=await createSession(u.id,u.tenant_id,res);
  return json(res,200,{ok:true,csrf});
 }
 const a=await sessionFor(req);
 if(!a)throw fail(401,'Entre na sua conta para continuar.');
 // A stale browser tab must not accidentally act in the newly selected tenant.
 // The header is a consistency check, never a source of authorization.
 const expectedTenant=req.headers['x-socio-tenant'];
 if(expectedTenant!==undefined&&expectedTenant!==a.active_tenant_id&&
    !['/api/me','/api/logout'].includes(pathname))
  throw fail(409,'A empresa ativa mudou. Atualize a página antes de continuar.');
 // Keep account/session recovery and platform administration available while
 // preventing a paused company from continuing its normal operations.
 if(a.tenant_status==='paused'&&!['/api/me','/api/logout','/api/me/phone','/api/me/password'].includes(pathname)&&
    !(a.platform_owner&&pathname.startsWith('/api/admin/')))
  throw fail(403,'Esta empresa está pausada. Entre em contato com a administração.');
 if(mutations.has(method)){
  const csrf=req.headers['x-csrf-token'];
  if(!csrf||!secureEqual(String(csrf),a.csrf))throw fail(403,'Sessão sem validação de segurança.');
 }
 if(method==='GET'&&pathname==='/api/me')return json(res,200,{
  user:{id:a.user_id,name:a.name,email:a.email,phone:a.phone,role:a.role,
   platformOwner:a.platform_owner,homeTenantId:(a.platform_owner&&a.role==='owner')?a.tenant_id:null,
   permissions:filterPermissions(permissionsFor(a.role,a.platform_owner),a.features)},
  tenant:{id:a.active_tenant_id,name:a.tenant_name,plan:a.plan,status:a.tenant_status,
   features:parseTenantFeatures(a.features)},
  csrf:a.csrf,groqConfigured:groqReady(),groqModel:groqModel()});
 // The viewer role is enforced server-side: never permit writes through any authenticated API.
 // Explicitly preserve account logout and personal password management.
 if(a.role==='viewer'&&!a.platform_owner&&!['GET','HEAD','OPTIONS'].includes(method)&&
  !['/api/logout','/api/me/password','/api/me/phone'].includes(pathname))
  throw fail(403,'Este perfil tem acesso somente de leitura.');
 // Feature restrictions are server-side. Hidden navigation never constitutes authorization.
 assertApiFeature(a.features,pathname);

 if(pathname==='/api/flow/status'&&method==='GET')return json(res,200,await flowImages.status(a));
 const flowBrowser=pathname.match(/^\/api\/flow\/browser\/(status|open|screen|input|finish|close)$/);
 if(flowBrowser){
  const kind=flowBrowser[1],read=['status','screen'].includes(kind);
  if(method!==(read?'GET':'POST'))throw fail(405,'Método inválido.');
  if(a.platform_owner!==true)throw fail(403,'Somente o administrador master pode conectar a conta Google compartilhada.');
  if(!await limiter('auth','flow-browser:'+a.user_id,60000,180))throw fail(429,'Aguarde antes de tentar novamente.');
  const data=read?{}:(await body(req,12000)).data;
  const result=await flowImages.browser(a,kind,data);
  if(kind==='screen'){
   res.writeHead(200,{'Content-Type':'image/jpeg','Cache-Control':'private, no-store'});
   return res.end(Buffer.from(result.jpeg,'base64'));
  }
  return json(res,200,result);
 }
 if(pathname==='/api/flow/images'&&method==='POST'){
  if(!await limiter('sim','flow-images:'+a.user_id,60000,12))throw fail(429,'Aguarde antes de gerar novamente.');
  const {data}=await body(req,32768);
  const result=await flowImages.create(pool,a,data,req.headers['idempotency-key']);
  await audit(a,'flow.image.requested',{jobId:result.id});
  return json(res,202,result);
 }
 const flowImage=pathname.match(/^\/api\/flow\/images\/([a-f0-9-]{36})(\/content)?$/);
 if(flowImage&&method==='GET'){
  if(!flowImage[2])return json(res,200,await flowImages.read(pool,a,flowImage[1]));
  const image=await flowImages.content(pool,a,flowImage[1]);
  const ext={'image/png':'png','image/jpeg':'jpg','image/webp':'webp'}[image.mime];
  res.writeHead(200,{'Content-Type':image.mime,'Content-Length':image.bytes.length,
   'Content-Disposition':`attachment; filename="socio-${flowImage[1]}.${ext}"`,'Cache-Control':'private, no-store'});
  return res.end(image.bytes);
 }

 if(pathname==='/api/marketing/attribution/links'&&method==='GET')
  return json(res,200,await listTrackingLinks(pool,a));
 if(pathname==='/api/marketing/attribution/report'&&method==='GET')
  return json(res,200,await trackingReport(pool,a));
 if(pathname==='/api/marketing/attribution/funnel'&&method==='GET')
  return json(res,200,await readWhatsAppFunnel(pool,a));
 if(pathname==='/api/marketing/attribution/ctwa'&&method==='GET'){
  const q=new URL(req.url,'http://local').searchParams;
  return json(res,200,await readCtwaReport(pool,a,{days:Number(q.get('days')||30)}));
 }
 if(pathname==='/api/marketing/sales'&&method==='GET'){
  requirePermission(a,'marketing.read');
  const q=new URL(req.url,'http://local').searchParams;
  return json(res,200,{items:await listSales(pool,a.active_tenant_id,{
   days:Number(q.get('days')||30),status:q.get('status')||null,
   limit:Number(q.get('limit')||50)})});
 }
 if(pathname==='/api/marketing/sales/performance'&&method==='GET'){
  requirePermission(a,'marketing.read');
  const q=new URL(req.url,'http://local').searchParams;
  return json(res,200,await salesPerformance(pool,a.active_tenant_id,{
   days:Number(q.get('days')||30)}));
 }
 if(pathname==='/api/marketing/sales'&&method==='POST'){
  requirePermission(a,'marketing.manage');
  if(!await limiter('sim','sales-manual:'+a.user_id,60000,12))
   throw fail(429,'Aguarde antes de registrar outra venda.');
  const {data}=await body(req,1200);
  const result=await createManualSale(pool,{tenantId:a.active_tenant_id,
   amountCents:Number(data.amountCents),conversationId:data.conversationId||null,
   createdBy:a.user_id});
  if(!result.ok)throw fail(400,'Informe o valor da venda em centavos.');
  await audit(a,'marketing.sales.manual',{id:result.sale.id,amountCents:result.sale.amountCents});
  return json(res,201,{sale:result.sale});
 }
 const confirmSaleRoute=pathname.match(/^\/api\/marketing\/sales\/([0-9a-f-]{36})\/confirm$/i);
 if(confirmSaleRoute&&method==='POST'){
  requirePermission(a,'marketing.manage');
  const {data}=await body(req,600);
  const result=await confirmSale(pool,{tenantId:a.active_tenant_id,id:confirmSaleRoute[1],
   amountCents:Number(data.amountCents)||null,by:a.user_id});
  if(!result.ok)throw fail(result.reason==='not_found'?404:
   result.reason==='amount_required'?400:409,
   result.reason==='amount_required'?'Informe o valor da venda em centavos.':'Essa venda já foi resolvida.');
  await audit(a,'marketing.sales.confirmed',{id:result.sale.id,amountCents:result.sale.amountCents});
  return json(res,200,{sale:result.sale});
 }
 const rejectSaleRoute=pathname.match(/^\/api\/marketing\/sales\/([0-9a-f-]{36})\/reject$/i);
 if(rejectSaleRoute&&method==='POST'){
  requirePermission(a,'marketing.manage');
  const result=await rejectSale(pool,{tenantId:a.active_tenant_id,id:rejectSaleRoute[1],by:a.user_id});
  if(!result.ok)throw fail(409,'Essa venda já foi resolvida.');
  await audit(a,'marketing.sales.rejected',{id:result.sale.id});
  return json(res,200,{sale:result.sale});
 }
 if(pathname==='/api/marketing/attribution/links'&&method==='POST'){
  if(!await limiter('sim','tracking-link:'+a.user_id,60000,12))throw fail(429,'Aguarde antes de gerar outro link.');
  const {data}=await body(req,3000);
  const result=await createTrackingLink(pool,a,data);
  await audit(a,'marketing.attribution.link.created',{id:result.id,channelId:result.channelId});
  return json(res,201,result);
 }
 const deactivateLink=pathname.match(/^\/api\/marketing\/attribution\/links\/([0-9a-f-]{36})$/i);
 if(deactivateLink&&method==='DELETE'){
  const result=await deactivateTrackingLink(pool,a,deactivateLink[1]);
  await audit(a,'marketing.attribution.link.disabled',{id:result.id});
  return json(res,200,result);
 }
 if(pathname==='/api/marketing/report-schedule'&&method==='GET')
  return json(res,200,await listMetaReportSchedule(pool,a));
 if(pathname==='/api/marketing/report-schedule'&&method==='PUT'){
  if(!await limiter('sim','meta-schedule:'+a.user_id,60000,8))
   throw fail(429,'Aguarde para alterar o agendamento.');
  const {data}=await body(req,1500);
  const result=await saveMetaReportSchedule(pool,a,data);
  await audit(a,'marketing.report.schedule.updated',{enabled:result.schedule.enabled,hour:result.schedule.hour});
  return json(res,200,result);
 }
 if(pathname==='/api/marketing/skills/whatsapp-readiness'&&method==='GET'){
  if(!await limiter('sim','wa-owner-readiness:'+a.user_id,60000,6))
   throw fail(429,'Aguarde antes de repetir o diagnóstico.');
  return json(res,200,await ownerWhatsAppReadiness(pool,a));
 }
 if(pathname==='/api/marketing/owner-channel'&&method==='GET'){
  requirePermission(a,'marketing.read');
  return json(res,200,{...await readOwnerChannel(pool,a.active_tenant_id),
   outboundEnabled:outboundEnabled()});
 }
 if(pathname==='/api/marketing/owner-channel'&&method==='PATCH'){
  requirePermission(a,'marketing.manage');
  if(!await limiter('sim','owner-channel-settings:'+a.user_id,60000,10))
   throw fail(429,'Aguarde antes de salvar outra configuração.');
  const {data}=await body(req,2500);
  const result=await updateOwnerChannelSettings(pool,a,data);
  await audit(a,'marketing.owner_channel.updated',{configured:result.missing.length===0});
  return json(res,200,{...result,outboundEnabled:outboundEnabled()});
 }
 if(pathname==='/api/marketing/owner-channel/retry'&&method==='POST'){
  requirePermission(a,'marketing.manage');
  if(!await limiter('sim','owner-channel-retry:'+a.user_id,60000,4))
   throw fail(429,'Aguarde antes de tentar criar o grupo novamente.');
  const result=await retryOwnerGroup(pool,a.active_tenant_id);
  await audit(a,'marketing.owner_channel.retry',{created:Boolean(result.created),
   reason:String(result.reason||(result.created?'created':'skipped')).slice(0,40)});
  return json(res,200,result);
 }
 if(pathname==='/api/marketing/traffic/goals'&&['GET','POST'].includes(method)){
  const input=method==='POST'?(await body(req,2000)).data:null;
  return json(res,200,await campaignGoals(pool,a,input));
 }
 if(pathname==='/api/marketing/traffic'&&method==='GET'){
  requirePermission(a,'marketing.read');
  return json(res,200,await listTrafficDecisions(pool,a.active_tenant_id));
 }
 if(pathname==='/api/marketing/traffic/preview'&&method==='GET'){
  requirePermission(a,'marketing.read');
  if(!await limiter('sim','traffic-preview:'+a.user_id,60000,10))
   throw fail(429,'Aguarde antes de analisar as campanhas novamente.');
  const result=await runTrafficManager(pool,a,{apply:false});
  return json(res,200,{accountId:result.accountId,period:result.period,
   actions:result.decisions,summary:result.summary,notes:result.notes,report:result.report});
 }
 if(pathname==='/api/marketing/traffic/run'&&method==='POST'){
  requirePermission(a,'marketing.manage');
  if(!await limiter('sim','traffic-run:'+a.user_id,60000,4))
   throw fail(429,'Aguarde antes de otimizar o tráfego novamente.');
  const result=await runTrafficManager(pool,a);
  await audit(a,'marketing.traffic.autopilot',{executed:result.executed.length,
   pending:result.pending.length,skipped:result.skipped.length,
   diagnosed:Boolean(result.diagnosis),diagnosisProvider:result.diagnosis?.provider||null});
  return json(res,200,result);
 }
 if(pathname==='/api/marketing/traffic/approve'&&method==='POST'){
  requirePermission(a,'marketing.manage');
  if(!await limiter('sim','traffic-approve:'+a.user_id,60000,6))
   throw fail(429,'Aguarde antes de aprovar outra mudança.');
  const result=await approveTrafficDecisions(pool,a);
  await audit(a,'marketing.traffic.approved',{applied:result.applied.length,failed:result.failed.length});
  return json(res,200,result);
 }
 // One recommendation at a time, answered from the system pop-up with the same
 // three choices the WhatsApp question offers.
 if(pathname==='/api/marketing/traffic/pending'&&method==='GET'){
  requirePermission(a,'marketing.read');
  return json(res,200,await listPendingDecisions(pool,a.active_tenant_id));
 }
 if(pathname==='/api/marketing/traffic/decision'&&method==='POST'){
  requirePermission(a,'marketing.manage');
  if(!await limiter('sim','traffic-decision:'+a.user_id,60000,12))
   throw fail(429,'Aguarde antes de responder outra recomendação.');
  const {data}=await body(req,1200);
  const result=await resolveTrafficDecision(pool,a,{id:data.id,resolution:data.resolution,
   targetBudgetCents:data.targetBudgetCents??null,via:'system'});
  await audit(a,'marketing.traffic.decision',{resolution:String(data.resolution||'').slice(0,20),
   via:'system',applied:Boolean(result.applied)});
  return json(res,200,result);
 }
 if(pathname==='/api/marketing/skills/catalog'&&method==='GET'){
  requirePermission(a,'marketing.read');
  return json(res,200,{skills:SOCIO_AD_SKILLS,experts:listExpertSkills(),
   note:'Meta Ads usa integração oficial. Google Ads ainda não está conectado. Pixel não funciona dentro do WhatsApp, e CAPI depende de sites autorizados.'});
 }
 if(pathname==='/api/marketing/skills/guidance'&&method==='GET'){
  requirePermission(a,'marketing.read');
  const id=new URL(req.url,'http://local').searchParams.get('id');
  // The allowlist resolves the file; never read arbitrary paths from a request.
  return json(res,200,getExpertSkillGuide(id));
 }
 if(pathname==='/api/marketing/skills/chat'&&method==='POST'){
  requirePermission(a,'marketing.manage');
  if(!await limiter('sim','marketing-skill:'+a.user_id,60000,12))
   throw fail(429,'Muitas solicitações. Tente novamente em um minuto.');
  const {data}=await body(req,3500);
  const answer=await speakToSocioSkill(pool,a,{message:data.message,runId:data.runId,imageHash:data.imageHash,videoId:data.videoId});
  await audit(a,'marketing.skill.request',{runId:answer.runId,status:answer.status,skill:answer.skillId||'ads.campaign.launch'});
  return json(res,200,answer);
 }
 if(pathname==='/api/marketing/commands/preview'&&method==='POST'){
  if(!await limiter('sim','marketing-command:'+a.user_id,60000,15))
   throw fail(429,'Aguarde antes de preparar outra consulta.');
  const {data}=await body(req,3000);
  return json(res,200,await previewMetaCommand(pool,a,data.text));
 }
 if(pathname==='/api/marketing/advanced/catalog'&&method==='GET')
  return json(res,200,{tools:META_TOOL_CATALOG});
 const advancedRoute=pathname.match(/^\/api\/marketing\/advanced\/(account|creatives|videos|audiences|pixels|conversions|reports|diagnosis|activity|labels|rules|delivery|video_report|conversion_report|budget_report|creative_report)$/);
 if(advancedRoute&&method==='GET'){
  requirePermission(a,'marketing.read');
  if(!await limiter('sim','meta-advanced:'+a.user_id+':'+a.active_tenant_id,60000,90))
   throw fail(429,'Muitas consultas Meta. Aguarde antes de consultar novamente.');
  const qs=new URL(req.url,'http://local').searchParams;
  return json(res,200,await readAdvancedMetaTool(pool,a,advancedRoute[1],
   {period:qs.get('period'),level:qs.get('level'),breakdown:qs.get('breakdown'),
    daily:qs.get('daily'),after:qs.get('after')}));
 }
 if(method==='GET'&&pathname==='/api/marketing/tools/ad-media'){
  const params=new URL(req.url,'http://local').searchParams;
  const adId=params.get('adId'),posterOnly=params.get('posterOnly')==='1';
  if(!await limiter('sim',(posterOnly?'ad-poster:':'ad-preview:')+a.user_id,60000,posterOnly?120:36))
   throw fail(429,'Muitas consultas de criativos. Tente novamente.');
  return json(res,200,await readSelectedAdMedia(pool,a,adId,{posterOnly}));
 }
 const adsRead=pathname.match(/^\/api\/marketing\/tools\/(campaigns|adsets|ads|images|pages|insights|finance|cities)$/);
 if(adsRead&&method==='GET'){
  const qs=new URL(req.url,'http://local').searchParams;
  const result=await readAdsTool(pool,a,adsRead[1],{query:qs.get('q'),period:qs.get('period'),after:qs.get('after'),campaignId:qs.get('campaignId'),adsetId:qs.get('adsetId'),since:qs.get('since'),until:qs.get('until')});
  if(adsRead[1]==='finance'){
   const observed=await metaBillingStatus(pool,a,result.account.id);
   result.balanceObservation=observed.observation;
   result.balanceAlert=observed.alert;
   result.billingNeedsLogin=observed.needsLogin===true;
   if(result.finance.availableFundsMinor===null&&observed.alert.state!=='unknown'){
    result.finance.availableFundsMinor=observed.observation.availableFundsMinor;
    result.finance.availableFundsSource=observed.observation.source;
    result.finance.checkedAt=observed.observation.observedAt;
    result.finance.validUntil=observed.observation.validUntil;
    result.finance.availableFundsStatus='observed_browser';
   }
   result.assistedPix={supported:result.finance.currency==='BRL',requiresBillingSession:true,automaticPayment:false};
  }
  return json(res,200,result);
 }
 if(pathname==='/api/marketing/tools/history'&&method==='GET')return json(res,200,await adsToolHistory(pool,a));
 if(pathname==='/api/marketing/tools/image'&&method==='POST'){
  requirePermission(a,'marketing.manage');
  if(!await limiter('sim','meta-image:'+a.user_id,60000,8))throw fail(429,'Aguarde antes de enviar outra imagem.');
  const {data}=await body(req,4500000);const result=await uploadAdImage(pool,a,data.contentBase64);
  await audit(a,'marketing.official.image.uploaded',{hash:result.hash,accountId:result.accountId});return json(res,201,result);
 }
 if(pathname==='/api/marketing/tools/whatsapp-video/channels'&&method==='GET'){
  requirePermission(a,'marketing.manage');
  return json(res,200,await listTenantVideoChannels(pool,a));
 }
 if(pathname==='/api/marketing/tools/whatsapp-video/last'&&method==='GET'){
  requirePermission(a,'marketing.manage');
  if(!await limiter('sim','wa-video-last:'+a.user_id,60000,8))
   throw fail(429,'Aguarde antes de consultar outro vídeo.');
  const qs=new URL(req.url,'http://local').searchParams;
  return json(res,200,await findLastOutgoingVideo(pool,a,{
   channelId:qs.get('channelId'),recipientPhone:qs.get('recipientPhone'),
   direction:qs.get('direction')||'outgoing'
  }));
 }
 if(pathname==='/api/marketing/tools/whatsapp-video/import'&&method==='POST'){
  requirePermission(a,'marketing.manage');
  if(!await limiter('sim','wa-video-import:'+a.user_id,60000,2))
   throw fail(429,'Aguarde antes de importar outro vídeo.');
  const {data}=await body(req,3000);
  const result=await importLastOutgoingVideo(pool,a,{
   channelId:data.channelId,recipientPhone:data.recipientPhone,
   direction:data.direction||'outgoing',messageId:data.messageId,confirmed:data.confirmed
  });
  await audit(a,'marketing.official.video.imported',{
   channelId:data.channelId,accountId:result.accountId,videoId:result.videoId,
   status:result.status,replayed:Boolean(result.replayed)
  });
  return json(res,result.replayed?200:201,result);
 }
 if(pathname==='/api/marketing/tools/plan'&&method==='POST'){
  requirePermission(a,'marketing.manage');const {data}=await body(req,12000);
  return json(res,201,await prepareAdsPlan(pool,a,data.kind,data.input));
 }
 if(pathname==='/api/marketing/tools/execute'&&method==='POST'){
  requirePermission(a,'marketing.manage');const {data}=await body(req,2000);
  const result=await executeAdsPlan(pool,a,data.planId,data.confirmed);
  await audit(a,'marketing.official.operation',{planId:data.planId,status:result.status});return json(res,200,result);
 }
 if(pathname==='/api/marketing/official/status'&&method==='GET')return json(res,200,await officialStatus(pool,a));
 const campaignAuditRoute=pathname.match(/^\/api\/marketing\/official\/campaign\/([0-9]{4,30})\/audit$/);
 if(campaignAuditRoute&&method==='GET'){
  if(!await limiter('sim','meta-campaign-audit:'+a.user_id,60000,6))
   throw fail(429,'Aguarde antes de repetir o diagnóstico.');
  return json(res,200,await inspectOfficialCampaign(pool,a,campaignAuditRoute[1]));
 }
 if(pathname==='/api/marketing/official/preflight'&&method==='GET'){
  if(!await limiter('sim','meta-official-preflight:'+a.user_id,60000,4))
   throw fail(429,'Aguarde um minuto antes de repetir o diagnóstico.');
  return json(res,200,await metaConnectionPreflight(pool,a));
 }

 if(pathname==='/api/marketing/official/accounts'&&method==='GET')return json(res,200,await officialAccounts(pool,a));
 if(pathname==='/api/marketing/official/account'&&method==='POST'){
  requirePermission(a,'marketing.manage');
  const {data}=await body(req,2000);
  const result=await selectOfficialAccount(pool,a,data.accountId);
  await audit(a,'marketing.official.account.selected',{accountId:result.selectedAccount.account_id});
  return json(res,200,result);
 }
 if(pathname==='/api/marketing/official/connect'&&method==='POST'){
  if(!await limiter('auth','meta-official:'+a.user_id,600000,10))throw fail(429,'Aguarde antes de tentar novamente.');
  return json(res,200,await startOfficial(pool,a));
 }
 if(pathname==='/api/marketing/official/disconnect'&&method==='POST')return json(res,200,await disconnectOfficial(pool,a));
 if(pathname==='/api/marketing/local/status'&&method==='GET')return json(res,200,await localConnectionStatus(pool,a));
 if(pathname==='/api/marketing/local/pairing'&&method==='POST'){
  if(!await limiter('auth','local-pairing:'+a.user_id,600000,10))throw fail(429,'Muitas tentativas. Aguarde antes de conectar novamente.');
  const result=await startLocalPairing(pool,a);await audit(a,'marketing.local.pairing',{});return json(res,200,result);
 }
 if(pathname==='/api/marketing/local/disconnect'&&method==='POST')return json(res,200,await disconnectLocalConnector(pool,a));
 if(pathname==='/api/marketing/local/jobs'&&method==='POST'){
  if(!await limiter('auth','local-job:'+a.user_id,60000,12))throw fail(429,'Aguarde a operação atual.');
  const {data}=await body(req,250000);return json(res,200,await enqueueLocalJob(pool,a,data.kind,data.input,req.headers['idempotency-key']));
 }
 const localJob=pathname.match(/^\/api\/marketing\/local\/jobs\/([0-9a-f-]{36})$/i);
 if(localJob&&method==='GET')return json(res,200,await getLocalJob(pool,a,localJob[1]));

 // Wallet observations and Pix preparation use a server-resolved account only.
 if(pathname==='/api/marketing/billing/status'&&method==='GET')
  return json(res,200,await metaBillingStatus(pool,a));
 const billingRoute=pathname.match(/^\/api\/marketing\/billing\/(refresh|prepare|pix)$/);
 if(billingRoute&&method==='POST'){
  requirePermission(a,'marketing.manage');
  if(!await limiter('sim','meta-billing:'+a.user_id+':'+a.active_tenant_id,60000,6))
   throw fail(429,'Aguarde antes de atualizar o faturamento novamente.');
  const {data}=await body(req,2000);
  if(billingRoute[1]==='prepare'&&data.confirmed!==true)
   throw fail(422,'Confira o valor antes de preparar a recarga.');
  const result=await metaBrowser.billing(pool,a,billingRoute[1]==='refresh'?'read':billingRoute[1]==='pix'?'pix':'prepare',{
   amountMinor:data.amountMinor,background:billingRoute[1]==='refresh'&&data.background===true});
  const saved=result.observation?await saveMetaBillingObservation(pool,a,result):null;
  await audit(a,'marketing.billing.'+billingRoute[1],{accountId:result.accountId,state:result.state});
  return json(res,200,{...result,...saved,paymentInitiated:false});
 }
 // API Anything uses only the actor's isolated browser profile in the active tenant.
 if(pathname==='/api/marketing/browser/status'&&method==='GET')return json(res,200,await metaBrowser.status(pool,a));
 const browserRoute=pathname.match(/^\/api\/marketing\/browser\/(open|screen|input|finish|close|disconnect|plan|execute)$/);
 if(browserRoute){
  const kind=browserRoute[1];
  if(kind==='screen'&&method==='GET'){
   const result=await metaBrowser.action(pool,a,'screen');
   res.writeHead(200,{'Content-Type':'image/jpeg','Cache-Control':'private,no-store'});
   return res.end(Buffer.from(result.jpeg,'base64'));
  }
  if(kind!=='screen'&&method==='POST'){
   const {data}=await body(req,250000);
   const result=await metaBrowser.action(pool,a,kind,data,req.headers['idempotency-key']);
   // Input may contain a password/2FA. Never include it in audit or error logs.
   if(['open','finish','close','disconnect'].includes(kind))await audit(a,'marketing.browser.'+kind,{});
   return json(res,200,result);
  }
  throw fail(405,'Método não permitido.');
 }

 // Tenant-scoped Media Bridge: uploads here do not publish or modify Meta campaigns.
 if(method==='GET'&&pathname==='/api/ads-media'){
  requirePermission(a,'marketing.read');
  return json(res,200,{configured:mediaConfigured(),maxBytes:MAX_AD_VIDEO_BYTES,items:await listAdVideos(pool,a.active_tenant_id)});
 }
 if(method==='POST'&&pathname==='/api/ads-media/reserve'){
  requirePermission(a,'marketing.manage');
  if(!await limiter('sim','ads-reserve:'+a.active_tenant_id,3600000,40))throw fail(429,'Limite de mídia atingido.');
  const {data}=await body(req,2000);
  return json(res,201,await reserveAdVideo(pool,a,String(data.filename||''),'chat'));
 }
 const adsFile=pathname.match(/^\/api\/ads-media\/([0-9a-f-]{36})\/(upload|export|meta)$/i);
 if(adsFile&&method==='POST'){
  requirePermission(a,'marketing.manage');
  if(adsFile[2]==='export')return json(res,200,await adVideoExportUrl(pool,a.active_tenant_id,adsFile[1]));
  if(adsFile[2]==='meta'){
   if(!await limiter('sim','ads-meta-video:'+a.active_tenant_id,3600000,20))throw fail(429,'Limite de envios para a Meta atingido.');
   const stored=await readAdVideoBytes(pool,a.active_tenant_id,adsFile[1]);
   const uploaded=await uploadAdVideo(pool,a,stored,{title:'Criativo enviado pelo Sócio'});
   await recordMetaVideoUpload(pool,{tenantId:a.active_tenant_id,mediaId:adsFile[1],userId:a.user_id,
    accountId:uploaded.accountId,videoId:uploaded.videoId});
   await audit(a,'ads.media.meta_uploaded',{mediaId:adsFile[1],videoId:uploaded.videoId});
   const ready=await waitForAdVideoReady(pool,a,uploaded.videoId,{timeoutMs:20000}).catch(()=>({ready:false}));
   return json(res,201,{...uploaded,ready:Boolean(ready.ready),videoStatus:ready.status||''});
  }
  const bytes=Number(req.headers['content-length']||0);
  if(bytes>MAX_AD_VIDEO_BYTES)throw fail(413,'Vídeo maior que 90 MB.');
  if(!['video/mp4','video/quicktime','application/octet-stream'].includes(String(req.headers['content-type'])))throw fail(422,'Envie MP4 ou MOV.');
  const stored=await storeAdVideo(pool,a.active_tenant_id,adsFile[1],req,{declaredBytes:bytes||undefined});
  await audit(a,'ads.media.uploaded',{mediaId:adsFile[1],bytes:stored.bytes});
  return json(res,201,stored);
 }
 if(method==='POST'&&pathname==='/api/ads-media/import-whatsapp'){
  requirePermission(a,'marketing.manage');
  if(!await limiter('sim','ads-wa:'+a.user_id,60000,4))throw fail(429,'Muitas importações.');
  const {data}=await body(req,2000);
  const imported=await importWhatsAppAdVideo(pool,a,{channelId:data.channelId,jid:data.jid,messageId:data.messageId,filename:data.filename});
  await audit(a,'ads.media.whatsapp_imported',{mediaId:imported.id});
  return json(res,201,imported);
 }
 if(method==='POST'&&pathname==='/api/ads-media/mcp-token'){
  requirePermission(a,'marketing.manage');
  if(!await limiter('auth','mcp-token:'+a.user_id,3600000,5))throw fail(429,'Muitas chaves.');
  const token=await createMediaMcpToken(pool,a);
  await audit(a,'ads.media.mcp_token_rotated',{});
  return json(res,201,token);
 }
 if(method==='POST'&&pathname==='/api/ads-media/mcp-revoke'){
  requirePermission(a,'marketing.manage');
  await revokeMediaMcpTokens(pool,a);
  await audit(a,'ads.media.mcp_token_revoked',{});
  return json(res,200,{revoked:true});
 }
 // Hosted one-click OAuth (Pipeboard). Tokens never go to the browser.
 if(method==='GET'&&pathname==='/api/marketing/oauth'){
  requirePermission(a,'marketing.read');
  return json(res,200,{grants:await listPipeboardOAuth(pool,a)});
 }
 if(method==='POST'&&pathname==='/api/marketing/oauth/start'){
  requirePermission(a,'marketing.manage');
  if(!await limiter('auth','marketing-oauth:'+a.user_id,600000,6))
   throw fail(429,'Muitas tentativas de conexão. Tente novamente.');
  const {data}=await body(req,2500);
  const result=await startPipeboardOAuth(pool,a,String(data.provider||''));
  await audit(a,'marketing.oauth_started',{provider:result.provider});
  return json(res,200,result);
 }
 const oauthTest=pathname.match(/^\/api\/marketing\/oauth\/(meta)\/test$/);
 if(oauthTest&&method==='POST'){
  requirePermission(a,'marketing.manage');
  if(!await limiter('auth','marketing-test:'+a.user_id,60000,6))throw fail(429,'Aguarde um minuto para testar novamente.');
  const result=await testPipeboardConnection(pool,a,oauthTest[1]);
  await audit(a,'marketing.connection_test',{provider:oauthTest[1],status:result.status,accounts:result.accounts.length});
  return json(res,200,result);
 }
 const oauthRevoke=pathname.match(/^\/api\/marketing\/oauth\/(meta)\/disconnect$/);
 if(oauthRevoke&&method==='POST'){
  requirePermission(a,'marketing.manage');
  const result=await revokePipeboardOAuth(pool,a,oauthRevoke[1]);
  await audit(a,'marketing.oauth_disconnected',{provider:oauthRevoke[1]});
  return json(res,200,result);
 }
 // Managed Instagram SSO; only enabled when agency has configured a hosted
 // provider with separately created tenant profiles.
 if(method==='GET'&&pathname==='/api/instagram/hosted/status'){
  requirePermission(a,'channels.manage');
  return json(res,200,await instagramHostedStatus(pool,a));
 }
 if(method==='POST'&&pathname==='/api/instagram/hosted/connect'){
  requirePermission(a,'channels.manage');
  if(!await limiter('auth','hosted-instagram:'+a.user_id,600000,5))
   throw fail(429,'Muitas tentativas de conectar Instagram.');
  const result=await beginInstagramHosted(pool,a,a.tenant_name);
  await audit(a,'instagram.hosted_link_started',{provider:result.provider});
  return json(res,200,result);
 }
 if(method==='POST'&&pathname==='/api/instagram/hosted/disconnect'){
  requirePermission(a,'channels.manage');
  const result=await disconnectInstagramHosted(pool,a);
  await audit(a,'instagram.hosted_link_revoked');
  return json(res,200,result);
 }
 // Google Ads has been retired from Sócio. Preserve historical records,
 // but do not allow new credentials, OAuth checks or report ingestion.
 if((pathname==='/api/marketing/google/register' ||
     /^\/api\/marketing\/oauth\/google\/(test|disconnect)$/.test(pathname) ||
     /^\/webhooks\/google-ads\/[0-9a-f-]{36}$/i.test(pathname)))
  throw fail(410,'Google Ads não está mais disponível no Sócio.');
 // Company-level Meta Ads integration: read-only by default.
 if(method==='GET'&&pathname==='/api/marketing'){
  requirePermission(a,'marketing.read');
  const report=await listMarketing(pool,a);
  // Google integrations are retired; retain historic SQL rows privately,
  // but never surface them through the active company dashboard API.
  return json(res,200,{
   connections:report.connections.filter(c=>c.provider==='pipeboard_meta'),
   reports:report.reports.filter(row=>row.provider==='pipeboard_meta'),
   providers:{pipeboard_meta:report.providers.pipeboard_meta}
  });
 }
 if(method==='POST'&&pathname==='/api/marketing/meta/connect'){
  requirePermission(a,'marketing.manage');
  if(!await limiter('auth','pipeboard:'+a.user_id,600000,5))
   throw fail(429,'Muitas tentativas de autenticação Pipeboard.');
  const {data}=await body(req,23000);
  const connection=await connectPipeboard(pool,a,data);
  await audit(a,'marketing.pipeboard.verified',{connectionId:connection.id,accountId:connection.account_id});
  return json(res,201,connection);
 }
 const marketingDisconnect=pathname.match(/^\/api\/marketing\/connections\/([0-9a-f-]{36})\/disconnect$/i);
 if(marketingDisconnect&&method==='POST'){
  requirePermission(a,'marketing.manage');
  const result=await disconnectMarketing(pool,a,marketingDisconnect[1]);
  await audit(a,'marketing.connection.disconnected',{connectionId:marketingDisconnect[1],provider:result.connection.provider});
  return json(res,200,{ok:true,disconnected:true});
 }
 // Instagram Login is available only to owners/admins. Access token and
 // webhook verification secrets never leave the server.
 if(method==='GET'&&pathname==='/api/instagram/config'){
  return json(res,200,{configured:instagramReady(),redirectUri:process.env.SOCIO_PUBLIC_URL?
   process.env.SOCIO_PUBLIC_URL.replace(/\/$/,'')+'/api/instagram/oauth/callback':null,
   webhookPath:'/webhooks/instagram',requiresProfessionalAccount:true,
   outboundPolicy:'Only human replies after a recent incoming message',permissionsRequired:[
    'instagram_business_basic','instagram_business_manage_messages']});
 }
 if(method==='GET'&&pathname==='/api/instagram/accounts'){
  requirePermission(a,'channels.manage');
  const r=await query(
   "SELECT i.channel_id,i.username,i.status,i.token_expires_at,i.created_at,ch.label "+
   "FROM instagram_accounts i JOIN channels ch ON ch.id=i.channel_id AND ch.tenant_id=i.tenant_id "+
   "WHERE i.tenant_id=$1 ORDER BY i.created_at DESC",[a.active_tenant_id]);
  return json(res,200,r.rows);
 }
 if(method==='POST'&&pathname==='/api/instagram/connect'){
  requirePermission(a,'channels.manage');
  if(!await limiter('auth','instagram-oauth:'+a.user_id,600000,5))
   throw fail(429,'Muitas tentativas de conexão Instagram.');
  const result=await beginInstagramOAuth(pool,a.active_tenant_id,a.user_id);
  await audit(a,'instagram.oauth_initiated');
  return json(res,200,result);
 }
 const igRevoke=pathname.match(/^\/api\/instagram\/accounts\/([0-9a-f-]{36})\/revoke$/);
 if(igRevoke&&method==='POST'){
  requirePermission(a,'channels.manage');
  return json(res,200,await revokeInstagramAccount(pool,a.active_tenant_id,a.user_id,igRevoke[1]));
 }
 // Changing a phone login identifier requires the signed-in user's current password.
 // Never infer this from the company's connected WhatsApp number.
 if(method==='POST'&&pathname==='/api/me/phone'){
  if(!await limiter('auth','phone-update:'+a.user_id,600000,8))throw fail(429,'Muitas tentativas. Tente novamente.');
  const {data}=await body(req);
  const raw=typeof data.phone==='string'?data.phone.trim():'';
  if(raw.length>32)throw fail(422,'Número de telefone inválido.');
  const normalized=raw?normalizeLoginPhone(raw):null;
  if(raw&&!normalized)throw fail(422,'Informe um número válido com DDD.');
  const record=await query('SELECT password_hash FROM users WHERE id=$1',[a.user_id]);
  if(!record.rowCount||!(await verifyPassword(data.currentPassword||'',record.rows[0].password_hash)))
   throw fail(401,'Senha atual incorreta.');
  const updated=await query('UPDATE users SET phone=$2 WHERE id=$1 RETURNING phone',[a.user_id,normalized]);
  await resetLimit('auth','phone-update:'+a.user_id);
  await audit(a,'auth.login_phone_updated',{configured:!!normalized});
  return json(res,200,{ok:true,phone:updated.rows[0].phone});
 }
 if(method==='POST'&&pathname==='/api/me/password'){
  if(!await limiter('auth','password-change:'+a.user_id,600000,7))
   throw fail(429,'Muitas tentativas. Tente mais tarde.');
  const {data}=await body(req,1200);
  if(typeof data?.currentPassword!=='string'||typeof data?.newPassword!=='string'||
    data.newPassword.length<12||data.newPassword.length>128||
    data.newPassword===data.currentPassword)
   throw fail(422,'A nova senha deve ter de 12 a 128 caracteres e ser diferente da anterior.');
  const c=await pool.connect();
  try{
   await c.query('BEGIN');
   const previous=await c.query('SELECT password_hash FROM users WHERE id=$1 AND active=true FOR UPDATE',[a.user_id]);
   if(!previous.rowCount||!(await verifyPassword(data.currentPassword,previous.rows[0].password_hash)))
    throw fail(401,'Senha atual incorreta.');
   const encrypted=await hashPassword(data.newPassword);
   await c.query('UPDATE users SET password_hash=$2 WHERE id=$1',[a.user_id,encrypted]);
   // Every session is revoked, including the one used for this request: if the
   // cookie had been stolen, the thief shares this token and must lose it too.
   await c.query('DELETE FROM sessions WHERE user_id=$1',[a.user_id]);
   const token=randomBytes(32).toString('hex'),csrf=randomBytes(24).toString('hex');
   await c.query("INSERT INTO sessions(token_hash,user_id,active_tenant_id,csrf,expires_at) "+
    "VALUES($1,$2,$3,$4,now()+interval '7 days')",
    [hashToken(token),a.user_id,a.active_tenant_id,csrf]);
   await c.query('INSERT INTO audit(id,tenant_id,actor_id,action,metadata) VALUES($1,$2,$3,$4,$5)',[
    id(),a.active_tenant_id,a.user_id,'auth.password_changed',JSON.stringify({allSessionsRevoked:true})]);
   await c.query('COMMIT');
   await resetLimit('auth','password-change:'+a.user_id);
   res.setHeader('Set-Cookie',sessionCookie(token));
   return json(res,200,{ok:true,allSessionsRevoked:true,csrf});
  }catch(e){await c.query('ROLLBACK').catch(()=>{});throw e;}finally{c.release();}
 }
 if(method==='POST'&&pathname==='/api/logout'){
  await query('DELETE FROM sessions WHERE token_hash=$1',[a.token_hash]);
  res.setHeader('Set-Cookie',sessionCookie('',true));
  return json(res,200,{ok:true});
 }
 // Real activity grouped by period for the dashboard visualizations.
 // All counts are tenant-scoped; the chart never uses illustrative or invented data.
 if(method==='GET'&&pathname==='/api/dashboard/activity'){
  const params=new URL(req.url,'http://local').searchParams;
  // The overview board picks one period for every tile, and the activity chart
  // has to answer inside that exact window. Long windows bucket by week so the
  // line stays readable instead of packing 300 points into 748 pixels.
  if(params.get('preset')){
   const window=resolvePeriod({preset:params.get('preset'),from:params.get('from'),to:params.get('to')});
   const unit=window.days>45?'week':'day';
   const interval=unit==='week'?"interval '7 days'":"interval '1 day'";
   const sql=`WITH days AS (
    SELECT ($2::date + step)::date AS day
    FROM generate_series(0,($3::date-$2::date)) AS series(step)
   ), buckets AS (
    SELECT date_trunc('${unit}',day)::date AS bucket FROM days GROUP BY 1
   ) SELECT to_char(b.bucket,'YYYY-MM-DD') AS date,
    COALESCE(count(m.id) FILTER (WHERE m.direction='inbound'),0)::int AS inbound,
    COALESCE(count(m.id) FILTER (WHERE m.direction='outbound'),0)::int AS outbound
    FROM buckets b LEFT JOIN messages m ON m.tenant_id=$1 AND $4::boolean=true
     AND m.created_at>=GREATEST(b.bucket::timestamp AT TIME ZONE 'America/Sao_Paulo',
      ($2::date)::timestamp AT TIME ZONE 'America/Sao_Paulo')
     AND m.created_at<LEAST((b.bucket+${interval})::timestamp AT TIME ZONE 'America/Sao_Paulo',
      ($3::date+1)::timestamp AT TIME ZONE 'America/Sao_Paulo')
    GROUP BY b.bucket ORDER BY b.bucket ASC`;
   const results=await query(sql,[a.active_tenant_id,window.from,window.to,
    parseTenantFeatures(a.features).whatsapp]);
   return json(res,200,{range:window.preset,granularity:unit,bucket:unit,
    points:results.rows,period:{from:window.from,to:window.to,days:window.days}});
  }
  const requested=params.get('range')||'6m';
  const ranges={'12m':{count:12,unit:'month'},'6m':{count:6,unit:'month'},'3m':{count:3,unit:'month'},'1m':{count:30,unit:'day'},'7d':{count:7,unit:'day'},'90d':{count:90,unit:'day'}};
  const range=Object.hasOwn(ranges,requested)?ranges[requested]:null;
  if(!range)throw fail(400,'Período inválido.');
  const interval=range.unit==='day'?'1 day':'1 month';
  const sql=`WITH buckets AS (
   SELECT date_trunc('${range.unit}', now() AT TIME ZONE 'America/Sao_Paulo') - step * interval '${interval}' AS bucket
   FROM generate_series(${range.count-1},0,-1) AS series(step)
  ) SELECT to_char(b.bucket,'YYYY-MM-DD') AS date,
   COALESCE(count(m.id) FILTER (WHERE m.direction='inbound'),0)::int AS inbound,
   COALESCE(count(m.id) FILTER (WHERE m.direction='outbound'),0)::int AS outbound
   FROM buckets b LEFT JOIN messages m ON m.tenant_id=$1 AND $2::boolean=true
    AND m.created_at>=(b.bucket AT TIME ZONE 'America/Sao_Paulo')
    AND m.created_at<((b.bucket + interval '${interval}') AT TIME ZONE 'America/Sao_Paulo')
   GROUP BY b.bucket ORDER BY b.bucket ASC`;
  const results=await query(sql,[a.active_tenant_id,parseTenantFeatures(a.features).whatsapp]);
  return json(res,200,{range:requested,granularity:range.unit,
   bucket:range.unit==='month'?'month':'day',points:results.rows});
 }
 // One window for the whole board: the owner picks it once and every tile reads
 // inside it. Sales stay behind marketing.read, like /api/dashboard/revenue.
 if(method==='GET'&&pathname==='/api/dashboard/period'){
  const qs=new URL(req.url,'http://local').searchParams;
  const flags=parseTenantFeatures(a.features);
  const summary=await periodSummary(pool,a.active_tenant_id,{
   preset:qs.get('preset')||'7d',from:qs.get('from'),to:qs.get('to'),
   includeSales:allowed(a,'marketing.read')});
  if(!flags.whatsapp){summary.messages={inbound:0,outbound:0,total:0,previousInbound:0,previousOutbound:0};
   summary.conversations={started:0,active:0,open:0,waiting:0,previousStarted:0};
   summary.leads={campaign:0,previousCampaign:0};}
  return json(res,200,summary);
 }
 // Floating Thalita: read tools for the active company; all writes need one-use approval.
 if(method==='POST'&&pathname==='/api/thalita/ask'){
  assertApiFeature(a.features,'/api/agent');
  if(!await limiter('sim','thalita-chat:'+a.user_id,60000,16))throw fail(429,'Aguarde antes de consultar novamente.');
  const {data}=await body(req,2400);
  const result=await askThalita(pool,a,{message:data.message,runId:data.runId,
   imageHash:data.imageHash,videoId:data.videoId});
  await audit(a,'thalita.chat',{status:result.status,readOnly:result.readOnly===true,executed:result.executed===true});
  return json(res,200,result);
 }
 if(method==='GET'&&pathname==='/api/thalita/progress'){
  assertApiFeature(a.features,'/api/agent');
  if(!await limiter('sim','thalita-progress:'+a.active_tenant_id,60000,180))throw fail(429,'Aguarde antes de consultar novamente.');
  const runId=new URL(req.url,'http://local').searchParams.get('runId');
  return json(res,200,await readCampaignProgress(pool,a,runId));
 }
 if(method==='POST'&&pathname==='/api/thalita/confirm'){
  assertApiFeature(a.features,'/api/agent');
  needRole(a,['owner','admin']);
  if(!await limiter('sim','thalita-confirm:'+a.user_id,60000,6))throw fail(429,'Aguarde antes de executar novamente.');
  const {data}=await body(req,1200);
  const result=await confirmThalita(pool,a,data);
  await audit(a,'thalita.approved_action',result.audit||{});
  return json(res,200,result);
 }
 if(method==='POST'&&pathname==='/api/thalita/tts'){
  assertApiFeature(a.features,'/api/agent');
  if(!await limiter('sim','thalita-tts:'+a.active_tenant_id,60000,14))throw fail(429,'Limite temporário de voz.');
  const {data}=await body(req,1200);
  const audio=await synthesizeCachedThalitaVoice(data.text);
  res.writeHead(200,{'Content-Type':audio.mime,'Cache-Control':'private, no-store',
   'Content-Length':String(audio.bytes.length),'X-TTS-Voice':audio.voice});
  return res.end(audio.bytes);
 }
 if(method==='POST'&&pathname==='/api/thalita/transcribe'){
  assertApiFeature(a.features,'/api/agent');sameOrigin(req);
  if(!await limiter('sim','thalita-transcribe:'+a.active_tenant_id,60000,12))throw fail(429,'Limite de áudio atingido.');
  const mime=String(req.headers['content-type']||'').split(';')[0].toLowerCase();
  if(!['audio/webm','audio/ogg','audio/mp4','audio/mpeg','audio/wav'].includes(mime))throw fail(422,'Formato de áudio inválido.');
  if(Number(req.headers['content-length']||0)>3*1024*1024)throw fail(413,'Máximo de 3 MB por áudio.');
  let total=0;const chunks=[];
  for await(const chunk of req){total+=chunk.length;if(total>3*1024*1024)throw fail(413,'Máximo de 3 MB por áudio.');chunks.push(chunk);}
  // The client sends the question it just asked, so a short spoken answer
  // ("seis", "sim", "Sorocaba") is decoded with the right expectation.
  const asked=String(new URL(req.url,'http://local').searchParams.get('asked')||'')
   .replace(/[<>\r\n]/g,' ').slice(0,160);
  const prompt=await voiceVocabulary(a,{asked});
  return json(res,200,await transcribeSocioTraining(Buffer.concat(chunks),mime,{prompt}));
 }
 if(method==='GET'&&pathname==='/api/dashboard/executive'){
  return json(res,200,await getExecutiveMetrics(pool,a));
 }
 // Revenue lives outside /api/marketing so a tenant without the Meta Ads module
 // still sees what it sold; marketing.read still gates who may look.
 if(method==='GET'&&pathname==='/api/dashboard/revenue'){
  requirePermission(a,'marketing.read');
  return json(res,200,await salesSummary(pool,a.active_tenant_id));
 }
 if(method==='GET'&&pathname==='/api/dashboard'){
  const [ch,prod,imp,conv,msg,today]=await Promise.all([
   query('SELECT count(*)::int AS n FROM channels WHERE tenant_id=$1',[a.active_tenant_id]),
   query('SELECT count(*)::int AS n FROM products WHERE tenant_id=$1 AND active=true',[a.active_tenant_id]),
   query('SELECT count(*)::int AS n FROM imports WHERE tenant_id=$1',[a.active_tenant_id]),
   query("SELECT count(*)::int AS n FROM conversations WHERE tenant_id=$1 AND status!='resolved'",[a.active_tenant_id]),
   query("SELECT count(*)::int AS n FROM messages WHERE tenant_id=$1 AND direction='inbound'",[a.active_tenant_id]),
   query("SELECT count(*)::int AS n FROM messages WHERE tenant_id=$1 AND direction='inbound' AND created_at >= (date_trunc('day', now() AT TIME ZONE 'America/Sao_Paulo') AT TIME ZONE 'America/Sao_Paulo')",[a.active_tenant_id])
  ]);
  const flags=parseTenantFeatures(a.features);
  return json(res,200,{channels:flags.whatsapp?ch.rows[0].n:0,products:flags.catalog?prod.rows[0].n:0,
   imports:flags.ai?imp.rows[0].n:0,openConversations:flags.whatsapp?conv.rows[0].n:0,
   inboundMessages:flags.whatsapp?msg.rows[0].n:0,messagesReceivedToday:flags.whatsapp?today.rows[0].n:0});
 }

 // WA-AKG is a server-side, read-only integration. It does not expose the
 // shared gateway key or allow tenants to claim arbitrary gateway sessions.
 if(method==='GET'&&pathname==='/api/waakg/config'){
  return json(res,200,{configured:gatewayConfigured(),mode:'read_only',selfService:true,
   limitations:'Até 50 conversas retornadas pelo gateway por sessão; até 400 mensagens por conversa. Histórico antigo pode não estar disponível.'});
 }
 if(method==='GET'&&pathname==='/api/waakg/diagnostics'){
  needRole(a,['owner','admin']);
  assertApiFeature(a.features,'/api/inbox');
  res.setHeader('Cache-Control','private,no-store');
  return json(res,200,await diagnoseTenantWhatsApp(pool,a));
 }
 if(method==='GET'&&pathname==='/api/waakg/channels'){
  const r=await query(
   'SELECT l.channel_id AS id,ch.label,ch.phone,ch.status,l.created_at FROM waakg_links l JOIN channels ch ON ch.id=l.channel_id AND ch.tenant_id=l.tenant_id WHERE l.tenant_id=$1 ORDER BY l.created_at DESC',
   [a.active_tenant_id]);
  return json(res,200,r.rows);
 }

 // Self-service onboarding to a dedicated gateway. No user-provided session id:
 // session id is CSPRNG and exclusively bound to the active tenant in Postgres.
 if(method==='POST'&&pathname==='/api/waakg/channels/connect'){
  needRole(a,['owner','admin']);
  if(!gatewayConfigured())throw fail(503,'O gateway exclusivo do Sócio ainda não está configurado.');
  if(!await limiter('sim','waakg-connect:'+a.active_tenant_id,3600000,12))throw fail(429,'Limite de solicitações de conexão.');
  const {data}=await body(req);
  if(!validText(data.label,90))throw fail(422,'Informe um nome para o WhatsApp.');
  const counter=await query('SELECT COUNT(*)::int AS n FROM waakg_links WHERE tenant_id=$1',[a.active_tenant_id]);
  if(counter.rows[0].n>=10)throw fail(422,'Limite inicial de dez sessões por empresa. Contate a Consecom para ampliar.');
  const channelId=id(),sessionId='socio_'+randomBytes(20).toString('hex');
  const client=await pool.connect();
  try{
   await client.query('BEGIN');
   await client.query(
    "INSERT INTO channels(id,tenant_id,label,phone,provider,status) VALUES($1,$2,$3,$4,'waakg','connecting')",
    [channelId,a.active_tenant_id,data.label.trim(),'pending-'+channelId]);
   await client.query('INSERT INTO waakg_links(id,tenant_id,channel_id,session_id) VALUES($1,$2,$3,$4)',
    [id(),a.active_tenant_id,channelId,sessionId]);
   await client.query('COMMIT');
  }catch(error){await client.query('ROLLBACK');throw error;}finally{client.release();}
  let ready=false;
  try{await ensureSessionProvisioned(sessionId,data.label.trim());ready=true;}
  catch(error){
   // Preserve mapping for safe retry; never leave an unknown orphan in the
   // gateway, and never report the gateway session id to the tenant.
   console.warn('[socio-waakg-connect]',String(error?.status||'unavailable'));
  }
  await audit(a,'waakg.onboarding.created',{channelId,ready});
  return json(res,201,{id:channelId,label:data.label.trim(),status:ready?'qr_pending':'connecting',
   note:ready?'Escaneie o QR Code no seu WhatsApp.':'Conexão iniciada; use Reiniciar para tentar novamente.'});
 }
 const qrPath=pathname.match(/^\/api\/waakg\/channels\/([0-9a-f-]{36})\/qr$/);
 if(qrPath&&method==='GET'){
  needRole(a,['owner','admin']);
  const found=await query('SELECT l.session_id FROM waakg_links l WHERE l.channel_id=$1 AND l.tenant_id=$2',
   [qrPath[1],a.active_tenant_id]);
  if(!found.rowCount)throw fail(404,'Canal não encontrado nesta empresa.');
  return json(res,200,await getSessionQr(found.rows[0].session_id));
 }
 const lifecycle=pathname.match(/^\/api\/waakg\/channels\/([0-9a-f-]{36})\/(start|stop|restart|logout)$/);
 if(lifecycle&&method==='POST'){
  needRole(a,['owner','admin']);
  const [channelId,action]=lifecycle.slice(1);
  const found=await query('SELECT l.session_id,c.label,c.phone FROM waakg_links l JOIN channels c ON c.id=l.channel_id AND c.tenant_id=l.tenant_id WHERE l.channel_id=$1 AND l.tenant_id=$2',
   [channelId,a.active_tenant_id]);
  if(!found.rowCount)throw fail(404,'Canal não encontrado nesta empresa.');
  const record=found.rows[0];
  if(action==='start'||action==='restart'){
   await ensureSessionProvisioned(record.session_id,record.label);
  }else{
   await sessionLifecycle(record.session_id,action);
   await query("UPDATE channels SET status=$3 WHERE id=$1 AND tenant_id=$2",
    [channelId,a.active_tenant_id,action==='logout'?'disconnected':'stopped']);
  }
  await audit(a,'waakg.session.'+action,{channelId});
  return json(res,200,{id:channelId,status:action==='logout'?'disconnected':action==='stop'?'stopped':'connecting'});
 }
 if(method==='POST'&&pathname==='/api/waakg/channels/link'){
  needPlatform(a); // Shared gateway credentials are Consecom-only.
  if(!gatewayConfigured())throw fail(503,'WA-AKG não configurado. Conecte um gateway dedicado ao Sócio.');
  const {data}=await body(req);
  const sessionId=trimmed(data.sessionId,64),phone=trimmed(data.phone,20).replace(/\D/g,'');
  if(!validSessionId(sessionId)||!validText(data.label,90)||!/^\d{10,15}$/.test(phone))throw fail(422,'Informe sessão existente, nome e telefone internacional válido.');
  const remote=await getSessionStatus(sessionId);
  if(!remote.connected||!remote.connectedNumber||remote.connectedNumber!==phone)
   throw fail(422,'O número informado não corresponde a uma sessão WA-AKG conectada e verificada.');
  const channelId=id(),client=await pool.connect();
  try{
   await client.query('BEGIN');
   await client.query("INSERT INTO channels(id,tenant_id,label,phone,provider,status) VALUES($1,$2,$3,$4,'waakg','connected')",
    [channelId,a.active_tenant_id,data.label.trim(),phone]);
   await client.query('INSERT INTO waakg_links(id,tenant_id,channel_id,session_id) VALUES($1,$2,$3,$4)',
    [id(),a.active_tenant_id,channelId,sessionId]);
   await client.query('COMMIT');
  }catch(error){await client.query('ROLLBACK');throw error;}finally{client.release();}
  await audit(a,'waakg.channel.linked',{channelId});
  return json(res,201,{id:channelId,label:data.label.trim(),phone,status:'connected'});
 }
 const linkStatus=pathname.match(/^\/api\/waakg\/channels\/([0-9a-f-]{36})\/status$/);
 if(linkStatus&&method==='GET'){
  const found=await query(
   'SELECT l.session_id,ch.phone FROM waakg_links l JOIN channels ch ON ch.id=l.channel_id AND ch.tenant_id=l.tenant_id WHERE l.channel_id=$1 AND l.tenant_id=$2',
   [linkStatus[1],a.active_tenant_id]);
  if(!found.rowCount)throw fail(404,'Canal não encontrado nesta empresa.');
  const remote=await getSessionStatus(found.rows[0].session_id);
  const verified=remote.connected&&/^\d{10,15}$/.test(remote.connectedNumber);
  if(verified&&found.rows[0].phone.startsWith('pending-')){
   // Never allow a provider number belonging to another channel to be claimed.
   // The unique tenant+phone constraint protects double-scanning of the same phone.
   await query("UPDATE channels SET phone=$3,status='connected' WHERE id=$1 AND tenant_id=$2 AND phone LIKE 'pending-%'",
    [linkStatus[1],a.active_tenant_id,remote.connectedNumber]);
  }else if(verified&&found.rows[0].phone===remote.connectedNumber){
   await query("UPDATE channels SET status='connected' WHERE id=$1 AND tenant_id=$2",[linkStatus[1],a.active_tenant_id]);
  }
  const phoneVerified=verified&&(found.rows[0].phone===remote.connectedNumber||found.rows[0].phone.startsWith('pending-'));
  return json(res,200,{connected:verified&&phoneVerified,
   status:remote.status,phoneVerified,phone:phoneVerified?remote.connectedNumber:null});
 }
 if(method==='GET'&&pathname==='/api/waakg/scans'){
  requirePermission(a,'training.manage');
  const r=await query(
   'SELECT id,channel_id AS "channelId",status,total_chats AS "totalChats",processed_chats AS "processedChats",imported_chats AS "importedChats",imported_messages AS "importedMessages",partial_coverage AS "partialCoverage",truncated_chats AS "truncatedChats",error_code AS "errorCode",created_at AS "createdAt",updated_at AS "updatedAt" FROM waakg_scans WHERE tenant_id=$1 ORDER BY created_at DESC LIMIT 30',
   [a.active_tenant_id]);
  return json(res,200,r.rows);
 }
 if(method==='POST'&&pathname==='/api/waakg/scans'){
  needRole(a,['owner','admin']);
  if(!gatewayConfigured())throw fail(503,'WA-AKG ainda não configurado no servidor Sócio.');
  if(!await limiter('sim','waakg-start:'+a.active_tenant_id,60000,12))throw fail(429,'Muitas análises solicitadas.');
  const {data}=await body(req);
  const channelId=String(data.channelId||'');
  if(!/^[0-9a-f-]{36}$/.test(channelId))throw fail(422,'Selecione um canal WA-AKG válido.');
  const result=await query(
   'SELECT l.session_id,ch.phone FROM waakg_links l JOIN channels ch ON ch.id=l.channel_id AND ch.tenant_id=l.tenant_id WHERE l.channel_id=$1 AND l.tenant_id=$2',
   [channelId,a.active_tenant_id]);
  if(!result.rowCount)throw fail(404,'O WhatsApp não está vinculado a esta empresa.');
  const remote=await getSessionStatus(result.rows[0].session_id);
  if(!remote.connected||remote.connectedNumber!==result.rows[0].phone)throw fail(409,'WhatsApp indisponível ou número não verificado.');
  const jobId=id();
  await query("INSERT INTO waakg_scans(id,tenant_id,channel_id,status) VALUES($1,$2,$3,'queued')",
   [jobId,a.active_tenant_id,channelId]);
  await audit(a,'waakg.history.requested',{channelId,jobId});
  return json(res,201,{id:jobId,status:'queued',readOnly:true});
 }
 const scanAction=pathname.match(/^\/api\/waakg\/scans\/([0-9a-f-]{36})\/(pause|resume|cancel)$/);
 if(scanAction&&method==='POST'){
  needRole(a,['owner','admin']);
  const [jobId,action]=scanAction.slice(1);
  const next=action==='pause'?'paused':action==='resume'?'queued':'cancelled';
  const allowed=action==='pause'?['queued','scanning','importing']:action==='resume'?['paused','failed']:['queued','scanning','importing','paused','failed'];
  const r=await query(
   "UPDATE waakg_scans SET status=$3,error_code=NULL,lease_token=NULL,lease_until=NULL,updated_at=now(),finished_at=CASE WHEN $3='cancelled' THEN now() ELSE finished_at END WHERE id=$1 AND tenant_id=$2 AND status=ANY($4::text[]) RETURNING id,status",
   [jobId,a.active_tenant_id,next,allowed]);
  if(!r.rowCount)throw fail(409,'Análise indisponível ou estado incompatível.');
  await audit(a,'waakg.history.'+action,{jobId});
  return json(res,200,r.rows[0]);
 }
 if(method==='GET'&&pathname==='/api/channels'){
  const r=await query('SELECT id,label,phone,provider,external_phone_id,status,created_at FROM channels WHERE tenant_id=$1 ORDER BY created_at DESC',[a.active_tenant_id]);
  return json(res,200,r.rows);
 }
 if(method==='POST'&&pathname==='/api/channels'){
  needRole(a,['owner','admin']);
  const {data}=await body(req);
  if(!validText(data.label,90)||!/^\+?\d{10,15}$/.test(String(data.phone||'').replace(/\s/g,'')))throw fail(422,'Informe identificação e número completo (10 a 15 dígitos).');
  const external=trimmed(data.externalPhoneId,80)||null;
  if(external&&!a.platform_owner)throw fail(403,'A vinculação do identificador Meta requer validação pela administração da Consecom.');
  const r=await query("INSERT INTO channels(id,tenant_id,label,phone,provider,external_phone_id) VALUES($1,$2,$3,$4,'meta',$5) RETURNING id,label,phone,provider,external_phone_id,status",[id(),a.active_tenant_id,data.label.trim(),String(data.phone).replace(/\s/g,''),external]);
  await audit(a,'channel.created',{channelId:r.rows[0].id});
  return json(res,201,r.rows[0]);
 }

 if(method==='GET'&&pathname==='/api/integrations/readiness')
  return json(res,200,await integrationReadiness(pool,a));
 if(method==='GET'&&pathname==='/api/tracking/sites')
  return json(res,200,await listTrackingSites(pool,a));
 if(method==='POST'&&pathname==='/api/tracking/sites'){
  if(!await limiter('sim','tracking-sites:'+a.active_tenant_id,3600000,10))
   throw fail(429,'Aguarde antes de cadastrar outro site.');
  const {data}=await body(req,1400);
  return json(res,201,await createTrackingSite(pool,a,{origin:data.origin,pixelId:data.pixelId}));
 }
 const siteFlag=pathname.match(/^\/api\/tracking\/sites\/([a-f0-9-]{36})\/enabled$/i);
 if(siteFlag&&method==='PUT'){
  const {data}=await body(req,1500);
  return json(res,200,await enableTrackingSite(pool,a,siteFlag[1],data.enabled));
 }
 if(method==='GET'&&pathname==='/api/google-ads/status')
  return json(res,200,await googleAdsStatus(pool,a));
 if(method==='POST'&&pathname==='/api/google-ads/connect')
  return json(res,200,await startGoogleAdsOAuth(pool,a));
 if(method==='GET'&&pathname==='/api/google-ads/accounts')
  return json(res,200,await listGoogleAdsAccounts(pool,a));
 if(method==='GET'&&pathname==='/api/google-ads/campaigns'){
  const period=new URL(req.url,'http://local').searchParams.get('period');
  return json(res,200,await readGoogleAdsCampaigns(pool,a,{period:period==='today'?'today':'last_30d'}));
 }
 if(method==='POST'&&pathname==='/api/google-ads/accounts/select'){
  const {data}=await body(req,1500);
  return json(res,200,await selectGoogleAdsAccount(pool,a,data.accountId));
 }
 if(method==='POST'&&pathname==='/api/google-ads/disconnect')
  return json(res,200,await disconnectGoogleAds(pool,a));
 if(method==='GET'&&pathname==='/api/billing/status'){
  return json(res,200,await readSubscriptionStatus(pool,a));
 }
 if(method==='POST'&&pathname==='/api/billing/checkout'){
  if(!await limiter('sim','billing-checkout:'+a.active_tenant_id,3600000,8))
   throw fail(429,'Aguarde antes de abrir um novo Checkout.');
  return json(res,200,await createSubscriptionCheckout(pool,a));
 }
 if(method==='POST'&&pathname==='/api/billing/portal'){
  if(!await limiter('sim','billing-portal:'+a.active_tenant_id,60000,6))
   throw fail(429,'Aguarde antes de abrir o portal de cobrança.');
  return json(res,200,await createBillingPortal(pool,a));
 }
 if(method==='GET'&&pathname==='/api/reports/monitor'){
  requirePermission(a,'audit.read');
  return json(res,200,await getTenantBusinessMonitor(pool,a));
 }
 if(method==='GET'&&pathname==='/api/reports'){
  requirePermission(a,'audit.read');
  const [totals,daily]=await Promise.all([
   query("SELECT "+
    "(SELECT count(*)::int FROM messages WHERE tenant_id=$1 AND direction='inbound' AND created_at>=now()-interval '30 days') AS inbound_messages",
    [a.active_tenant_id]),
   query("SELECT date_trunc('day',m.created_at)::date AS day,count(*)::int AS messages "+
    "FROM messages m WHERE m.tenant_id=$1 AND m.direction='inbound' AND m.created_at>=now()-interval '14 days' "+
    "GROUP BY 1 ORDER BY 1",[a.active_tenant_id])
  ]);
  return json(res,200,{periodDays:30,totals:totals.rows[0],
   dailyMessages:daily.rows});
 }
 if(method==='GET'&&pathname==='/api/products'){
  return json(res,200,await fullCatalog(a.active_tenant_id));
 }
 if(method==='POST'&&pathname==='/api/products/voice/transcribe'){
  needRole(a,['owner','admin']);sameOrigin(req);
  if(!await limiter('sim','product-voice:'+a.active_tenant_id,60000,12))
   throw fail(429,'Limite temporário de gravações atingido.');
  const mime=String(req.headers['content-type']||'').split(';')[0].toLowerCase();
  if(!['audio/webm','audio/ogg','audio/mp4','audio/mpeg','audio/wav'].includes(mime))
   throw fail(422,'Formato de áudio não suportado.');
  if(Number(req.headers['content-length']||0)>3*1024*1024)throw fail(413,'O áudio deve ter até 3 MB.');
  let length=0;const chunks=[];
  for await(const chunk of req){length+=chunk.length;if(length>3*1024*1024)throw fail(413,'O áudio deve ter até 3 MB.');chunks.push(chunk);}
  // Audio is transcribed and discarded; nothing is stored or published.
  return json(res,200,await transcribeSocioTraining(Buffer.concat(chunks),mime,{
   prompt:'Ditado em português do Brasil sobre um produto de loja: título, descrição, preço em reais, cores, tamanhos, modelo, memória, GB, estoque, quantidade.',maxChars:2000}));
 }
 if(method==='POST'&&pathname==='/api/products/draft'){
  needRole(a,['owner','admin']);
  if(!await limiter('sim','product-draft:'+a.active_tenant_id,60000,20))
   throw fail(429,'Muitas solicitações de preenchimento. Aguarde um instante.');
  const {data}=await body(req,6000);
  const draft=await draftProductFromSpeech(data.text);
  await audit(a,'product.voice.drafted',{variants:draft.variants.length,provider:draft.provider});
  return json(res,200,{product:draft.product,variants:draft.variants,provider:draft.provider,transcript:draft.transcript});
 }
 if(method==='GET'&&pathname==='/api/products/storage'){
  return json(res,200,{configured:mediaConfigured(),limits:{maxPhotos:8,maxSourceBytes:3000000},
   supported:['image/jpeg','image/png','image/webp']});
 }
 if(method==='POST'&&pathname==='/api/products'){
  needRole(a,['owner','admin']);
  const {data}=await body(req,22000);
  // Validate every nested field BEFORE inserting anything, fixing the
  // "product created but invalid variation price" partial-success bug.
  const p=validateProduct(data);
  const variants=validateVariants(data.variants||[]);
  const campaigns=Array.isArray(data.campaigns)?data.campaigns.map(validateCampaign):[];
  if(campaigns.length>8||new Set(campaigns.map(x=>x.provider+':'+x.campaignId)).size!==campaigns.length)
   throw fail(422,'Selecione até oito campanhas distintas.');
  const client=await pool.connect();let product;
  try{
   await client.query('BEGIN');
   // Serialize catalog insertions per company so the 500-product limit is real.
   await client.query('SELECT id FROM tenants WHERE id=$1 FOR UPDATE',[a.active_tenant_id]);
   const count=await client.query('SELECT COUNT(*)::int AS count FROM products WHERE tenant_id=$1',[a.active_tenant_id]);
   if(Number(count.rows[0].count)>=500)throw fail(422,'Limite de 500 produtos por empresa.');
   const item=await client.query(
    'INSERT INTO products(id,tenant_id,name,description,sku,price_cents,stock_quantity,compare_at_price_cents,active) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id,name,description,sku,price_cents,stock_quantity,compare_at_price_cents,active',
    [id(),a.active_tenant_id,p.name,p.description,p.sku,p.priceCents,p.stockQuantity,p.compareAtPriceCents,p.active]);
   product=item.rows[0];
   for(const v of variants){
    await client.query('INSERT INTO product_variants(id,tenant_id,product_id,name,sku,price_cents,stock_quantity,active) VALUES($1,$2,$3,$4,$5,$6,$7,$8)',
     [id(),a.active_tenant_id,product.id,v.name,v.sku,v.priceCents,v.stockQuantity,v.active]);
   }
   for(const campaign of campaigns){
    await client.query('INSERT INTO product_campaign_links(id,tenant_id,product_id,provider,campaign_id,label) VALUES($1,$2,$3,$4,$5,$6)',
     [id(),a.active_tenant_id,product.id,campaign.provider,campaign.campaignId,campaign.label]);
   }
   await client.query('COMMIT');
  }catch(error){await client.query('ROLLBACK').catch(()=>{});throw error;}
  finally{client.release();}
  await refreshProductKnowledge(a.active_tenant_id,product.id);
  await audit(a,'product.created',{productId:product.id,variants:variants.length,campaigns:campaigns.length});
  return json(res,201,product);
 }
 const productVariants=pathname.match(/^\/api\/products\/([a-f0-9-]{36})\/variants$/);
 if(productVariants&&method==='PUT'){
  needRole(a,['owner','admin']);
  const {data}=await body(req,22000);
  const variants=validateVariants(data.variants);
  const client=await pool.connect();
  try{
   await client.query('BEGIN');
   const check=await client.query('SELECT id FROM products WHERE tenant_id=$1 AND id=$2 FOR UPDATE',[a.active_tenant_id,productVariants[1]]);
   if(!check.rowCount)throw fail(404,'Produto não encontrado nesta empresa.');
   await client.query('DELETE FROM product_variants WHERE tenant_id=$1 AND product_id=$2',[a.active_tenant_id,productVariants[1]]);
   for(const variant of variants){
    await client.query('INSERT INTO product_variants(id,tenant_id,product_id,name,sku,price_cents,stock_quantity,active) VALUES($1,$2,$3,$4,$5,$6,$7,$8)',
     [id(),a.active_tenant_id,productVariants[1],variant.name,variant.sku,variant.priceCents,variant.stockQuantity,variant.active]);
   }
   await client.query('COMMIT');
  }catch(e){await client.query('ROLLBACK');throw e;}finally{client.release();}
  await refreshProductKnowledge(a.active_tenant_id,productVariants[1]);
  await audit(a,'product.variants.updated',{productId:productVariants[1],count:variants.length});
  return json(res,200,{ok:true,count:variants.length});
 }
 const productMedia=pathname.match(/^\/api\/products\/([a-f0-9-]{36})\/media$/);
 if(productMedia&&method==='POST'){
  needRole(a,['owner','admin']);
  if(!mediaConfigured())throw fail(503,'Armazenamento de imagens indisponível.');
  if(!await limiter('sim','media:'+a.active_tenant_id,60000,16))throw fail(429,'Muitos envios de imagem. Tente novamente.');
  const {data}=await body(req,4300000);
  const alt=typeof data.alt==='string'?data.alt.trim():'';
  if(alt.length>200)throw fail(422,'Texto alternativo muito longo.');
  const product=await query('SELECT id FROM products WHERE tenant_id=$1 AND id=$2',[a.active_tenant_id,productMedia[1]]);
  if(!product.rowCount)throw fail(404,'Produto não encontrado nesta empresa.');
  const count=await query('SELECT count(*)::int AS n FROM product_media WHERE tenant_id=$1 AND product_id=$2',[a.active_tenant_id,productMedia[1]]);
  if(count.rows[0].n>=8)throw fail(422,'Cada produto permite até 8 fotos.');
  const img=await normalizeImage(data.contentBase64);
  const objectKey=imageKey(a.active_tenant_id,productMedia[1]),mediaId=id();
  try{
   await putPrivateImage(objectKey,img.bytes);
   await query('INSERT INTO product_media(id,tenant_id,product_id,object_key,content_type,bytes,alt) VALUES($1,$2,$3,$4,$5,$6,$7)',
    [mediaId,a.active_tenant_id,productMedia[1],objectKey,img.contentType,img.bytes.length,alt]);
  }catch(e){try{await deletePrivateImage(objectKey);}catch{}throw e;}
  await refreshProductKnowledge(a.active_tenant_id,productMedia[1]);
  await audit(a,'product.media.uploaded',{productId:productMedia[1],mediaId,bytes:img.bytes.length});
  return json(res,201,{id:mediaId,url:'/api/products/'+productMedia[1]+'/media/'+mediaId+'/file',alt,bytes:img.bytes.length});
 }
 const productFile=pathname.match(/^\/api\/products\/([a-f0-9-]{36})\/media\/([a-f0-9-]{36})\/file$/);
 if(productFile&&method==='GET'){
  const record=await query('SELECT object_key,content_type FROM product_media WHERE tenant_id=$1 AND product_id=$2 AND id=$3',
   [a.active_tenant_id,productFile[1],productFile[2]]);
  if(!record.rowCount)throw fail(404,'Foto não encontrada nesta empresa.');
  const bytes=await getPrivateImage(record.rows[0].object_key);
  res.writeHead(200,{'Content-Type':'image/jpeg','Content-Length':bytes.length,
   'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'});
  return res.end(bytes);
 }
 const mediaDelete=pathname.match(/^\/api\/products\/([a-f0-9-]{36})\/media\/([a-f0-9-]{36})$/);
 if(mediaDelete&&method==='DELETE'){
  needRole(a,['owner','admin']);
  const record=await query('SELECT object_key FROM product_media WHERE tenant_id=$1 AND product_id=$2 AND id=$3',
   [a.active_tenant_id,mediaDelete[1],mediaDelete[2]]);
  if(!record.rowCount)throw fail(404,'Foto não encontrada nesta empresa.');
  await deletePrivateImage(record.rows[0].object_key);
  await query('DELETE FROM product_media WHERE tenant_id=$1 AND product_id=$2 AND id=$3',
   [a.active_tenant_id,mediaDelete[1],mediaDelete[2]]);
  await refreshProductKnowledge(a.active_tenant_id,mediaDelete[1]);
  await audit(a,'product.media.deleted',{productId:mediaDelete[1],mediaId:mediaDelete[2]});
  return json(res,200,{ok:true});
 }
 const campaignPath=pathname.match(/^\/api\/products\/([a-f0-9-]{36})\/campaigns$/);
 if(campaignPath&&method==='POST'){
  needRole(a,['owner','admin']);
  const {data}=await body(req);
  const campaign=validateCampaign(data);
  const check=await query('SELECT id FROM products WHERE tenant_id=$1 AND id=$2',[a.active_tenant_id,campaignPath[1]]);
  if(!check.rowCount)throw fail(404,'Produto não encontrado nesta empresa.');
  const result=await query(
   'INSERT INTO product_campaign_links(id,tenant_id,product_id,provider,campaign_id,label) VALUES($1,$2,$3,$4,$5,$6) RETURNING id,provider,campaign_id,label,verified',
   [id(),a.active_tenant_id,campaignPath[1],campaign.provider,campaign.campaignId,campaign.label]);
  await refreshProductKnowledge(a.active_tenant_id,campaignPath[1]);
  await audit(a,'product.campaign.linked',{productId:campaignPath[1],provider:campaign.provider});
  return json(res,201,result.rows[0]);
 }
 const campaignDelete=pathname.match(/^\/api\/products\/([a-f0-9-]{36})\/campaigns\/([a-f0-9-]{36})$/);
 if(campaignDelete&&method==='DELETE'){
  needRole(a,['owner','admin']);
  const deleted=await query('DELETE FROM product_campaign_links WHERE tenant_id=$1 AND product_id=$2 AND id=$3 RETURNING id',
   [a.active_tenant_id,campaignDelete[1],campaignDelete[2]]);
  if(!deleted.rowCount)throw fail(404,'Vínculo de campanha não encontrado.');
  await refreshProductKnowledge(a.active_tenant_id,campaignDelete[1]);
  await audit(a,'product.campaign.unlinked',{productId:campaignDelete[1]});
  return json(res,200,{ok:true});
 }
 const prodMatch=pathname.match(/^\/api\/products\/([a-f0-9-]{36})$/);
 if(prodMatch&&method==='PATCH'){
  needRole(a,['owner','admin']);
  const {data}=await body(req),p=validateProduct(data);
  const result=await query(
   'UPDATE products SET name=$3,description=$4,sku=$5,price_cents=$6,stock_quantity=$7,compare_at_price_cents=$8,active=$9,updated_at=now() WHERE id=$1 AND tenant_id=$2 RETURNING id,name,description,sku,price_cents,stock_quantity,compare_at_price_cents,active',
   [prodMatch[1],a.active_tenant_id,p.name,p.description,p.sku,p.priceCents,p.stockQuantity,p.compareAtPriceCents,p.active]);
  if(!result.rowCount)throw fail(404,'Produto não encontrado.');
  await refreshProductKnowledge(a.active_tenant_id,prodMatch[1]);
  await audit(a,'product.updated',{productId:prodMatch[1]});
  return json(res,200,result.rows[0]);
 }

 // Product deletion removes its variants, campaign links and media rows via existing
 // tenant-constrained cascading foreign keys. Payment/order snapshots stay intact.
 if(prodMatch&&method==='DELETE'){
  needRole(a,['owner','admin']);
  if(!await limiter('sim','catalog-delete:'+a.active_tenant_id,60000,10))
   throw fail(429,'Muitas exclusões; aguarde.');
  const {data}=await body(req,1000);
  if(data.confirm!==true)throw fail(422,'Confirme a exclusão permanente do produto.');
  const client=await pool.connect();let objects=[],removed=null;
  try{
   await client.query('BEGIN');
   const check=await client.query('SELECT id,name FROM products WHERE tenant_id=$1 AND id=$2 FOR UPDATE',
    [a.active_tenant_id,prodMatch[1]]);
   if(!check.rowCount)throw fail(404,'Produto não encontrado nesta empresa.');
   removed=check.rows[0];
   const media=await client.query('SELECT object_key FROM product_media WHERE tenant_id=$1 AND product_id=$2',
    [a.active_tenant_id,prodMatch[1]]);
   objects=media.rows.map(x=>x.object_key);
   await client.query('DELETE FROM products WHERE tenant_id=$1 AND id=$2',[a.active_tenant_id,prodMatch[1]]);
   await client.query('COMMIT');
  }catch(error){await client.query('ROLLBACK').catch(()=>{});throw error;}
  finally{client.release();}
  const cleanup=await Promise.allSettled(objects.map(objectKey=>deletePrivateImage(objectKey)));
  const failed=cleanup.filter(x=>x.status==='rejected').length;
  await audit(a,'product.deleted',{productId:prodMatch[1],photoCleanupFailures:failed});
  return json(res,200,{deleted:true,id:prodMatch[1],name:removed.name,
   photoCleanupPending:failed>0,photosPending:failed});
 }
 // Tenant-owner operational checks: never return credentials or assert that a
 // configured integration has passed a real end-to-end test.
 if(method==='GET'&&pathname==='/api/ops/migration-readiness'){
  requirePermission(a,'audit.read');
  const metadata=await query(
   "SELECT current_setting('server_version') AS version, current_schema() AS schema_name, "+
   "(SELECT count(*)::int FROM information_schema.tables WHERE table_schema=$1 "+
   " AND table_type='BASE TABLE') AS schema_table_count",[dbSchema]);
  const state=metadata.rows[0],isTarget=dbSchema==='socio_app'&&isSupabaseDb;
  const blockers=[];
  if(!isTarget)blockers.push('O banco ativo continua no Railway: sem corte de produção autorizado.');
  if(!maintenanceEnabled())blockers.push('A aplicação não está em modo de manutenção; gravações podem continuar.');
  if(process.env.SOCIO_VERIFIED_BACKUP!=='YES')
   blockers.push('Backup de produção íntegro não foi atestado no processo de migração.');
  if(!process.env.SOCIO_SUPABASE_DATABASE_URL&&!isTarget)
   blockers.push('Conexão PostgreSQL autenticada do Supabase não está configurada para o migrador.');
  blockers.push('Falta validação externa do inventário de fotos S3 e gateway WA-AKG/MySQL.');
  return json(res,200,{database:isTarget?'supabase_private':'railway',schema:state.schema_name,
   postgresVersion:state.version,tableCount:state.schema_table_count,
   maintenance:maintenanceEnabled(),backupConfirmationConfigured:process.env.SOCIO_VERIFIED_BACKUP==='YES',
   destinationConfigured:!!process.env.SOCIO_SUPABASE_DATABASE_URL,
   automaticCutoverEnabled:false,blockers,
   note:'Diagnóstico não autoriza nem executa migração e não comprova backup ou restauração de produção.'});
 }
 if(method==='GET'&&pathname==='/api/ops/readiness'){
  needRole(a,['owner','admin']);
  const report=await getOperationalReadiness(pool,a.active_tenant_id);
  return json(res,200,report);
 }
 if(method==='POST'&&pathname==='/api/ops/groq/test'){
  needRole(a,['owner','admin']);
  if(!await limiter('sim','groq-health:'+a.active_tenant_id,600000,3))
   throw fail(429,'Limite de testes Groq atingido. Tente novamente.');
  if(!groqReady())throw fail(503,'GROQ_API_KEY ausente no servidor.');
  const start=Date.now();
  const test=await groqResponse({
   instructions:'Você está verificando uma integração técnica. Responda em português, de forma muito curta.',
   input:'Responda apenas confirmando que a integração de texto está respondendo.',
   maxOutputTokens:280,timeoutMs:16000
  });
  if(!test.reply.trim())throw fail(503,'Groq não retornou uma resposta válida.');
  const latencyMs=Date.now()-start;
  await audit(a,'integration.groq.tested',{model:test.model,success:true});
  return json(res,200,{ok:true,provider:'Groq',model:test.model,
   responseVerified:true,latencyMs,checkedAt:new Date().toISOString()});
 }
 if(method==='POST'&&pathname==='/api/ops/brain/test'){
  needRole(a,['owner','admin']);
  if(!await limiter('sim','brain-health:'+a.active_tenant_id,600000,3))
   throw fail(429,'Limite de testes do cérebro atingido. Tente novamente.');
  if(!brainReady())throw fail(503,'Nenhum provedor do cérebro está configurado no servidor.');
  const expected=brainProvider();
  const start=Date.now();
  const test=await brainResponse({
   instructions:'Você está verificando uma integração técnica de raciocínio de campanha. Responda em português, em uma frase curta.',
   input:'Confirme que o cérebro de campanha está respondendo e diga qual tarefa você executa.',
   maxOutputTokens:280,timeoutMs:30000,effort:'low'
  });
  if(!String(test.reply||'').trim())throw fail(503,'O cérebro não retornou uma resposta válida.');
  const latencyMs=Date.now()-start;
  await audit(a,'integration.brain.tested',{provider:test.provider,model:test.model,success:true});
  return json(res,200,{ok:true,provider:test.provider||expected,expected,
   fallback:(test.provider||expected)!==expected,model:test.model||brainModel(),
   responseVerified:true,latencyMs,checkedAt:new Date().toISOString()});
 }
 if(method==='GET'&&pathname==='/api/agent'){
  requirePermission(a,'training.manage');
  const r=await query('SELECT name,tone,instructions,knowledge_md,enabled,campaign_leads_only,updated_at FROM agents WHERE tenant_id=$1',[a.active_tenant_id]);
  return json(res,200,r.rows[0]||{});
 }
 if(method==='PUT'&&pathname==='/api/agent'){
  needRole(a,['owner','admin']);const {data}=await body(req);
  if(!validText(data.name,80)||!validText(data.tone,300)||!validText(data.instructions,6000)||typeof data.enabled!=='boolean')throw fail(422,'Configuração inválida.');
  // Campaign-only is opt-in per owner; absent keeps the current choice.
  const leadsOnly=typeof data.campaignLeadsOnly==='boolean'?data.campaignLeadsOnly:null;
  const r=await query('UPDATE agents SET name=$2,tone=$3,instructions=$4,enabled=$5,'+
   'campaign_leads_only=COALESCE($6,campaign_leads_only),updated_at=now() WHERE tenant_id=$1 '+
   'RETURNING name,tone,instructions,knowledge_md,enabled,campaign_leads_only',
   [a.active_tenant_id,data.name.trim(),data.tone.trim(),data.instructions.trim(),data.enabled,leadsOnly]);
  await audit(a,'agent.updated',{enabled:data.enabled,campaignLeadsOnly:r.rows[0]?.campaign_leads_only===true});
  return json(res,200,r.rows[0]);
 }
 // Prospector guided interview: per-company private draft, approval stays in /versions/:id/approve.
 if(method==='GET'&&pathname==='/api/training/interview'){
  requirePermission(a,'training.manage');
  return json(res,200,{interview:await getSocioInterview(pool,a.active_tenant_id)});
 }
 if(method==='POST'&&pathname==='/api/training/interview/start'){
  needRole(a,['owner','admin']);
  if(!await limiter('sim','interview-start:'+a.active_tenant_id,60000,12))
   throw fail(429,'Muitas solicitações de treinamento.');
  const {data}=await body(req,1600);
  const interview=await startSocioInterview(pool,a.active_tenant_id,data.mode);
  await audit(a,'training.interview.started',{mode:data.mode});
  return json(res,200,{interview});
 }
 if(method==='POST'&&pathname==='/api/training/interview/turn'){
  needRole(a,['owner','admin']);
  if(!await limiter('sim','interview-turn:'+a.active_tenant_id,60000,45))
   throw fail(429,'Aguarde antes de responder novamente.');
  const {data}=await body(req,2200);
  const interview=await advanceSocioInterview(pool,a.active_tenant_id,data.text);
  await audit(a,'training.interview.answered',{step:interview.step,completed:interview.completed});
  return json(res,200,{interview});
 }
 if(method==='POST'&&pathname==='/api/training/interview/reset'){
  needRole(a,['owner','admin']);
  const result=await resetSocioInterview(pool,a.active_tenant_id);
  await audit(a,'training.interview.reset');
  return json(res,200,result);
 }
 if(method==='POST'&&pathname==='/api/training/interview/audio'){
  needRole(a,['owner','admin']);sameOrigin(req);
  if(!await limiter('sim','interview-audio:'+a.active_tenant_id,60000,12))
   throw fail(429,'Limite temporário de gravações atingido.');
  const mime=String(req.headers['content-type']||'').split(';')[0].toLowerCase();
  if(!['audio/webm','audio/ogg','audio/mp4','audio/mpeg','audio/wav'].includes(mime))
   throw fail(422,'Formato de áudio não suportado.');
  if(Number(req.headers['content-length']||0)>3*1024*1024)throw fail(413,'O áudio deve ter até 3 MB.');
  let length=0;const chunks=[];
  for await(const chunk of req){length+=chunk.length;if(length>3*1024*1024)throw fail(413,'O áudio deve ter até 3 MB.');chunks.push(chunk);}
  // The current interview question is the best hint for the answer that follows
  // it: it names the service, the field and whether a price is expected.
  let asked='';
  try{asked=(await getSocioInterview(pool,a.active_tenant_id))?.question||'';}catch{}
  const prompt=await voiceVocabulary(a,{asked});
  return json(res,200,await transcribeSocioTraining(Buffer.concat(chunks),mime,{prompt}));
 }
 // Thalita replaces the browser's unpredictable system voice for the guided interview.
 // Access is authenticated, tenant-scoped, CSRF guarded, rate limited; no audio is stored.
 if(method==='POST'&&pathname==='/api/training/interview/tts'){
  needRole(a,['owner','admin']);
  if(!await limiter('sim','interview-tts:'+a.active_tenant_id,60000,20))
   throw fail(429,'Muitas solicitações de voz. Aguarde um instante.');
  const current=await getSocioInterview(pool,a.active_tenant_id);
  if(!current||current.mode!=='voice'||current.phase!=='active')
   throw fail(409,'Inicie uma entrevista por voz antes de gerar uma fala.');
  const {data}=await body(req,2000);
  const audio=await synthesizeCachedThalitaVoice(data.text);
  res.writeHead(200,{'Content-Type':audio.mime,'Cache-Control':'private, no-store',
   'Content-Length':String(audio.bytes.length),'X-TTS-Voice':SOCIO_TRAINING_VOICE});
  return res.end(audio.bytes);
 }
 if(method==='GET'&&pathname==='/api/training/auto'){
  requirePermission(a,'training.manage');
  return json(res,200,{run:await autoTrainingStatus(pool,a.active_tenant_id),
   brainConfigured:brainReady(),brainProvider:brainProvider(),brainModel:brainModel(),
   groqConfigured:groqReady(),groqModel:groqModel()});
 }
 if(method==='POST'&&pathname==='/api/training/auto'){
  needRole(a,['owner','admin']);
  if(!await limiter('sim','auto-train:'+a.active_tenant_id,600000,4))
   throw fail(429,'Muitas solicitações de treinamento.');
  const run=await startAutoTraining(pool,a.active_tenant_id);
  await audit(a,'training.auto.started',{runId:run.id,connectedChannels:run.connectedChannels});
  return json(res,201,run);
 }
 const autoCancel=pathname.match(/^\/api\/training\/auto\/([0-9a-f-]{36})\/cancel$/);
 if(autoCancel&&method==='POST'){
  needRole(a,['owner','admin']);
  const result=await cancelAutoTraining(pool,a.active_tenant_id,autoCancel[1]);
  await audit(a,'training.auto.cancelled',{runId:result.id});
  return json(res,200,result);
 }
 if(method==='GET'&&pathname==='/api/training/jobs'){
  requirePermission(a,'training.manage');
  const r=await query("SELECT id,status,total_items AS \"totalItems\",processed_items AS \"processedItems\",report_json AS report,created_at AS \"createdAt\",updated_at AS \"updatedAt\" FROM training_jobs WHERE tenant_id=$1 ORDER BY created_at DESC LIMIT 12",[a.active_tenant_id]);
  return json(res,200,r.rows);
 }
 // Reads the real inbox history and stores it as training samples. Without
 // this, a company that already talks to customers through the Sócio has no
 // material to learn from until someone exports the chat by hand.
 if(method==='POST'&&pathname==='/api/training/import-inbox'){
  needRole(a,['owner','admin']);
  const rows=await query(
   "SELECT v.id,v.customer_name,v.customer_phone FROM conversations v "+
   "WHERE v.tenant_id=$1 AND EXISTS(SELECT 1 FROM messages m WHERE m.tenant_id=v.tenant_id AND m.conversation_id=v.id) "+
   "ORDER BY v.last_message_at DESC, v.id LIMIT 120",[a.active_tenant_id]);
  if(!rows.rowCount)throw fail(422,'Ainda não há conversas com mensagens nesta empresa para importar.');
  const tenant=await query('SELECT name FROM tenants WHERE id=$1',[a.active_tenant_id]);
  const phone=await query('SELECT phone FROM channels WHERE tenant_id=$1 ORDER BY created_at LIMIT 1',[a.active_tenant_id]);
  const conversations=[];
  for(const row of rows.rows){
   const msgs=await query("SELECT direction,body FROM messages WHERE tenant_id=$1 AND conversation_id=$2 AND direction IN ('inbound','outbound') ORDER BY created_at,id LIMIT 40",[a.active_tenant_id,row.id]);
   conversations.push({...row,messages:msgs.rows});
  }
  const built=buildConversationTrainingMarkdown({conversations,
   businessNames:[tenant.rows[0]?.name],businessPhone:phone.rows[0]?.phone});
  if(built.conversationCount===0)throw fail(422,'Nenhuma conversa com pelo menos duas mensagens de texto para importar.');
  const importId=id();
  await query('INSERT INTO imports(id,tenant_id,filename,conversation_count,message_count,sample_md) VALUES($1,$2,$3,$4,$5,$6)',
   [importId,a.active_tenant_id,'conversas-da-caixa-de-entrada',built.conversationCount,built.messageCount,built.markdown]);
  await audit(a,'training.inbox.imported',{importId,conversations:built.conversationCount,messages:built.messageCount});
  return json(res,201,{id:importId,conversationCount:built.conversationCount,messageCount:built.messageCount});
 }
 if(method==='POST'&&pathname==='/api/training/jobs'){
  needRole(a,['owner','admin']);
  const active=await query("SELECT id FROM training_jobs WHERE tenant_id=$1 AND status IN ('queued','analyzing','paused') LIMIT 1",[a.active_tenant_id]);
  if(active.rowCount)throw fail(409,'Já existe uma análise em andamento. Finalize ou cancele a anterior.');
  const job=await createTrainingAnalysis(pool,a.active_tenant_id);
  await audit(a,'training.analysis.started',{jobId:job.id,source:'imported_whatsapp_exports'});
  return json(res,201,{...job,source:'imports_only',note:'Ainda não analisa automaticamente históricos conectados ao WA-AKG.'});
 }
 const jobAction=pathname.match(/^\/api\/training\/jobs\/([0-9a-f-]{36})\/(pause|resume|cancel)$/);
 if(jobAction&&method==='POST'){
  needRole(a,['owner','admin']);
  const [jobId,action]=jobAction.slice(1),next=action==='pause'?'paused':action==='resume'?'queued':'cancelled';
  const accepted=action==='pause'?['queued','analyzing']:action==='resume'?['paused']:['queued','analyzing','paused'];
  const result=await query('UPDATE training_jobs SET status=$3,updated_at=now(),finished_at=CASE WHEN $3=$4 THEN now() ELSE finished_at END WHERE id=$1 AND tenant_id=$2 AND status=ANY($5::text[]) RETURNING id,status',
   [jobId,a.active_tenant_id,next,'cancelled',accepted]);
  if(!result.rowCount)throw fail(409,'Análise indisponível ou estado incompatível.');
  await audit(a,'training.analysis.'+action,{jobId});
  return json(res,200,result.rows[0]);
 }
 if(method==='GET'&&pathname==='/api/training/versions'){
  requirePermission(a,'training.manage');
  const versions=await query('SELECT id,job_id AS "jobId",version,status,knowledge_md AS markdown,report_json AS report,created_at AS "createdAt",approved_at AS "approvedAt" FROM training_versions WHERE tenant_id=$1 ORDER BY created_at DESC LIMIT 15',[a.active_tenant_id]);
  return json(res,200,versions.rows);
 }
 // Revising an approved training creates a private draft; never mutates the live manual.
 const trainingFork=pathname.match(/^\/api\/training\/versions\/([0-9a-f-]{36})\/fork$/);
 if(trainingFork&&method==='POST'){
  requirePermission(a,'training.manage');
  const client=await pool.connect();
  let versionId;
  try{
   await client.query('BEGIN');
   await client.query('SELECT id FROM tenants WHERE id=$1 FOR UPDATE',[a.active_tenant_id]);
   const existing=await client.query("SELECT id FROM training_versions WHERE tenant_id=$1 AND status='draft' ORDER BY created_at DESC LIMIT 1",[a.active_tenant_id]);
   if(existing.rowCount){versionId=existing.rows[0].id;}
   else{
    const original=await client.query("SELECT job_id,knowledge_md,report_json FROM training_versions WHERE id=$1 AND tenant_id=$2 AND status='approved' FOR UPDATE",[trainingFork[1],a.active_tenant_id]);
    if(!original.rowCount)throw fail(409,'Somente um treinamento aprovado desta empresa pode gerar rascunho.');
    const next=await client.query("SELECT COALESCE(MAX(version),0)+1 AS version FROM training_versions WHERE tenant_id=$1",[a.active_tenant_id]);
    versionId=id();
    await client.query("INSERT INTO training_versions(id,tenant_id,job_id,version,status,knowledge_md,report_json) VALUES($1,$2,$3,$4,'draft',$5,$6)",[
     versionId,a.active_tenant_id,original.rows[0].job_id,next.rows[0].version,original.rows[0].knowledge_md,original.rows[0].report_json]);
   }
   await client.query('COMMIT');
  }catch(error){await client.query('ROLLBACK').catch(()=>{});throw error;}finally{client.release();}
  await audit(a,'training.version.forked',{sourceId:trainingFork[1],versionId});
  return json(res,200,{ok:true,versionId});
 }
 const knowledgeEdit=pathname.match(/^\/api\/training\/versions\/([0-9a-f-]{36})\/edit$/);
 if(knowledgeEdit&&method==='POST'){
  needRole(a,['owner','admin']);
  const {data}=await body(req);
  if(!validText(data.markdown,22000)||data.markdown.trim().length<20)
   throw fail(422,'Markdown de conhecimento inválido.');
  const edited=await query(
   "UPDATE training_versions SET knowledge_md=$3 WHERE tenant_id=$1 AND id=$2 AND status='draft' RETURNING id,version",
   [a.active_tenant_id,knowledgeEdit[1],data.markdown.trim()]);
  if(!edited.rowCount)throw fail(409,'Somente rascunhos podem ser editados.');
  await audit(a,'training.version.edited',{versionId:edited.rows[0].id});
  return json(res,200,{ok:true,versionId:edited.rows[0].id});
 }
 const knowledgeRestore=pathname.match(/^\/api\/training\/versions\/([0-9a-f-]{36})\/restore$/);
 if(knowledgeRestore&&method==='POST'){
  needRole(a,['owner','admin']);
  const c=await pool.connect();
  try{
   await c.query('BEGIN');
   // Serialize all approval/rollback operations for the same company.
   await c.query('SELECT id FROM tenants WHERE id=$1 FOR UPDATE',[a.active_tenant_id]);
   const version=await c.query(
    "SELECT id,knowledge_md FROM training_versions WHERE tenant_id=$1 AND id=$2 AND status='archived' FOR UPDATE",
    [a.active_tenant_id,knowledgeRestore[1]]);
   if(!version.rowCount)throw fail(409,'Somente versões anteriores podem ser restauradas.');
   await c.query("UPDATE training_versions SET status='archived' WHERE tenant_id=$1 AND status='approved'",[a.active_tenant_id]);
   await c.query(
    "UPDATE training_versions SET status='approved',approved_at=now() WHERE tenant_id=$1 AND id=$2",
    [a.active_tenant_id,knowledgeRestore[1]]);
   await c.query('UPDATE agents SET knowledge_md=$2,updated_at=now() WHERE tenant_id=$1',
    [a.active_tenant_id,version.rows[0].knowledge_md]);
   await c.query('COMMIT');
  }catch(error){await c.query('ROLLBACK');throw error;}finally{c.release();}
  await audit(a,'training.version.restored',{versionId:knowledgeRestore[1]});
  return json(res,200,{ok:true,versionId:knowledgeRestore[1],autoReply:false});
 }
 const knowledgeApprove=pathname.match(/^\/api\/training\/versions\/([0-9a-f-]{36})\/approve$/);
 if(knowledgeApprove&&method==='POST'){
  needRole(a,['owner','admin']);
  const c=await pool.connect();
  try{
   await c.query('BEGIN');
   await c.query('SELECT id FROM tenants WHERE id=$1 FOR UPDATE',[a.active_tenant_id]);
   const version=await c.query("SELECT id,knowledge_md FROM training_versions WHERE tenant_id=$1 AND id=$2 AND status='draft' FOR UPDATE",[a.active_tenant_id,knowledgeApprove[1]]);
   if(!version.rowCount)throw fail(409,'Versão não encontrada, já aprovada ou inválida.');
   await c.query("UPDATE training_versions SET status='archived' WHERE tenant_id=$1 AND status='approved'",[a.active_tenant_id]);
   await c.query("UPDATE training_versions SET status='approved',approved_at=now() WHERE tenant_id=$1 AND id=$2",[a.active_tenant_id,knowledgeApprove[1]]);
   await c.query('UPDATE agents SET knowledge_md=$2,updated_at=now() WHERE tenant_id=$1',[a.active_tenant_id,version.rows[0].knowledge_md]);
   await c.query('COMMIT');
  }catch(error){await c.query('ROLLBACK');throw error;}finally{c.release();}
  await audit(a,'training.version.approved',{versionId:knowledgeApprove[1]});
  return json(res,200,{ok:true,versionId:knowledgeApprove[1],autoReply:false});
 }
 if(method==='GET'&&pathname==='/api/imports'){
  requirePermission(a,'training.manage');
  const r=await query('SELECT id,filename,conversation_count,message_count,created_at FROM imports WHERE tenant_id=$1 ORDER BY created_at DESC LIMIT 100',[a.active_tenant_id]);return json(res,200,r.rows);
 }
 if(method==='POST'&&pathname==='/api/imports/zip'){
  needRole(a,['owner','admin']);
  const {data}=await body(req,2_850_000);
  const filename=trimmed(data.filename,120);
  if(!/\.zip$/i.test(filename))throw fail(422,'Envie um arquivo ZIP exportado do WhatsApp.');
  const files=extractWhatsAppZip(data.contentBase64);
  // Skip unrelated text files, but fail rather than claim training when
  // the archive has no valid WhatsApp conversations.
  const ready=files.map(file=>({...file,parsed:parseWhatsAppExport(file.content)})).filter(file=>file.parsed.messageCount>=3);
  if(!ready.length)throw fail(422,'ZIP não contém conversas reconhecidas do WhatsApp.');
  const c=await pool.connect();
  let totalMessages=0;
  try{
   await c.query('BEGIN');
   for(const file of ready){
    const md=buildTrainingMarkdown(file.parsed,'conversa-importada.txt');
    totalMessages+=file.parsed.messageCount;
    await c.query('INSERT INTO imports(id,tenant_id,filename,conversation_count,message_count,sample_md) VALUES($1,$2,$3,1,$4,$5)',[id(),a.active_tenant_id,trimmed(file.filename,120),file.parsed.messageCount,md]);
   }
   await c.query('COMMIT');
  }catch(err){await c.query('ROLLBACK');throw err;}finally{c.release();}
  await audit(a,'training.zip.imported',{count:ready.length,messages:totalMessages});
  return json(res,201,{conversationCount:ready.length,messageCount:totalMessages});
 }
 if(method==='POST'&&pathname==='/api/imports'){
  needRole(a,['owner','admin']);const {data}=await body(req,950000);
  const filename=trimmed(data.filename,120);
  if(!/\.(txt|md)$/i.test(filename)||typeof data.content!=='string'||data.content.length>700000)throw fail(422,'Envie um arquivo de conversa .txt ou .md de até 700 KB (extraia o ZIP antes do envio).');
  const parsed=parseWhatsAppExport(data.content);
  if(parsed.messageCount<3)throw fail(422,'Arquivo não contém mensagens reconhecidas no formato de exportação do WhatsApp.');
  const md=buildTrainingMarkdown(parsed,filename),item=id();
  const c=await pool.connect();
  try{
   await c.query('BEGIN');
   await c.query('INSERT INTO imports(id,tenant_id,filename,conversation_count,message_count,sample_md) VALUES($1,$2,$3,1,$4,$5)',[item,a.active_tenant_id,filename,parsed.messageCount,md]);
   await c.query('COMMIT');
  }catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}
  await audit(a,'training.imported',{importId:item,messages:parsed.messageCount});
  return json(res,201,{id:item,messageCount:parsed.messageCount,speakers:parsed.speakers});
 }
 if(method==='POST'&&pathname==='/api/simulate'){
  requirePermission(a,'training.manage');
  const key='simulate:'+a.user_id;
  if(!await limiter('sim',key,60000,12))throw fail(429,'Limite de testes por minuto atingido.');
  const {data}=await body(req);
  if(!validText(data.message,1200))throw fail(422,'Digite uma mensagem de até 1200 caracteres.');
  const [agent,catalogProducts]=await Promise.all([
   query('SELECT name,tone,instructions,knowledge_md FROM agents WHERE tenant_id=$1',[a.active_tenant_id]),
   parseTenantFeatures(a.features).catalog?fullCatalog(a.active_tenant_id):Promise.resolve([])
  ]);
  if(!groqReady())throw fail(503,'Configure GROQ_API_KEY para usar o Groq no simulador.');
  const catalog=catalogPrompt(catalogProducts.filter(p=>p.active));
  const config=agent.rows[0]||{};
  // Lab history is provided for this simulation only, never used as
  // authorization or stored as customer memory.
  const history=normalizeLabHistory(data.history);
  // Build continuity BEFORE the prompt; the previous order used an
  // uninitialized const and broke the real laboratory request.
  const continuity=analyzeSocioContinuity(history.map(turn=>({direction:turn.role==='assistant'?'outbound':'inbound',body:turn.content})),data.message);
  let knowledgeRetrieval=null;
  if(knowledgeV3Enabled()){
   const approved=await loadTenantApprovedKnowledge(pool,a.active_tenant_id);
   knowledgeRetrieval=retrieveApprovedKnowledge({markdown:approved.markdown,version:approved.version,question:data.message,maxChars:4800});
  }
  const system=buildAiInstructions({
   name:config.name,tenantName:a.tenant_name,tone:config.tone,
   instructions:config.instructions,knowledge:config.knowledge_md,
   catalogText:catalog,question:data.message,simulation:true,continuity,knowledgeRetrieval
  });
  const hasConversation=history.some(turn=>turn.role==='assistant');
  const response=await groqResponse({
   instructions:system,input:buildLabInput(history,data.message),maxOutputTokens:550,purpose:'chat'
  });
  const reply=polishCustomerReply(response.reply,{hasConversation,incoming:data.message,
   previousAssistant:history.filter(turn=>turn.role==='assistant').at(-1)?.content||''});
  return json(res,200,{
   reply,simulation:true,provider:'groq',model:response.model,
   quality:reviewReplyStyle(response.reply,{hasConversation}),
   knowledgeEvidence:knowledgeRetrieval?.publicMeta||null,
   productCards:matchCatalogProducts(data.message,catalogProducts)
  });
 }
 // Topic memory is tenant-owned and stores no raw chat. Authorized staff can
 // inspect or clear it without changing the source WhatsApp conversation.
 const memoryMatch=pathname.match(/^\/api\/conversations\/([a-f0-9-]{36})\/ai-memory$/i);
 if(memoryMatch&&(method==='GET'||method==='DELETE')){
  requirePermission(a,'training.manage');
  const conversationId=memoryMatch[1];
  if(method==='GET'){
   return json(res,200,await readConversationMemory(pool,{
    tenantId:a.active_tenant_id,conversationId
   }));
  }
  const cleared=await clearConversationMemory(pool,{
   tenantId:a.active_tenant_id,conversationId
  });
  await audit(a,'agent.memory.cleared',{conversationId});
  return json(res,200,cleared);
 }
 // Inbox v2: tenant-bound WhatsApp-style management. Keep legacy API for
 // existing dashboards and migrations; never expose gateway send operations.
 if(pathname==='/api/inbox/v2'||pathname==='/api/inbox/capabilities'||pathname==='/api/inbox/sync'||
    /^\/api\/conversations\/[a-f0-9-]{36}\/(?:ui|history|notes|send|forward-internal|messages\/[a-f0-9-]{36}\/ui)$/i.test(pathname)){
  return await handleInboxApi({pathname,method,req,res,a,query,body,json,id,audit,pool});
 }
 if(method==='GET'&&pathname==='/api/inbox'){
  const r=await query("SELECT c.id,c.customer_name,c.customer_phone,c.status,c.last_message_at,ch.label AS channel_label,(SELECT m.body FROM messages m WHERE m.conversation_id=c.id AND m.tenant_id=$1 ORDER BY m.created_at DESC LIMIT 1) AS last_message FROM conversations c JOIN channels ch ON ch.id=c.channel_id WHERE c.tenant_id=$1 ORDER BY c.last_message_at DESC LIMIT 80",[a.active_tenant_id]);
  return json(res,200,r.rows);
 }
 const conversationMatch=pathname.match(/^\/api\/conversations\/([a-f0-9-]{36})(?:\/(messages|note))?$/);
 if(conversationMatch){
  const conv=await query('SELECT id,status,customer_name,customer_phone FROM conversations WHERE id=$1 AND tenant_id=$2',[conversationMatch[1],a.active_tenant_id]);
  if(!conv.rowCount)throw fail(404,'Conversa não encontrada.');
  if(method==='GET'&&conversationMatch[2]==='messages'){
   const msgs=await query('SELECT id,direction,body,created_at FROM messages WHERE tenant_id=$1 AND conversation_id=$2 ORDER BY created_at DESC LIMIT 150',[a.active_tenant_id,conv.rows[0].id]);
   return json(res,200,{conversation:conv.rows[0],messages:msgs.rows.reverse()});
  }
  if(method==='POST'&&conversationMatch[2]==='note'){
   const {data}=await body(req);if(!validText(data.text,3000))throw fail(422,'Nota inválida.');
   await query("INSERT INTO messages(id,tenant_id,conversation_id,direction,body) VALUES($1,$2,$3,'note',$4)",[id(),a.active_tenant_id,conv.rows[0].id,data.text.trim()]);
   return json(res,201,{ok:true});
  }
  if(method==='PATCH'&&!conversationMatch[2]){
   const {data}=await body(req);if(!['open','human','resolved'].includes(data.status))throw fail(422,'Status inválido.');
   const client=await pool.connect();
   try{
    await client.query('BEGIN');
    await client.query('UPDATE conversations SET status=$3 WHERE tenant_id=$1 AND id=$2',[a.active_tenant_id,conv.rows[0].id,data.status]);
    if(data.status==='resolved'||data.status==='human')await client.query(
     "UPDATE conversation_ui_state SET handling_mode='human',ai_activated_at=NULL,updated_at=now() WHERE tenant_id=$1 AND conversation_id=$2",
     [a.active_tenant_id,conv.rows[0].id]);
    await client.query('COMMIT');
   }catch(error){await client.query('ROLLBACK').catch(()=>{});throw error;}finally{client.release();}
   return json(res,200,{ok:true});
  }
 }
 if(method==='GET'&&pathname==='/api/team'){
  requirePermission(a,'team.read');
  const r=await query('SELECT id,name,email,phone,role,active,created_at FROM users WHERE tenant_id=$1 ORDER BY created_at',[a.active_tenant_id]);
  return json(res,200,r.rows);
 }
 const teamMember=pathname.match(/^\/api\/team\/([0-9a-f-]{36})$/);
 if(teamMember&&method==='PATCH'){
  requirePermission(a,'team.manage');
  const {data}=await body(req,2000),change=validateMemberPatch(data);
  if(change.role==='admin')requirePermission(a,'team.promote');
  if(teamMember[1]===a.user_id)throw fail(403,'Você não pode alterar o próprio perfil por esta rota.');
  const c=await pool.connect();
  try{
   await c.query('BEGIN');
   const target=await c.query(
    'SELECT id,role,active,platform_owner FROM users WHERE tenant_id=$1 AND id=$2 FOR UPDATE',
    [a.active_tenant_id,teamMember[1]]);
   if(!target.rowCount)throw fail(404,'Colaborador não encontrado nesta empresa.');
   if(target.rows[0].role==='owner'||target.rows[0].platform_owner)
    throw fail(403,'Não é possível alterar um proprietário por esta operação.');
   if(target.rows[0].role==='admin'&&a.role!=='owner'&&!a.platform_owner)
    throw fail(403,'Somente o proprietário pode modificar o perfil de um administrador.');
   const nextRole=change.changeRole?change.role:target.rows[0].role;
   const nextActive=change.changeActive?change.active:target.rows[0].active;
   const updated=await c.query(
    'UPDATE users SET role=$3,active=$4 WHERE tenant_id=$1 AND id=$2 RETURNING id,name,email,phone,role,active',
    [a.active_tenant_id,teamMember[1],nextRole,nextActive]);
   if(!nextActive)await c.query('DELETE FROM sessions WHERE user_id=$1',[teamMember[1]]);
   await c.query('INSERT INTO audit(id,tenant_id,actor_id,action,metadata) VALUES($1,$2,$3,$4,$5)',
    [id(),a.active_tenant_id,a.user_id,'team.member_updated',
      JSON.stringify({userId:teamMember[1],before:{role:target.rows[0].role,active:target.rows[0].active},
       after:{role:nextRole,active:nextActive},sessionsRevoked:!nextActive})]);
   await c.query('COMMIT');
   return json(res,200,updated.rows[0]);
  }catch(error){await c.query('ROLLBACK').catch(()=>{});throw error;}finally{c.release();}
 }
 if(method==='POST'&&pathname==='/api/team'){
  requirePermission(a,'team.invite');const {data}=await body(req);
  if(data.role==='admin')requirePermission(a,'team.promote');
  if(!emailOk(data.email)||!validText(data.name,100)||!allowedNewMemberRole(a,data.role))throw fail(422,'Dados de usuário ou permissão inválidos.');
  if(typeof data.password!=='string'||data.password.length<12||data.password.length>128)
   throw fail(422,'Senha inicial deve conter de 12 a 128 caracteres.');
  const raw=String(data.phone||'').trim(),phone=raw?normalizeLoginPhone(raw):null;
  if(raw&&!phone)throw fail(422,'Número de colaborador inválido. Informe o DDD.');
  const hash=await hashPassword(data.password),c=await pool.connect();
  try{
   await c.query('BEGIN');
   const r=await c.query(
    'INSERT INTO users(id,tenant_id,email,phone,name,password_hash,role) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id,name,email,phone,role,active',
    [id(),a.active_tenant_id,data.email.trim().toLowerCase(),phone,data.name.trim(),hash,data.role]);
   await c.query('INSERT INTO audit(id,tenant_id,actor_id,action,metadata) VALUES($1,$2,$3,$4,$5)',
    [id(),a.active_tenant_id,a.user_id,'team.invited',JSON.stringify({userId:r.rows[0].id,role:data.role})]);
   await c.query('COMMIT');
   return json(res,201,r.rows[0]);
  }catch(error){await c.query('ROLLBACK').catch(()=>{});throw error;}finally{c.release();}
 }
 if(method==='GET'&&pathname==='/api/ops/tenant-integrity'){
  requirePermission(a,'audit.read');
  const record=await query(
   "SELECT "+
   "(SELECT count(*)::int FROM conversations c LEFT JOIN channels ch ON ch.id=c.channel_id "+
   " WHERE c.tenant_id=$1 AND (ch.id IS NULL OR ch.tenant_id IS DISTINCT FROM c.tenant_id)) AS channel_links,"+
   "(SELECT count(*)::int FROM messages m LEFT JOIN conversations c ON c.id=m.conversation_id "+
   " WHERE m.tenant_id=$1 AND (c.id IS NULL OR c.tenant_id IS DISTINCT FROM m.tenant_id)) AS message_links,"+
   "(SELECT count(*)::int FROM product_variants v LEFT JOIN products p ON p.id=v.product_id "+
   " WHERE v.tenant_id=$1 AND (p.id IS NULL OR p.tenant_id IS DISTINCT FROM v.tenant_id)) AS variant_links,"+
   "(SELECT count(*)::int FROM product_media pm LEFT JOIN products p ON p.id=pm.product_id "+
   " WHERE pm.tenant_id=$1 AND (p.id IS NULL OR p.tenant_id IS DISTINCT FROM pm.tenant_id)) AS media_links,"+
   "(SELECT count(*)::int FROM sessions s JOIN users u ON u.id=s.user_id "+
   " WHERE s.active_tenant_id=$1 AND u.platform_owner=false AND u.tenant_id<>s.active_tenant_id) AS foreign_sessions",
   [a.active_tenant_id]);
  const counts=record.rows[0],total=Object.values(counts).reduce((n,v)=>n+Number(v||0),0);
  return json(res,200,{checkedAt:new Date().toISOString(),tenantId:a.active_tenant_id,
   mismatches:counts,totalMismatches:total,preflightClean:total===0,
   note:'Contagens das relações existentes. Restrições novas não foram validadas retroativamente.'});
 }
 if(method==='GET'&&pathname==='/api/ops/audit'){
  requirePermission(a,'audit.read');
  const u=new URL(req.url,'http://localhost');
  const rawLimit=u.searchParams.get('limit')||'40',limit=Number(rawLimit);
  if(!Number.isInteger(limit)||limit<1||limit>100)throw fail(422,'Limite de auditoria inválido.');
  const before=decodeHistoryCursor(u.searchParams.get('before'));
  const rows=await query(
   "SELECT a.id,a.action,a.metadata,a.created_at,a.created_at::text AS cursor_created_at,CASE WHEN u.tenant_id=a.tenant_id THEN u.name ELSE 'Administração Consecom' END AS actor "+
   "FROM audit a LEFT JOIN users u ON u.id=a.actor_id "+
   "WHERE a.tenant_id=$1 AND ($2::timestamptz IS NULL OR a.created_at<$2::timestamptz OR ($4::uuid IS NOT NULL AND a.created_at=$2 AND a.id<$4)) "+
   "ORDER BY a.created_at DESC,a.id DESC LIMIT $3",
   [a.active_tenant_id,before.time,limit+1,before.id]);
  const events=rows.rows.slice(0,limit),hasMore=rows.rows.length>limit;
  return json(res,200,{events,limit,hasMore,nextCursor:hasMore?encodeHistoryCursor(events.at(-1)):null});
 }
 if(method==='GET'&&pathname==='/api/admin/cnpj'){
  needPlatform(a);
  if(!await limiter('auth','cnpj:'+a.user_id,600000,12))
   throw fail(429,'Muitas consultas CNPJ. Tente novamente.');
  const cnpj=normalizeCnpj(new URL(req.url,'http://local').searchParams.get('number'));
  if(!validCnpj(cnpj))throw fail(422,'Informe um CNPJ válido de 14 dígitos.');
  const previous=cnpjCache.get(cnpj);
  if(previous&&Date.now()-previous.at<900000)return json(res,200,previous.result);
  const result=await lookupCompany(cnpj);
  cnpjCache.set(cnpj,{result,at:Date.now()});
  if(cnpjCache.size>150)cnpjCache.clear();
  return json(res,200,result);
 }
 if(method==='GET'&&pathname==='/api/admin/monitor'){
  needPlatform(a);
  return json(res,200,await getMasterSaasMonitor(pool,a));
 }
 const masterMetaAds=pathname.match(/^\/api\/admin\/tenants\/([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})\/meta-ads\/(open|access)$/i);
 if(method==='GET'&&masterMetaAds){
  needPlatform(a);
  const tenantId=masterMetaAds[1];
  const result=await query("SELECT m.account_id FROM tenants t JOIN meta_official_account_selections m ON m.tenant_id=t.id "+
   "WHERE t.id=$1 AND COALESCE((t.features->>'meta_ads')::boolean,true)",[tenantId]);
  const account=result.rows[0]?.account_id?.match(/^act_([0-9]{4,20})$/);
  if(!account)throw fail(404,'Esta empresa não tem uma conta de anúncios Meta vinculada e disponível.');
  if(masterMetaAds[2]==='access'){
   if(!await limiter('sim','master-meta-access:'+a.user_id,60000,12))
    throw fail(429,'Aguarde antes de verificar outra conta Meta.');
   const home=(await query('SELECT status,features FROM tenants WHERE id=$1',[a.tenant_id])).rows[0];
   if(!home)throw fail(404,'Ambiente do gestor não encontrado.');
   let accounts;
   try{
    accounts=await officialAccounts(pool,{...a,active_tenant_id:a.tenant_id,
     tenant_status:home.status,features:parseTenantFeatures(home.features)},{fresh:true});
   }catch(error){
    if(error.status===409)return json(res,200,{status:'manager_connection_required'});
    throw error;
   }
   const found=accounts.accounts.some(item=>item.id===account[0]);
   return json(res,200,{status:found?'account_visible':accounts.hasMore?'list_partial':'account_not_visible'});
  }
  const destination=new URL('https://adsmanager.facebook.com/adsmanager/manage/campaigns');
  destination.searchParams.set('act',account[1]);
  await audit(a,'platform.meta_ads_opened',{targetTenantId:tenantId,accountId:account[0]});
  res.writeHead(303,{Location:destination.href,'Cache-Control':'no-store','Referrer-Policy':'no-referrer'});
  return res.end();
 }
 if(method==='GET'&&pathname==='/api/admin/tenants'){
  needPlatform(a);
  const r=await query("SELECT t.id,t.name,t.slug,t.plan,t.status,t.cnpj,t.legal_name,t.trade_name,t.features,t.created_at,t.trial_ends_at,t.tax_id_type,CASE WHEN COALESCE((t.features->>'meta_ads')::boolean,true) AND m.account_id ~ '^act_[0-9]{4,20}$' THEN m.account_id END AS meta_account_id,(SELECT count(*)::int FROM users u WHERE u.tenant_id=t.id) AS members FROM tenants t LEFT JOIN meta_official_account_selections m ON m.tenant_id=t.id ORDER BY t.created_at DESC");
  return json(res,200,r.rows);
 }
 const editMasterTenant=pathname.match(/^\/api\/admin\/tenants\/([a-f0-9-]{36})$/i);
 if(editMasterTenant&&method==='PATCH'){
  needPlatform(a);
  const {data}=await body(req,2500);
  if(!data||typeof data!=='object'||Object.keys(data).some(key=>!['name','plan'].includes(key))||
     !validText(data.name,120)||!['essencial','equipe','voz'].includes(data.plan))
   throw fail(422,'Informe um nome válido e um plano cadastral permitido.');
  const target=await query('SELECT id,name,plan FROM tenants WHERE id=$1',[editMasterTenant[1]]);
  if(!target.rowCount)throw fail(404,'Empresa não encontrada.');
  const name=data.name.trim(),plan=data.plan;
  const result=await query('UPDATE tenants SET name=$2,plan=$3 WHERE id=$1 RETURNING id,name,plan,status',
   [editMasterTenant[1],name,plan]);
  await audit(a,'platform.tenant_profile_updated',{
   targetTenantId:editMasterTenant[1],before:{name:target.rows[0].name,plan:target.rows[0].plan},
   after:{name,plan},billingChanged:false});
  return json(res,200,{...result.rows[0],billingChanged:false});
 }
 const tenantFeaturesRoute=pathname.match(/^\/api\/admin\/tenants\/([a-f0-9-]{36})\/features$/i);
 if(tenantFeaturesRoute&&method==='PUT'){
  needPlatform(a);
  const {data}=await body(req,3000);
  const features=validateTenantFeatures(data.features);
  const updated=await query("UPDATE tenants SET features=$2 WHERE id=$1 RETURNING id,features",
   [tenantFeaturesRoute[1],JSON.stringify(features)]);
  if(!updated.rowCount)throw fail(404,'Empresa não encontrada.');
  await audit(a,'platform.tenant_features.updated',{targetTenantId:tenantFeaturesRoute[1],features});
  return json(res,200,updated.rows[0]);
 }
 if(method==='POST'&&pathname==='/api/admin/tenants'){
  needPlatform(a);const {data}=await body(req);
  if(!validText(data.company,120)||!validText(data.ownerName,100)||!emailOk(data.ownerEmail)||!['essencial','equipe','voz'].includes(data.plan||'essencial'))throw fail(422,'Dados da empresa inválidos.');
  const rawTaxId=String(data.cnpj||data.cpf||'').trim();
  const companyTaxIdType=rawTaxId?taxIdTypeOf(rawTaxId):null;
  const companyCnpj=rawTaxId&&companyTaxIdType==='cnpj'?normalizeCnpj(rawTaxId):null;
  const companyVatId=rawTaxId?normalizeTaxId(rawTaxId):null;
  if(rawTaxId&&companyTaxIdType==='cnpj'&&!validCnpj(companyCnpj))throw fail(422,'CNPJ inválido.');
  if(rawTaxId&&companyTaxIdType==='cpf'&&!validCpf(companyVatId))throw fail(422,'CPF inválido.');
  if(rawTaxId&&!companyTaxIdType)throw fail(422,'Informe um CNPJ de 14 ou um CPF de 11 dígitos.');
  const candidate=typeof data.companyProfile==='object'&&data.companyProfile&&!Array.isArray(data.companyProfile)?
   data.companyProfile:{};
  const addr=candidate.address&&typeof candidate.address==='object'&&!Array.isArray(candidate.address)?candidate.address:{};
  const features=validateTenantFeatures(data.features||{
   whatsapp:true,catalog:true,meta_ads:true,ai:true,team:true
  });
  const companyProfile={
   address:Object.fromEntries(['street','number','additional','neighborhood','city','state','postalCode']
    .map(key=>[key,trimmed(addr[key]||'',key==='street'?130:100)])),
   primaryActivity:trimmed(candidate.primaryActivity||'',150),
   status:trimmed(candidate.status||'',70),
   commercialPhone:trimmed(candidate.commercialPhone||data.companyPhone||'',30),
   commercialEmail:trimmed(candidate.commercialEmail||data.companyEmail||'',150)
  };
  const legalName=trimmed(data.legalName||'',200),tradeName=trimmed(data.tradeName||'',200);
  const raw=String(data.ownerPhone||'').trim(),phone=raw?normalizeLoginPhone(raw):null;
  if(raw&&!phone)throw fail(422,'Número do responsável inválido. Informe o DDD.');
  const hash=await hashPassword(data.ownerPassword),tenant=id(),user=id(),client=await pool.connect();
  let trialGranted=false,trialEndsAt=null;
  try{
   await client.query('BEGIN');
   await client.query("INSERT INTO tenants(id,name,slug,plan,status,cnpj,legal_name,trade_name,company_profile,features,tax_id,tax_id_type) VALUES($1,$2,$3,$4,'trial',$5,$6,$7,$8,$9,$10,$11)",[tenant,data.company.trim(),slugify(data.company)+'-'+tenant.slice(0,6),data.plan||'essencial',companyCnpj,legalName,tradeName,JSON.stringify(companyProfile),JSON.stringify(features),companyVatId,companyTaxIdType]);
   const claim=await claimTrial(client,tenant,{taxId:companyVatId,phone,email:data.ownerEmail});
   trialGranted=claim.granted;
   trialEndsAt=claim.granted?trialEndFrom():new Date();
   await client.query('UPDATE tenants SET trial_ends_at=$2 WHERE id=$1',[tenant,trialEndsAt]);
   await client.query('INSERT INTO users(id,tenant_id,email,phone,name,password_hash,role) VALUES($1,$2,$3,$4,$5,$6,$7)',[user,tenant,data.ownerEmail.trim().toLowerCase(),phone,data.ownerName.trim(),hash,'owner']);
   await client.query('INSERT INTO agents(tenant_id) VALUES($1)',[tenant]);
   await client.query('COMMIT');
  }catch(e){await client.query('ROLLBACK');throw e;}finally{client.release();}
  await audit(a,'tenant.created',{tenantId:tenant,trialGranted});
  return json(res,201,{id:tenant,trial:{granted:trialGranted,endsAt:trialEndsAt.toISOString(),
   days:trialGranted?7:0}});
 }
 if(method==='POST'&&pathname==='/api/admin/switch'){
  needPlatform(a);const {data}=await body(req);
  const result=await query('SELECT id FROM tenants WHERE id=$1',[data.tenantId]);
  if(!result.rowCount)throw fail(404,'Empresa não encontrada.');
  const c=await pool.connect();
  try{
   await c.query('BEGIN');
   await c.query('UPDATE sessions SET active_tenant_id=$2 WHERE token_hash=$1',[a.token_hash,data.tenantId]);
   await c.query('INSERT INTO audit(id,tenant_id,actor_id,action,metadata) VALUES($1,$2,$3,$4,$5)',[
    id(),a.active_tenant_id,a.user_id,'platform.tenant_switched',JSON.stringify({targetTenantId:data.tenantId})]);
   await c.query('COMMIT');
  }catch(error){await c.query('ROLLBACK').catch(()=>{});throw error;}finally{c.release();}
  return json(res,200,{ok:true});
 }
 throw fail(404,'Rota não encontrada.');
}
function needPlatform(a){if(!a.platform_owner)throw fail(403,'Somente a administração da Consecom pode acessar.');}
function needRole(a,allowed){if(!allowed.includes(a.role)&&!(a.role==='manager'&&allowed.includes('admin'))&&!a.platform_owner)throw fail(403,'Você não tem permissão para esta ação.');}
async function receiveWhatsApp(req,res){
 if(!process.env.META_APP_SECRET)throw fail(503,'Webhook ainda não configurado.');
 const {raw,data}=await body(req,500000);
 const signature=String(req.headers['x-hub-signature-256']||'');
 const expected='sha256='+createHmac('sha256',process.env.META_APP_SECRET).update(raw).digest('hex');
 if(!secureEqual(signature,expected))throw fail(403,'Assinatura inválida.');
 if(data.object!=='whatsapp_business_account')return json(res,200,{ok:true});
 const items=whatsappWebhookItems(data);
 const newSales=[];
 for(const item of items.slice(0,50)){
  const ch=await query('SELECT id,tenant_id FROM channels WHERE external_phone_id=$1',[item.external]);
  if(!ch.rowCount)continue;
  const {id:channelId,tenant_id:tenantId}=ch.rows[0];
  const c=await pool.connect();
  let sale=null;
  try{
   await c.query('BEGIN');
   const conv=await c.query("INSERT INTO conversations(id,tenant_id,channel_id,customer_name,customer_phone) VALUES($1,$2,$3,$4,$5) ON CONFLICT(tenant_id,channel_id,customer_phone) DO UPDATE SET last_message_at=now(),customer_name=CASE WHEN conversations.customer_name='' THEN EXCLUDED.customer_name ELSE conversations.customer_name END RETURNING id",[id(),tenantId,channelId,item.name,item.from]);
   if(item.body!==null)
    await c.query("INSERT INTO messages(id,tenant_id,conversation_id,direction,body,provider_id) VALUES($1,$2,$3,'inbound',$4,$5) ON CONFLICT(tenant_id,provider_id) DO NOTHING",[id(),tenantId,conv.rows[0].id,item.body,item.messageId]);
   if(item.referral)
    await saveCtwaAttribution(c,{tenantId,channelId,conversationId:conv.rows[0].id,
     inboundMessageId:item.messageId,wabaId:item.wabaId,referral:item.referral,occurredAt:item.occurredAt});
   // Campaign leads only: an owner whose agent is enabled and scoped to campaign
   // traffic gets this conversation handed to the AI the moment it arrives from
   // an ad referral. Organic arrivals stay with a human. The AI worker still
   // rechecks ownership before sending anything.
   if(item.referral)
    await c.query("INSERT INTO conversation_ui_state(tenant_id,conversation_id,handling_mode,ai_activated_at,updated_at) "+
     "SELECT $1,$2,'ai_assist',now(),now() FROM agents ag JOIN tenants t ON t.id=ag.tenant_id "+
     "WHERE ag.tenant_id=$1 AND ag.enabled=true AND ag.campaign_leads_only=true "+
     "AND t.status<>'paused' AND COALESCE((t.features->>'ai')::boolean,true)=true "+
     "AND COALESCE((t.features->>'whatsapp')::boolean,true)=true "+
     "ON CONFLICT(tenant_id,conversation_id) DO UPDATE SET handling_mode='ai_assist',"+
     "ai_activated_at=COALESCE(conversation_ui_state.ai_activated_at,now()),updated_at=now() "+
     "WHERE conversation_ui_state.handling_mode='human'",
     [tenantId,conv.rows[0].id]);
   const evidence=detectSaleCandidate({body:item.body,caption:item.caption,
    fileName:item.fileName,mediaType:item.mediaType});
   if(evidence){
    const recorded=await recordSaleCandidate(c,{tenantId,conversationId:conv.rows[0].id,
     inboundMessageId:item.messageId,occurredAt:item.occurredAt,evidence});
    if(recorded.created)sale=recorded.sale;
   }
   await c.query('COMMIT');
  }catch(err){await c.query('ROLLBACK');console.error('webhook persistence failed',err?.code||'db error');throw err;}finally{c.release();}
  if(sale)newSales.push({tenantId,sale,customerName:item.name,customerPhone:item.from});
 }
 for(const entry of newSales){
  try{
   await notifySaleQuestion(pool,entry.tenantId,
    {...entry.sale,customerName:entry.customerName,customerPhone:entry.customerPhone});
  }catch(err){
   console.warn('[socio-sales]',String(err?.code||err?.status||'NOTIFY_ERROR').slice(0,40));
  }
 }
 return json(res,200,{ok:true});
}
async function main(){
 const schema=await readFile(new URL('./schema.sql',import.meta.url),'utf8');
 if(dbSchema==='socio_app'){
  // Private Supabase runtime is migrated by the ordered ledger, never by
  // running Railway's public DDL against a remotely managed Postgres project.
  const client=await pool.connect();
  try{
   await client.query('SET search_path TO socio_app,pg_catalog');
   const result=await applyPendingMigrations(client,{schema:'socio_app'});
   if(result.applied.length)
    console.info('[socio-migrate]',JSON.stringify({applied:result.applied}));
  }finally{client.release();}
  const expected=MIGRATION_TABLES;
  const check=await query(
   "SELECT table_name FROM information_schema.tables WHERE table_schema='socio_app' AND table_name=ANY($1::text[])",
   [expected]);
  const names=new Set(check.rows.map(x=>x.table_name));
  if(expected.some(name=>!names.has(name)))throw new Error('Private Supabase schema is incomplete');
  const readiness=await schemaHealth();
  if(!readiness.ok)throw new Error('Private Supabase schema is not ready: '+readiness.error);
 }else await query(schema);
 // Google Ads is hidden in the UI. Never revoke credentials during startup.
 // Storage probe checks the real private S3 endpoint without touching customer files.
 if(mediaConfigured())void checkMediaStorage()
  .then(x=>console.info('[socio product media]',JSON.stringify(x)))
  .catch(()=>console.warn('[socio product media]',JSON.stringify({configured:true,reachable:false})));
 // Asynchronous gateway auth/scope probe; logs only boolean readiness.
 // Never log session ids, telephone numbers, raw responses or secrets.
 if(gatewayConfigured()){
  void gatewayRead('/api/sessions',{timeoutMs:7000})
   .then(result=>console.info('[socio gateway private]',JSON.stringify({reachable:true,authorized:true,
     sessions:Array.isArray(result.data)?result.data.length:0})))
   .catch(error=>console.warn('[socio gateway private]',JSON.stringify({reachable:false,
     code:Number(error?.status||503)})));
  // At startup verify the tenant-bound phone, not merely that a gateway session exists.
  // No session ids, numbers, messages or user identities are logged.
  void auditLiveWhatsAppBindings(pool,{limit:5})
   .then(summary=>console.info('[socio wa live binding]',JSON.stringify(summary)))
   .catch(error=>console.warn('[socio wa live binding]',JSON.stringify({
    readOnly:true,errorCode:String(error?.code||'READ_FAILED').slice(0,30)})));
 }
 // Expired windows are useless; drop them so the table stays proportional to
 // recent traffic instead of growing forever.
 const rateLimitCleanup=setInterval(()=>{
  void query("DELETE FROM rate_limits WHERE window_start<now()-interval '2 days'").catch(()=>{});
 },600000);
 rateLimitCleanup.unref();
 // Refresh only wallets that the owner explicitly connected and observed.
 let metaBillingBusy=false;
 const metaBillingWorker=setInterval(async()=>{
  if(metaBillingBusy||workersBlocked()||process.env.SOCIO_META_BILLING_MONITOR_ENABLED==='false')return;
  metaBillingBusy=true;
  try{await monitorMetaBilling(pool,metaBrowser);}
  catch{console.warn('[socio-meta-wallet] refresh unavailable');}
  finally{metaBillingBusy=false;}
 },60000);
 metaBillingWorker.unref();
 // Continuously import only the text available in authorized WhatsApp chats.
 // This worker NEVER sends; it detects newly arrived messages for the inbox.
 let liveSyncBusy=false;
 const liveSyncWorker=setInterval(async()=>{
  if(liveSyncBusy||workersBlocked()||!gatewayConfigured()||process.env.SOCIO_LIVE_SYNC_ENABLED==='false')return;
  liveSyncBusy=true;
  try{await processLiveInboxSync(pool);}
  catch(e){console.warn('[socio-inbox-sync]',String(e?.code||'SYNC_ERROR').slice(0,40));}
  finally{liveSyncBusy=false;}
 },16000);
 liveSyncWorker.unref();
 // Owner-only WA-AKG command bridge. Requires explicit opt-in, verified sender,
 // connected private chat and authorized outbound. Never processes group/customer commands.
 let ownerSkillBusy=false;
 const ownerSkillsWorker=setInterval(async()=>{
  if(ownerSkillBusy||workersBlocked()||process.env.SOCIO_OWNER_COMMANDS_ENABLED!=='true')return;
  ownerSkillBusy=true;
  try{await processOwnerSkillInbox(pool);}
  catch(error){console.warn('[socio-owner-skills]',String(error?.code||'SKILL_ERROR').slice(0,40));}
  finally{ownerSkillBusy=false;}
 },19000);
 ownerSkillsWorker.unref();
 // WA-AKG photo/audio owner bridge: separate explicit opt-in, never processes groups.
 // Only content from a verified, currently connected private owner conversation.
 // Voice can prepare requests but cannot authorize Meta spending or activation.
 let ownerMediaBusy=false;
 const ownerMediaWorker=setInterval(async()=>{
  if(ownerMediaBusy||workersBlocked()||process.env.SOCIO_OWNER_COMMANDS_ENABLED!=='true'||
   process.env.SOCIO_OWNER_MEDIA_ENABLED!=='true')return;
  ownerMediaBusy=true;
  try{await processOwnerSkillMedia(pool);}
  catch(error){console.warn('[socio-owner-media]',String(error?.code||'MEDIA_ERROR').slice(0,40));}
  finally{ownerMediaBusy=false;}
 },23000);
 ownerMediaWorker.unref();
 // Owner group channel ("Meu Sócio"): one group per connected number, created
 // by the connected session. Explicit opt-in; only that group is read. Every
 // campaign is created PAUSED and only after the owner confirms inside it.
 let ownerChannelBusy=false,ownerChannelProvisionAt=0,ownerChannelLastError=0;
 const ownerChannelWorker=setInterval(async()=>{
  if(ownerChannelBusy||workersBlocked()||!gatewayConfigured()||
   process.env.SOCIO_OWNER_CHANNEL_ENABLED!=='true')return;
  ownerChannelBusy=true;
  try{
   if(Date.now()>=ownerChannelProvisionAt){
    ownerChannelProvisionAt=Date.now()+60000;
    await provisionOwnerGroups(pool);
   }
   await pollOwnerGroups(pool);
   if(outboundEnabled())await processOwnerCommands(pool);
  }catch(error){
   if(Date.now()-ownerChannelLastError>30000){
    console.warn('[socio-owner-channel]',String(error?.code||error?.status||'CHANNEL_ERROR').slice(0,40));
    ownerChannelLastError=Date.now();
   }
  }finally{ownerChannelBusy=false;}
 },8000);
 ownerChannelWorker.unref();
 // Autonomous traffic manager: Sócio reviews each account at most once every
 // six hours and asks the owner before every change. The review ledger is the
 // gate, so a restart never doubles a round. Opt-in.
 const TRAFFIC_REVIEW_HOURS=6;
 let trafficBusy=false;
 const trafficWorker=setInterval(async()=>{
  if(trafficBusy||workersBlocked()||process.env.SOCIO_TRAFFIC_AUTOPILOT_ENABLED!=='true')return;
  trafficBusy=true;
  try{
   const tenants=await pool.query(
    "SELECT g.tenant_id,s.account_id FROM socio_owner_groups g "+
    "JOIN meta_official_account_selections s ON s.tenant_id=g.tenant_id "+
    "WHERE g.status='active' AND COALESCE(g.autopilot_enabled,true) "+
    "ORDER BY g.created_at LIMIT 10");
   for(const row of tenants.rows){
    if(!/^act_[0-9]{4,30}$/.test(String(row.account_id||'')))continue;
    try{
     if(!await reviewIsDue(pool,row.tenant_id,row.account_id,{hours:TRAFFIC_REVIEW_HOURS}))continue;
     // A failed round waits 30 minutes instead of retrying every tick.
     const recentFailure=await pool.query(
      "SELECT 1 FROM socio_traffic_reviews WHERE tenant_id=$1 AND account_id=$2 "+
      "AND status='failed' AND created_at>now()-interval '30 minutes' LIMIT 1",
      [row.tenant_id,row.account_id]);
     if(recentFailure.rowCount)continue;
     const result=await runOwnerTrafficAutopilot(pool,row.tenant_id);
     await recordTrafficReview(pool,row.tenant_id,row.account_id,{
      status:'done',decisions:result.decisions?.length||0,pending:result.pending?.length||0,
      summary:{...result.summary||{},brain:result.diagnosis?.provider||null}});
    }catch(error){
     const code=String(error?.status||error?.code||'TRAFFIC_ERROR').slice(0,40);
     console.warn('[socio-traffic]',code);
     await recordTrafficReview(pool,row.tenant_id,row.account_id,{status:'failed',
      errorCode:code}).catch(()=>{});
    }
   }
  }catch(error){
   console.warn('[socio-traffic]',String(error?.code||'SCAN_ERROR').slice(0,40));
  }finally{trafficBusy=false;}
 },60000);
 trafficWorker.unref();

 // Attribution: only observed inbound prefilled codes. Never reads/writes campaigns or sends messages.
 let attributionBusy=false;
 const attributionWorker=setInterval(async()=>{
  if(attributionBusy||workersBlocked()||process.env.SOCIO_ATTRIBUTION_ENABLED!=='true')return;
  attributionBusy=true;
  try{await scanTrackingAttribution(pool);}
  catch(error){console.warn('[socio-attribution]',String(error?.code||'ATTRIBUTION_ERROR').slice(0,40));}
  finally{attributionBusy=false;}
 },17000);
 attributionWorker.unref();
 // Click-to-WhatsApp: reads the ad named in the referral and stores its campaign.
 // Read-only on Meta; a tenant without an active grant is skipped, not failed.
 let ctwaResolveBusy=false;
 const ctwaResolveWorker=setInterval(async()=>{
  if(ctwaResolveBusy||workersBlocked())return;
  ctwaResolveBusy=true;
  try{await resolvePendingCtwaAds(pool);}
  catch(error){console.warn('[socio-ctwa]',String(error?.code||'CTWA_ERROR').slice(0,40));}
  finally{ctwaResolveBusy=false;}
 },120000);
 ctwaResolveWorker.unref();
// Conversion feedback: sends confirmed click-to-WhatsApp arrivals back to Meta as
// LeadSubmitted so delivery can optimize for conversations. Default-off, and only
// reports what the referral already proves; it never implies a sale.
let ctwaEventBusy=false;
const ctwaEventWorker=setInterval(async()=>{
 if(ctwaEventBusy||workersBlocked())return;
 ctwaEventBusy=true;
 try{await sendPendingCtwaEvents(pool);}
 catch(error){console.warn('[socio-ctwa-events]',String(error?.code||'CTWA_EVENT_ERROR').slice(0,40));}
 finally{ctwaEventBusy=false;}
},120000);
ctwaEventWorker.unref();
// Confirmed sales: sends each one back to Meta as Purchase, attributed through the
// click id the lead arrived with. Only owner-confirmed revenue leaves the system.
let saleEventBusy=false;
const saleEventWorker=setInterval(async()=>{
 if(saleEventBusy||workersBlocked())return;
 saleEventBusy=true;
 try{await sendPendingSaleEvents(pool);}
 catch(error){console.warn('[socio-sales-events]',String(error?.code||'SALE_EVENT_ERROR').slice(0,40));}
 finally{saleEventBusy=false;}
},120000);
saleEventWorker.unref();
 // Official Meta reporting worker. Generates private, read-only snapshots.
 // It is opt-in and does not send WA-AKG messages or alter campaigns.
 let metaReportBusy=false;
 const metaReportsWorker=setInterval(async()=>{
  if(metaReportBusy||workersBlocked()||process.env.SOCIO_META_REPORTS_ENABLED!=='true')return;
  metaReportBusy=true;
  try{await processDueMetaReport(pool);}
  catch(error){console.warn('[socio-meta-report]',String(error?.code||'REPORT_ERROR').slice(0,40));}
  finally{metaReportBusy=false;}
 },60000);
 metaReportsWorker.unref();
 // At 20:00 America/Sao_Paulo every active "Meu Sócio" group receives one
 // deterministic daily summary. Receipts make an ambiguous gateway response
 // terminal, so the worker cannot duplicate a report.
 let dailyOwnerReportBusy=false;
 const dailyOwnerReportWorker=setInterval(async()=>{
  if(dailyOwnerReportBusy||workersBlocked()||process.env.SOCIO_DAILY_OWNER_REPORTS_ENABLED!=='true')return;
  dailyOwnerReportBusy=true;
  try{
   // Drain all due groups gradually. Each call claims at most one receipt.
   for(let i=0;i<20;i++){
    const result=await processDueDailyOwnerReport(pool);
    if(!result.processed)break;
   }
  }catch(error){console.warn('[socio-daily-owner-report]',String(error?.code||'REPORT_ERROR').slice(0,40));}
  finally{dailyOwnerReportBusy=false;}
 },60000);
 dailyOwnerReportWorker.unref();
 // Physically purge expired derived topic summaries on startup and hourly,
 // even if the feature was disabled after previously storing a memory.
 // Underlying customer messages are never deleted by this worker.
 const purgeConversationTopics=async()=>{
  if(workersBlocked())return;
  try{await purgeExpiredConversationMemories(pool);}
  catch(error){console.warn('[socio-ai-memory-purge]',String(error?.code||'PURGE_ERROR').slice(0,35));}
 };
 void purgeConversationTopics();
 const memoryPurgeWorker=setInterval(purgeConversationTopics,3600000);
 memoryPurgeWorker.unref();
 // Delivered ad videos are deleted from the private bucket after the retention
 // window; the Meta account keeps the copy used by the ad. Log only counts.
 let adVideoPurgeBusy=false;
 const purgeAdVideos=async()=>{
  if(adVideoPurgeBusy||workersBlocked())return;
  adVideoPurgeBusy=true;
  try{
   const result=await purgeDeliveredAdVideos(pool);
   if(result.expired||result.failed)
    console.info('[socio-ads-media-purge]',JSON.stringify({expired:result.expired,failed:result.failed}));
  }catch(error){
   console.warn('[socio-ads-media-purge]',String(error?.code||error?.status||'PURGE_ERROR').slice(0,35));
  }finally{adVideoPurgeBusy=false;}
 };
 void purgeAdVideos();
 const adVideoPurgeWorker=setInterval(purgeAdVideos,6*3600000);
 adVideoPurgeWorker.unref();
 // AI only attempts replies if explicitly enabled, agent enabled and each
 // conversation handed over. Claims are durable to avoid duplicate messages.
 let replyBusy=false;
 const replyBackoff=createWorkerBackoff({baseMs:10000,maxMs:120000});
 const aiReplyWorker=setInterval(async()=>{
  if(replyBusy||workersBlocked()||!replyBackoff.canRun())return;
  replyBusy=true;
  try{await recoverInterruptedOutbox(pool);await reconcileConfirmedOutbox(pool);await recoverInterruptedAiReplies(pool);await processNextAiReply(pool);replyBackoff.recovered();}
  catch(error){
   const pause=replyBackoff.failed();
   console.warn('[socio-ai-reply]',JSON.stringify({code:String(error?.code||'REPLY_ERROR').slice(0,40),
    retrySeconds:pause.delayMs/1000}));
  }finally{replyBusy=false;}
 },6000);
 aiReplyWorker.unref();
 // Supervised training is never sent to clients without approval.
 let autoBusy=false;
 const autoBackoff=createWorkerBackoff({baseMs:15000,maxMs:300000});
 const autoWorker=setInterval(async()=>{
  if(autoBusy||workersBlocked()||!autoBackoff.canRun())return;
  autoBusy=true;
  try{await processNextAutoTraining(pool);autoBackoff.recovered();}
  catch(error){
   const pause=autoBackoff.failed();
   // Codes and counts only, never messages, numbers or SQL.
   console.warn('[socio-auto-training]',JSON.stringify({
    code:String(error?.code||'WORKER_ERROR').slice(0,48),
    retrySeconds:pause.delayMs/1000,poolTotal:pool.totalCount,poolWaiting:pool.waitingCount}));
  }finally{autoBusy=false;}
 },2400);
 autoWorker.unref();
 // Row locks serialize these jobs across replicas; backoff prevents hot failures.
 let waBusy=false,waLastError=0;
 const waBackoff=createWorkerBackoff({baseMs:10000,maxMs:120000});
 const waWorker=setInterval(async()=>{
  if(waBusy||workersBlocked()||!gatewayConfigured()||!waBackoff.canRun())return;
  waBusy=true;
  try{await processNextWaakgScan(pool);waBackoff.recovered();}
  catch(error){
   const pause=waBackoff.failed();
   if(Date.now()-waLastError>30000){
    console.warn('[socio-waakg-worker]',JSON.stringify({
     code:String(error?.code||'WORKER_ERROR').slice(0,48),retrySeconds:pause.delayMs/1000}));
    waLastError=Date.now();
   }
  }finally{waBusy=false;}
 },2200);
 waWorker.unref();
 let workerBusy=false,lastWorkerError=0;
 const trainingBackoff=createWorkerBackoff({baseMs:10000,maxMs:120000});
 const worker=setInterval(async()=>{
  if(workerBusy||workersBlocked()||!trainingBackoff.canRun())return;
  workerBusy=true;
  try{await processNextAnalysisJob(pool);trainingBackoff.recovered();}
  catch(error){
   const pause=trainingBackoff.failed();
   if(Date.now()-lastWorkerError>30000){
    console.warn('[socio-training-worker]',JSON.stringify({
     code:String(error?.code||'WORKER_ERROR').slice(0,48),retrySeconds:pause.delayMs/1000}));
    lastWorkerError=Date.now();
   }
  }finally{workerBusy=false;}
 },750);
 worker.unref();
 const server=http.createServer((req,res)=>{
  // A client that hangs up mid-request is normal (tab closed, network blip).
  // These socket errors are not application failures: swallowing them here
  // keeps one dropped connection from restarting the whole service.
  const quiet=error=>{
   const code=error?.code;
   if(['ECONNRESET','EPIPE','ECONNABORTED','ERR_STREAM_DESTROYED'].includes(code))return true;
   return res.writableEnded||res.destroyed;
  };
  req.on('error',error=>{if(!quiet(error))console.error('request stream failed',error?.code||error?.message);});
  res.on('error',error=>{if(!quiet(error))console.error('response stream failed',error?.code||error?.message);});
  Promise.resolve(handle(req,res)).catch(e=>{
  const code=e.code;
  if(code==='23505')return json(res,409,{error:'Este e-mail, telefone ou identificador já está cadastrado.'});
  if(code==='23503')return json(res,409,{error:'Existe um registro vinculado que impede a alteração.'});
  if(!e.status)console.error('request failed',e?.message||e);
  if(res.writableEnded||res.destroyed)return;
  if(!res.headersSent)json(res,e.status||500,{error:safeDetail(e)});
  else res.end();
  });
 });
 // Malformed HTTP from a client must not crash the process either.
 server.on('clientError',(error,socket)=>{
  if(socket&&socket.writable)socket.end('HTTP/1.1 400 Bad Request\r\n\r\n');
 });
 server.listen(PORT,'0.0.0.0',()=>{
  console.log('Socio listening on '+PORT);
  // Warm only generic public voice acknowledgements, never tenant/customer data.
  // Fire-and-forget after listening; readiness is not blocked by external TTS.
  if(process.env.NODE_ENV!=='test'){
   const warming=setTimeout(()=>{void prewarmThalitaAcknowledgements().catch(()=>{});},1500);
   warming.unref();
  }
  // Explicit one-time, source+destination+Meta-account scoped pilot. Not a
  // recurring worker and never a campaign activation. The DB receipt prevents
  // duplicate uploads across restarts or simultaneous service replicas.
  if(process.env.SOCIO_WA_VIDEO_PILOT_ONCE==='true'&&process.env.NODE_ENV!=='test'){
   const oneTime=setTimeout(()=>{
    if(workersBlocked())return;
    void runVideoPilotOnce(pool).then(result=>{
     console.info('[socio-wa-meta-video-pilot]',JSON.stringify(result));
    }).catch(error=>{
     console.warn('[socio-wa-meta-video-pilot]',JSON.stringify({
      reason:'UNEXPECTED_ERROR',code:String(error?.status||'UNEXPECTED').slice(0,16)
     }));
    });
   },10000);
   oneTime.unref();
  }
 });
 // One controlled shutdown path for signals and for fatal errors: stop
 // accepting traffic, close helpers and the pool, and force-exit if a hung
 // connection keeps the process alive.
 let shuttingDown=false;
 function shutdown(reason,code=0){
  if(shuttingDown)return;
  shuttingDown=true;
  console.warn('[socio] shutdown',reason);
  const force=setTimeout(()=>process.exit(code||1),10000);
  force.unref();
  server.close(()=>{
   Promise.allSettled([metaBrowser.close(),flowImages.close()])
    .then(()=>pool.end()).then(()=>process.exit(code)).catch(()=>process.exit(code||1));
  });
 }
 process.on('SIGTERM',()=>shutdown('SIGTERM'));
 process.on('SIGINT',()=>shutdown('SIGINT'));
 process.on('uncaughtException',error=>{
  console.error('[socio] uncaught exception',String(error?.stack||error).slice(0,600));
  shutdown('uncaughtException',1);
 });
 process.on('unhandledRejection',error=>{
  console.error('[socio] unhandled rejection',String(error?.stack||error).slice(0,600));
  shutdown('unhandledRejection',1);
 });
}
main().catch(e=>{console.error('startup failed',e.message);process.exit(1);});
