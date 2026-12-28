import {backdropBuildings} from './lowhill-back.js';

// Keep the two university sites on Daulby and the Dental Hospital link
// inside. Behind the first row, follow the back of Clatterbridge and the
// Royal podium, then cross Low Hill beyond the last pedestrian island.
export const northLimit=[
  [-43,-436],[-6,-426],[-7,-323],[58,-314],[152,-290],[177,-277],
  [189,-264],[239,-265],[285,-259],[286,-241],[289.4,-237.1],
  [290.6,-238.2],[312.3,-236.3],[351.4,-233.4],[365,-232.5],
  [365,-260],[367,-261.6],[371.3,-321.2],[372,-335],[403,-335],[430,-282],[498,-282],
  [551,-212],[552,-179],[573,-146],[591,-144],[635,-119],[660,-102],[659,-69],
  [604,-68],[603,-28],[604,6],[602,81],[560,103]
];
const northMask=[...northLimit,[557,159],
  [817,159],[817,-697],[-185,-697],[-185,-421],[-100,-412]];
const lowBuildings={w68095088:8.8,w68095193:9.4,w68096175:7.3};
const hospitalRear=new Set(['w15436159','w596647449','w674518492','w674518493','w1218282719']);
export function hospitalEdge(data){
  const a=data.edge.findIndex(([x,z])=>x===-43&&z===-436);
  const b=data.edge.findIndex(([x,z])=>x===463&&z===180);
  if(a<0||b<a)return data;
  const edge=[...data.edge.slice(0,a),...northLimit,[557,159],...data.edge.slice(b)];
  const buildings=data.buildings.map(v=>{
    // The two Mount Vernon wings now stand inside the northern boundary.
    // Keep their modelled roof levels and omit the distant skyline layer.
    if(v.id==='w842665585')return {...v,backdrop:false,silhouette:false};
    if(v.id==='w68095088'||v.id==='w68095193')
      return {...v,h:lowBuildings[v.id],backdrop:false,silhouette:false};
    const [x,z]=v.rings[0];
    if(!hospitalRear.has(v.id)&&!(v.backdrop&&((x> -180&&z< -393)||(x>304&&z<63))))return v;
    return {...v,h:lowBuildings[v.id]??v.h,backdrop:true,silhouette:true};
  });
  // The former Royal site is clear. Keep the strip of open ground and
  // the new route to the podium visible, without the demolished slab.
  const paths=[...data.paths,{k:'path',w:4.8,p:[60.3,-298.3,93.8,-294.6,151.7,-282.6,
    178,-271.7,205.4,-262.9,213.7,-252.6]}];
  return {...data,edge,northMask,paths,buildings:[...buildings,...backdropBuildings]};
}
