import {line} from './exterior.js';
import {inside,toPts} from '../geom.js';

// Metres in the campus projection. The building outlines run clockwise
// in plan. The road approach and the station on the bend share one datum.
export const collegeId='w808953198',spineId='w808953202',hotelId='w842665594';
export const parkingId='paddington-mscp',nmrId='w218755383',clinicId='w842665586';
export const villageIds=[collegeId,spineId,hotelId,parkingId,nmrId,clinicId];
export const smith=line([393.3,44.5],[456.8,165.1]);
export const garage=[[439.1,115.9],[453.1,108.8],[454.9,112.4],[469.1,105.2],
  [472.8,112.2],[487.5,104.7],[510.1,148.7],[467.2,170.5]];
export const heights={[collegeId]:40.75,[hotelId]:52.6,[spineId]:53.7,[nmrId]:7.76,
  [parkingId]:40.5,[clinicId]:12.65};
export const square=[[374,12],[384,-2],[429,4],[430,-3],[437,-2],[442,15],
  [458,25],[463,41],[520,65],[516,79],[495,94],[474,94],[423,98],[389,40],[373,31]];
export const green=[[369.5,48.2],[371.1,46.2],[374.9,44.7],[378,44.9],[381.2,46.6],
  [385,51.5],[414.25,107.19],[422.51,125.19],[396.12,137.2],[369,125.53],[365.4,121.1]];
// Keep meadow blades off the asphalt footway all the way round the bend.
export const smithFootway=[[368.16,48.1],[369.44,40.01],[377.49,36.5],[389.04,41.22],
  smith.xy(0,-.5),smith.xy(151,-.5),smith.xy(151,7.2),...green.slice(0,8).reverse()];
export const northLawn=[[310,19.96],[316,-3.3],[336,-39.3],[340.8,-87],[360.35,-83.1],
  [353.25,-39],[350.38,-7.26],[347.96,15.84],[346.29,18.7],[343.49,19.97]];
export const refuge=[[359.04,40.59],[360.98,40.63],[360.3,52.7],[359.49,54.18],[358.62,52.8]];
export const inVillage=(x,z)=>x>346&&x<600&&z> -92&&z<178&&(z<147||x>398);
// Exclude automatic trees from the NMR lawn, extending west of Grove
// Street. The adjoining streets retain their lights and benches.
export const onNmrLawn=(x,z)=>x>310&&x<361&&z> -88&&z<20&&inside([northLawn],x,z);
export const smithBays=[8.95,18.6,24.35,30.11,40.35,46.26,55.91];
export const groveX=z=>z<27?361.05-(z-27)*.071:361.05-(z-27)*.062;

// Ground-floor glazing is set back under the north tip. The upper
// residence follows the outer line of the piers down Smithdown Lane.
export function collegePlan(p){
  const inset=line(p[29],p[28]).xy(10.87,-1.117),join=[427.51,53.34],end=[437.74,76.26];
  const ground=[...p.slice(0,28),inset,line(p[29],p[28]).xy(0,-1.117),...p.slice(29)];
  const high=[p[28],p[29],join,end,p[14],p[15],p[20],p[24]];
  const low=[...p.slice(0,13),p[13],end,join,p[30],...p.slice(31)];
  return {ground,high,low,inset,join,end};
}
export function hotelPlan(p){
  const axis=line(p[3],p[0]),l=axis.len,at=axis.xy;
  return {axis,l,tower:[at(0,0),at(l,0),at(l,17.3),at(0,17.3)],
    ground:[at(5.1,0),p[0],p[1],p[2],at(0,17.3),at(5.1,17.3)]};
}
export function paddingtonPlan(data){
  const buildings=data.buildings.map(b=>{
    if(!heights[b.id])return b;
    const footprint=toPts(b.rings[0]);
    const plan=b.id===collegeId?collegePlan(footprint):b.id===hotelId?hotelPlan(footprint):null;
    const name=b.id===clinicId?'Paddington Community Diagnostic Centre':b.name;
    return {...b,backdrop:false,h:heights[b.id],name,footprint,rings:plan?[plan.ground.flat()]:b.rings};
  });
  buildings.push({id:parkingId,name:'Paddington Village Car Park',h:heights[parkingId],rings:[garage.flat()]});
  // Include both pavements of Elm Grove, the clinic approach and the
  // outside of the car park. The construction site is behind hoarding.
  const edge=data.edge.flatMap(([x,z])=>x===501&&z===17?
    [[492,-83],[519,-48],[527,39],[527,64],[541,68]]:x===497&&z===114?
    [[527,93],[523,153],[463,180],[415,183]]:x===420&&z===144?[]:[[x,z]]);
  const areas=[...data.areas,
    {k:'paving',rings:[[428,-35,445,-76,457,-74,448,-13,465,29,522,56,594,65,595,84,524,79,467,52,425,8]]},
    {k:'grass',rings:[[536,4,552,-2,592,-2,595,11,560,7]]},{k:'paving',rings:[square.flat()]},{k:'grass',rings:[green.flat()]},
    {k:'paving',rings:[smithFootway.flat()]},
    {k:'paving',rings:[[383,30,404,29,432,94,501,92,518,138,470,171,446,160,410,74]]},
    {k:'paving',rings:[[373,19,378,-85,444,-83,436,7,406,20]]}];
  return {...data,areas,edge,buildings};
}

