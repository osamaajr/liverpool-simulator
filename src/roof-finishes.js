import * as T from 'three';
import {inside,rng} from './geom.js';

// Three seamless relief maps in the channels of one mipmapped texture.
// Linear values centred on 192 modulate each building's own material.
// Course sizes in metres: 1 m felt laps, 300 x 200 slates, 500 mm zinc.
function relief(){
  const size=512, pixels=new Uint8Array(size*size*4), random=rng(29437);
  const noise=Float32Array.from({length:4096},()=>random()-.5);
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const k=(j*size+i)*4, x=i%64, y=j%64, fleck=(random()-.5)*22;
    const grain=noise[(j>>3)*64+(i>>3)]*9+fleck;
    const lap=(i+Math.floor(j/64)*192)%512;
    const course=j>>4, tile=(i+(course%2)*8)%512, dx=tile%16,dy=j%16;
    pixels[k]=191+noise[j>>6]*12+grain+(y===0||lap===0?-51:y===1||lap===1?26:0);
    pixels[k+1]=194+noise[course*32+(tile>>4)]*37+fleck+(dy===0?-76:dy===1?24:dx===0?-34:0);
    pixels[k+2]=190+noise[128+(i>>6)]*12+grain*.48+(x<2?-78:x<4?48:x<8?-24:0);
    pixels[k+3]=255;
  }
  const t=new T.DataTexture(pixels,size,size);
  t.wrapS=t.wrapT=T.RepeatWrapping;
  t.generateMipmaps=true;
  t.minFilter=T.LinearMipmapLinearFilter;
  t.magFilter=T.LinearFilter;
  t.anisotropy=4;
  t.needsUpdate=true;
  return t;
}

// The longest footprint wall sets the sheet direction across adjoining
// faces. Pitched roofs run their courses horizontally along each ridge.
function bearing(ring){
  let angle=0,max=0;
  for(let i=0;i<ring.length;i++){
    const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length], l=(a-c)**2+(b-d)**2;
    if(l>max){max=l;angle=Math.atan2(d-b,c-a)}
  }
  return angle;
}
const metal=new Set(['w917391339','w44724315','w42729313','w193369808','w218755380']);
export function roofFaces(mesh,grid,plans){
  const g=mesh.geometry,{position:p,normal:n}=g.attributes,ix=g.index?.array;
  if(!p||!n)return;
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),v=new T.Vector3();
  const matrix=mesh.matrixWorld, normal=new T.Matrix3().getNormalMatrix(matrix);
  let finish;
  for(let i=0,end=ix?.length??p.count;i<end;i+=3){
    const u=ix?ix[i]:i,w=ix?ix[i+1]:i+1,t=ix?ix[i+2]:i+2;
    v.fromBufferAttribute(n,u).applyMatrix3(normal);
    if(Math.abs(v.y)<.47)continue;
    a.fromBufferAttribute(p,u).applyMatrix4(matrix);
    b.fromBufferAttribute(p,w).applyMatrix4(matrix);
    c.fromBufferAttribute(p,t).applyMatrix4(matrix);
    if(Math.abs((b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x))<.48)continue;
    const x=(a.x+b.x+c.x)/3,z=(a.z+b.z+c.z)/3,y=(a.y+b.y+c.y)/3;
    for(const r of grid.at(x,z)){
      if(!plans.has(r)||y<r.pad+2.32||!inside(r.rings,x,z))continue;
      v.normalize();
      // Do not put slate courses under projecting eaves, or carry
      // the finish down a smooth shared edge onto a vertical wall.
      if(v.y<0&&v.y>-.998||Math.abs(v.y)<.49)continue;
      if(n.getX(u)!==n.getX(w)||n.getX(u)!==n.getX(t)||
         n.getY(u)!==n.getY(w)||n.getY(u)!==n.getY(t))continue;
      const slope=v.y>0&&v.y<.987;
      const theta=slope?Math.atan2(-v.x,v.z):plans.get(r);
      const kind=slope?2:v.y<0||metal.has(r.id)?3:1;
      // A single short stores the direction and finish. Zero means leave
      // the surface untouched. No extra layer of near-coplanar polygons.
      const code=kind*8192+Math.round(theta*1200);
      finish??=new Int16Array(p.count);
      finish[u]=finish[w]=finish[t]=code;
      break;
    }
  }
  return finish;
}

function surface(material,map){
  const mat=material.isShaderMaterial?material:material.clone();
  mat.customProgramCacheKey=()=> 'roof-finish-1';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.roofRelief={value:map};
    const coords='varying vec3 vRoof;\n';
    const custom=mat.isShaderMaterial;
    const position=custom?'position':'transformed';
    const vertex=custom?'vWorld = position;':'#include <project_vertex>';
    const fragment=custom?'vec3 n = normalize(vN), col = vCol;':'#include <color_fragment>';
    shader.vertexShader=coords+'attribute float roofCode;\n'+shader.vertexShader.replace(vertex,`
      ${vertex}
      vRoof = vec3(0.);
      if (roofCode > 0.) {
        float kind = floor(roofCode/8192. + .5);
        float angle = (roofCode-kind*8192.)/1200.;
        vec2 axis = vec2(cos(angle),sin(angle));
        vec3 wp = (modelMatrix * vec4(${position},1.)).xyz;
        vec2 plan = vec2(dot(axis,wp.xz),dot(vec2(-axis.y,axis.x),wp.xz));
        if(kind==2.) {
          vec3 n = normalize(mat3(modelMatrix)*normal);
          plan.y = plan.y*n.y - wp.y*length(n.xz);
          plan /= vec2(9.6,6.4);
        } else if(kind==3.) plan=plan.yx/4.;
        else plan/=8.;
        vRoof = vec3(plan,kind);
      }
    `);
    shader.fragmentShader=coords+'uniform sampler2D roofRelief;\n'+shader.fragmentShader.replace(fragment,`
      ${fragment}
      if(vRoof.z>.5){
        vec3 grain=texture2D(roofRelief,vRoof.xy).rgb;
        ${custom?'col':'diffuseColor.rgb'} *= (vRoof.z<1.5?grain.r:vRoof.z<2.5?grain.g:grain.b)*(255./192.);
      }
    `);
  };
  return mat;
}

export function finishRoofs(features,buildings,data){
  const exclusions=new Set(data.buildings.filter(b=>b.silhouette||b.backdrop).map(b=>b.id));
  const plans=new Map();
  for(const rec of buildings.records)if(!exclusions.has(rec.id))plans.set(rec,bearing(rec.rings[0]));
  const materials=new Map(),map=relief();
  for(const root of [features,buildings.group]){
    root.updateMatrixWorld(true);
    root.traverse(m=>{
      const mat=m.material;
      if(!m.isMesh||m.isInstancedMesh||m.userData.mobile||mat.map||mat.transparent||
         !(mat.isMeshLambertMaterial||mat.isMeshStandardMaterial||mat===buildings.material))return;
      const code=roofFaces(m,buildings.grid,plans);
      if(!code)return;
      m.geometry.setAttribute('roofCode',new T.Int16BufferAttribute(code,1));
      if(mat===buildings.material)return;
      if(!materials.has(mat))materials.set(mat,surface(mat,map));
      m.material=materials.get(mat);
    });
  }
  // Ordinary footprint blocks share one custom shader with the campus
  // silhouettes. Only roof faces inside the colour area have a finish.
  surface(buildings.material,map);
  for(const m of buildings.group.children)if(!m.geometry.hasAttribute('roofCode'))
    m.geometry.setAttribute('roofCode',new T.Int16BufferAttribute(new Int16Array(m.geometry.attributes.position.count),1));
}
