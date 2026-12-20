// Local x east, z south. The west walkway runs *inside* the line of
// the projecting upper floors, from the café to the former Senate House.
import {line} from './exterior.js';
export const plaza=line([200.6,443],[270.8,449.6]);
export const deck=1.5,lower=.48,head=8.5,tread=.355,steps=6,foot=head+steps*tread;
export const ramp=z=>deck-(deck-lower)*Math.max(0,Math.min(1,(z-head)/16));
export const stairs=z=>deck-(deck-lower)/steps*Math.max(0,Math.min(steps,Math.ceil((z-head)/tread)));
const cos=Math.cos(plaza.angle),sin=Math.sin(plaza.angle);
// Gentle transition through the glazed link between the two wings.
export const linkLevel=z=>deck-(deck-lower)*Math.max(0,Math.min(1,(z+1.5)/17));
export const westRoute=[[-12.56,-50.9],[-7.31,-50.9],[-7.31,-43.15],[-5.15,-43.15],
  [-5.15,-41.21],[.71,-41.21],[.71,-.58],[3,-.42],[12.89,.46],[12.89,-4.7]];
const flights=[
  {x:-10.05,z:-50.9,count:5,base:0,angle:0},
  {x:-7.31,z:-48.33,count:8,base:5,angle:-Math.PI/2}
];
const rise=deck/13,run=.39;
const pads=[
  // centre, width, depth, height
  [.72,-35.9,2.47,68.8,deck],[1.22,-.45,3.44,2.1,deck],
  [-3.32,-41.21,5.74,2.1,deck],[-6.3,-43.125,4.46,1.75,deck],
  [-7.31,-44.61,2.44,1.22,deck],[-7.31,-50.18,2.44,3.7,5*rise]
];
export function libraryName(u,v){
  const x=(u-200.6)*cos-(v-443)*sin,z=(u-200.6)*sin+(v-443)*cos;
  if(x>=21.24&&x<72.46&&z>=15.76&&z<62.32)return 'Sydney Jones · Grove Wing';
  if(x>=25.4&&x<=32.31&&z>=-18.39&&z<15.87)return 'Sydney Jones · Link';
  if(x>=1.92&&x<=25.4&&z>=-70.5&&z< -1.55)
    return x<10.65&&z> -12.34?'Chapters Café':'Sydney Jones · Abercromby Wing';
  if(x>=-8.51&&x<=1.92&&z>=-52&&z< -40.16&&libraryFloor(u,v)>0)return 'Sydney Jones · Footbridge';
  return '';
}
export function libraryFloor(u,v){
  if(u<183||u>274||v<370||v>513)return 0;
  const x=(u-200.6)*cos-(v-443)*sin,z=(u-200.6)*sin+(v-443)*cos;
  if(x>=21.24&&x<72.46&&z>=15.76&&z<62.32)return lower;
  if(x>=25.4&&x<=32.31&&z>=-18.39&&z<15.87)return linkLevel(z);
  if(x>=22.6&&x<25.43&&z>=-1.55&&z<=2.2)return deck;
  if(z<0){
    for(const f of flights){
      const t=f.angle?z-f.z:x-f.x,d=f.angle?x-f.x:z-f.z;
      if(t>=0&&t<=f.count*run&&Math.abs(d)<=1.2)return rise*Math.min(f.base+f.count,f.base+1+Math.floor(t/run));
    }
    if(x>=1.92&&x<=(z< -18.46?25.28+.0117*(z+18.46):25.4)&&z>=-70.5)return deck;
  }
  if(x<3&&z<1){
    for(const [a,b,w,d,h] of pads)if(Math.abs(x-a)<=w/2+.004&&Math.abs(z-b)<=d/2+.004)return h;
  }
  if(z< -1.6||z>60||x< -1.32||x>22.6)return 0;
  if(x>=2.94&&(z<=head||(x<8.6&&z<=10.2)))return deck;
  if(z<foot&&x>=8.6&&x<=16.5)return stairs(z);
  if(x>=16.5&&x<=19.05&&z<=24.5)return ramp(z);
  if(z<head||x>19.05)return 0;
  return Math.min(lower,Math.max(0,.12*Math.ceil((x+1.32)/.33)),lower*Math.min(1,(60-z)/8));
}