// [x,z,species,crown scale,height scale] uses the existing instanced tree LOD.
export const villageTrees=[
  [536,79.8,1,.53,.65],[543,82.4,2,.57,.65],[550,85,1,.54,.66],[558,88,2,.5,.65],
  [569,92,2,.67,.78],[580,94,0,.91,1.07],[588,92,2,.83,.94],
  [592,3.7,2,.65,.86],[575,4.44,2,.62,.74],[551,3,1,.41,.64],
  ...Array.from({length:12},(_,i)=>[419+16*Math.cos(i*2.23),168+5*i,0,1.07+.29*Math.cos(i),1.23+.25*Math.sin(i)]),
  ...Array.from({length:8},(_,i)=>[516+i*4.11,107+3*Math.sin(i),0,1.23,1.27+.23*Math.cos(i)]),
  ...Array.from({length:11},(_,i)=>[400+7.76*i,-130+1.22*i,2,.9+.16*Math.cos(i),1.03+.11*Math.sin(i)]),
  [372.2,48.47,2,.76,.86],[378.03,49.76,2,.91,.93],[383.66,56.45,2,.82,1],
  [387.37,63.63,2,.95,1.03],[391.82,71.8,2,.92,.93],[396.4,80,2,1.05,1.06],
  [400.67,88.22,2,.89,1.01],[405.44,96.92,2,.92,.97],[410.14,105.5,2,.94,1.08],
  [414.48,114.32,2,1,1.07],[418.38,122.11,2,.94,1.13],
  ...[54.9,61.48,68.3,74.94,81.59,90.14,99.42,110.4,119.9,129.4,138.1].map((z,i)=>
    [groveX(z)+12.96,z,2,.79+.16*Math.sin(i),.97+.06*Math.cos(i)]),
  [386.8,74.65,0,1.23,1.2],[377.4,69.58,0,1.16,1.24],
  [396.25,30.91,1,.43,.65],[392.92,24.72,2,.51,.72],[390.14,19.07,2,.41,.62],
  [383.15,-8.41,2,.65,.92],[384.25,-15.82,2,.57,.8],[385.61,-22.27,2,.68,.85],
  [390.59,-46.96,2,.55,.84],[415.58,22.39,2,.54,.81],[431.41,19.54,1,.36,.59],
  [445.05,30.71,1,.4,.59],[470.65,48.5,2,.41,.62],[486.71,55.61,2,.52,.68],
  [502.71,62.12,2,.46,.64],[504.27,84.32,2,.67,.77],[511.18,87.45,2,.61,.82],
  [437.42,116.28,1,.43,.62],[441.2,112.57,1,.39,.57],[432.6,140.83,0,1.17,1.28],
  [424.89,147.16,0,1.54,1.4],[439,158,2,1.34,1.2],[432,163,0,1.42,1.4],
  [409,155,0,1.31,1.42],[403,168,0,1.26,1.3],[415,174,2,1.26,1.22],
  [512,122,0,1.31,1.42],[518,128,0,1.22,1.51],[507,113,2,1.24,1.27],
];

// Flight alongside the college piers. The broad landing falls away to
// the service pavement on the east, with a level bypass to the north.
export const collegeFlight=[477.74,56.19,-1.9742,5.75,7];
export const collegeApron=10.74;
export const plazaSteps=[[441.13,9.05,-1.219,8.84,6],collegeFlight];
export function villageFloor(x,z,heightAt){
  if(x<435||x>493||z<2||z>65)return;
  for(const flight of plazaSteps){
    const [X,Z,a,w,n]=flight;
    const dx=x-X,dz=z-Z,c=Math.cos(a),s=Math.sin(a);
    const u=c*dx-s*dz,v=s*dx+c*dz;
    if(Math.abs(u)>w/2||v>n*.331-.9455)continue;
    if(v< -2.04){
      if(flight!==collegeFlight||v< -collegeApron)continue;
      return (heightAt?.(x,z)??0)+.153*n*(collegeApron+v)/(collegeApron-2.04);
    }
    // The mesh follows the local slope. Each riser starts at the paved grade.
    return (heightAt?.(x,z)??0)+.153*(n-Math.max(0,Math.floor((v+.9455)/.331)));
  }
}
