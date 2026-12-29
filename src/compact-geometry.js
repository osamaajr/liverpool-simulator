import {BufferAttribute,Material,StaticDrawUsage} from 'three';
import {fixedTransform} from './district-range.js';
import {startupSlices} from './startup-slices.js';

// An index or attribute can be shared even when the geometry objects differ.
// An overlapping typed-array view is also an owner.
export function exclusiveBuffers(scene){
  const owners=new WeakMap();
  scene.traverse(object=>{
    const g=object.geometry;
    if(!g?.isBufferGeometry)return;
    function record(attribute){
      const buffer=attribute?.array?.buffer;
      if(buffer)owners.set(buffer,owners.has(buffer)?null:object);
    }
    record(g.index);
    for(const key in g.attributes)record(g.attributes[key]);
    for(const key in g.morphAttributes)g.morphAttributes[key].forEach(record);
    record(object.instanceMatrix);
    record(object.instanceColor);
  });
  return owners;
}

// Reindexing changes gl_VertexID. Accept only known district shaders that
// derive all per-vertex values from attributes, including the night variants.
const standard=Material.prototype.onBeforeCompile.toString();
function indexSafe(material){
  if(!material?.isMeshLambertMaterial&&!material?.isMeshBasicMaterial&&
     !material?.isMeshStandardMaterial)return false;
  const key=material.customProgramCacheKey();
  if(typeof key!=='string'||key.includes('gl_VertexID'))return false;
  const base=key.split('-evening-')[0].replace(/-campus-tint$/,'');
  return base===standard||base==='roof-finish-1'||/^campus-glass-\d+-(true|false)-(true|false)$/.test(base);
}

// Read float components as unsigned words. Equality and copying must also
// preserve signed zero, packed room codes and normalised colour bytes.
const cacheBits=14, minVertices=512, minSaving=.05;
const words={1:Uint8Array,2:Uint16Array,4:Uint32Array};
function bits(array){
  return new words[array.BYTES_PER_ELEMENT](array.buffer,array.byteOffset,array.length);
}
function sameVertex(channels,i,j){
  for(let c=0;c<channels.length;c++){
    const {src,width}=channels[c];
    for(let a=i*width,b=j*width,k=0;k<width;k++)if(src[a+k]!==src[b+k])return false;
  }
  return true;
}

// The local cache is only a hint. A collision can miss a merge, never
// merge dissimilar vertices. A facade can begin with a unique roof and
// finish with many repeated panes, so check the whole batch.
function compact(g,attributes,cache,remap){
  const channels=attributes.map(attr=>({attr,src:bits(attr.array),width:attr.itemSize}));
  const p=bits(g.attributes.position.array),count=g.attributes.position.count;
  const index=g.index?.array;
  cache.fill(0);
  let unique=0;
  for(let i=0,j=0;i<count;i++,j+=3){
    const hash=Math.imul(p[j],73856093)^Math.imul(p[j+1],19349663)^Math.imul(p[j+2],83492791);
    const slot=hash>>>(32-cacheBits),previous=cache[slot]-1;
    cache[slot]=i+1;
    remap[i]=previous>=0&&sameVertex(channels,i,previous)?remap[previous]:unique++;
  }
  // WebGL reserves the highest value of an index type for primitive restart.
  const Index=unique<=65535?Uint16Array:Uint32Array;
  const length=index?.length??count;
  const stride=attributes.reduce((n,a)=>n+a.itemSize*a.array.BYTES_PER_ELEMENT,0);
  const before=count*stride+(index?.byteLength??0);
  if(unique*stride+length*Index.BYTES_PER_ELEMENT>before*(1-minSaving))return;
  const out=new Index(length);
  if(index){
    for(let i=0;i<length;i++){
      if(index[i]>=count)return;
      out[i]=remap[index[i]];
    }
  }else out.set(remap.subarray(0,count));
  for(const {attr,src,width} of channels){
    const array=new attr.array.constructor(unique*width),dest=bits(array);
    // The first occurrence of each new ID is in increasing source order.
    for(let i=0,next=0;i<count;i++){
      if(remap[i]!==next)continue;
      for(let k=0;k<width;k++)dest[next*width+k]=src[i*width+k];
      next++;
    }
    attr.array=array;
    attr.count=unique;
  }
  g.setIndex(new BufferAttribute(out,1));
}

export function forEachStaticBatch(scene,features,visit){
  const owners=exclusiveBuffers(scene),materials=new Map();
  features.traverse(m=>{
    const g=m.geometry,p=g?.attributes.position;
    if(!m.isMesh||!p||p.count<minVertices||p.itemSize!==3||!(p.array instanceof Float32Array)||
       !fixedTransform(m,scene)||m.isInstancedMesh||m.isSkinnedMesh||m.isBatchedMesh||
       g.isInstancedBufferGeometry||Object.keys(g.morphAttributes).length||
       m.customDepthMaterial||m.customDistanceMaterial)return;
    if(!materials.has(m.material))materials.set(m.material,indexSafe(m.material));
    if(!materials.get(m.material))return;
    const attrs=Object.values(g.attributes);
    if(attrs.some(a=>a.count!==p.count))return;
    const buffers=g.index?[...attrs,g.index]:attrs;
    if(buffers.some(a=>owners.get(a.array?.buffer)!==m||a.usage!==StaticDrawUsage||
       a.isInterleavedBufferAttribute||a.isInstancedBufferAttribute||
       a.onUploadCallback!==BufferAttribute.prototype.onUploadCallback||
       !words[a.array.BYTES_PER_ELEMENT]))return;
    visit(m,attrs);
  });
}

// Run once after all surface attributes have been generated, before the
// first reflection capture uploads buffers to WebGL. Keep triangle order,
// material groups, draw ranges and the original geometry object intact.
export async function compactDistricts(scene,features){
  const cache=new Uint32Array(1<<cacheBits),batches=[],yieldToBrowser=startupSlices();
  forEachStaticBatch(scene,features,({geometry},attrs)=>batches.push({geometry,attrs}));
  let remap=new Uint32Array(0);
  for(const {geometry:g,attrs} of batches){
    const count=g.attributes.position.count;
    if(count>remap.length)remap=new Uint32Array(count);
    compact(g,attrs,cache,remap);
    await yieldToBrowser();
  }
}
