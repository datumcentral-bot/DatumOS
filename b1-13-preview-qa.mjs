import { chromium } from 'playwright';
import fs from 'fs';

const BASE = 'https://datumos-qiwlrw7kz-datumcentral-bots-projects.vercel.app';
const BYPASS = 'HPmsW1S9CkVcJwKqhiFvbGMnEBAp820f';
const OUT = 'E:\\0001-SUPRE-DATUMBIMOS-UPDATED-26NOVE2026\\DATUM_AUDIT_EVIDENCE\\DATUM_GLOBAL_DESIGN_TRANSFORMATION\\BATCH_13_SECURITY_HEADERS\\preview_screenshots';
fs.mkdirSync(OUT, { recursive: true });
const EMAIL='director@datumbim.com', PASS='Asadasad12345*';

const ROUTES = [
  ['/director','01_director_dashboard'],
  ['/director/crm','02_crm_kanban'],
  ['/director/funding','03_funding'],
  ['/director/portfolio','04_portfolio'],
  ['/director/risks','05_risks'],
  ['/director/settings','06_settings'],
  ['/director/notifications','07_notifications'],
  ['/director/automations','08_automations'],
  ['/client','09_client_dashboard'],
  ['/workspace','10_workspace'],
];

(async () => {
  const b = await chromium.launch({ headless:true, args:['--disable-blink-features=AutomationControlled'], ignoreDefaultArgs:['--enable-automation'] });
  const ctx = await b.newContext({ viewport:{width:1440,height:900} });
  const p = await ctx.newPage();
  p.setDefaultTimeout(60000);
  await p.addInitScript(()=>{Object.defineProperty(navigator,'webdriver',{get:()=>undefined});});
  await p.setExtraHTTPHeaders({ 'x-vercel-protection-bypass': BYPASS });

  const consoleErrors = [];
  p.on('console', m => { if (m.type()==='error') consoleErrors.push(m.text().substring(0,120)); });

  await p.goto(`${BASE}/login`, { waitUntil:'domcontentloaded' });
  await p.waitForTimeout(5000);
  console.log('login page:', p.url(), '| title:', await p.title());
  await p.screenshot({ path:`${OUT}\\00_login.png` });

  await p.locator('input[type="email"]').first().fill(EMAIL);
  await p.waitForTimeout(300);
  await p.locator('input[type="password"]').first().fill(PASS);
  await p.waitForTimeout(300);
  await p.locator('button:has-text("INITIATE SESSION")').click();
  await p.waitForTimeout(10000);
  const afterLogin = p.url();
  console.log('after login:', afterLogin);
  const loggedIn = !afterLogin.includes('/login');
  console.log('LOGGED IN:', loggedIn);

  if (loggedIn) {
    for (const [r,name] of ROUTES) {
      try {
        const resp = await p.goto(`${BASE}${r}`, { waitUntil:'networkidle', timeout:60000 });
        await p.waitForTimeout(4000);
        const body = await p.textContent('body') || '';
        const hurl = body.includes('HURL');
        console.log(`${r} | HTTP ${resp?.status()} | HURL:${hurl} | ${name}.png`);
        await p.screenshot({ path:`${OUT}\\${name}.png`, fullPage:true });
      } catch(e) { console.log(`${r} ERROR ${e.message.substring(0,80)}`); }
    }
    // mobile viewport
    await p.setViewportSize({ width:390, height:844 });
    await p.goto(`${BASE}/director`, { waitUntil:'networkidle', timeout:60000 });
    await p.waitForTimeout(3000);
    await p.screenshot({ path:`${OUT}\\11_mobile_390_director.png`, fullPage:true });
    console.log('mobile 390 captured');
  }

  console.log('CONSOLE ERRORS:', consoleErrors.length);
  consoleErrors.slice(0,5).forEach(e=>console.log('  !',e));
  await b.close();
})();