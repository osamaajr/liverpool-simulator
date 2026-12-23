import {street} from './mount-pleasant.js';
import {line} from './exterior.js';

// Keep the Brownlow junction and the Hart driveway on their original axes.
// Stations increase southwards, measured from the existing bus stop datum.
const north=line(street[0],street[1]),south=line(street.at(-2),street.at(-1));
export const start=-43.1,end=south.len;
const tangent=(d,[x,z],angle)=>({d,x,z,u:Math.cos(angle),v:-Math.sin(angle)});
const knots=[
  tangent(start+12.3,north.xy(12.3,0),north.angle),
  // Midway between the projecting Guild handrail and the studio steps.
  tangent(-9.23,[49.85,84.4],Math.atan2(-1,-.19)),
  tangent(1.1,[46.43,94.2],Math.atan2(-1,-.409)),
  tangent(14,south.xy(14,0),south.angle)
];

// Cubic Hermite interpolation gives a common tangent at each join. Offset
// along the unit normal so even on the bend the carriageway stays 8.25 m.
export function roadPoint(d,offset=0){
  if(d<=knots[0].d)return north.xy(d-start,offset);
  if(d>=knots.at(-1).d)return south.xy(d,offset);
  return interpolate(knots,d,offset);
}
function interpolate(knots,d,offset){
  const i=knots.findIndex(k=>k.d>=d),a=knots[i-1],b=knots[i];
  const span=b.d-a.d,t=(d-a.d)/span,s=1-t;
  const blend=t*t*(3-2*t),rate=6*t*s/span;
  const component=(delta,u,v)=>delta*blend+span*t*s*(s*u-t*v);
  const derivative=(delta,u,v)=>delta*rate+s*(1-3*t)*u+t*(3*t-2)*v;
  const dx=b.x-a.x,dz=b.z-a.z;
  const u=derivative(dx,a.u,b.u),v=derivative(dz,a.v,b.v),k=offset/Math.hypot(u,v);
  return [a.x+component(dx,a.u,b.u)-k*v,a.z+component(dz,a.v,b.v)+k*u];
}

// Ease the extra 61 cm into the east kerb before the red bus cage.
export function busExtra(d){
  const t=Math.min(1,Math.max(0,(d+5)/6.1));
  return .61*t*t*(3-2*t);
}

// Follow the same bend on the minimap and the ground texture. The survey
// line runs northwards and continues well beyond the detailed street.
export function pleasantPath(path){
  if(path.k!=='road'||path.name!=='Mount Pleasant')return path;
  // The separate stretch west of campus has the same name.
  const approach=street.slice(0,-1).reverse().flat();
  const split=path.p.length-approach.length;
  if(!approach.every((n,i)=>path.p[split+i]===n))return path;
  const points=path.p.slice(0,split);
  for(let d=knots.at(-1).d;d>=knots[0].d;d-=2)points.push(...roadPoint(d));
  return {...path,p:[...points,...street[0]]};
}

// OSM way 4088224 continues from Hart to the Oxford Street junction.
// Keep service entrances on their surveyed chainages. Bisect each turn
// so the kerbs, slabs and gutters use a common normal at every join.
const lower=[[16,148],[-9.9,191.3],[-30.6,221.5],[-51.7,257],[-68.3,280.2],
  [-78.87,291.83],[-92.6,306.5],[-97.2,317.6],[-99.9,336.6]];
const angles=lower.slice(1).map((p,i)=>line(lower[i],p).angle);
const chain=[end];
for(let i=1;i<lower.length;i++)chain.push(chain[i-1]+line(lower[i-1],lower[i]).len);
export const oxford=chain.at(-1);
export const entrances=[
  {d:chain[1],side:-1,width:11.8,drive:'service',to:[1.9,196.3]},
  {d:chain[2],side:-1,width:11.8,drive:'visitor',to:[-20,226.8]},
  {d:119.7,side:1,width:3.5,site:'house'},
  {d:chain[3],side:1,width:9.6,site:'cathedral',to:[-56.76,253.56]}
];
const lowerKnots=lower.map((p,i)=>tangent(chain[i],p,i===0?south.angle:
  i===lower.length-1?angles.at(-1):(angles[i-1]+angles[i])/2));
export function streetPoint(d,r=0){
  if(d<=end)return roadPoint(d,r);
  const last=lowerKnots.at(-1);
  if(d>=oxford)return [last.x+(d-oxford)*last.u-r*last.v,last.z+(d-oxford)*last.v+r*last.u];
  return interpolate(lowerKnots,d,r);
}
export const eastFlare=d=>busExtra(d)*Math.min(1,Math.max(0,(end+9-d)/9));

export function kerbRuns(side){
  let a=side<0?start+10.68:start+4.32;
  const runs=[];
  if(side>0){runs.push([a,42.4]);a=48.5}
  for(const entry of entrances)if(entry.side===side){
    runs.push([a,entry.d-entry.width/2]);
    a=entry.d+entry.width/2;
  }
  runs.push([a,oxford-4.16]);
  return runs;
}

export function visitorAisle(path){
  // OSM w42730894. Simplification collapsed the closed parking aisle
  // to its repeated start point. Keep the loop clear of generated bays.
  const [x,z,u,v]=path.p;
  if(path.k==='road'&&x===-11.9&&z===229.6&&u===x&&v===z)
    return {...path,p:[x,z,-10.93,225.05,18.69,226.9,17.72,242.4,-11.92,240.56,x,z]};
  return path;
}
