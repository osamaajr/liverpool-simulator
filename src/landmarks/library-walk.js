// Local x east, z south. The west walkway runs *inside* the line of
// the projecting upper floors, from the café to the former Senate House.
import {line} from './exterior.js';
import {deck,bridgeNorth,bridgeSouth,footbridge,footbridgeFloor,approach,junction} from './library-steps.js';
import {plazaFloor} from './library-plaza.js';
export {deck};
export {lower} from './library-plaza.js';
export const plaza=line([200.6,443],[270.8,449.6]);
// The wide strip crosses the mouth of Abercromby Square, then narrows
// at the cellar railings and follows the gable to the cycle stands.
export const chathamFlags={west:-14.735,east:-9.605,north:-72.21,turn:16.32,gable:-12.6,south:37.4};
const cos=Math.cos(plaza.angle),sin=Math.sin(plaza.angle);
export const westRoute=[...approach,[.65,-39.05],[.68,-.68],[2.56,-.75],[2.94,-.41],[4.23,.61],[12.83,.53],[12.89,.12]];
export const northRoute=[junction,[.54,-43.54],[.51,-70.04],[7.69,-70.06]];
const walk=[
  [-.50,-71.12,1.92,.54],
  [1.92,-71.12,8.37,-68.96],
  [1.92,-1.55,2.94,.54]
];
function within(x,z,[x0,z0,x1,z1]){return x>=x0&&x<=x1&&z>=z0&&z<=z1}
export function libraryName(u,v){
  const x=(u-200.6)*cos-(v-443)*sin,z=(u-200.6)*sin+(v-443)*cos;
  if(footbridgeFloor(x,z)>0)return 'Sydney Jones · Footbridge';
  if(walk.some(rect=>within(x,z,rect)))return 'Sydney Jones · Covered walk';
  if(x>=3&&x<8.6&&z>0&&z<=10.2)return 'Chapters Café';
  if(x>18&&x<25.4&&z>0&&z<13)return 'Sydney Jones · Glazed link';
  if(x>8.22&&x<15.44&&z>=-87.19&&z< -70.64)return 'Oxford Street · Bridge';
  return '';
}
export function libraryFloor(u,v){
  if(u<183||u>235||v<370||v>508)return 0;
  const x=(u-200.6)*cos-(v-443)*sin,z=(u-200.6)*sin+(v-443)*cos;
  const bridge=footbridgeFloor(x,z);
  if(bridge)return bridge;
  if(z<=.54&&walk.some(rect=>within(x,z,rect)))return deck;
  return plazaFloor(x,z);
}

export function libraryWalk(T,m,materials,paving,aggregate){
  const {sit,box,post,rod,solid,obstacle,local,finish,contact}=m;
  const rail=0x323b40,ash=0xafaa9e,cap=0xd2cec1,pi=Math.PI;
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
  footbridge(T,m,materials,aggregate);
  // The precast panels lean out at the foot. Only the narrow openings
  // are glazed below the wooden rail. The corner itself is solid.
  const tilted=new T.BoxGeometry();
  const pos=tilted.attributes.position;
  for(let i=0;i<pos.count;i++){
    if(pos.getZ(i)>0&&pos.getY(i)<0)pos.setZ(i,1.43);
  }
  tilted.computeVertexNormals();
  function screen(x,z,len,a,solidEnd=false){
    local(x,z,a,()=>{
      const n=Math.round(len/3),pitch=len/n;
      box(len/2,.92,0,len,1.84,.284,ash);
      for(let j=0;j<n;j++){
        const u=j*pitch,b=solidEnd&&j===n-1?pitch:pitch*.65;
        solid(tilted,u+b/2,1.419,0,b-.011,2.828,.324,0xc5c1b4,aggregate);
        box(u+b/2,2.836,0,b-.009,.029,.339,cap);
        if(b===pitch)continue;
        const mid=u+(b+pitch)/2;
        box(mid,2.536,0,pitch-b,.099,.126,0x544338);
        for(const v of [-1,1])box(mid+v*((pitch-b)/2-.022),2.535,0,.044,.154,.146,rail);
        box(mid,1.39,.165,pitch-b-.085,.822,.078,cap);
        box(mid,1.39,.208,pitch-b-.175,.723,.018,0x333d43);
        box(mid,1.4,.223,pitch-b-.215,.623,.014,0x495e66);
        box(mid,1.39,.239,pitch-b-.195,.033,.028,cap);
        box(mid,1.004,.237,pitch-b-.064,.053,.116,cap);
        box(mid,.483,.222,pitch-b,.964,.25,0xb6b1a1,aggregate);
      }
      obstacle(len/2,0,len,.33,2.85);
    });
  }
  screen(-.5,-71.12,71.12+bridgeNorth,-pi/2);
  screen(-.5,bridgeSouth,.54-bridgeSouth,-pi/2,true);
  screen(8.37,-71.12,8.87,pi);
  screen(-.5,.54,3.44,0,true);
  // Camera under the projecting corner of the library.
  post(-.29,5.562,.281,.08,.192,cap);
  post(-.29,5.445,.281,.123,.105,cap);
  solid(new T.SphereGeometry(1,12,8),-.29,5.395,.281,.102,.107,.102,0x25292b);
  box(8.37,2.72,-70.14,.409,5.44,2.15,ash);
  obstacle(8.37,-70.14,.409,2.15,5.44);
  for(let j=0;j<23;j++){
    const z=-1.1-3.01*j;
    if(Math.abs(z+41.21)<1.62)continue;
    for(let i=-3;i<=3;i++)box(-.113,deck+.009,z+i*.046,.265,.01,.024,rail);
  }
  // Paved returns meet the existing Oxford Street pavements under the
  // bridge. Leave the carriageway and the junction at their original width.
  paving(12.12,-72.33,25.88,3.78,.035);
  paving(15.02,-85.21,34.3,4.16,.035);
  const {west,east,north,turn,gable,south}=chathamFlags;
  for(const [x,z,end] of [[west,north,turn],[gable,turn,south]]){
    paving((x+east)/2,(z+end)/2,east-x,end-z,.026,x-west,turn-end);
  }
  for(const [x,end] of [[-14.41,turn],[-10.54,south]]){
    const mid=(north+end)/2;
    box(x,.043,mid,.17,.04,end-north,ash);
    box(x,.066,mid,.042,.01,end-north,rail);
  }
  box(-6.3,.038,-66,1.98,.074,1.98,0x60503c);
  for(const side of [-1,1]){
    box(-6.3+side,.067,-66,.12,.133,2.09,ash);
    box(-6.3,.067,-66+side,1.93,.133,.12,ash);
  }
  // Tuck the south bin behind the drainage strip at the bend in the square railings.
  for(const [x,z] of [[-14.86,1.86],[-10.34,-61.26]]){
    post(x,.52,z,.293,1.01,rail);post(x,1.024,z,.302,.052,0x505857);
    post(x,1.055,z,.21,.019,0x101614);obstacle(x,z,.58,.58,1.06);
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
