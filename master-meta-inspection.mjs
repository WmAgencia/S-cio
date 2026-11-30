// Read-only Master inspection. The target is resolved from the client's saved
// account, while authorization is always the manager's own agency grant.
// Never substitute the client's credential, change selected accounts or write
// to Meta. A direct account lookup works even outside /me/adaccounts page one.
import {officialGraph} from './meta-official.mjs';
import {openMarketingSecret} from './marketing-integrations.mjs';
import {parseTenantFeatures} from './tenant-features.mjs';
const fail=(status,message)=>Object.assign(new Error(message),{status});
const periods=new Set(['today','yesterday','last_7d','last_30d','this_month']);
const accountId=id=>typeof id==='string'&&/^act_\d{4,20}$/.test(id);
const uuid=id=>typeof id==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(id);
const label=v=>typeof v==='string'?v.slice(0,240):null;
const number=v=>v!==undefined&&v!==null&&v!==''&&Number.isFinite(Number(v))&&Number(v)>=0?Number(v):null;
const scalar=v=>typeof v==='string'||typeof v==='number'?number(v):null;
const denied=e=>[10,100,200,294].includes(e.metaCode);
export async function inspectMasterMetaAccount(pool,a,tenantId,{period='last_7d',after=null,accessOnly=false,env=process.env,request=fetch}={}){
 if(a?.platform_owner!==true)throw fail(403,'Somente o administrador master pode inspecionar contas de clientes.');
 if(!uuid(tenantId)||!periods.has(period)||after!==null&&(typeof after!=='string'||!after||after.length>2000))
  throw fail(422,'Consulta de inspeção inválida.');
 const target=(await pool.query(
  "SELECT t.id,t.name,m.account_id FROM tenants t JOIN meta_official_account_selections m ON m.tenant_id=t.id "+
  "WHERE t.id=$1 AND COALESCE((t.features->>'meta_ads')::boolean,true)",[tenantId])).rows[0];
 if(!target||!accountId(target.account_id))throw fail(404,'Esta empresa não tem uma conta Meta vinculada e disponível.');
 const home=(await pool.query('SELECT status,features FROM tenants WHERE id=$1',[a.tenant_id])).rows[0];
 if(!home||home.status==='paused'||parseTenantFeatures(home.features).meta_ads===false)
  return {status:'manager_connection_required'};
 const grant=(await pool.query('SELECT token_encrypted,scopes FROM meta_official_grants WHERE tenant_id=$1 AND user_id=$2 AND expires_at>now()',[a.tenant_id,a.user_id])).rows[0];
 if(!grant||!Array.isArray(grant.scopes)||!grant.scopes.includes('ads_read'))
  return {status:'manager_connection_required'};
 let clear;
 try{clear=JSON.parse(openMarketingSecret(grant.token_encrypted,env));}catch{throw fail(503,'Não foi possível abrir a autorização Meta do gestor. Reconecte sua conta.');}
 if(clear.tenant!==a.tenant_id||clear.user!==a.user_id||typeof clear.token!=='string'||!clear.token)
  throw fail(403,'Autorização Meta incompatível com o gestor.');
 const read=(edge,params)=>officialGraph('/'+target.account_id+edge,clear.token,{env,request,params});
 let data;
 try{data=await read('',{fields:'id,name,currency,account_status,timezone_name'});}
 catch(error){
  if(error.status===409)return {status:'manager_connection_required'};
  if(denied(error))return {status:'account_not_visible'};
  throw error;
 }
 if(data?.id!==target.account_id)throw fail(503,'A Meta não confirmou a conta solicitada.');
 if(accessOnly)return {status:'account_visible'};
 const account={id:target.account_id,name:label(data.name),currency:/^[A-Z]{3}$/.test(data.currency||'')?data.currency:null,
  status:scalar(data.account_status),timezone:label(data.timezone_name)};
 // Sections can fail independently; do not invent zeroes or present partial
 // campaign counts as account totals. Only an opaque cursor leaves the server.
 const [campaignResult,insightsResult]=await Promise.allSettled([
  read('/campaigns',{fields:'id,name,status,effective_status,objective,daily_budget,lifetime_budget',limit:50,...(after?{after}:{})}),
  read('/insights',{fields:'spend,impressions,reach,clicks,ctr,cpc,cpm,actions',level:'account',date_preset:period,limit:1})
 ]);
 const campaigns=campaignResult.status==='fulfilled'&&Array.isArray(campaignResult.value?.data)?campaignResult.value:null;
 const insights=insightsResult.status==='fulfilled'&&Array.isArray(insightsResult.value?.data)?insightsResult.value:null;
 const row=insights?.data[0]||null;
 const cursor=campaigns?.paging?.cursors?.after;
 const hasMore=Boolean(campaigns?.paging?.next);
 return {status:'account_visible',readOnly:true,tenantId:target.id,tenantName:label(target.name),account,period,checkedAt:new Date().toISOString(),
  campaigns:campaigns?campaigns.data.filter(x=>typeof x?.id==='string'&&/^\d{4,30}$/.test(x.id)).slice(0,50).map(x=>({
   id:x.id,name:label(x.name),status:label(x.status),effectiveStatus:label(x.effective_status),objective:label(x.objective),
   dailyBudgetMinor:scalar(x.daily_budget),lifetimeBudgetMinor:scalar(x.lifetime_budget)
  })):null,
  hasMore,nextCursor:hasMore&&typeof cursor==='string'&&cursor.length<=2000?cursor:null,
  metrics:row?{spend:scalar(row.spend),impressions:scalar(row.impressions),reach:scalar(row.reach),clicks:scalar(row.clicks),ctr:scalar(row.ctr),cpc:scalar(row.cpc),cpm:scalar(row.cpm)}:null,
  metricsStatus:insights?(row?'reported':'no_data'):'unavailable',
  campaignsStatus:campaigns?'reported':'unavailable'};
}
