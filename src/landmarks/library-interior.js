import {plaza,deck} from './library-walk.js';
import {atlas} from './surfaces.js';

// A single probe for the backed windows and clear terrace balustrades.
let windows;
export function libraryGlass(T){
  if(windows)return windows;
  const target=new T.WebGLCubeRenderTarget(256,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const pane=opacity=>{
    const material=new T.MeshBasicMaterial({envMap:target.texture,vertexColors:true,
      transparent:true,opacity,side:T.DoubleSide,depthWrite:false});
    // Compute the viewing angle per fragment. The full west curtain runs
    // for 69 m, so using the angle at each corner would over-tint its centre.
    material.onBeforeCompile=shader=>{
      const varyings='varying vec3 paneRay; varying vec3 paneNormal;\n';
      shader.vertexShader=varyings+shader.vertexShader.replace('#include <envmap_vertex>',`
        #include <envmap_vertex>
        paneRay = mvPosition.xyz;
        paneNormal = transformedNormal;
      `);
      shader.fragmentShader=varyings+shader.fragmentShader.replace('#include <envmap_fragment>',`
        #include <envmap_fragment>
        float facing = abs(dot(normalize(paneRay), normalize(paneNormal)));
        diffuseColor.a += 0.48 * (1.0 - diffuseColor.a) * pow(max(0.0, 1.0 - facing), 4.0);
      `);
    };
    material.forceSinglePass=true;
    return material;
  };
  return windows={target,clear:pane(.145),reflective:pane(.54)};
}

export function captureLibrary(T,renderer,scene,sky){
  const {target,clear,reflective}=libraryGlass(T),hidden=[];
  const camera=new T.CubeCamera(.18,9000,target);
  camera.position.set(197,4.6,445);
  scene.traverse(o=>{
    if(o.visible&&(o.material===clear||o.material===reflective)){
      hidden.push(o);o.visible=false;
    }
  });
  sky.update(camera.position);
  camera.update(renderer,scene);
  for(const mesh of hidden)mesh.visible=true;
}

export function libraryFront(T,m,glass){
  const {box,solid,local,orient,obstacle,finish,post}=m;
  const {decals,art,tile,word}=atlas(T);
  const white=0xeeeae2,stone=0xb9ae9c,alloy=0xcad1d2,black=0x25282a,slate=0x424c56,blue=0x193d65;
  const west=1.92,south=-1.55,north=-68.96,sheet=new T.PlaneGeometry();
  orient(plaza);
  // Seal the floor footprints too, so free map clicks cannot spawn
  // behind the glass. Preserve the recessed public walkway on two sides.
  const fill=(x,z,X,Z)=>obstacle((x+X)/2,(z+Z)/2,X-x,Z-z,5.74);
  fill(west,north,24.7,south);
  fill(8.37,-70.5,24.7,north);
  fill(24.7,-18.25,32.17,south);
  fill(25.53,south,32.17,16);
  fill(21.35,16,72.42,62.16);
  m.matrix.elements[13]=deck;
  function curtain(length,count){
    const pitch=length/count;
    obstacle(length/2,0,length,.21,5.75);
    for(let i=0;i<count;i++){
      const x=(i+.5)*pitch;
      glass(x,2.063,0,pitch,4.126,i%3?0xc3d6d4:0x9fb9c5);
      if(i%4===2)box(x,2.46,.047,pitch,.048,.102,alloy);
    }
    for(const y of [.095,1.014,2.979,4.041])box(length/2,y,.037,length,y<.2?.19:.069,.153,alloy);
    for(let i=0;i<=count;i++){
      box(i*pitch,2.05,.042,.079,4.1,.187,alloy);
      if(i%4!==1)continue;
      box(i*pitch,2.04,.043,.413,4.13,.41,stone);
      box(i*pitch,.132,.044,.427,.264,.43,slate);
      for(let j=-2;j<=2;j++)box(i*pitch+j*.066,2.18,.253,.024,3.81,.018,0x958e80);
      obstacle(i*pitch,.033,.41,.41,5.71);
      post(i*pitch,4.03,.83,.166,.084,black);
      post(i*pitch,3.977,.83,.131,.025,0xffefd6);
    }
  }
  local(west,north,-Math.PI/2,()=>curtain(south-north,47));
  local(8.37,north,Math.PI,()=>curtain(8.37-west,4));
  local(8.37,-70.53,-Math.PI/2,()=>curtain(1.57,1));
  local(west,south,0,()=>curtain(11.52-west,7));
  local(14.26,south,0,()=>curtain(25.43-14.26,8));
  box(12.73,4.236,-35.23,25.46,.251,71.44,0x625f5a);
  for(let j=0;j<234;j++)box(.69,4.09,-.3*j,2.53,.05,.043,stone);
  for(let j=0;j<81;j++)box(1.98+.29*j,4.09,-.55,.043,.05,2.04,stone);
  box(25.22,2.045,-9.99,.39,4.13,17.45,white);

  // Closed sliding doors with transom, manifestation strips and sensor.
  obstacle(12.89,south+.093,2.84,.295,5.75);
  glass(12.89,3.5,south,2.74,1.22);
  for(const s of [-1,1]){
    const x=12.89+.685*s;
    glass(x,1.415,south+.102,1.37,2.83,0xadcad0);
    for(const t of [-1,1])box(x+t*.65,1.415,south+.163,.057,2.83,.062,alloy);
    box(x,.061,south+.171,1.37,.115,.064,alloy);
    for(const y of [1.027,1.42])for(let j=-4;j<=4;j++)
      box(x+j*.135,y,south+.168,.078,.045,.022,white);
    box(x-.571*s,1.19,south+.216,.036,.68,.049,black);
    box(12.89+s*1.43,1.451,south+.176,.118,2.904,.262,alloy);
    box(12.89+s*1.43,1.128,south+.317,.081,.122,.034,slate);
  }
  box(12.89,1.414,south+.165,.021,2.82,.044,black);
  box(12.89,2.874,south+.08,5.53,.208,.36,alloy);
  box(12.89,2.788,south+.29,.246,.068,.108,black);
  box(12.89,4.535,.854,6.26,.624,.252,blue);
  solid(sheet,12.89,4.612,.998,4.59,.332,1,white,decals,art.text('Sydney Jones Library'));
  solid(sheet,12.89,4.359,.999,1.31,.145,1,white,decals,art.text('Entrance'));
  const vinyl=tile(971,8,500,230,()=>{
    word('THE LIBRARY',250,45,65,470,'#fba2b9','bold @px Arial','center');
    word('CAFÉ',250,154,117,420,'#fba2b9','bold @px Arial','center');
  });
  for(const x of [4.1,8.27])solid(sheet,x,2.15,south+.148,1.29,.77,1,0xffffff,decals,vinyl);
  solid(sheet,5.71,.778,10.252,1.613,.73,1,0xffffff,decals,vinyl);
  finish('Sydney Jones · reflective entrance and recessed colonnade');
}
