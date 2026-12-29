import {BufferAttribute,StaticDrawUsage} from 'three';
import {inRange} from './flight-view.js';

// Keep nearby districts warm for a return trip. Small buffers are cheap
// to retain and would consume the same disposal budget as a large batch.
const warmMargin=40, coldMs=20000, minBytes=64*1024;
const scanPerFrame=64, releasesPerFrame=2;

function fixedTransform(mesh,scene){
  for(let node=mesh;node!==scene;node=node.parent){
    if(!node||node.matrixAutoUpdate||node.userData.mobile||node.animations.length)return false;
  }
  return true;
}

function candidates(scene,distant){
  // Count all consumers, including objects outside the distance list.
  // Different geometries can share an attribute, index or typed-array view.
  const owners=new Map();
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

  const list=[];
  for(const {m,b} of distant){
    const g=m.geometry;
    if(!m.isMesh||!fixedTransform(m,scene)||m.isInstancedMesh||
       m.isSkinnedMesh||m.isBatchedMesh||!g?.isBufferGeometry||g.isInstancedBufferGeometry||
       Object.keys(g.morphAttributes).length)continue;
    const attributes=Object.values(g.attributes);
    if(g.index)attributes.push(g.index);
    if(attributes.some(a=>owners.get(a.array?.buffer)!==m||a.usage!==StaticDrawUsage||
       a.isInterleavedBufferAttribute||a.onUploadCallback!==BufferAttribute.prototype.onUploadCallback))continue;
    if(attributes.reduce((bytes,a)=>bytes+a.array.byteLength,0)<minBytes)continue;
    list.push({m,b,g,hiddenSince:null,released:false});
  }
  return list;
}

// Called after the existing visibility and shadow passes. Only GPU buffers
// are released. Three.js uploads the same CPU arrays on the next draw,
// including a shadow-only draw after a teleport or a change of camera.
export function districtGeometry(scene,distant){
  const list=candidates(scene,distant);
  const scan=Math.min(scanPerFrame,list.length);
  let cursor=0;
  return function trim(camera,range,now=performance.now()){
    let remaining=releasesPerFrame;
    for(let i=0;i<scan&&remaining;i++){
      const entry=list[cursor];
      if(++cursor===list.length)cursor=0;
      const {m,b,g}=entry;
      if(m.visible){
        entry.hiddenSince=null;
        entry.released=false;
        continue;
      }
      if(entry.released||m.geometry!==g)continue;
      const reach=(m.userData.limit??365)+warmMargin;
      if(inRange(camera,b,reach,range?range+warmMargin:0)){
        entry.hiddenSince=null;
        continue;
      }
      entry.hiddenSince??=now;
      if(now-entry.hiddenSince<coldMs||!fixedTransform(m,scene))continue;
      g.dispose();
      entry.released=true;
      remaining--;
    }
  };
}
