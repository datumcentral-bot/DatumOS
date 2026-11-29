import { chromium } from 'playwright';
import fs from 'fs';

const BASE='https://datumos-qiwlrw7kz-datumcentral-bots-projects.vercel.app';
const BYPASS='HPmsW1S9CkVcJwKqhiFvbGMnEBAp820f';
const OUT='E:\\0001-SUPRE-DATUMBIMOS-UPDATED-26NOVE2026\\DATUM_AUDIT_EVIDENCE\\DATUM_GLOBAL_DESIGN_TRANSFORMATION\\BATCH_14_RBAC_QA';
fs.mkdirSync(OUT,{recursive:true});

const ROLES = [
  { name:'MEMBER', email:'ahmed@datum-bim.com', pass:'DatumMember2026!' },
  { name:'CLIENT', email:'khalid@bagc.ae', pass:'DatumClient2026!' },
];

const DIRECTOR_ONLY = ['/director','/director/admin','/director/finance','/director/settings'];
const CLIENT_ALLOWED = ['/client','/client/projects','/client/documents','/client/approvals'];

async function login(p, email, pass) {
  await p.goto(`${BASE}/login`, { waitUntil:'domcontentloaded' });
  await p.waitForTimeout(4000);
  await p.locator('input[type="email"]').first().fill(email);
  await p.waitForTimeout(250);
  await p.locator('input[type="password"]').first().fill(pass);
  await p.waitForTimeout(250);
  await p.locator('button:has-text("INITIATE SESSION")').click();
  await p.waitForTimeout(9000);
  return !p.url().includes('/login');
}

(async () => {
  const b = await chromium.launch({ headless:true, args:['--disable-blink-features=AutomationControlled'], ignoreDefaultArgs:['--enable-automation'] });
  const results = {};

  for (const role of ROLES) {
    const ctx = await b.newContext({ viewport:{width:1440,height:900} });
    const p = await ctx.newPage();
    p.setDefaultTimeout(60000);
    await p.addInitScript(()=>{Object.defineProperty(navigator,'webdriver',{get:()=>undefined});});
    await p.setExtraHTTPHeaders({ 'x-vercel-protection-bypass': BYPASS });

    const ok = await login(p, role.email, role.pass);
    console.log(`\n=== ${role.name} login: ${ok?'SUCCESS':'FAILED'} -> ${p.url().replace(BASE,'')}`);
    results[role.name] = { login: ok, routes: {}, apis: {} };
    await p.screenshot({ path:`${OUT}\\${role.name}_login.png` });

    if (ok) {
      const testRoutes = role.name==='CLIENT' ? CLIENT_ALLOWED : DIRECTOR_ONLY;
      for (const r of testRoutes) {
        try {
          const resp = await p.goto(`${BASE}${r}`, { waitUntil:'networkidle', timeout:60000 });
          await p.waitForTimeout(3500);
          const final = p.url().replace(BASE,'');
          const denied = final.includes('/login') || final.includes('/console');
          const body = await p.textContent('body') || '';
          console.log(`  ${r} -> HTTP ${resp?.status()} final=${final} denied=${denied} HURL=${body.includes('HURL')}`);
          results[role.name].routes[r] = { status: resp?.status(), final, denied };
          await p.screenshot({ path:`${OUT}\\${role.name}${r.replace(/\//g,'_')}.png` });
        } catch(e){ console.log(`  ${r} ERR ${e.message.substring(0,50)}`); }
      }
      // API scope
      for (const a of ['/api/projects','/api/clients','/api/financial','/api/admin/data?collection=clients']) {
        const resp = await p.request.get(`${BASE}${a}`);
        const ct = resp.headers()['content-type']||'';
        let leak=false, count=0;
        if (ct.includes('application/json')) { try { const j=await resp.json(); count=Array.isArray(j)?j.length:1; } catch{} }
        console.log(`  API ${a} -> ${resp.status()} json=${ct.includes('json')} items=${count}`);
        results[role.name].apis[a] = { status: resp.status(), json: ct.includes('json'), items: count };
      }
      await p.goto(`${BASE}/logout`, { waitUntil:'domcontentloaded' }).catch(()=>{});
    }
    await ctx.close();
  }

  fs.writeFileSync(`${OUT}\\rbac-results.json`, JSON.stringify(results,null,2));
  console.log('\n=== SUMMARY ===');
  for (const [r,d] of Object.entries(results)) console.log(r, 'login=', d.login, 'routes=', Object.keys(d.routes).length, 'apis=', Object.keys(d.apis).length);
  await b.close();
})();