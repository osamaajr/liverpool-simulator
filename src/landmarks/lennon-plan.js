import {line} from './exterior.js';

// Survey grid in metres. The origin is the Oxford Street corner nearest
// Brett. +x runs along the north elevation and +z heads to the service lane.
export const lennon=line([282.29,391.96],[382.29,400.26]);
const c=Math.cos(lennon.angle),s=Math.sin(lennon.angle);
export const world=points=>points.map(p=>lennon.xy(...p));
export const rect=(x,z,X,Z)=>[[x,z],[X,z],[X,Z],[x,Z]];
export const ground=.05,deck=1.73,turn=.8,apron=.30;
export const flights=[
  // Lower centre, rotation about +Y from south, width, treads and levels.
  {x:28.5,z:-6.68,yaw:0,w:5,n:11,low:apron,high:deck},
  {x:35.94,z:.1,yaw:-Math.PI/2,w:5.2,n:13,low:ground,high:deck},
  {x:-6.95,z:-2.60,yaw:0,w:7.4,n:12,low:ground,high:deck},
  {x:3.51,z:-12.45,yaw:0,w:2.94,n:5,low:ground,high:turn}
];
export const tread=.38;
const clamp=t=>Math.max(0,Math.min(1,t));
export const grade1=x=>apron+(turn-apron)*clamp((26-x)/21);
export const grade2=x=>turn+(deck-turn)*clamp((x-5)/19.6);
export const forecourt=(x,z)=>ground+(apron-ground)*clamp(Math.min((z+12.45)/1.9,(38-x)/7));
export const upper=[[-3.25,-2.5],[31,-2.5],[31,16.3],[28.73,16.3],[28.73,19.4],
  [23.8,19.4],[23.8,4],[.6,4],[.6,26.17],[-10.65,26.17],[-10.65,1.96],[-3.25,1.96]];
export const parkAxis=z=>39.22-.015*z;
export const path=(z,Z,w=1.49)=>[[parkAxis(z)-w,z],[parkAxis(z)+w,z],[parkAxis(Z)+w,Z],[parkAxis(Z)-w,Z]];
export const bays=[[5.35,1],[24.9,-1],[29.8,1],[39.1,-1],[46.45,1],[55.42,-1],[60.81,1]];
export const crossingPoints=[[41.3,-20.6],[54.17,-31.51],[64.8,-20.6],[54.23,-6.63]];
export const nearLennon=(x,z)=>(x>=235&&x<=371&&z>=342&&z<=417)||
  (x>=277&&x<=327&&z>=417&&z<=459);

// Use the same landings, gradients and riser edges for walking and rendering.
// The upper entrance stops short of the cycle court on the lower level.
export function lennonLevel(X,Z){
  if(X<268||X>331||Z<373||Z>459)return 0;
  const x=(X-282.29)*c-(Z-391.96)*s,z=(Z-391.96)*c+(X-282.29)*s;
  for(const f of flights){
    const u=f.yaw?z-f.z:x-f.x,v=f.yaw?f.x-x:z-f.z;
    if(Math.abs(u)<=f.w/2&&v>=0&&v<f.n*tread)
      return f.low+(f.high-f.low)*(Math.floor(v/tread)+1)/f.n;
  }
  if(z>=-2.5&&z<=26.17&&x>=-10.65&&x<=31&&
     (x>=-3.25||z>=1.96)&&(x<=28.73||z<=16.3))return deck;
  if(z>=-10.55&&z< -2.5&&x>=2.04&&x<=26){
    if(x<=5)return turn;
    return z< -6.18?grade1(x):grade2(x);
  }
  if(x>=26&&x<=38&&z>=-12.45&&z< -6.68)return forecourt(x,z);
  // Feather the small pavement upstand into the existing flat ground
  // beyond the lawns, including the through route to the zebra.
  return ground*clamp(Math.min(46-x,x+11.7,z+16.36,65-z,Math.max(27.17-z,x-29.6)));
}

const avenue=[
  ...[7.2,12.6,23.2,29.6,36.4,43.7,50.55,57.8,62].map((z,i)=>[34.25+(i%3)*.39,z]),
  ...[1.7,8.42,14.18,20.46,27.55,33.18,39.81,45.94,51.79,58.17,62.65].map((z,i)=>[42.96-(i%3)*.45,z])
];
export const saplings=avenue.map(([x,z],i)=>[x,z,i%5===0?1:2,.48+i%3*.082,.73+i%4*.107]);
export const lennonTrees=[...saplings,[19.65,-11.3,2,.43,.93],[22.3,-11.3,2,.49,.85],
  [10,-11.4,1,.44,.54],[43,-3.32,2,.44,.66],
  ...[[5,-32.3],[14,-32.6],[21,-32.1],[29,-32.9],
    [37,-31.2],[44,-33.2],[43.3,-41],[65,-34.9],[70,-31.3],[66,-43],[78,-33],
    [-32,-11],[-40,-10]].map(([x,z],i)=>[x,z,3,1.92+i%3*.29,1.59+i%4*.21])
].map(([x,z,...opts])=>[...lennon.xy(x,z),...opts]);

const lawn='#83a77c',pale='#fffdf1',red='#e2b7a0';
export const lennonMap=[[rect(-23,-16.7,49.6,2),pale],[rect(-10.65,-8,31,26.17),pale],
  [rect(2,-12.35,37.7,-2.5),lawn],[rect(30.55,-4.64,45.8,64.46),lawn],
  [rect(2,-10.55,26,-7.42),red],[rect(2,-9.8,5,-3.8),red],[rect(2,-4.96,26,-2.49),red],
  [rect(26,-12.45,44.58,-6.68),red],[path(-7,65),red],[rect(28.73,16.3,39,21.37),red],
  [upper,red],...flights.map(f=>[f.yaw?rect(31,-2.5,35.94,2.7):
    rect(f.x-f.w/2,f.z,f.x+f.w/2,f.z+f.n*tread),'#ccc8ba'])
].map(([p,col])=>[world(p),col]);
export const lennonPaving=[rect(-32,-17,50,3),rect(-11,-1,45.7,64.63),
  rect(-22,-28.6,77,-16),rect(45.35,-43,63.15,2)].map(p=>({k:'paving',rings:[world(p).flat()]}));
