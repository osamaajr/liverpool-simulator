import {westPath,libraryRear} from './cohen-plan.js';
import {line} from './exterior.js';

// Same centreline as the 6.6 m carriageway in the campus data. Distances
// along this line increase towards Pembroke Place. Cedar is on its west.
export const ashtonRoad=line([56.5,-82.9],[45.9,-209.2]);
export const westKerb=3.64, cedarTangent=102.48;
const radius=2.4;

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

// The access lane narrows between the brick return and the projecting
// welcome panel. Its original full-width stroke ran under the entrance.
export function ashtonPaths(path){
  // Only the western gate of the secured cycle store has an approach.
  if(path.k==='path'&&path.p[0]===64.9&&path.p[1]===4.1){
    const mid=(westPath[0][1]+westPath[2][1])/2;
    return {...path,w:2.05,p:[64.9,4.1,...libraryRear.xy(westPath[1][0],mid)]};
  }
  if(path.k!=='road')return path;
  const [x,z,X,Z]=path.p;
  if(path.name==='Ashton Street'&&Math.abs(Z-z)>Math.abs(X-x))return {...path,w:6.6};
  if(x===18.6&&z===-150.5&&X===21.2&&Z===-183.2){
    return [{...path,p:[x,z,X,Z,30,-183.2]},
      {...path,w:2.58,p:[30,-183.2,35,-182.15,38,-180.75,42,-180.75,48.1,-181.3]}];
  }
  return path;
}
