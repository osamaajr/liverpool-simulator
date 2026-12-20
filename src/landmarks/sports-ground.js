import {courtRise} from './xjtlu.js';
import {line,exterior} from './exterior.js';
import {calisthenics,gymTrees} from './calisthenics.js';

const hub=line([84,215.8],[85.8,192.3]),centre=line([65.5,342.4],[71.7,256.4]);
const dark=0x243139,metal=0xa5b0b4,white=0xf4f1df,wood=0xac643a,blue=0x175a8d;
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
  const {root,matrix,box,post,rod,orient,local,solid,profile,finish,obstacle}=model;
  const pane=new T.MeshPhongMaterial({color:0x84bccb,transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide});
  const sheet=new T.PlaneGeometry();
  function rail(a,b,y,Y,z){
    const n=Math.ceil((b-a)/1.6);
    for(let i=0;i<=n;i++)post(a+(b-a)*i/n,.53+y+(Y-y)*i/n,z,.032,1.08,metal);
    for(const h of [.55,1.05])rod(a,y+h,z,b,Y+h,z,.033,metal);
  }
  orient(hub);
  // Enclosed link fits between the two surveyed building outlines.
  // The west end steps back behind the Sphinx lightwell. Its glazed
  // ground floor and enclosed upper walkway line up with the pub fascia.
  const back=-51.15;
  box(26.32,4.3,(back+.125)/2,6.32,8.6,.125-back,0x473e39);
  obstacle(26.32,(back+.125)/2,6.32,.125-back,8.6);
  local(26.32,back,Math.PI,()=>{
    box(0,3.45,.18,6.46,.829,.48,0xb2b2ae);
    box(0,7.95,.054,6.39,1.318,.16,0x384149);
    for(const [y,h] of [[1.506,2.95],[5.54,3.26]]){
      for(let j=-2;j<=2;j++){
        const x=j*1.255;
        box(x,y,.052,1.244,h,.13,j%2?0x35434a:0x405461);
        solid(sheet,x,y,.128,1.176,h-.092,1,0xacc2ce,pane);
        box(x-.61,y,.143,.067,h,.107,dark);
        box(x,y+.692,.141,1.24,.064,.111,dark);
      }
      box(0,y+h/2,.116,6.34,.088,.16,dark);
    }
    box(0,8.599,.061,6.49,.109,.348,metal);
  });
  box(26.32,4.45,.41,6.35,.38,2.2,0x706059);
  for(let i=0;i<4;i++)box(24.05+1.5*i,2,.22,1.44,4,.21,0x304450);
  box(11.79,.66,1.18,23.58,1.32,2.42,wood);
  for(let j=0;j<10;j++)box(3.34,.071+j*.13,2.406,6.67,.117,.047,j%2?0xb77444:0x985536);
  box(11.79,1.32,1.18,23.58,.045,2.42,0xcdc1ad);
  for(let i=0;i<8;i++){
    const h=(8-i)*.165,z=2.39+(i+.5)*.36;
    box(8.39,h/2,z,3.21,h,.36,0xbab2a2);
    box(8.39,h,z+.15,3.23,.029,.064,white);
  }
  for(const x of [6.8,10])local(x,2.39,-pi/2,()=>rail(0,2.88,1.32,0,0));
  profile([[10,0],[23.55,0],[11.6,1.32],[10,1.32]],2.38,1.68,wood);
  for(const z of [2.42,4.03])rail(11.6,23.55,1.32,0,z);
  rail(0,6.79,1.32,1.32,2.38);
  obstacle(3.39,2.38,6.76,.08,2.38);
  for(const z of [2.42,4.03])obstacle(17.58,z,11.89,.072,1.77);
  const c=Math.cos(hub.angle),s=Math.sin(hub.angle);
  buildings.steps502=(X,Z)=>{
    if(X<83||X>92||Z<191||Z>217)return 0;
    const x=(X-84)*c-(Z-215.8)*s,z=(X-84)*s+(Z-215.8)*c;
    if(x<0||x>23.56||z<0)return 0;
    if(z<2.39)return 1.32;
    if(x>=6.78&&x<=10)return Math.max(0,1.32-.165*Math.floor((z-2.39)/.36));
    if(x>10&&z<4.07)return Math.min(1.32,(23.55-x)*1.32/11.95);
    return 0;
  };
  // Timber cheeks and transverse rails on the entrance landing.
  for(const x of [6.68,10.11])local(x,2.39,-pi/2,()=>{
    profile([[0,0],[2.88,0],[2.88,.124],[0,1.32]],-.085,.17,wood);
  });
  rail(10.03,11.6,1.32,1.32,4.03);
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
  finish('Guild link, 502 approach and Sports Centre');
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
