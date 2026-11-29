import { chromium } from 'playwright';

const BASE = 'https://datumos-qiwlrw7kz-datumcentral-bots-projects.vercel.app';
const BYPASS = 'HPmsW1S9CkVcJwKqhiFvbGMnEBAp820f';

const PROTECTED = ['/director','/director/crm','/director/finance','/director/admin','/client','/workspace','/operations'];
const APIS = ['/api/projects','/api/clients','/api/leads','/api/financial','/api/admin/data?collection=clients','/api/users'];

(async () => {
  const b = await chromium.launch({ headless:true });
  const ctx = await b.newContext();
  const p = await ctx.newPage();
  p.setDefaultTimeout(45000);
  await p.setExtraHTTPHeaders({ 'x-vercel-protection-bypass': BYPASS });

  console.log('=== UNAUTHENTICATED ROUTE PROTECTION ===');
  for (const r of PROTECTED) {
    try {
      const resp = await p.goto(`${BASE}${r}`, { waitUntil:'domcontentloaded', timeout:45000 });
      await p.waitForTimeout(2500);
      const finalUrl = p.url();
      const redirectedToLogin = finalUrl.includes('/login');
      console.log(`${r} -> HTTP ${resp?.status()} | final=${finalUrl.replace(BASE,'')} | loginRedirect=${redirectedToLogin}`);
    } catch(e) { console.log(`${r} ERR ${e.message.substring(0,60)}`); }
  }

  console.log('\n=== UNAUTHENTICATED API PROTECTION ===');
  for (const a of APIS) {
    try {
      const resp = await p.request.get(`${BASE}${a}`, { timeout:30000 });
      console.log(`${a} -> HTTP ${resp.status()}`);
    } catch(e) { console.log(`${a} ERR ${e.message.substring(0,60)}`); }
  }
  await b.close();
})();