import { chromium } from 'playwright';
const BASE='https://datumos-kb88gg1e9-datumcentral-bots-projects.vercel.app';
const BYPASS='HPmsW1S9CkVcJwKqhiFvbGMnEBAp820f';
const DOC='678b1562cfbcaaeb356927bbab32fdc9';
const QA='6c9e00bf4975ec2c08dbdd90f732f7aa';
const DELIV='b72414952ae60ceb538535215c266be3';
const R=[{n:'DIRECTOR',e:'director@datumbim.com',p:'Asadasad12345*'},{n:'MEMBER',e:'ahmed@datum-bim.com',p:'DatumMember2026!'},{n:'CLIENT',e:'khalid@bagc.ae',p:'DatumClient2026!'}];
async function login(p,r){await p.goto(`${BASE}/login`,{waitUntil:'domcontentloaded'});await p.waitForTimeout(5000);await p.locator('input[type="email"]').first().fill(r.e);await p.waitForTimeout(300);await p.locator('input[type="password"]').first().fill(r.p);await p.waitForTimeout(300);await p.locator('button:has-text("INITIATE SESSION")').click();await p.waitForTimeout(10000);return !p.url().includes('/login')}
const call=(p,url,method,body)=>p.evaluate(async({url,method,body})=>{const o={method,headers:{'Content-Type':'application/json'}};if(body)o.body=JSON.stringify(body);const r=await fetch(url,o);const ct=r.headers.get('content-type')||'';let b='';if(ct.includes('json'))b=(await r.text()).substring(0,140);return{status:r.status,body:b}},{url,method,body});
(async()=>{
  const b=await chromium.launch({headless:true,args:['--disable-blink-features=AutomationControlled'],ignoreDefaultArgs:['--enable-automation']});
  const S={};
  for(const r of R){const p=await(await b.newContext({viewport:{width:1280,height:800}})).newPage();p.setDefaultTimeout(60000);await p.addInitScript(()=>{Object.defineProperty(navigator,'webdriver',{get:()=>undefined})});await p.setExtraHTTPHeaders({'x-vercel-protection-bypass':BYPASS});if(await login(p,r))S[r.n]=p}
  const log=(l,x)=>console.log(`${l.padEnd(38)} ${x.status} ${(x.body||'').replace(/\s+/g,' ').substring(0,90)}`);

  console.log('=== DOCUMENTS ===');
  log('DIR WIP->SHARED', await call(S.DIRECTOR,'/api/hurl/documents','PATCH',{id:DOC,action:'WIP'}));
  log('DIR SHARED->PUBLISHED', await call(S.DIRECTOR,'/api/hurl/documents','PATCH',{id:DOC,action:'PUBLISHED'}));
  log('MEMBER archive (allowed)', await call(S.MEMBER,'/api/hurl/documents','PATCH',{id:DOC,action:'ARCHIVED'}));
  log('CLIENT modify (denied)', await call(S.CLIENT,'/api/hurl/documents','PATCH',{id:DOC,action:'WIP'}));

  console.log('\n=== QA ===');
  log('DIR PASS no evidence (400)', await call(S.DIRECTOR,'/api/hurl/qa-workflow','PATCH',{id:QA,status:'PENDING'}));
  log('DIR PASS with evidence', await call(S.DIRECTOR,'/api/hurl/qa-workflow','PATCH',{id:QA,status:'PASS',notes:'B24 isolated evidence'}));
  log('MEMBER approve (denied)', await call(S.MEMBER,'/api/hurl/qa-workflow','PATCH',{id:QA,status:'PASS',notes:'x'}));

  console.log('\n=== HANDOVER ===');
  log('DIR READY_FOR_INTERNAL_REVIEW', await call(S.DIRECTOR,'/api/hurl/handover-accept','PATCH',{id:DELIV,action:'READY_FOR_INTERNAL_REVIEW'}));
  log('DIR INTERNAL_ACCEPTED', await call(S.DIRECTOR,'/api/hurl/handover-accept','PATCH',{id:DELIV,action:'INTERNAL_ACCEPTED'}));
  log('DIR SUBMITTED_TO_CLIENT', await call(S.DIRECTOR,'/api/hurl/handover-accept','PATCH',{id:DELIV,action:'SUBMITTED_TO_CLIENT'}));
  log('DIR client-accept (denied)', await call(S.DIRECTOR,'/api/hurl/handover-accept','PATCH',{id:DELIV,action:'CLIENT_ACCEPTED',evidence:'x'}));
  log('CLIENT accept no evidence (400)', await call(S.CLIENT,'/api/hurl/handover-accept','PATCH',{id:DELIV,action:'CLIENT_ACCEPTED'}));
  log('CLIENT accept with evidence', await call(S.CLIENT,'/api/hurl/handover-accept','PATCH',{id:DELIV,action:'CLIENT_ACCEPTED',evidence:'B24 isolated acceptance'}));
  await b.close();
})();