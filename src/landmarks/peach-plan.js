import {line} from './exterior.js';

// x runs east across Peach Street, z south towards Mathematics. The
// origin lies on the centreline of OSM way 14271121, north of the crossing.
export const peach=line([163.55,94],[263.55,101.715]);
const c=Math.cos(peach.angle),s=-Math.sin(peach.angle);
export const across=(x,z)=>(x-163.55)*c+(z-94)*s;
export const along=(x,z)=>(z-94)*c-(x-163.55)*s;
export const world=points=>points.map(p=>peach.xy(...p));

export const streetExtent=world([[-5,-43],[6.65,-43],[6.65,-9],[21.3,-6],[23,-11],[37,-11],
  [37,-3.1],[68.37,3.95],[68.37,16],[54,17],[54,30],[51,36],[15,36],[15,61],
  [8,61],[8,71.9],[5,74],[-5.5,74],[-5.5,17],[-16,17],[-16,12],[-4.65,11.6],[-5,-7.3]]);
// Positions, crown width and height scale. Preserve the sight lines under
// the mature trees either side of the crossing and the short staked sapling.
export const kioskTrees=[[63.61,36.56],[63.61,43.61]];
export const pits=[
  ...[-1,1].flatMap(s=>[-11.94,-6.64,-1.4,5.87].map((z,i)=>
    [s*3.38,z,...(s===1&&i===3?[.38,.67]:[s>0?.81:.89,1.09+i*.014])])),
  [-12.24,9.46,.625,1.14],[25.1,5.15,.85,1.14],[54,10.95,.76,1.1],[36.52,7.65,.42,.927],
  [8.44,15.94,.442,.91],[9.13,21.68,.54,.962],[47.29,26.15,.43,.95],
  ...kioskTrees.map(([x,z])=>[x,z,.48,1.04]),
  [10.67,59.75,1.19,1.45],[6.38,65.55,1.01,1.23],[6.2,70.74,1.05,1.32]
];
export const peachTrees=pits.map(([x,z,w,h])=>[...peach.xy(x,z),2,w,h]);

// Railway cutting (way 221903001) and the parking aisle under the entrance.
export const cutting=[[27,9.38],[52.19,9.66],[52.3,21.23],[26.82,15.86]];
// The paved strip under the cycle stands retains the south side of the
// slope. The lane is back at street level at the cycle apron.
export const apron={x:34.25,z:31.26,end:44.04};
export const aisle=[[7,0],[22.66,-2.72],[29.86,-2.72],[apron.end,0]];
export const front=27.8,back=35.74;
export const peachCuts=[cutting,[[7,front],[apron.end,front],[apron.end,apron.z],[apron.x,apron.z],[apron.x,back],[7,back]]].map(p=>({ring:world(p)}));
export const bridge={x:28.03,half:2.23,start:21.54,landing:29.64,end:31.08,rise:.29};
export function ramp(z){
  return .025+bridge.rise*Math.min(1,Math.max(0,(z-bridge.start)/(bridge.landing-bridge.start)));
}
export function aisleLevel(u){
  for(let i=1;i<aisle.length;i++){
    const [x,y]=aisle[i-1],[X,Y]=aisle[i];
    if(u<=X)return y+(u-x)*(Y-y)/(X-x);
  }
  return 0;
}
export function peachLevel(x,z,feet=0){
  if(onSouthPeach(x,z))return .041;
  if(x<166||x>216||z<114||z>136)return;
  const u=across(x,z),d=along(x,z);
  if(Math.abs(u-bridge.x)<=bridge.half&&d>=bridge.start&&d<=bridge.end&&feet> -1)
    return ramp(d);
  if(u>=apron.x&&d>=apron.z)return;
  if(u>=7&&u<=apron.end&&d>=front&&d<=back)return aisleLevel(u);
}

// The map outline describes the roof. Pull in the wall below the cantilever
// and behind the raised lobby. The last two points anchor the cycle shelter.
export function theatreGround(ring){
  const pts=world([[14.28,56.49],[14.55,35.58]]);
  return [...ring.slice(0,2),...pts.flat(),...ring.slice(6,8),...ring.slice(12)];
}

