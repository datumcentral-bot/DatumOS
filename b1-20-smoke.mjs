const BASE='https://datumos.vercel.app';
const BYPASS='HPmsW1S9CkVcJwKqhiFvbGMnEBAp820f';
const EMAIL='director@datumbim.com', PASS='Asadasad12345*';

import { chromium } from 'playwright';
const b=await chromium.launch({headless:true,args:['--disable-blink-features=AutomationControlled'],ignoreDefaultArgs:['--enable-automation']});
const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();
p.setDefaultTimeout(60000);
await p.addInitScript(()=>{Object.defineProperty(navigator,'webdriver',{get:()=>undefined});});
await p.setExtraHTTPHeaders({'x-vercel-protection-bypass':BYPASS});
await p.goto(`${BASE}/login`,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(5000);
await p.locator('input[type="email"]').first().fill(EMAIL); await p.waitForTimeout(300);
await p.locator('input[type="password"]').first().fill(PASS); await p.waitForTimeout(300);
await p.locator('button:has-text("INITIATE SESSION")').click(); await p.waitForTimeout(10000);
console.log('Login OK:', !p.url().includes('/login'));

const APIS=['/api/hurl/control-room','/api/hurl/cde','/api/hurl/coordination','/api/hurl/drawings','/api/hurl/engineering','/api/hurl/handover','/api/hurl/qa','/api/hurl/resources','/api/leads','/api/activity-log'];
console.log('\n=== API REGRESSION ===');
for(const a of APIS){
  const r=await p.request.get(`${BASE}${a}`);
  const ct=r.headers()['content-type']||'';
  let items='';
  if(ct.includes('json')){try{const j=await r.json();items=Array.isArray(j)?`[${j.length}]`:(j.total!=null?`total=${j.total}`:'obj')}catch{}}
  console.log(`${String(r.status()).padEnd(4)} ${a.padEnd(34)} ${items}`);
}
await b.close();