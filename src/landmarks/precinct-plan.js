// Brownlow Hill, west of Lutyens' crypt. Survey coordinates are in the
// campus frame (+x east, +z south). Both street faces look towards -z.
import {line} from './exterior.js';
import {hillFront} from './brownlow-plan.js';
import {closest} from '../geom.js';

export const ic2Id='w81424409',artSchoolId='w81424407';
export const ic2=line([-179.8,92.5],[-189.8,93.15]);
export const ic2Roof=[[0,0],[0,-5.73],[-9.36,-13.36],[-9.36,-59.83],[.44,-55.04],
  [.44,-51.74],[10.75,-51.74],[10.75,-10.38],[10.02,-10.38],[10.02,0]];
// The east curtain wall projects over a colonnade on the garden side.
export const ic2Lower=[...ic2Roof.slice(0,3),[-9.36,-18.03],[-7.33,-18.03],
  [-7.33,-54.16],[-9.36,-54.16],...ic2Roof.slice(3)];
export const ic2Height=15.62;
export const precinct=[[-204,83],[-117,76.6],[-119,116],[-136,160],[-207,164]];
export const ic2Paving={k:'paving',rings:[[-203,90,-169.6,86.85,-169.42,106,-184,106,-190.38,140,-198,140]]};
export const bank={x:-172,z:81,w:56,d:88};
const {x:x0,z:z0,w,d}=bank;
export const bankCut={ring:[[x0,z0],[x0+w,z0],[x0+w,z0+d],[x0,z0+d]]};
export const westFace=line([-120.34,91.09],[-133.96,132.81]);
const [x1,z1]=westFace.xy(0,0),c=Math.cos(westFace.angle),s=Math.sin(westFace.angle);
const [X,Z]=hillFront.xy(0,0),hc=Math.cos(hillFront.angle),hs=Math.sin(hillFront.angle);
export const pavementDepth=(x,z)=>(x-X)*hs+(z-Z)*hc;
export const wallPosition=(x,z)=>[(x-x1)*c-(z-z1)*s,(x-x1)*s+(z-z1)*c];
export const drive=[[-166.75,85],[-166.1,92.7],[-165.1,103.8],[-164.52,111.42]];
export const spur=[[-166,94.44],[-159,94.31],[-155.9,94.6],[-152.6,95.1],[-150.3,95.8],
  [-147.74,97.27],[-145.8,99.1],[-143.86,101.9],[-137.2,115.7]];
export const gardenPath=[[-165,102.8],[-161.5,103.2],[-158.5,104.39],[-155.5,106.4],[-151.9,110.7],
  [-150.1,116.9],[-146.3,150.5],[-153.1,163.1],[-165.7,170.6]];
export const lower=-2.72,stairStart=-7.42,stairEnd=3.46,stairAxis=3.48;
export const risers=16,run=.47,landing=stairEnd-stairStart-run*risers;
export const stairMids=[stairStart+risers/2*run,stairEnd-risers/2*run];
export function stairLevel(u){
  const t=u<=stairMids[0]?u-stairStart:u>=stairMids[1]?u-stairStart-landing:run*risers/2;
  return lower*Math.min(risers,Math.max(0,Math.floor(t/run+1e-6)))/risers;
}
const clamp=t=>Math.max(0,Math.min(1,t));
function ramp(a,b,x){
  const t=clamp((x-a)/(b-a));
  return t*t*(3-2*t);
}
// A service spur drops from the barrier to the lower doors. The separate
// footway passes uphill through the wooded bank. Keep them distinct in Y.
function survey(x,z){
  const [u,v]=wallPosition(x,z),f=pavementDepth(x,z);
  const rim=ramp(19.75,22.2,f)*ramp(81,83,z)*ramp(169,149,z)*ramp(-172,-162,x)*ramp(-116,-119,x);
  if(!rim)return 0;
  const foot=clamp((u-stairStart)/(stairEnd-stairStart));
  const grade=lower*foot*(1-ramp(9.5,17.8,v))*(1-ramp(32,46,u));
  const ridge=2.96*ramp(94,111,z)*ramp(-165,-152,x)*ramp(-141,-147,x);
  const upper=3.18*ramp(118,136,z)*ramp(1.3,6.4,v);
  let y=grade+Math.max(ridge,upper)+.62*ramp(87,91,z)*ramp(100,91,z)*ramp(-164,-154,x)*ramp(-140,-147,x);
  if(z>89&&z<121&&v>5){
    let best=Infinity,lane=0;
    for(let j=1;j<spur.length;j++){
      const [px,,d2]=closest(x,z,...spur[j-1],...spur[j]);
      if(d2>=best)continue;
      best=d2;
      lane=lower*ramp(-158,-136,px);
    }
    y+=(lane-y)*ramp(5.45,2.24,Math.sqrt(best));
  }
  if(u>=stairStart&&u<stairEnd&&Math.abs(v-stairAxis)<1.8)
    y=Math.min(y,Math.max(lower,stairLevel(u)-.22));
  return y*rim;
}

// The ground mesh and foot placement share the same metre grid and diagonal.
const heights=new Float32Array((w+1)*(d+1));
for(let j=0;j<=d;j++)for(let i=0;i<=w;i++)heights[i+j*(w+1)]=survey(x0+i,z0+j);
export function bankHeight(x,z){
  if(x<=x0||x>=x0+w||z<=z0||z>=z0+d)return 0;
  const a=x-x0,b=z-z0,i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j;
  const k=i+j*(w+1),p=heights[k+1],q=heights[k+w+1];
  return u+v<=1?(1-u-v)*heights[k]+u*p+v*q:(u+v-1)*heights[k+w+2]+(1-v)*p+(1-u)*q;
}
export function precinctLevel(x,z,feet){
  if(x<=x0||x>=x0+w||z<=z0||z>=z0+d||feet>=7)return;
  const [u,v]=wallPosition(x,z);
  if(v<.04)return;
  if(Math.abs(v-stairAxis)<1.29&&u>=stairStart-1.29&&u<=stairEnd+.82)return stairLevel(u);
  return bankHeight(x,z);
}

// Positions and scale of pines, birches and trees behind the service fork.
// Use the instanced tree batches so the same trees remain visible in flight.
export const precinctTrees=[
  [-162.18,99.12,1,.7,.84],
  [-153.85,101.97,2,.77,.96],[-150,103.51,2,.75,1.32],[-147.28,107.38,1,1,1.21],
  [-157.4,110.29,1,1.02,1.23],[-159.68,114,2,.85,1.09],[-152.93,115.52,2,.86,1.25],
  [-146.74,115.28,2,.76,1.3],[-145.65,121.54,2,.87,1.13],[-157,120,1,1.04,.91],
  [-139,126.66,2,.83,1.08],[-143.32,130.1,1,.85,1.07],[-152.08,145.45,2,.91,1.2],
  [-157.1,155.22,2,1.08,1.12],[-172.25,155.28,1,.97,1.19],[-180,150,2,1.13,1.06],
  [-183.95,156.47,2,1.19,1.21]
];
