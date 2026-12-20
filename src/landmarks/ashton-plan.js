import {line} from './exterior.js';

// Same centreline as the 6.6 m carriageway in the campus data. Distances
// along this line increase towards Pembroke Place. Cedar is on its west.
export const ashtonRoad=line([56.5,-82.9],[45.9,-209.2]);
export const westKerb=3.64, cedarTangent=101.55;
const radius=3.3;

// The red apron, kerbstones and double yellows share concentric arcs at
// the service lane. The tangent and radius are estimated from Street View.
export function cedarBend(distance=westKerb){
  const r=radius+westKerb-distance;
  return Array.from({length:17},(_,i)=>{
    const t=(i-16)*Math.PI/32;
    return ashtonRoad.xy(cedarTangent+r*Math.sin(t),-westKerb-radius+r*Math.cos(t));
  });
}

export function cedarBoundary(doors){
  const [x0,z0]=doors.xy(0,0),c=Math.cos(doors.angle),s=Math.sin(doors.angle);
  const local=([x,z])=>[(x-x0)*c-(z-z0)*s,(x-x0)*s+(z-z0)*c];
  const points=cedarBend().map(local);
  const [x,z]=points.at(-1);
  const slope=Math.tan(doors.angle-ashtonRoad.angle);
  for(const u of [2.12,4.41,6.63,9.29,11.56,13.6,15.9,18.62])
    points.push([u,z+(u-x)*slope]);
  return points;
}
