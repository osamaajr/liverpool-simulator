// CubeCamera writes six RGBA8 faces in WebGL order, bottom row first.
// Keep the render-target texture (and Three's envMap handedness) in both paths.
export const probeSizes={street:384,library:256,quad:256,dover:256,court:256};
export const reflectionBytes=Object.values(probeSizes).reduce((n,size)=>n+6*size*size*4,0);

export function splitReflections(bytes){
  if(bytes.length!==reflectionBytes)throw Error('Unexpected reflection size');
  let offset=0;
  const result={};
  for(const [name,size] of Object.entries(probeSizes)){
    const length=size*size*4;
    result[name]=Array.from({length:6},()=>{
      const face=bytes.subarray(offset,offset+length);
      offset+=length;
      return face;
    });
  }
  return result;
}

export function fillReflection(T,target,faces){
  if(!faces)return false;
  const {width,texture}=target;
  texture.image=faces.map(data=>new T.DataTexture(data,width,width));
  texture.needsUpdate=true;
  return true;
}

// Only the hosted build links a verified pack. A missing or damaged pack
// must still leave the original offline capture path usable.
export async function loadReflections(pack=document.getElementById('campus-reflections')){
  if(!pack?.content||!pack.dataset.integrity||typeof DecompressionStream==='undefined')return null;
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),15000);
  try{
    const response=await fetch(pack.content,{integrity:pack.dataset.integrity,signal:controller.signal});
    if(!response.ok)throw Error('Reflection download failed');
    const stream=response.body.pipeThrough(new DecompressionStream('gzip'));
    return splitReflections(new Uint8Array(await new Response(stream).arrayBuffer()));
  }catch(error){
    console.warn('Rebuilding campus reflections locally.',error);
    return null;
  }finally{
    clearTimeout(timeout);
  }
}
