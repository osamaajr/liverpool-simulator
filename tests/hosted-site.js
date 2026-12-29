import {resolve,sep} from 'node:path';

// Serve only the files Vercel receives. No local ports, services or accounts.
export async function serveBuild(page){
  const root=resolve('dist');
  const site={requests:[],failure:null};
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    const file=resolve(root,decodeURIComponent(url.pathname.slice(1))||'index.html');
    if(url.origin!=='http://localhost'||!file.startsWith(root+sep))return route.abort();
    site.requests.push(url.pathname);
    if(site.failure==='module'&&url.pathname.startsWith('/campus-'))return route.fulfill({status:503});
    if(site.failure==='map'&&url.pathname==='/data/liverpool.json')return route.fulfill({json:{}});
    return route.fulfill({path:file});
  });
  return site;
}
