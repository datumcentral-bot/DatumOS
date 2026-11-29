import { chromium } from 'playwright';
import fs from 'fs';

const BASE = 'https://datumos-f1qjdaixd-datumcentral-bots-projects.vercel.app';
const BYPASS = 'HPmsW1S9CkVcJwKqhiFvbGMnEBAp820f';
const OUT = 'E:\\0001-SUPRE-DATUMBIMOS-UPDATED-26NOVE2026\\DATUM_AUDIT_EVIDENCE\\HURL_SINGLE_PROJECT\\B1_19_D10_BROWSER_QA';
fs.mkdirSync(OUT, { recursive: true });
const EMAIL='director@datumbim.com', PASS='Asadasad12345*';

const ROUTES = [
  ['/director/hurl','01_control_room'],
  ['/director/hurl/drawings','02_drawing_register'],
  ['/director/hurl/engineering','03_engineering'],
  ['/director/hurl/coordination','04_coordination'],
  ['/director/hurl/qa','05_qa_lod'],
  ['/director/hurl/cde','06_cde'],
  ['/director/hurl/resources','07_resources'],
  ['/director/hurl/handover','08_handover'],
  ['/director/documents','09_documents'],
  ['/director/bim/midp','10_midp'],
  ['/director/bim/tidp','11_tidp'],
];

(async () => {
  const b = await chromium.launch({ headless:true, args:['--disable-blink-features=AutomationControlled'], ignoreDefaultArgs:['--enable-automation'] });
  const ctx = await b.newContext({ viewport:{width:1440,height:900} });
  const p = await ctx.newPage();
  p.setDefaultTimeout(60000);
  await p.addInitScript(()=>{Object.defineProperty(navigator,'webdriver',{get:()=>undefined});});
  await p.setExtraHTTPHeaders({ 'x-vercel-protection-bypass': BYPASS });

  const errors = [];
  p.on('console', m => { if (m.type()==='error') errors.push(m.text().substring(0,150)); });

  await p.goto(`${BASE}/login`, { waitUntil:'domcontentloaded' });
  await p.waitForTimeout(5000);
  await p.locator('input[type="email"]').first().fill(EMAIL);
  await p.waitForTimeout(300);
  await p.locator('input[type="password"]').first().fill(PASS);
  await p.waitForTimeout(300);
  await p.locator('button:has-text("INITIATE SESSION")').click();
  await p.waitForTimeout(10000);
  console.log(`Login: ${p.url()}`);
  const ok = !p.url().includes('/login');
  console.log(`LoggedIn: ${ok}`);

  const rows = [];
  if (ok) {
    for (const [r,name] of ROUTES) {
      try {
        const resp = await p.goto(`${BASE}${r}`, { waitUntil:'networkidle', timeout:60000 });
        await p.waitForTimeout(3500);
        const body = await p.textContent('body') || '';
        const hurl = body.includes('HURL');
        const errState = /error|failed|unavailable/i.test(body.substring(0,300));
        console.log(`${r} | HTTP ${resp?.status()} | HURL:${hurl} | errState:${errState} | ${name}.png`);
        await p.screenshot({ path:`${OUT}\\${name}.png`, fullPage:true });
        rows.push({ route:r, status:resp?.status(), hurl, errState, name });
      } catch(e){ console.log(`${r} ERR ${e.message.substring(0,60)}`); rows.push({route:r,status:'ERR',error:e.message.substring(0,60)}); }
    }
    // mobile
    await p.setViewportSize({width:390,height:844});
    await p.goto(`${BASE}/director/hurl`, { waitUntil:'networkidle', timeout:60000 });
    await p.waitForTimeout(3000);
    await p.screenshot({ path:`${OUT}\\12_mobile_390_control_room.png`, fullPage:true });
    console.log('mobile captured');
  }

  console.log(`\nConsole errors: ${errors.length}`);
  console.log(`Routes OK: ${rows.filter(r=>r.status===200).length}/${rows.length}`);
  await b.close();
})();