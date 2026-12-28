import {backdropBuildings} from './lowhill-back.js';

const lowBuildings={w68095088:8.8,w68095193:9.4,w68096175:7.3};
const hospitalRear=new Set(['w15436159','w596647449','w674518492','w674518493','w1218282719']);
export function hospitalEdge(data){
  const buildings=data.buildings.map(v=>{
    // Keep both raised wings as detailed grey scenery behind the wall.
    if(v.id==='w68095088'||v.id==='w68095193')
      return {...v,h:lowBuildings[v.id],backdrop:true,silhouette:false};
    const [x,z]=v.rings[0];
    if(!hospitalRear.has(v.id)&&!(v.backdrop&&((x> -180&&z< -393)||(x>304&&z<63))))return v;
    return {...v,h:lowBuildings[v.id]??v.h,backdrop:true,silhouette:true};
  });
  // The former Royal site is clear. Keep the strip of open ground and
  // the new route to the podium visible, without the demolished slab.
  const paths=[...data.paths,{k:'path',w:4.8,p:[60.3,-298.3,93.8,-294.6,151.7,-282.6,
    178,-271.7,205.4,-262.9,213.7,-252.6]}];
  return {...data,paths,buildings:[...buildings,...backdropBuildings]};
}
