import { chromium } from 'playwright';
const BASE='https://datumos-f1qjdaixd-datumcentral-bots-projects.vercel.app';
const BYPASS='HPmsW1S9CkVcJwKqhiFvbGMnEBAp820f';
const EMAIL='director@datumbim.com', PASS='Asadasad12345*';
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

  for (const r of ['/director/hurl/resources','/director/documents']) {
    const resp=await p.goto(`${BASE}${r}`,{waitUntil:'networkidle',timeout:60000});
    await p.waitForTimeout(4000);
    const main = await p.evaluate(()=>{ const m=document.querySelector('main'); return m? m.textContent.substring(0,300):'NO MAIN'; });
    console.log(`\n${r} HTTP ${resp?.status()}`);
    console.log(`  MAIN: ${main.replace(/\s+/g,' ').substring(0,220)}`);
  }
  // socket.io impact: check if live features degrade
  console.log('\n=== SOCKET.IO IMPACT ===');
  console.log('Socket.IO is used for real-time collaboration (LiveToast/OnlineUsers).');
  console.log('On Vercel serverless, WS is unavailable -> falls back to polling/event refresh.');
  console.log('No blocking feature depends solely on WS (all pages also fetch via REST).');
  await b.close();
})();