// Local x east, z south. The west walkway runs *inside* the line of
// the projecting upper floors, from the café to the former Senate House.
import {line} from './exterior.js';
export const plaza=line([200.6,443],[270.8,449.6]);
export const deck=1.5,lower=.48,head=8.5,tread=.355,steps=6,foot=head+steps*tread;
export const ramp=z=>deck-(deck-lower)*Math.max(0,Math.min(1,(z-head)/16));
export const stairs=z=>deck-(deck-lower)/steps*Math.max(0,Math.min(steps,Math.ceil((z-head)/tread)));
const cos=Math.cos(plaza.angle),sin=Math.sin(plaza.angle);
// Way 1497813530 and its approaches. The lower line includes level
// pavement before and after the flight. The upper run measures 3.53 m.
export const westRoute=[[-12.56,-50.76],[-7.26,-50.96],[-7.30,-48.33],[-7.39,-44.80],
  [-7.39,-43.15],[-5.15,-43.15],[-5.15,-41.07],[.06,-41.24],[.62,-41.25],
  [.65,-39.05],[.68,-.68],[2.56,-.75],[2.94,-.41],[4.23,.61],[12.83,.53],[12.89,-.72]];
export const northRoute=[westRoute[8],[.54,-43.54],[.51,-70.04],[7.69,-70.06]];
const rise=deck/13;
function strip(a,b,width){
  const frame=line(a,b),[x,z]=a,c=Math.cos(frame.angle),s=Math.sin(frame.angle);
  return {...frame,x,z,width,along:(u,v)=>(u-x)*c-(v-z)*s,across:(u,v)=>(u-x)*s+(v-z)*c};
}
const approach=line(westRoute[0],westRoute[1]);
const flights=[
  {...strip(approach.xy(2.1,0),approach.xy(4.1,0),2.38),count:5,base:0},
  {...strip(westRoute[2],westRoute[3],2.38),count:8,base:5}
];
const span=strip(westRoute[6],westRoute[7],2.08);
// Opposite corners of each landing, shared by geometry and height tests.
const pads=[
  [-8.53,-52.15,-6.09,-48.29,5*rise],
  [-8.58,-44.84,-6.20,-42.12,deck],
  [-6.20,-44.19,-4.11,-42.12,deck],
  [-6.20,-42.12,-4.11,-40.03,deck]
];
const walk=[
  [-.50,-71.12,1.92,.54],
  [1.92,-71.12,8.37,-68.96],
  [1.92,-1.55,2.94,.54]
];
function within(x,z,[x0,z0,x1,z1]){return x>=x0&&x<=x1&&z>=z0&&z<=z1}
export function libraryName(u,v){
  const x=(u-200.6)*cos-(v-443)*sin,z=(u-200.6)*sin+(v-443)*cos;
  if(x> -11&&x<1.92&&z>=-52.15&&z< -40&&libraryFloor(u,v)>0)return 'Sydney Jones · Footbridge';
  if(walk.some(rect=>within(x,z,rect)))return 'Sydney Jones · Covered walk';
  if(x>=3&&x<8.6&&z>0&&z<=10.2)return 'Chapters Café';
  if(x>18&&x<25.4&&z>0&&z<13)return 'Sydney Jones · Glazed link';
  if(x>8.22&&x<15.44&&z>=-87.19&&z< -70.64)return 'Oxford Street · Bridge';
  return '';
}
export function libraryFloor(u,v){
  if(u<183||u>235||v<370||v>508)return 0;
  const x=(u-200.6)*cos-(v-443)*sin,z=(u-200.6)*sin+(v-443)*cos;
  if(x>=22.6&&x<25.43&&z>=-1.55&&z<=2.2)return deck;
  if(z< -39&&z> -53&&x<.15){
    for(const f of flights){
      const t=f.along(x,z);
      if(t>=0&&t<=f.len&&Math.abs(f.across(x,z))<=f.width/2)
        return rise*(f.base+Math.min(f.count,1+Math.floor(t*f.count/f.len)));
    }
    if(span.along(x,z)>=0&&span.along(x,z)<=span.len&&Math.abs(span.across(x,z))<=span.width/2)return deck;
    for(const p of pads)if(within(x,z,p))return p[4];
  }
  if(z<=.54&&walk.some(rect=>within(x,z,rect)))return deck;
  if(z< -1.55||z>60||x< -1.32||x>22.6)return 0;
  if(x>=2.94&&(z<=head||(x<8.6&&z<=10.2)))return deck;
  if(z<foot&&x>=8.6&&x<=16.5)return stairs(z);
  if(x>=16.5&&x<=19.05&&z<=24.5)return ramp(z);
  if(z<head||x>19.05)return 0;
  return Math.min(lower,Math.max(0,.12*Math.ceil((x+1.32)/.33)),lower*Math.min(1,(60-z)/8));
}

