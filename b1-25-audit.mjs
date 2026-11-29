import { chromium } from 'playwright';
const BASE='https://datumos-herw67ks6-datumcentral-bots-projects.vercel.app';
const BYPASS='HPmsW1S9CkVcJwKqhiFvbGMnEBAp820f';
const R=[{n:'DIRECTOR',e:'director@datumbim.com',p:'Asadasad12345*'},{n:'MEMBER',e:'ahmed@datum-bim.com',p:'DatumMember2026!'},{n:'CLIENT',e:'khalid@bagc.ae',p:'DatumClient2026!'}];
async function login(p,r){await p.goto(`${BASE}/login`,{waitUntil:'domcontentloaded'});await p.waitForTimeout(5000);await p.locator('input[type="email"]').first().fill(r.e);await p.waitForTimeout(300);await p.locator('input[type="password"]').first().fill(r.p);await p.waitForTimeout(300);await p.locator('button:has-text("INITIATE SESSION")').click();await p.waitForTimeout(10000);return !p.url().includes('/login')}
const call=(p,url,method,body)=>p.evaluate(async({url,method,body})=>{const o={method,headers:{'Content-Type':'application/json'}};if(body!==undefined)o.body=JSON.stringify(body);const r=await fetch(url,o);const ct=r.headers.get('content-type')||'';let b='';if(ct.includes('json'))b=(await r.text()).substring(0,120);return{status:r.status,ct:ct.substring(0,20),body:b}},{url,method,body});
(async()=>{
  const b=await chromium.launch({headless:true,args:['--disable-blink-features=AutomationControlled'],ignoreDefaultArgs:['--enable-automation']});
  const S={};
  for(const r of R){const p=await(await b.newContext({viewport:{width:1280,height:800}})).newPage();p.setDefaultTimeout(60000);await p.addInitScript(()=>{Object.defineProperty(navigator,'webdriver',{get:()=>undefined})});await p.setExtraHTTPHeaders({'x-vercel-protection-bypass':BYPASS});if(await login(p,r))S[r.n]=p}
  const log=(l,x)=>console.log(`${l.padEnd(40)} ${x.status} ${(x.body||'').replace(/\s+/g,' ').substring(0,70)}`);

  console.log('=== INPUT VALIDATION ===');
  log('documents PATCH empty body', await call(S.DIRECTOR,'/api/hurl/documents','PATCH',{}));
  log('documents PATCH bad id', await call(S.DIRECTOR,'/api/hurl/documents','PATCH',{id:'zzz',action:'WIP'}));
  log('qa PATCH empty', await call(S.DIRECTOR,'/api/hurl/qa-workflow','PATCH',{}));
  log('handover PATCH empty', await call(S.DIRECTOR,'/api/hurl/handover-accept','PATCH',{}));
  log('resource POST bad user', await call(S.DIRECTOR,'/api/hurl/resource-assign','POST',{userId:'nonexistent'}));
  log('documents GET (baseline)', await call(S.DIRECTOR,'/api/hurl/documents','GET'));

  console.log('\n=== TENANT / CROSS-PROJECT ===');
  log('documents PATCH other-project id', await call(S.DIRECTOR,'/api/hurl/documents','PATCH',{id:'cmuhf4dd0000b0bz4cear1bf3',action:'WIP'}));

  console.log('\n=== AUDIT LOG ===');
  log('activity-log GET', await call(S.DIRECTOR,'/api/activity-log','GET'));
  await b.close();
})();