import { chromium } from 'playwright';
const BASE='https://datumos-lkyvp2hv7-datumcentral-bots-projects.vercel.app';
const BYPASS='HPmsW1S9CkVcJwKqhiFvbGMnEBAp820f';
const ROLES=[
  {n:'DIRECTOR',e:'director@datumbim.com',p:'Asadasad12345*'},
  {n:'MEMBER',e:'ahmed@datum-bim.com',p:'DatumMember2026!'},
  {n:'CLIENT',e:'khalid@bagc.ae',p:'DatumClient2026!'},
];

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
    const ok=!p.url().includes('/login');
    console.log(`\n=== ${r.n} login ${ok?'OK':'FAIL'} ===`);

    if(ok){
      // Use in-page fetch (shares session cookie)
      const tests = [
        {name:'documents invalid transition', url:'/api/hurl/documents', method:'PATCH', body:{id:'fake',action:'PUBLISHED'}},
        {name:'qa PASS no evidence', url:'/api/hurl/qa-workflow', method:'PATCH', body:{id:'fake',status:'PASS'}},
        {name:'handover invalid', url:'/api/hurl/handover-accept', method:'PATCH', body:{id:'fake',action:'CLIENT_ACCEPTED'}},
        {name:'resource POST no body', url:'/api/hurl/resource-assign', method:'POST', body:{}},
        {name:'documents GET', url:'/api/hurl/documents', method:'GET'},
      ];
      for(const t of tests){
        const res = await p.evaluate(async (t)=>{
          try{
            const opt={method:t.method,headers:{'Content-Type':'application/json'}};
            if(t.body) opt.body=JSON.stringify(t.body);
            const r=await fetch(t.url,opt);
            const ct=r.headers.get('content-type')||'';
            let body=''; if(ct.includes('json')) body=(await r.text()).substring(0,120);
            return {status:r.status, ct:ct.substring(0,30), body};
          }catch(e){return {error:String(e)}}
        }, t);
        console.log(`  ${t.name.padEnd(30)} -> ${res.status||res.error} | ${res.ct||''} | ${(res.body||'').replace(/\s+/g,' ').substring(0,80)}`);
      }
    }
    await p.context().close();
  }
  await b.close();
})();