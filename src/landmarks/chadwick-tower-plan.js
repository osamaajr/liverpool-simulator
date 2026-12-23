// Distances in metres from the Chatham Street track. The road crosses the
// short south projection of the tower, between the two rows of columns.
export const tower={
  id:'w218755379',west:-34.9,east:-21.52,north:99.22,south:117.94,
  soffit:4.94,roof:31.44,plant:35.16,first:109.36,last:117.13
};
export const courtLevel=.044;
export const towerEntry={
  wall:106.03,door:-29.93,left:-34.17,right:-22.25,
  nose:109.78,tread:.32,rise:.12,steps:3,railGap:2.65,opening:1.21,
  rampLeft:-21.76,divider:-19.92,rampRight:-18.08,head:107.96,turn:110.41,end:112.07
};
const e=towerEntry;
export const platform=courtLevel+e.steps*e.rise;
export const halfLevel=(courtLevel+platform)/2;
export function rampTop(u,t){
  const f=Math.max(0,Math.min(1,(e.turn-t)/(e.turn-e.head)));
  return halfLevel+(u<e.divider?1:-1)*(platform-halfLevel)*f;
}
export const stepEdge=i=>e.nose+i*e.tread;
export const stepTop=i=>courtLevel+(e.steps-i)*e.rise;
export const towerCourt=[[-59.48,105.49],[-7.83,105.49],[-7.83,111.1],[-6.83,112.03],
  [-6.83,115.58],[-7.83,116.59],[-7.83,132.88],[-23.58,133.09],[-61.98,133.34],[-61.98,119.04],[-59.48,118]];
// Two young trees at the track and the taller crowns at the Peach Street
// junction. The bed outlines, trunks and footprints share the same centres.
export const courtTrees=[
  [-4.36,119.17,1.36,1.64,2,.56,.85],[-4.07,122.45,1.36,1.64,2,.61,.94],
  [-53.69,109.52,1.87,2.14,3,1.31,1.46],[-53.71,119.81,3.12,5.4,3,1.51,1.65],
  [-55.86,129.31,5,3.81,3,1.24,1.41]
];
export const storeRoof={west:-38.08,east:-21.9,north:119.02,south:129.04};
export function towerLevel(u,t){
  if(u< -60||u> -7.84||t<105.5||t>133.22)return;
  if(u>=e.left&&u<=e.right){
    if(t<e.nose)return platform;
    for(let i=1;i<e.steps;i++)if(t<stepEdge(i))return stepTop(i);
  }
  // The ramp starts by the wall, rises out towards the lane, turns across
  // a level landing, then rises back to the door on the other side.
  if(u>e.right&&u<=e.rampLeft&&t<=e.head)return platform;
  if(u>=e.rampLeft&&u<=e.rampRight&&t<=e.end)return rampTop(u,t);
  return courtLevel;
}

// West and east runs against the brick wing, separated by the entrance.
// Adjacent accessible bays share a hatch. Null indicates an empty space.
export const badgeRows=[-42.87,-15.83];
export const towerBays=[];
function row(left,t,width,vehicles,badge=false){
  for(const [i,car] of vehicles.entries()){
    const u=left+(badge?1:0)+width/2+i*(width+(badge?1:0));
    towerBays.push({u,t,width,depth:5.2,badge,car});
  }
}
row(-47.87,108.8,2.5,[4,3]);
row(badgeRows[0],108.8,2.5,[2,null],true);
row(badgeRows[1],108.8,2.5,[null,6],true);
row(-50.85,120.11,2.47,[0,null,5,1,null]);
export const towerCars=towerBays.flatMap(({u,t,car},i)=>car==null?[]:
  [[u,t,(i%3===0?1:-1)*Math.PI/2+(i%4-2)*.011,car]]);
