import {oxfordFlags} from './oxford-art.js';
import {rng} from '../geom.js';
import {exterior,line} from './exterior.js';
import {crossingArt} from './crossing-art.js';
import {crossing,limits,kerb,poles,stopBars,posts,north,south,eastWalk,roadway,flagsY,roadY,wood,lawn} from './oxford-plan.js';
import {oxfordFurniture} from './oxford-furniture.js';

const pi=Math.PI,white=0xece9db,black=0x24272b,silver=0x999da1;
export function oxfordCrossing(T,data,buildings){
  const mat=crossingArt(T),m=exterior(T,buildings,mat);
  const {solid,box,local,post,obstacle,finish}=m;
  const sheet=new T.PlaneGeometry().rotateX(-pi/2);
  m.orient(crossing);
  function patch(points,y,material,tint=0xffffff){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    solid(new T.ShapeGeometry(shape).rotateX(-pi/2),0,y,0,1,1,1,tint,material);
  }
  function run(a,b,draw){
    const f=line(a,b);
    local((a[0]+b[0])/2,(a[1]+b[1])/2,f.angle,()=>draw(f.len));
  }
  const flags=oxfordFlags(T,mat,rng(4086280));
  for(const p of [north,south,eastWalk])patch(p,flagsY,flags);
  patch(roadway,roadY,mat.asphalt,0xdddde0);
  // Soft areas end at the ironwork. Gravel and turf both cover the
  // underlying general ground texture, including its path end caps.
  patch(wood,.047,mat.chip,0xb29c83);
  patch(lawn,.048,mat.paint,0x6c8e48);
  const band=(x,z,w,d,col=white,y=roadY+.006)=>box(x,y,z,w,.005,d,col);
  function stripe(a,b,width,col=white){
    run(a,b,len=>band(0,0,len+.015,width,col));
  }
  for(const side of [-1,1]){
    for(let j=1;j<limits.length;j++){
      const a=limits[j-1],b=limits[j];
      run([a,kerb(a,side)],[b,kerb(b,side)],w=>{
        const count=Math.round(w/.91);
        // The lowered edge follows the full studded crossing.
        for(let i=0;i<count;i++){
          const u=w*((i+.5)/count-.5),k=Math.min(1,Math.max(0,Math.abs(u+(a+b)/2)-2.14));
          box(u,.02+.015*k,.062*side,w/count-.008,.044+.032*k,.163,0xb9b5aa);
        }
        box(0,.013,-.103*side,w,.008,.171,0x514d49);
        if(b<=-49||a>=61)band(0,-.225*side,w,.079,0xe6c573);
      });
    }
    for(const x of [-48.84,-23.59,-5.96,12.43,35.77,61])local(x,kerb(x,side)-.205*side,pi/2,()=>{
      solid(sheet,0,.028,0,.354,1,.562,0xffffff,mat.decals,mat.art.drain);
    });
  }
  // Two lines of studs across the road. Only the approaching traffic
  // lane gets a stop bar. Each side has a separate set of zigzags.
  for(let i=0;i<2;i++){
    const s=i?1:-1,x=stopBars[i];
    band(x,s*2.44,.225,4.79);
    for(let n=-9;n<=9;n++)band(s*1.776,n*.51,.103,.106,0xe2dfd6);
    for(const lane of [-1,0,1]){
      const start=lane===-s?2.31:Math.abs(x)+.11;
      const mark=k=>[s*(start+k*2.16),lane*4.48+(k%2?.188:-.188)*s];
      for(let k=0;k<8;k++)stripe(mark(k),mark(k+1),.089);
      const [a,b]=mark(8);band(a,b+.19*s,.096,.46);
      if(lane===-s)band(mark(0)[0],mark(0)[1]+.19*s,.096,.46);
    }
    // Double yellows resume beyond the controlled area. The north
    // side instead opens into the bay outside the Georgian terrace.
    for(const k of [.249,.415]){
      band(-35.34,s*(4.86-k),27.31,.069,0xe9c05c);
      if(s>0)band(41.57,4.86-k,38.88,.069,0xe9c05c);
      else band(28.41,-4.86+k,13.41,.069,0xe9c05c);
    }
  }
  for(let x=24;x<65;x+=6){
    if(-x>limits[0]+1)band(-x,0,2.49,.099);
    band(x,0,2.49,.099);
  }
  const yellow=0xf1bd57;
  // Red surface treatment under the yellow broken edge and legend.
  band(48.046,-2.122,25.746,.293,0x845752,roadY+.002);
  for(const x of [35.17,60.92])band(x,-3.33,.291,2.44,0x845752,roadY+.002);
  band(48.046,-4.57,25.76,.136,yellow);
  for(const x of [35.17,60.92])band(x,-3.34,.073,2.44,yellow);
  for(let x=36.07;x<60.92;x+=2.02)band(x,-2.12,1.03,.076,yellow);
  const furnishings=oxfordFurniture(T,data,m,mat,{run});
  local(54.34,-3.31,-pi/2,()=>solid(sheet,0,.024,0,2.01,1,3.75,0xffffff,furnishings.material,furnishings.bus));
  for(let i=0;i<2;i++){
    const s=i?1:-1;
    // L-shaped charcoal blister tiles extend back to the line of approach.
    local(0,s*4.937,i?pi:0,()=>{
      for(let j=0;j<10;j++)for(let k=0;k<(j<3?11:3);k++)
        solid(sheet,(j-4.5)*.4,.051,-.2-k*.4,.398,1,.398,0xffffff,furnishings.material,furnishings.blister);
    });
    local(...poles[i],i?pi:0,()=>signal(T,m));
  }
  for(const x of posts){
    post(x,.519,-10.22,.059,.959,silver);
    post(x,1.003,-10.22,.06,.025,0xd3d4d1);
    post(x,.101,-10.22,.068,.112,0x686b69);
    obstacle(x,-10.22,.137,.137,1.02);
  }
  finish('Oxford Street · signal crossing and paved approaches',205);
  return m.root;
}