export function libraryWalk(T,m,materials,paving){
  const {sit,box,post,rod,solid,obstacle,local,finish,contact}=m;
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
  // A thin deck on piers leaves daylight under the bridge.
  for(const [x,z,w,d,h] of pads){
    if(x===-3.32){
      box(x,h-.135,z,w,.27,d,ash);
      for(let j=0;j<10;j++)box(x+(j-4.5)*.574,h-.008,z,.565,.02,d,cap);
      for(const a of [-5.32,-1.08])box(a,.64,z,.34,1.28,1.91,ash);
    }else if(x===.72){
      box(x,h-.14,z,w,.28,d,ash);
      box(x,h-.012,z,w,.027,d,0x787672);
    }else paving(x,z,w,d,h);
  }
  // Upper connecting landing above the ashlar cheek walls.
  for(const f of flights)local(f.x,f.z,f.angle,()=>{
    for(let i=0;i<f.count;i++){
      const h=(f.base+i+1)*rise;
      paving((i+.5)*run,0,run,2.4,h);
      box(.032+i*run,h+.008,0,.056,.011,2.38,cap);
    }
    for(const s of [-1,1])for(let i=0;i<f.count;i++){
      const h=(f.base+i+1)*rise+.15;
      box((i+.5)*run,h/2,s*1.23,run,h,.145,ash);
      obstacle((i+.5)*run,s*1.23,run,.145,h);
    }
  });
  function balustrade(x,z,w,a,h=deck){
    local(x,z,a,()=>{
      const n=Math.ceil(w/1.3);
      for(let j=0;j<=n;j++)post(j*w/n,h+.55,0,.033,1.1,rail);
      for(let j=1;j<n*8;j++)box(j*w/(n*8),h+.52,0,.024,.9,.024,rail);
      for(const y of [.11,1.02,1.1])box(w/2,h+y,0,w,.044,.045,rail);
      obstacle(w/2,0,w,.08,h+1.1);
    });
  }
  balustrade(-4.1,-42.24,3.63,0);
  balustrade(-6.16,-40.19,5.69,0);
  balustrade(-6.16,-42.25,2.06,-pi/2);
  balustrade(-8.49,-42.25,2.33,0);
  balustrade(-6.12,-45.16,1.17,-pi/2);
  balustrade(-6.12,-44,2.02,0);
  balustrade(-8.51,-52,2.4,0,5*rise);
  balustrade(-8.49,-45.15,2.9,-pi/2);
  balustrade(-4.1,-44,1.77,-pi/2);
  balustrade(-6.11,-52,3.65,-pi/2,5*rise);
  balustrade(-8.51,-49.65,1.32,-pi/2,5*rise);
  balustrade(-.47,.52,3.42,0);
  balustrade(-.47,-70.26,2.32,0);
  // Outboard concrete panels have slots looking down into the planted strip.
  for(const [a,b] of [[-70.3,-42.25],[-40.18,.54]]){
    const n=Math.round((b-a)/3),step=(b-a)/n;
    for(let j=0;j<n;j++){
      const z=a+step*(j+.5);
      box(-.495,1.408,z,.26,2.8,step*.58,ash);
      box(-.495,1.26,z,.245,1.52,step,ash);
      box(-.495,2.734,z,.265,.128,step,cap);
      for(let k=0;k<3;k++)box(-.495,2.16+.17*k,z-.46*step,.041,.033,step*.53,rail);
    }
    obstacle(-.495,(a+b)/2,.26,b-a,2.83);
  }
  // Drain slots and joints between the precast screens.
  for(let j=0;j<23;j++){
    const z=-1.1-3.01*j;
    if(Math.abs(z+41.21)<1.62)continue;
    box(-.637,1.352,z,.009,2.671,.024,0x7f7c74);
    box(-.343,1.357,z,.016,2.671,.024,0x7f7c74);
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
