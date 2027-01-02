// The dashboard shell contains no analytics. Authenticate before waking
// the Durable Object. Never forward the access key or accept one in a URL.
const headers={
  'Cache-Control':'no-store',
  'X-Content-Type-Options':'nosniff',
  'X-Robots-Tag':'noindex, nofollow',
  'Referrer-Policy':'no-referrer',
  'X-Frame-Options':'DENY',
  'Cross-Origin-Resource-Policy':'same-origin'
};
const error=status=>new Response(null,{status,headers});
const validDigest=value=>typeof value==='string'&&/^[0-9a-f]{64}$/.test(value);

export function historyEnabled(env){
  return validDigest(env.ADMIN_KEY_SHA256);
}

async function authorized(request,digest,subtle){
  const match=/^Bearer ([a-zA-Z0-9_-]{43})$/.exec(request.headers.get('Authorization'));
  if(!match||!validDigest(digest))return false;
  const hash=await subtle.digest('SHA-256',new TextEncoder().encode(match[1]));
  const expected=Uint8Array.from(digest.match(/../g),hex=>parseInt(hex,16));
  return subtle.timingSafeEqual(hash,expected);
}

export async function admin(request,env,html,subtle=crypto.subtle){
  const url=new URL(request.url);
  if(url.protocol!=='https:'&&url.hostname!=='127.0.0.1')return error(403);
  if(url.search)return error(400);
  if(url.pathname==='/admin'&&request.method==='GET'){
    const nonce=crypto.randomUUID().replaceAll('-','');
    const policy=`default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; connect-src 'self'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'`;
    return new Response(html.replaceAll('__NONCE__',nonce),{
      headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':policy}
    });
  }
  if(url.pathname!=='/admin/history'||request.method!=='POST')return error(404);
  const origin=request.headers.get('Origin');
  if(origin&&origin!==url.origin)return error(403);
  if(!await authorized(request,env.ADMIN_KEY_SHA256,subtle))return error(401);
  if(request.headers.get('Content-Type')!=='application/json')return error(415);
  if(Number(request.headers.get('Content-Length'))>1024)return error(413);
  const input=await request.json().catch(()=>null);
  if(!input||typeof input!=='object'||Array.isArray(input))return error(400);
  const {page=1,search='',online=false}=input;
  if(!Number.isSafeInteger(page)||page<1||typeof search!=='string'||search.length>64||
      typeof online!=='boolean')return error(400);
  try{
    const result=await env.CAMPUS.getByName('campus').historyReport({page,search:search.trim(),online});
    return Response.json(result,{headers});
  }catch{
    return error(503);
  }
}
