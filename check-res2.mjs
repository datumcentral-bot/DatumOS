import { chromium } from 'playwright';
const BASE='https://datumos-f1qjdaixd-datumcentral-bots-projects.vercel.app';
const BYPASS='HPmsW1S9CkVcJwKqhiFvbGMnEBAp820f';
const EMAIL='director@datumbim.com', PASS='Asadasad12345*';
const b=await chromium.launch({headless:true,args:['--disable-blink-features=AutomationControlled'],ignoreDefaultArgs:['--enable-automation']});
const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();
p.setDefaultTimeout(60000);
await p.addInitScript(()=>{Object.defineProperty(navigator,'webdriver',{get:()=>undefined});});
await p.setExtraHTTPHeaders({'x-vercel-protection-bypass':BYPASS});
await p.goto(`${BASE}/login`,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(5000);
await p.locator('input[type="email"]').first().fill(EMAIL); await p.waitForTimeout(300);
await p.locator('input[type="password"]').first().fill(PASS); await p.waitForTimeout(300);
await p.locator('button:has-text("INITIATE SESSION")').click(); await p.waitForTimeout(10000);
await p.goto(`${BASE}/director/hurl/resources`,{waitUntil:'networkidle',timeout:60000});
await p.waitForTimeout(5000);
const has = await p.evaluate(()=>({
  resourceRegister: document.body.textContent.includes('RESOURCE REGISTER'),
  required: document.body.textContent.includes('REQUIRED RESOURCES'),
  failed: document.body.textContent.includes('Failed to load'),
  bodyLen: document.body.textContent.length,
}));
console.log(JSON.stringify(has,null,2));
await b.close();