// Leave a gap between the parked cars for access to the undercroft.
export const theatreBays=[37.35,39.94,42.53,45.12,47.71,50.30,52.89,55.48];
export const peachCars=theatreBays.flatMap((z,i)=>i===5?[]:
  [[11.06-.013*(z-36),z,Math.PI,[3,1,7,6,2,4,0,5][i]]]);

// Car Park 13.2, beside the Bikiosk. The six short bays open onto
// Chatham Street. The clear strip to the west follows the theatre wall.
export const kioskLot=1022827859;
export const kioskRow={west:53.55,east:58.29,start:32.39,pitch:2.41,count:6};
const {west,east:kerb,start,pitch,count}=kioskRow;
export const kioskEnd=start+count*pitch;
export const kioskParking=[[west,start],[kerb,start],[kerb,kioskEnd],[west,kioskEnd]];
export const kioskCars=[7,2,null,3,4,0].flatMap((model,i)=>model===null?[]:
  [[(west+kerb)/2,start+(i+.5)*pitch,i===1||i===4?0:Math.PI,model]]);
export const kioskKerb=50.06;
export const kioskCourt=[[52.18,9.51],[60.75,9.44],[69.58,21.1],[69.7,47.67],
  [50.37,47.67],[50.37,apron.z],[kioskKerb,apron.z],[kioskKerb,front],[52.18,front]];
export const kioskDrive=[[kerb,29.5],[65.1,30.44],[64.37,34.06],[64.37,47.66],[kerb,47.66]];
export const kioskBed=[[30.83,24.21],[39.37,24.75],[52.53,26.62],[57.04,27.29],
  [56.38,start],[west,start],[west,front],[30.91,front]];
export const hubVerge=[[65.14,26.17],[69.5,24.7],[69.56,34.08],[64.98,34.08]];
export const kioskMap=[[kioskCourt,'#fffdf1'],[kioskDrive,'#d1cfc9'],[kioskParking,'#b9b8b4'],
  [kioskBed,'#88ad83'],[hubVerge,'#88ad83']].map(([r,col])=>[world(r),col]);

// The private end of Peach Street turns slightly at the garden path.
// Distances south of that junction follow way 1434394746 to Chesnut St.
export const southPeach=line([154.14,224.16],[204.04,227.74]);
export const gardenStreetExtent=[[-9,-57.5],[7.6,-57.5],[5.9,42.8],[2.6,42.8],[2.6,64],[-9,64]].map(p=>southPeach.xy(...p));
export const vergeTrees=[
  [-3.36,-31.6,1.01,1.38],[-5.82,-13.1,1.52,1.75],
  [-5.67,-5.48,1.13,1.31],[-5.39,4.93,.94,1.22],
  [-5.81,14.45,.63,.89],[-5.13,23.74,.94,1.19],
  [-5.48,34.58,1.41,1.61],[-6.51,44.9,1.1,1.46],
  [-7.85,55.12,1.54,1.71],[-6.72,63.4,.88,1.18]
];
export const gardenTrees=vergeTrees.map(([x,z,w,h])=>[...southPeach.xy(x,z),3,w,h]);
export const streetAprons=[
  [[-4.6,-57.5],[7.6,-57.5],[7.3,-46],[17.6,-46],[17.6,-35],[7.3,-35],
    [7.2,-24],[16,-24],[16,-12],[6.94,-12],[5.8,42.9],[-2.4,42.9],[-2.4,-44.1],[-5.94,-44.1]],
  [[-2.4,-1.37],[-8.22,-1.37],[-8.22,1.25],[-2.4,1.25]],
  [[-2.35,28.92],[-8.3,28.92],[-8.3,31.04],[-2.35,31.04]],
  [[-8.18,22.28],[-8.4,32.27],[-55,32.27],[-55,22.28]]
].map(r=>({k:'paving',rings:[r.flatMap(p=>southPeach.xy(...p))]}));
streetAprons.push({k:'paving',rings:[world(kioskCourt).flat()]});

const east=Math.cos(southPeach.angle),south=-Math.sin(southPeach.angle);
export const fromPeach=(x,z)=>[(x-154.14)*east+(z-224.16)*south,(z-224.16)*east-(x-154.14)*south];
export function onSouthPeach(x,z){
  if(x<142||x>166||z<166||z>289)return false;
  const [u,t]=fromPeach(x,z);
  return t>=-57.5&&t<=63.79&&u>=-4.8&&u<=5.4;
}
