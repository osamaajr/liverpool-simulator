import {coldMs,fixedTransform,releaseMargin,withinDistrict} from './district-range.js';

// Keep a separate approach band inside the release margin. Backing up on
// the boundary shouldn't evict a sheet that was just uploaded.
const approachMargin=24;
const minPixels=512*512;

function textureGroups(scene,distant){
  const entries=new Map(distant.map(entry=>[entry.m,entry]));
  const groups=new Map();
  // One sheet can supply many facades. Pin sources also used outside static
  // district maps, including clones with independent sampler settings.
  function record(texture,entry){
    if(!texture?.isCanvasTexture||!texture.image)return;
    const {width,height}=texture.image;
    if(width*height<minPixels)return;
    const source=texture.source;
    if(!groups.has(source))groups.set(source,{texture,users:[],released:false,hiddenSince:null});
    const group=groups.get(source);
    if(!group)return;
    // A CanvasTexture starts at version one. Later updates can be live
    // artwork such as the clock, which must keep its normal upload path.
    if(!entry||group.texture!==texture||texture.version!==1||texture.onUpdate){
      groups.set(source,null);
      return;
    }
    group.users.push(entry);
  }
  scene.traverse(object=>{
    const {material}=object;
    if(!material)return;
    const entry=entries.get(object);
    const fixed=entry&&fixedTransform(object,scene)&&!object.isSkinnedMesh&&!object.isInstancedMesh;
    for(const mat of Array.isArray(material)?material:[material]){
      if(!mat)continue;
      for(const key in mat){
        const value=mat[key];
        if(!value?.isCanvasTexture)continue;
        record(value,fixed&&key==='map'&&mat===material&&mat.userData.night!=='clock'?entry:null);
      }
      for(const uniform of Object.values(mat.uniforms??{}))record(uniform.value,null);
    }
  });
  return [...groups.values()].filter(Boolean);
}

// Run after the draw. The original full-resolution source stays attached,
// so the first frame after an instant map jump can upload it synchronously.
// Approach uploads are limited to one per frame even after a sudden turn.
export function districtTextures(scene,distant,renderer){
  const groups=textureGroups(scene,distant);
  return function stream(camera,range,now=performance.now()){
    let warm=false,trim=false;
    for(const group of groups){
      const {texture,users,released}=group;
      if(texture.version!==1)continue;
      const margin=released?approachMargin:releaseMargin;
      let nearby=false,visible=false;
      for(const entry of users){
        if(entry.m.visible){
          visible=nearby=true;
          break;
        }
        if(withinDistrict(camera,entry,range,margin)){
          nearby=true;
          if(!released)break;
        }
      }
      if(nearby){
        group.hiddenSince=null;
        // A map jump can draw many previously cold sheets in one frame.
        // Treat visible groups as resident again even if a different
        // texture used this frame's prefetch budget.
        if(visible)group.released=false;
        else if(released&&!warm){
          renderer.initTexture(texture);
          group.released=false;
          warm=true;
        }
      }else if(!released){
        group.hiddenSince??=now;
        if(trim||now-group.hiddenSince<coldMs)continue;
        if(users.some(({m})=>m.material.map!==texture||!fixedTransform(m,scene)))continue;
        texture.dispose();
        group.released=true;
        trim=true;
      }
    }
  };
}
