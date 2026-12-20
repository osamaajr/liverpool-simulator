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
