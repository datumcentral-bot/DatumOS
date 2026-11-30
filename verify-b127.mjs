import { chromium } from 'playwright';
const BASE='https://datumos.vercel.app';
const BYPASS='HPmsW1S9CkVcJwKqhiFvbGMnEBAp820f';
const R=[{n:'DIRECTOR',e:'director@datumbim.com',p:'Asadasad12345*'},{n:'CLIENT',e:'khalid@bagc.ae',p:'DatumClient2026!'}];
(async()=>{
  const b=await chromium.launch({headless:true,args:['--disable-blink-features=AutomationControlled'],ignoreDefaultArgs:['--enable-automation']});
  for(const r of R){
    const p=await(await b.newContext({viewport:{width:1280,height:800}})).newPage();
    p.setDefaultTimeout(60000);
    await p.addInitScript(()=>{Object.defineProperty(navigator,'webdriver',{get:()=>undefined})});
    await p.setExtraHTTPHeaders({'x-vercel-protection-bypass':BYPASS});
    await p.goto(`${BASE}/login`,{waitUntil:'domcontentloaded'});await p.waitForTimeout(5000);
    await p.locator('input[type="email"]').first().fill(r.e);await p.waitForTimeout(300);
    await p.locator('input[type="password"]').first().fill(r.p);await p.waitForTimeout(300);
    await p.locator('button:has-text("INITIATE SESSION")').click();await p.waitForTimeout(10000);
    const ok=!p.url().includes('/login');
    console.log(`\n${r.n} login ${ok?'OK':'FAIL'}`);
    if(ok){
      const res=await p.evaluate(async()=>{const r=await fetch('/api/hurl/client-inputs');const ct=r.headers.get('content-type')||'';let b='';if(ct.includes('json'))b=(await r.text()).substring(0,100);return{status:r.status,b}});
      console.log(`  GET /api/hurl/client-inputs -> ${res.status} ${res.b}`);
      const page=await p.goto(`${BASE}/director/hurl/inputs`,{waitUntil:'networkidle',timeout:60000});
      await p.waitForTimeout(3000);
      console.log(`  /director/hurl/inputs -> ${page?.status()}`);
    }
    await p.context().close();
  }
  await b.close();
})();