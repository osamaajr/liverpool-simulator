import {campusEdge} from '../campus-edge.js';
import {courtFloor} from './college-court.js';
import {smith,green,smithFootway,smithRoad,section,driveMouth,smithBank,alongLane,elmRoad} from './smithdown-plan.js';
export {smith,green,smithFootway,smithBays} from './smithdown-plan.js';
import {line} from './exterior.js';
import {inside,toPts} from '../geom.js';

// Metres in the campus projection. The building outlines run clockwise
// in plan. The road approach and the station on the bend share one datum.
export const collegeId='w808953198',spineId='w808953202',hotelId='w842665594';
export const parkingId='paddington-mscp',nmrId='w218755383',clinicId='w842665586';
export const villageIds=[collegeId,spineId,hotelId,parkingId,nmrId,clinicId];

export const garage=[[439.1,115.9],[453.1,108.8],[454.9,112.4],[469.1,105.2],
  [472.8,112.2],[487.5,104.7],[510.1,148.7],[467.2,170.5]];
export const heights={[collegeId]:40.75,[hotelId]:52.6,[spineId]:53.7,[nmrId]:7.76,
  [parkingId]:40.5,[clinicId]:12.65};
// Shared joint from the glass corner of The Spine past the northern
// stringer. The stone on the side path stops along this line.
export const spineSeam=[[426,5.7],[448,-3.55]];
export const squareLevel=.0263;
export const square=[[373,12],[384,-2],...spineSeam,[453,15],
  [458,25],[465.1,40.44],[475.4,63.9],[423,78],[389,40],[373,31]];
export const eastWalk=[[465.1,40.44],[520,65],[516,79],[495,94],[474,94],[423,98],
  [423,78],[475.4,63.9]];
export const shortcut=[[314.53,20.69],[349.86,-12.33],[349.56,-9.34],[317.52,20.32]];
export const northLawn=[[273.18,21.73],[267.53,5.5],[279.96,-2.72],[284.05,1.88],[289.92,-1.66],
  [288.47,-5.51],[321.65,-3.19],[336,-39.3],[340.8,-87],[360.35,-83.1],
  [353.25,-39],[350.38,-7.26],[348.13,15.84],[345.14,18.07],[340.13,17.67],[314.4,20.81]];
export const refuge=[[359.04,40.59],[360.98,40.63],[360.3,52.7],[359.49,54.18],[358.62,52.8]];
export const inVillage=(x,z)=>x>346&&x<600&&z> -92&&z<178&&(z<147||x>398);
// Exclude automatic trees from the NMR lawn, extending west of Grove
// Street. The adjoining streets retain their lights and benches.
export const onNmrLawn=(x,z)=>x>310&&x<361&&z> -88&&z<20&&inside([northLawn],x,z);

export const groveX=z=>z<27?361.05-(z-27)*.071:361.05-(z-27)*.062;

// Two kerb returns share their endpoints with Grove Street. There is no
// raised pavement across the service entrance between Novotel and The Spine.
const northTurn=[[groveX(-45.6)+10.19,-45.6],[376.49,-44.65],[376.9,-43.86],
  [377.56,-43.27],[378.53,-42.96],[379.3,-42.82]];
const southTurn=[[380.32,-34.93],[378.61,-35.18],[377.45,-35.13],[376.52,-34.7],
  [375.96,-33.94],[375.69,-33.12],[groveX(-32.25)+10.36,-32.25]];
export const hotelDrive={
  northTurn,southTurn,axis:line([395,-36.02],[405,-34.49]),
  surface:[...northTurn,[380.85,-42.22],[385.73,-40.84],[434.21,-33.76],[432.89,-27.25],...southTurn],
  lights:[[389.48,-32.55],[427.14,-27.1]]
};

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
  const areas=[...data.areas,
    {k:'paving',rings:[[428,-35,445,-76,457,-74,448,-13,465,29,522,56,594,65,595,84,524,79,467,52,425,8]]},
    {k:'grass',rings:[[536,4,552,-2,592,-2,595,11,560,7]]},
    {k:'paving',rings:[[266,21.9,273.18,21.73,316,20.13,340.13,17.47,347,17,347,23,266,28]]},
    {k:'paving',rings:[shortcut.flat()]},{k:'paving',rings:[square.flat()]},
    {k:'paving',rings:[eastWalk.flat()]},{k:'grass',rings:[green.flat()]},
    {k:'paving',rings:[smithFootway.flat()]},{k:'paving',rings:[smithRoad.flat()]},
    {k:'paving',rings:[driveMouth.flat()]},{k:'paving',rings:[elmRoad.flat()]},
    {k:'paving',rings:[alongLane([[74,3.25],[154,3.25],[154,6.42],[74,6.42]]).flat()]},
    {k:'paving',rings:[[383,30,404,29,432,94,501,92,518,138,470,171,446,160,410,74]]},
    {k:'paving',rings:[[373,19,378,-85,444,-83,436,7,406,20]]}];
  return {...data,areas,edge:campusEdge,buildings};
}