export function libraryWalk(T,m,materials,paving){
  const {sit,box,post,rod,solid,obstacle,local,finish,contact,profile}=m;
  const rail=0x323b40,ash=0xafaa9e,cap=0xd2cec1,pi=Math.PI;
  const leaf=new T.IcosahedronGeometry(1,1);
  // Light wells behind the footbridge, with narrow basement lights.
  box(1.85,.73,-35.93,.17,1.46,68.82,ash);
  for(let j=0;j<22;j++){
    const z=-3.11-j*3.05;
    box(1.74,.79,z,.11,.73,1.52,0x29383e);
    box(1.66,.82,z,.04,.54,1.36,0x708287);
    box(1.61,.475,z,.26,.077,1.54,cap);
    box(1.61,.79,z,.08,.61,.058,rail);
  }
  // The covered walk turns at the northern corner and ends against
  // the bearing of the enclosed bridge.
  for(const [x,z,X,Z] of walk){
    box((x+X)/2,deck-.154,(z+Z)/2,X-x,.278,Z-z,ash);
    box((x+X)/2,deck-.014,(z+Z)/2,X-x,.029,Z-z,0x777575);
  }
  box(5.16,.685,-69,6.51,1.37,.21,ash);
  obstacle(5.16,-69,6.51,.21,deck);
  for(const [x,z,X,Z,h] of pads){
    paving((x+X)/2,(z+Z)/2,X-x,Z-z,h);
    obstacle((x+X)/2,(z+Z)/2,X-x,Z-z,h-rise-.03);
  }
  // Continuous sloping cheeks, jointed paving and nosings. Neither
  // flight has a handrail. The guard starts on the landings.
  for(const f of flights)local(f.x,f.z,f.angle,()=>{
    const run=f.len/f.count,w=f.width;
    for(let i=0;i<f.count;i++){
      const h=(f.base+i+1)*rise;
      paving((i+.5)*run,0,run,w,h);
      box(i*run+.024,h+.005,0,.058,.013,w,cap);
      box(i*run-.003,h-.041,0,.009,.036,w,0x8c8579);
      for(let j=-1;j<=1;j++)box((i+.5)*run,h+.005,j*w/4,run,.005,.009,0x8b847c);
    }
    const y=(f.base+1)*rise+.073,Y=y+f.count*rise;
    for(const side of [-1,1]){
      const z=side*w/2;
      profile([[0,0],[f.len,0],[f.len,Y],[0,y]],z-.089,.178,ash);
      profile([[0,y],[f.len,Y],[f.len,Y+.047],[0,y+.047]],z-.1,.2,cap);
      obstacle(f.len/2,z,f.len,.18,Y+.047);
    }
  });
  function guard(x,z,len,a,h=deck){
    local(x,z,a,()=>{
      box(len/2,h+.153,0,len,.33,.195,ash);
      box(len/2,h+.336,0,len+.019,.049,.222,cap);
      const n=Math.ceil(len/1.4);
      for(let j=0;j<=n;j++){
        const u=.052+(len-.104)*j/n;
        box(u,h+.711,0,.053,.733,.056,rail);
        box(u,h+.382,0,.124,.044,.121,rail);
      }
      for(const level of [.51,.74,1.061])rod(0,h+level,0,len,h+level,0,level>1?.033:.019,rail);
      obstacle(len/2,0,len,.196,h+1.1);
    });
  }
  // The oblique span turns off the last landing over the planted strip.
  local(span.x,span.z,span.angle,()=>{
    const len=span.len-.525;
    box(len/2,deck-.184,0,len,.31,span.width,ash);
    box(len/2,deck-.038,0,len,.063,span.width,0x817f79);
    for(let i=0;i<8;i++)for(let j=-1;j<=1;j++)
      box((i+.5)*len/8,deck-.009,j*.685,len/8-.012,.025,.676,cap);
    for(const x of [.382,len-.29]){
      box(x,.54,0,.256,1.08,1.62,ash);
      box(x,1.119,0,.433,.105,1.87,0x77746f);
    }
    for(const side of [-1,1]){
      box(len/2,1.203,.91*side,len,.21,.187,0x8d8981);
      const start=side===1?0:1.009;
      guard(start,.996*side,len-start,0);
    }
    obstacle(len/2,0,len,span.width,deck-.026);
  });
  for(const p of [
    [-8.53,-52.11,2.43,0,5*rise],[-6.12,-52.11,3.78,-pi/2,5*rise],
    [-8.49,-49.68,1.36,-pi/2,5*rise],[-8.55,-44.8,2.66,-pi/2],
    [-8.55,-42.16,2.405,0],[-6.145,-42.16,2.09,-pi/2],
    [-6.145,-40.07,1.045,0],[-6.19,-44.8,.655,-pi/2],
    [-6.19,-44.145,2.044,0],[-4.146,-44.145,2.04,-pi/2]
  ])guard(...p);
  // Precast parapet with basement lights and horizontal rails in slots.
  function screen(x,z,len,a){
    local(x,z,a,()=>{
      const n=Math.round(len/3),pitch=len/n;
      box(len/2,.92,0,len,1.84,.284,ash);
      for(let j=0;j<n;j++){
        const u=j*pitch,b=pitch*.57;
        box(u+b/2,2.312,0,b,.994,.324,ash);
        box(u+b/2,2.82,0,b+.014,.051,.339,cap);
        for(const y of [2.04,2.29,2.54])box(u+(b+pitch)/2,y,0,pitch-b,.036,.043,rail);
        const mid=u+(b+pitch)/2;
        box(mid,1.41,.165,pitch-b-.085,.826,.078,cap);
        box(mid,1.41,.208,pitch-b-.175,.723,.018,0x333d43);
        box(mid,1.42,.223,pitch-b-.215,.623,.014,0x495e66);
        box(mid,1.41,.239,pitch-b-.195,.033,.028,cap);
        box(mid,1.024,.237,pitch-b-.064,.053,.116,cap);
        box(u+.021,1.412,.164,.014,2.75,.007,0x888178);
      }
      obstacle(len/2,0,len,.33,2.83);
    });
  }
  screen(-.50,-71.12,28.885,-pi/2);
  screen(-.50,-40.225,40.765,-pi/2);
  screen(8.37,-71.12,8.87,pi);
  screen(-.5,.54,3.44,0);
  box(8.37,2.72,-70.14,.409,5.44,2.15,ash);
  obstacle(8.37,-70.14,.409,2.15,5.44);
  for(let j=0;j<23;j++){
    const z=-1.1-3.01*j;
    if(Math.abs(z+41.21)<1.62)continue;
    for(let i=-3;i<=3;i++)box(-.113,deck+.009,z+i*.046,.265,.01,.024,rail);
  }
  // Slim rail and mixed hedge stop either side of the crossing.
  for(const [a,b] of [[-70,-42.38],[-40,-1.6]]){
    const len=b-a;
    for(let j=0;j<len;j+=.16)box(-3.35,.504,a+j,.025,.99,.025,rail);
    for(const y of [.14,.88])box(-3.35,y,(a+b)/2,.053,.053,len,rail);
    obstacle(-3.35,(a+b)/2,.077,len,1);
    for(let j=a+.8;j<b-.4;j+=1.09){
      solid(leaf,-2.12,.446,j,.92,.73+.23*Math.sin(j*3),.89,0x678257,materials.shrub);
    }
  }
  // Paved returns meet the existing Oxford Street pavements under the
  // bridge. Leave the carriageway and the junction at their original width.
  paving(12.12,-72.33,25.88,3.78,.035);
  paving(15.02,-85.21,34.3,4.16,.035);
  // Paved Chatham Street beside the garden, lined with drainage channels.
  paving(-12.17,-28.62,5.13,87.18,.026);
  for(const x of [-14.41,-9.8]){
    box(x,.043,-28.62,.17,.04,87.21,ash);
    box(x,.066,-28.62,.042,.01,87.21,rail);
  }
  for(const z of [-66,-58,-36,-27,-15,-3]){
    box(-6.3,.038,z,1.98,.074,1.98,0x60503c);
    for(const side of [-1,1]){
      box(-6.3+side,.067,z,.12,.133,2.09,ash);
      box(-6.3,.067,z+side,1.93,.133,.12,ash);
    }
  }
  for(const [x,z] of [[-13.19,-4.63],[-10.34,-61.26],[1.13,10.94],[7.4,11.87]]){
    const y=x>0?lower:0;
    post(x,y+.52,z,.293,1.01,rail);post(x,y+1.024,z,.302,.052,0x505857);
    post(x,y+1.055,z,.21,.019,0x101614);obstacle(x,z,.58,.58,y+1.06);
  }
  finish('Sydney Jones · raised walk, footbridge and Chatham Street steps',170);
  // Three mapped timber picnic tables. Leave the window-side route open.
  for(const [x,z] of [[5.60,2.31],[5.69,5.24],[5.66,7.96]])local(x,z,0,()=>{
    for(const s of [-1,1]){
      for(const side of [-1,1])rod(s*.684,deck+.038,side*.593,s*.684,deck+.736,side*.188,.065,0x70523c);
      box(s*.684,deck+.374,0,.119,.11,1.682,0x70523c);
      for(let i=-1;i<=1;i++)box(0,deck+.468,.712*s+i*.117,1.976,.073,.11,0xbb9061,materials.timber);
      obstacle(0,s*.712,1.97,.36,deck+.5);
      sit(0,deck+.5,s*.712,1.97,s>0?0:Math.PI,'table');
    }
    for(let i=-3;i<=3;i++)box(0,deck+.777,i*.113,1.976,.079,.106,0xcfaa79,materials.timber);
    for(const u of [-.678,.678])for(let j=-3;j<=3;j++)post(u,deck+.819,j*.113,.011,.009,rail);
    box(0,deck+.588,0,1.41,.106,.072,0x765640);
    obstacle(0,0,1.976,.78,deck+.818);
    contact(0,deck+.014,-.96,2.29,1.97);
  });
  finish('Chapters · terrace tables and benches',90);
}
