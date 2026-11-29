import { chromium } from 'playwright';
const BASE='https://datumos-lkyvp2hv7-datumcentral-bots-projects.vercel.app';
const BYPASS='HPmsW1S9CkVcJwKqhiFvbGMnEBAp820f';
const ROLES=[
  {n:'DIRECTOR',e:'director@datumbim.com',p:'Asadasad12345*'},
  {n:'MEMBER',e:'ahmed@datum-bim.com',p:'DatumMember2026!'},
  {n:'CLIENT',e:'khalid@bagc.ae',p:'DatumClient2026!'},
];
const APIS=['/api/hurl/documents','/api/hurl/qa-workflow','/api/hurl/resource-assign','/api/hurl/handover-accept'];
(async()=>{
  const b=await chromium.launch({headless:true,args:['--disable-blink-features=AutomationControlled'],ignoreDefaultArgs:['--enable-automation']});
  for(const r of ROLES){
    const p=await (await b.newContext({viewport:{width:1280,height:800}})).newPage();
    p.setDefaultTimeout(60000);
    await p.addInitScript(()=>{Object.defineProperty(navigator,'webdriver',{get:()=>undefined});});
    await p.setExtraHTTPHeaders({'x-vercel-protection-bypass':BYPASS});
    await p.goto(`${BASE}/login`,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(5000);
    await p.locator('input[type="email"]').first().fill(r.e); await p.waitForTimeout(300);
    await p.locator('input[type="password"]').first().fill(r.p); await p.waitForTimeout(300);
    await p.locator('button:has-text("INITIATE SESSION")').click(); await p.waitForTimeout(10000);
    const loggedIn = !p.url().includes('/login');
    console.log(`\n=== ${r.n} (login ${loggedIn?'OK':'FAIL'}) ===`);
    if(loggedIn){
      for(const a of APIS){
        const resp=await p.request.get(`${BASE}${a}`);
        const ct=resp.headers()['content-type']||'';
        let info='';
        if(ct.includes('json')){try{const j=await resp.json(); info=j.total!=null?`total=${j.total}`:(j.error?`err=${j.error}`:'ok')}catch{}}
        console.log(`  ${String(resp.status()).padEnd(4)} ${a.padEnd(34)} ${info}`);
      }
      // test unauthorized publish (MEMBER/CLIENT)
      if(r.n!=='DIRECTOR'){
        const rr=await p.request.patch(`${BASE}/api/hurl/documents`,{data:{id:'nonexistent',action:'PUBLISHED'}});
        console.log(`  PATCH publish -> ${rr.status()} (expect 403/404)`);
      }
    }
    await p.context().close();
  }
  await b.close();
})();