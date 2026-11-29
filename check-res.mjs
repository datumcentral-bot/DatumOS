const BASE='https://datumos-f1qjdaixd-datumcentral-bots-projects.vercel.app';
const BYPASS='HPmsW1S9CkVcJwKqhiFvbGMnEBAp820f';
const r = await fetch(`${BASE}/api/hurl/resources?x-vercel-protection-bypass=${BYPASS}`);
const t = await r.text();
console.log('STATUS', r.status);
console.log('BODY', t.substring(0,400));