function signal(T,m){
  const {box,rod,solid,obstacle,post,local}=m;
  const lamp=new T.CylinderGeometry(1,1,1,18).rotateX(pi/2);
  const visor=new T.CylinderGeometry(.122,.122,.167,16,1,true,-pi*.586,pi*1.172).rotateX(-pi/2);
  post(0,1.945,0,.062,3.84,silver);
  post(0,.086,0,.105,.079,black);
  obstacle(0,0,.166,.166,3.89);
  for(const s of [-1,1])local(.275*s,0,s*pi/2,()=>{
    for(const h of [2.46,3.48])rod(0,h,-.316,0,h,0,.032,black);
    box(0,2.983,0,.386,1.095,.239,black);
    box(0,2.983,.111,.517,1.238,.044,0xe7e6df);
    box(0,2.983,.146,.453,1.182,.044,0x161b20);
    for(let j=0;j<3;j++){
      const y=3.321-.338*j;
      solid(lamp,0,y,.179,.129,.129,.032,black);
      solid(lamp,0,y,.203,.104,.104,.024,j===2?0x54efae:j===1?0x342822:0x361e23);
      solid(visor,0,y,.26,1,1,1,black);
    }
  });
  box(0,2.926,.276,.331,.754,.231,black);
  for(let j=0;j<2;j++)solid(lamp,0,3.096-.336*j,.399,.134,.134,.059,0x101519);
  const red=0xff5141;
  solid(lamp,0,3.166,.438,.024,.024,.015,red);
  box(0,3.099,.438,.058,.082,.014,red);
  for(const s of [-1,1]){
    box(.017*s,3.03,.438,.021,.082,.014,red);
    rod(s*.026,3.132,.44,s*.045,3.069,.44,.009,red);
  }
  box(.124,1.107,0,.159,.307,.216,0xe5ba43);
  box(.21,1.107,0,.026,.284,.217,black);
  box(.228,1.154,0,.012,.132,.182,white);
  rod(.225,1.035,0,.252,1.035,0,.031,silver);
  rod(0,3.726,0,0,3.83,.225,.031,black);
  box(0,3.846,.264,.175,.104,.278,silver);
  box(0,3.827,.405,.129,.083,.018,black);
}