// [x,z,species,crown scale,height scale] uses the existing instanced tree LOD.
export const villageTrees=[
  [536,79.8,1,.53,.65],[543,82.4,2,.57,.65],[550,85,1,.54,.66],[558,88,2,.5,.65],
  [569,92,2,.67,.78],[580,94,0,.91,1.07],[588,92,2,.83,.94],
  [592,3.7,2,.65,.86],[575,4.44,2,.62,.74],[551,3,1,.41,.64],
  ...Array.from({length:12},(_,i)=>[419+16*Math.cos(i*2.23),168+5*i,0,1.07+.29*Math.cos(i),1.23+.25*Math.sin(i)]),
  ...Array.from({length:8},(_,i)=>[516+i*4.11,107+3*Math.sin(i),0,1.23,1.27+.23*Math.cos(i)]),
  [375.35,49.82,2,.89,.93],[380.02,51.83,2,1,.99],
  ...[7.3,15.87,25.21,34.38,43.21,52.64,62.38,71.49,88.76,98.13].map((u,i)=>
    [...smith.xy(u,u<60?10.66:9.28),2,.94+.17*Math.sin(i),1.08+.12*Math.cos(i)]),
  ...[54.9,61.48,68.3,74.94,81.59,90.14,99.42,108.35].map((z,i)=>
    [section(z)[4]+(z>79?3.57:4.34),z,2,.87+.16*Math.sin(i),1.02+.11*Math.cos(i)]),
  [386.8,74.65,0,1.23,1.2],[377.4,69.58,0,1.16,1.24],
  [396.25,30.91,1,.43,.65],[392.92,24.72,2,.51,.72],[390.14,19.07,2,.41,.62],
  [383.15,-8.41,2,.65,.92],[384.25,-15.82,2,.57,.8],[385.61,-22.27,2,.68,.85],
  [390.59,-46.96,2,.55,.84],[415.58,21.12,2,.56,.83],[421.8,20,2,.47,.72],
  [436.24,18.77,1,.46,.69],[470.65,48.5,2,.41,.62],[486.71,55.61,2,.52,.68],
  [502.71,62.12,2,.46,.64],[504.27,84.32,2,.67,.77],[511.18,87.45,2,.61,.82],
  [...smith.xy(86.12,-6.13),1,.43,.62],[441.2,112.57,1,.39,.57],[427.98,138.22,0,1.17,1.28],
  [425.14,151.64,0,1.39,1.35],[439,158,2,1.34,1.2],[432,163,0,1.42,1.4],
  [413.13,161.42,0,1.31,1.42],[403,168,0,1.26,1.3],[415,174,2,1.26,1.22],
  [512,122,0,1.31,1.42],[518,128,0,1.22,1.51],[507,113,2,1.24,1.27],
];

// The long bed turns back towards the college. The smaller bed has a
// triangular stone seat on its south end. Keep these outlines for collision.
export const squareBeds=[
  [[411.05,18.87],[425.66,17.54],[428.86,24.71],[427.97,26.84],
    [426.1,26.13],[424.06,21.88],[412.75,23.47]],
  [[434.12,16.92],[436.97,16.03],[438.57,19.93],[437.59,22.41],[435.81,21.61]]
];

// [x,z,heading,width,risers,back edge]. Both landings run down to the
// pavement on the east. Leave a through route beside the hoarding.
export const collegeFlight=[477.74,56.19,-1.9742,5.75,7,10.74];
export const collegeApron=collegeFlight[5];
export const plazaSteps=[[438.6,5.51,-1.173,9.35,6,8.9],collegeFlight];
export const landingDepth=2.04;
export function villageFloor(x,z,heightAt){
  if(x>472&&x<480&&z>64&&z<91){
    const step=courtFloor(x,z);
    if(step!==undefined)return (heightAt?.(x,z)??0)+step;
  }
  const rise=smithBank(x,z);
  if(rise>0)return (heightAt?.(x,z)??0)+rise;
  if(x<435||x>493||z< -3||z>65)return;
  for(const [X,Z,a,w,n,apron] of plazaSteps){
    const dx=x-X,dz=z-Z,c=Math.cos(a),s=Math.sin(a);
    const u=c*dx-s*dz,v=s*dx+c*dz;
    if(Math.abs(u)>w/2||v>n*.331-.9455||v< -apron)continue;
    // Use structural grade here. The renderer applies the thin paving
    // finish to the shoes separately on the flat square.
    const base=heightAt?.(x,z)??0;
    if(v< -landingDepth){
      return base+.153*n*(apron+v)/(apron-landingDepth);
    }
    // The mesh follows the local slope. Each riser starts at the paved grade.
    return base+.153*(n-Math.max(0,Math.floor((v+.9455)/.331)));
  }
}
