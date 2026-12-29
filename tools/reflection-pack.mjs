import {createHash} from 'node:crypto';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {reflectionBytes} from '../src/reflections.js';

export const root=fileURLToPath(new URL('../',import.meta.url));
export const packPath=join(root,'assets','reflections.bin');

// Invalidate conservatively. New scenery, shaders or Three changes must
// never leave old reflections on the hosted site. Normalize Windows checkouts.
export function sceneKey(){
  const hash=createHash('sha256');
  for(const folder of ['src','vendor','data']){
    const dir=join(root,folder);
    const inputs=readdirSync(dir,{recursive:true}).map(p=>p.replaceAll('\\','/')).sort();
    for(const name of inputs){
      if(!/\.(js|json|woff2)$/.test(name))continue;
      const bytes=readFileSync(join(dir,name));
      hash.update(folder+'/'+name+'\0');
      hash.update(name.endsWith('.woff2')?bytes:bytes.toString('utf8').replaceAll('\r\n','\n'));
      hash.update('\0');
    }
  }
  return hash.digest();
}

export function readPack(){
  if(!existsSync(packPath))return null;
  const pack=readFileSync(packPath),key=sceneKey();
  if(!pack.subarray(0,key.length).equals(key))return null;
  const bytes=pack.subarray(key.length);
  if(gunzipSync(bytes,{maxOutputLength:reflectionBytes}).length!==reflectionBytes){
    throw Error('Invalid campus reflection pack. Run npm run bake:reflections.');
  }
  const digest=createHash('sha256').update(bytes).digest();
  return {bytes,name:'reflections-'+digest.toString('hex').slice(0,16)+'.bin',
    integrity:'sha256-'+digest.toString('base64')};
}
