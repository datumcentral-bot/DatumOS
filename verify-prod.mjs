import { chromium } from 'playwright';
const BASE='https://datumos.vercel.app';
const BYPASS='HPmsW1S9CkVcJwKqhiFvbGMnEBAp820f';
const EMAIL='director@datumbim.com', PASS='Asadasad12345*';
const ROUTES=['/director','/director/hurl','/director/hurl/drawings','/director/hurl/engineering','/director/hurl/coordination','/director/hurl/qa','/director/hurl/cde','/director/hurl/resources','/director/hurl/handover','/director/portfolio','/director/crm'];
(async()=>{
  const b=await chromium.launch({headless:true,args:['--disable-blink-features=AutomationControlled'],ignoreDefaultArgs:['--enable-automation']});
  const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();
  p.setDefaultTimeout(60000);
  await p.addInitScript(()=>{Object.defineProperty(navigator,'webdriver',{get:()=>undefined});});
  await p.setExtraHTTPHeaders({'x-vercel-protection-bypass':BYPASS});
  await p.goto(`${BASE}/login`,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(5000);
  await p.locator('input[type="email"]').first().fill(EMAIL); await p.waitForTimeout(300);
  await p.locator('input[type="password"]').first().fill(PASS); await p.waitForTimeout(300);
  await p.locator('button:has-text("INITIATE SESSION")').click(); await p.waitForTimeout(10000);
  console.log('Login:', p.url(), '| OK:', !p.url().includes('/login'));
  let ok=0;
  for(const r of ROUTES){
    try{
      const resp=await p.goto(`${BASE}${r}`,{waitUntil:'networkidle',timeout:60000});
      await p.waitForTimeout(3000);
      const body=await p.textContent('body')||'';
      const hurl=body.includes('HURL');
      const fail=body.includes('Failed to load');
      console.log(`${r} | ${resp?.status()} | HURL:${hurl} | fail:${fail}`);
      if(resp?.status()===200&&!fail) ok++;
    }catch(e){console.log(`${r} ERR`)}
  }
  console.log(`\nOK routes: ${ok}/${ROUTES.length}`);
  await b.close();
})();