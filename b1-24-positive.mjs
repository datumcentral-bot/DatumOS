import { chromium } from 'playwright';
const BASE='https://datumos-7id76c5f1-datumcentral-bots-projects.vercel.app';
const BYPASS='HPmsW1S9CkVcJwKqhiFvbGMnEBAp820f';
const DOC='678b1562cfbcaaeb356927bbab32fdc9';
const QA='6c9e00bf4975ec2c08dbdd90f732f7aa';
const DELIV='b72414952ae60ceb538535215c266be3';
const ROLES=[
  {n:'DIRECTOR',e:'director@datumbim.com',p:'Asadasad12345*'},
  {n:'MEMBER',e:'ahmed@datum-bim.com',p:'DatumMember2026!'},
  {n:'CLIENT',e:'khalid@bagc.ae',p:'DatumClient2026!'},
];
async function login(p,r){
  await p.goto(`${BASE}/login`,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(5000);
  await p.locator('input[type="email"]').first().fill(r.e); await p.waitForTimeout(300);
  await p.locator('input[type="password"]').first().fill(r.p); await p.waitForTimeout(300);
  await p.locator('button:has-text("INITIATE SESSION")').click(); await p.waitForTimeout(10000);
  return !p.url().includes('/login');
}
async function call(p,url,method,body){
  return p.evaluate(async ({url,method,body})=>{
    const opt={method,headers:{'Content-Type':'application/json'}};
    if(body) opt.body=JSON.stringify(body);
    const r=await fetch(url,opt);
    const ct=r.headers.get('content-type')||'';
    let b=''; if(ct.includes('json')) b=(await r.text()).substring(0,150);
    return {status:r.status, body:b};
  }, {url,method,body});
}
(async()=>{
  const b=await chromium.launch({headless:true,args:['--disable-blink-features=AutomationControlled'],ignoreDefaultArgs:['--enable-automation']});
  const sessions={};
  for(const r of ROLES){
    const p=await (await b.newContext({viewport:{width:1280,height:800}})).newPage();
    p.setDefaultTimeout(60000);
    await p.addInitScript(()=>{Object.defineProperty(navigator,'webdriver',{get:()=>undefined});});
    await p.setExtraHTTPHeaders({'x-vercel-protection-bypass':BYPASS});
    if(await login(p,r)) sessions[r.n]=p;
    console.log(`${r.n} login: ${sessions[r.n]?'OK':'FAIL'}`);
  }

  console.log('\n=== B24-01 DOCUMENTS (positive) ===');
  console.log('DIRECTOR WIP->SHARED:', JSON.stringify(await call(sessions.DIRECTOR,'/api/hurl/documents','PATCH',{id:DOC,action:'SHARED'})));
  console.log('DIRECTOR SHARED->PUBLISHED:', JSON.stringify(await call(sessions.DIRECTOR,'/api/hurl/documents','PATCH',{id:DOC,action:'PUBLISHED'})));
  console.log('MEMBER publish attempt:', JSON.stringify(await call(sessions.MEMBER,'/api/hurl/documents','PATCH',{id:DOC,action:'ARCHIVED'})));
  console.log('CLIENT modify attempt:', JSON.stringify(await call(sessions.CLIENT,'/api/hurl/documents','PATCH',{id:DOC,action:'ARCHIVED'})));

  console.log('\n=== B24-02 QA (positive) ===');
  console.log('DIRECTOR PASS no evidence:', JSON.stringify(await call(sessions.DIRECTOR,'/api/hurl/qa-workflow','PATCH',{id:QA,status:'PASS'})));
  console.log('DIRECTOR PASS with evidence:', JSON.stringify(await call(sessions.DIRECTOR,'/api/hurl/qa-workflow','PATCH',{id:QA,status:'PASS',notes:'B24 isolated evidence verified'})));
  console.log('MEMBER approve attempt:', JSON.stringify(await call(sessions.MEMBER,'/api/hurl/qa-workflow','PATCH',{id:QA,status:'PASS',notes:'member attempt'})));

  console.log('\n=== B24-04 HANDOVER (positive) ===');
  console.log('DIRECTOR submit:', JSON.stringify(await call(sessions.DIRECTOR,'/api/hurl/handover-accept','PATCH',{id:DELIV,action:'SUBMITTED_TO_CLIENT'})));
  console.log('DIRECTOR client-accept (should fail):', JSON.stringify(await call(sessions.DIRECTOR,'/api/hurl/handover-accept','PATCH',{id:DELIV,action:'CLIENT_ACCEPTED',evidence:'x'})));
  console.log('CLIENT accept no evidence:', JSON.stringify(await call(sessions.CLIENT,'/api/hurl/handover-accept','PATCH',{id:DELIV,action:'CLIENT_ACCEPTED'})));
  console.log('CLIENT accept with evidence:', JSON.stringify(await call(sessions.CLIENT,'/api/hurl/handover-accept','PATCH',{id:DELIV,action:'CLIENT_ACCEPTED',evidence:'B24 isolated client acceptance evidence'})));

  await b.close();
})();