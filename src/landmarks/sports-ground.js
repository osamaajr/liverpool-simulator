import {courtRise} from './xjtlu.js';
import {line,exterior} from './exterior.js';
import {calisthenics,gymTrees} from './calisthenics.js';

const centre=line([65.5,342.4],[71.7,256.4]);
const dark=0x243139,metal=0xa5b0b4,white=0xf4f1df,blue=0x175a8d;
const pi=Math.PI;
export const sportsPaving=[
 [81,186,105,188,93,339,65,337,72,253,81,253],
 [103,201,146,204.5,145,220,102,217]
].map(r=>({k:'paving',rings:[r]}));
export const sportsTrees=[
  ...gymTrees,100.2,226.7,99.5,237.1,
  77.9,228.6,77.4,245.4,65.6,224.5,50.2,223.3,48.7,245.5,34.5,244.8,
  79.6,261.9,79.4,280.4,84.4,294.6,82.2,315.7,75.9,332.7,
  113.1,188.3,146.6,181.6,146.1,197.2,106.8,239.4,115.2,238.8,122.6,238.9
];
export const inSport=(x,z)=>(z>181&&z<220&&x>83&&x<147)||(z>=220&&z<225&&x>89&&x<102)||(z>251&&z<335&&x>66&&x<87);
export function sportsGround(T,buildings){
  const paint=new T.MeshLambertMaterial({vertexColors:true});
  const model=exterior(T,buildings,{paint});
  const {root,matrix,box,post,rod,orient,local,solid,finish,obstacle}=model;
  const pane=new T.MeshPhongMaterial({color:0x84bccb,transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide});
  const sheet=new T.PlaneGeometry();
  orient(centre);
  for(const x of [42,centre.len]){
    for(const d of [-1,1]){
      const a=x+d*4.73;
      for(const dx of [-.15,.15])rod(a+dx,0,1.02,x+dx,15.8,1.02,.194,white);
      if(d>0)for(const y of [4,8,12]){
        const w=4.73*(1-y/15.8);
        box(x,y,1.02,w*2,.19,.32,white);
      }
    }
  }
  post(56,6,0,3.1,12,0xc5c7c4);obstacle(56,1.25,5.7,3.2,12);
  for(let i=1;i<8;i++)post(56,i*1.49,0,3.12,.045,metal);
  box(56,7,3.1,.72,7.92,.13,dark);
  for(let i=0;i<6;i++)box(56,4+i*1.33,3.19,.71,.065,.06,metal);
  // Outdoor recreation strip on the pedestrian side.
  for(const x of [21.6,51.2]){
    box(x,.03,6.9,10.8,.06,9.6,0x475762);
    for(const d of [-1,1]){
      box(x+d*2.48,.069,4.7,.072,.016,5.05,white);
      box(x+d*5.2,.069,6.9,.072,.016,9.36,white);
    }
    box(x,.069,7.23,4.98,.016,.07,white);
    for(let j=0;j<24;j++){
      const a=j*pi/24,b=a+pi/24;
      rod(x+2*Math.cos(a),.069,7.23+2*Math.sin(a),x+2*Math.cos(b),.069,7.23+2*Math.sin(b),.035,white);
    }
    post(x,1.68,2.6,.092,3.36,dark);obstacle(x,2.6,.22,.22,3.4);
    rod(x,3.24,2.6,x,3.56,3.68,.082,dark);
    box(x,3.49,3.69,1.83,1.08,.1,white);
    box(x,3.35,3.76,.66,.51,.06,dark);box(x,3.35,3.8,.57,.42,.04,white);
    solid(new T.TorusGeometry(.232,.024,5,24).rotateX(pi/2),x,3.05,4.01,1,1,1,0xe95220);
    for(let j=0;j<12;j++){
      const a=j*pi/6;rod(x+.22*Math.cos(a),3.05,4.01+.22*Math.sin(a),x+.15*Math.cos(a+.4),2.68,4.01+.15*Math.sin(a+.4),.009,white);
    }
  }
  for(const x of [43,76.6]){
    box(x,.75,4.48,1.53,.09,2.74,blue);box(x,.86,4.48,1.68,.17,.035,metal);
    for(const s of [-1,1]){
      box(x+s*.74,.8,4.48,.025,.012,2.71,white);
      box(x,.36,4.48+s*.86,1.15,.72,.16,metal);
    }
    obstacle(x,4.48,1.53,2.74,.95);
  }
  // Low brick planters flank the pedestrian approach.
  for(const x of [62.8,81.4]){
    box(x,.33,9.66,5.67,.66,2.35,0x976444);
    box(x,.674,9.66,5.79,.096,2.48,dark);
    box(x,.721,9.66,5.45,.063,2.18,0x55412c);
    obstacle(x,9.66,5.79,2.48,.75);
    const leaf=new T.IcosahedronGeometry();
    for(let j=0;j<45;j++)solid(leaf,x-2.53+j%15*.36,.84,8.96+.68*Math.floor(j/15),.39,.23+.14*Math.sin(j*17),.48,j%3?0x618132:0x415d27);
  }
  finish('Sports Centre approach');
  // Mapped pair of padel pitches. Keep a full 20 by 10 m inside each enclosure.
  orient(line([104.3,202.1],[145.1,205.4]));
  matrix.elements[13]=courtRise;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#192832';
  ctx.fillRect(0,0,4,64);ctx.fillRect(0,0,64,4);
  const grid=new T.CanvasTexture(canvas);grid.wrapS=grid.wrapT=T.RepeatWrapping;
  const mesh=new T.MeshBasicMaterial({map:grid,side:T.DoubleSide,alphaTest:.35});
  function fence(x,y,z,w,h,glass=false){
    solid(sheet,x,y,z,w,h,1,white,glass?pane:mesh,[0,0,w*12,h*12]);
  }
  for(const mid of [10.23,30.77])local(mid,6.72,0,()=>{
    box(0,.022,0,20.45,.044,12.94,0x395e68);
    box(0,.049,0,20,.015,10,0x1c77af);
    box(0,.06,0,14,.01,.057,white);
    local(0,0,pi/2,()=>fence(0,.495,0,10,.9));
    box(0,.95,0,.06,.044,10,white);obstacle(0,0,.08,10,.95+courtRise);
    for(const s of [-1,1]){
      box(s*6.95,.06,0,.055,.01,10,white);
      local(s*10,0,pi/2,()=>{
        fence(0,1.55,0,10,3,true);fence(0,3.55,0,10,1);
        for(let j=-5;j<=5;j+=2)post(j,2,0,.055,4.1,dark);
        for(const y of [3.05,4.05])box(0,y,0,10,.07,.07,dark);
        obstacle(0,0,10,.08,4+courtRise);
      });
      for(const t of [-1,1]){
        const z=t*5;
        fence(s*8,1.55,z,4,3,true);fence(s*3.56,1.55,z,4.88,3);
        box(s*5.56,3.05,z,8.88,.068,.08,dark);
        obstacle(s*5.56,z,8.88,.083,3.1+courtRise);
        for(const a of [1.12,3.55,6,8])post(a*s,1.56,z,.052,3.1,dark);
        post(4.6*s,3,z+.17*t,.079,6,dark);
        box(4.6*s,6,z,.79,.32,.34,dark);box(4.6*s,5.96,z-.18*t,.72,.24,.05,white);
      }
    }
  });
  finish('Padel courts · Chatham Street',190);
  calisthenics(T,model);
  finish('Outdoor gym',125);
  return root;
}
