import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectMasterMetaAccount} from '../master-meta-inspection.mjs';
import {sealMarketingSecret} from '../marketing-integrations.mjs';
const env={SOCIO_PUBLIC_URL:'https://socio.example',SOCIO_META_APP_SECRET:'fixture-only-secret',SOCIO_META_GRAPH_VERSION:'v26.0',CHANNEL_ENCRYPTION_KEY:'fixture-encryption-key-at-least-thirty-two-characters'};
const tenant='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',home='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',user='cccccccc-cccc-4ccc-8ccc-cccccccccccc';
const actor={platform_owner:true,tenant_id:home,user_id:user,active_tenant_id:home,role:'owner'};
function fixture({target=true,grant=true,wrong=false,scope=true,paused=false,accountError=null,sectionError=false,otherAccount=false}={}){
 const queries=[],calls=[];
 const pool={query:async(sql,args)=>{
  queries.push({sql,args});
  if(sql.includes('JOIN meta_official_account_selections')){
   assert.deepEqual(args,[tenant]);return {rows:target?[{id:tenant,name:'Cliente',account_id:'act_123456'}]:[]};
  }
  if(sql.includes('SELECT status,features FROM tenants')){assert.deepEqual(args,[home]);return {rows:[{status:paused?'paused':'active',features:{meta_ads:true}}]};}
  if(sql.includes('FROM meta_official_grants')){
   assert.deepEqual(args,[home,user]);return {rows:grant?[{scopes:scope?['ads_read']:[],token_encrypted:sealMarketingSecret(JSON.stringify({tenant:wrong?tenant:home,user,token:'manager-private-token'}),env)}]:[]};
  }
  throw Error('Unexpected SQL: '+sql);
 }};
 const request=async(url,options)=>{
  const u=new URL(url);calls.push({path:u.pathname,params:u.searchParams,method:options.method||'GET'});
  assert.equal(options.headers.Authorization,'Bearer manager-private-token');
  assert.equal(options.method||'GET','GET');assert.equal(u.origin,'https://graph.facebook.com');
  assert.ok(!u.searchParams.has('access_token'));assert.ok(u.searchParams.has('appsecret_proof'));
  assert.ok(u.pathname.startsWith('/v26.0/act_123456'));
  const ok=data=>({ok:true,json:async()=>data});
  const error=code=>({ok:false,json:async()=>({error:{code,message:'sensitive-provider-detail'}})});
  if(u.pathname.endsWith('/campaigns'))return sectionError?error(200):ok({data:[{id:'12345678',name:'Campanha cliente',effective_status:'ACTIVE',daily_budget:'600',access_token:'never-expose'}],paging:{next:'https://graph.facebook.com/?access_token=never-expose',cursors:{after:'opaque-cursor'}}});
  if(u.pathname.endsWith('/insights'))return ok({data:[{spend:'12.50',clicks:'10',impressions:'100',ctr:'10',reach:'80',cpc:'1.25'}]});
  if(accountError)return error(accountError);
  return ok({id:otherAccount?'act_999999':'act_123456',name:'Conta cliente',currency:'BRL',account_status:1,timezone_name:'America/Sao_Paulo',access_token:'never-expose'});
 };
 return {pool,request,queries,calls};
}
test('Master uses only its own grant, directly checks the client account and reads account metrics',async()=>{
 const f=fixture();
 const result=await inspectMasterMetaAccount(f.pool,actor,tenant,{env,request:f.request,period:'last_30d',after:'page-2'});
 assert.equal(result.status,'account_visible');assert.equal(result.account.id,'act_123456');
 assert.equal(result.tenantId,tenant);assert.equal(result.readOnly,true);assert.equal(result.metrics.spend,12.5);
 assert.equal(result.campaigns[0].dailyBudgetMinor,600);assert.equal(result.hasMore,true);assert.equal(result.nextCursor,'opaque-cursor');
 assert.equal(f.calls.length,3);assert.equal(f.calls.find(x=>x.path.endsWith('/campaigns')).params.get('after'),'page-2');
 assert.equal(f.calls.find(x=>x.path.endsWith('/insights')).params.get('date_preset'),'last_30d');
 assert.doesNotMatch(JSON.stringify(result),/manager-private-token|never-expose|appsecret_proof|graph.facebook.com/);
});
test('Master access-only confirmation reads the exact account, not the first page of /me/adaccounts',async()=>{
 const f=fixture();assert.deepEqual(await inspectMasterMetaAccount(f.pool,actor,tenant,{env,request:f.request,accessOnly:true}),{status:'account_visible'});
 assert.equal(f.calls.length,1);assert.equal(f.calls[0].path,'/v26.0/act_123456');
});
test('Non-master and invalid input never touch DB or Meta',async()=>{
 const f=fixture();await assert.rejects(inspectMasterMetaAccount(f.pool,{...actor,platform_owner:false},tenant,{env,request:f.request}),{status:403});
 await assert.rejects(inspectMasterMetaAccount(f.pool,actor,tenant,{env,request:f.request,period:'bad'}),{status:422});assert.equal(f.queries.length,0);assert.equal(f.calls.length,0);
});
test('Missing target, grant, scope or mismatched ciphertext never reaches Graph',async()=>{
 for(const opt of [{target:false},{grant:false},{wrong:true},{scope:false},{paused:true}]){
  const f=fixture(opt);const p=inspectMasterMetaAccount(f.pool,actor,tenant,{env,request:f.request});
  if(opt.target===false)await assert.rejects(p,{status:404});else if(opt.wrong)await assert.rejects(p,{status:403});else assert.deepEqual(await p,{status:'manager_connection_required'});
  assert.equal(f.calls.length,0);
 }
});
test('Expired or denied manager authorization is distinguished and a different account is rejected',async()=>{
 for(const [code,status] of [[190,'manager_connection_required'],[200,'account_not_visible']]){
  const f=fixture({accountError:code});assert.deepEqual(await inspectMasterMetaAccount(f.pool,actor,tenant,{env,request:f.request}),{status});
 }
 const f=fixture({otherAccount:true});await assert.rejects(inspectMasterMetaAccount(f.pool,actor,tenant,{env,request:f.request}),{status:503});assert.equal(f.calls.length,1);
});
test('Failed campaign section is unavailable, never a fabricated empty or zero result',async()=>{
 const f=fixture({sectionError:true});const r=await inspectMasterMetaAccount(f.pool,actor,tenant,{env,request:f.request});
 assert.equal(r.campaigns,null);assert.equal(r.campaignsStatus,'unavailable');assert.equal(r.metrics.spend,12.5);assert.equal(r.metricsStatus,'reported');
});
