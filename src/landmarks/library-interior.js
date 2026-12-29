import {entranceFront} from './library-doors.js';
import {fillReflection,probeSizes} from '../reflections.js';
import {plaza,deck} from './library-walk.js';
import {surfaces} from './surfaces.js';

// A single probe for the backed windows and clear terrace balustrades.
let windows;
export function libraryGlass(T){
  if(windows)return windows;
  const target=new T.WebGLCubeRenderTarget(probeSizes.library,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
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

export function captureLibrary(T,renderer,scene,sky,faces){
  const {target,clear,reflective}=libraryGlass(T),hidden=[];
  if(fillReflection(T,target,faces))return target.texture;
  const camera=new T.CubeCamera(.18,9000,target);
  camera.position.set(197,4.6+(scene?.userData?.shift?.(197,445)??0),445);
  scene.traverse(o=>{
    if(o.visible&&(o.material===clear||o.material===reflective)){
      hidden.push(o);o.visible=false;
    }
  });
  sky.update(camera.position);
  camera.update(renderer,scene);
  for(const mesh of hidden)mesh.visible=true;
  return target.texture;
}

// The entrance has used weighted pavement displays. The artwork is an
// in-game cue for Chapters beside the terrace tables.
function chaptersBoard(T,{box,post,local,solid,full,obstacle,contact}){
  const {canvas,texture}=surfaces(T),g=canvas(384,544);
  const ivory='#fff5de',gold='#f6bd73';
  g.fillStyle='#103f42';g.fillRect(0,0,384,544);
  g.strokeStyle=gold;g.lineWidth=3;g.strokeRect(14,14,356,516);
  g.fillStyle=ivory;g.textAlign='center';g.font='bold 78px Georgia';
  g.fillText('Chapters',192,113,328);
  g.fillStyle=gold;g.font='bold 43px Arial';g.fillText('C A F É',192,180);
  // Steam, coffee cup and the two pages of an open book.
  g.lineCap='round';g.lineWidth=8;
  for(const x of [162,192,222]){
    g.beginPath();g.moveTo(x,286);g.bezierCurveTo(x+24,260,x-24,252,x,222);g.stroke();
  }
  g.beginPath();g.arc(262,340,30,-Math.PI/2,Math.PI/2);g.stroke();
  g.fillStyle=ivory;g.beginPath();g.moveTo(118,308);g.lineTo(266,308);
  g.bezierCurveTo(266,441,118,441,118,308);g.fill();
  for(const side of [-1,1]){
    g.save();g.translate(192,456);g.scale(side,1);
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(46,-44,115,-30);
    g.lineTo(115,-8);g.quadraticCurveTo(53,-19,0,13);g.fill();
    g.beginPath();g.moveTo(0,26);g.quadraticCurveTo(53,-5,124,6);g.stroke();g.restore();
  }
  const poster=new T.MeshLambertMaterial({map:texture(g),vertexColors:true});
  const sheet=new T.PlaneGeometry(),metal=0xbdc3c5;
  local(7.43,6.94,.5,()=>{
    contact(0,.009,-.25,.8,.54);
    box(0,.046,0,.74,.086,.49,0x282c30);
    box(0,.106,0,.71,.036,.44,0x303439);
    box(0,.139,0,.66,.03,.38,0x383c40);
    for(const x of [-.206,.206])post(x,.208,0,.028,.15,metal);
    box(0,.743,0,.695,.971,.056,metal);
    for(const turn of [0,Math.PI])local(0,0,turn,()=>{
      solid(sheet,0,.743,.03,.656,.931,1,0xffffff,poster,full);
    });
    obstacle(0,0,.74,.49,deck+1.23,deck);
  });
}

export function libraryFront(T,m,glass,aggregate){
  const {box,local,orient,obstacle,finish,post}=m;
  const white=0xeeeae2,stone=0xb9ae9c,alloy=0xcad1d2,black=0x25282a,slate=0x424c56;
  const west=1.92,south=-1.55,north=-68.96;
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
  entranceFront(T,m,glass,aggregate);
  box(12.73,4.236,-35.23,25.46,.251,71.44,0x625f5a);
  for(let j=0;j<234;j++)box(.69,4.09,-.3*j,2.53,.05,.043,stone);
  box(25.22,2.045,-9.99,.39,4.13,17.45,white);

  chaptersBoard(T,m);
  finish('Sydney Jones · reflective entrance and recessed colonnade');
}
