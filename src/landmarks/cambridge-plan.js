import {line} from './exterior.js';
import {rect} from './rendall-plan.js';
import {ribbon,uv} from './bedford-plan.js';

// Two surveyed road nodes. Distances are in metres east along Cambridge
// Street and south towards the college, independent of the camera heading.
export const frame=line([6.8,438.5],[41.3,441.4]);
export const onMap=p=>p.map(a=>frame.xy(...a));
export const fromMap=p=>p.map(a=>uv(frame,...a));
export const ids=['w44724255','w214460338','w214818627','w214818628'];
export const cambridgeLot=444307489;
export const schoolId='w214460357';
export const gordonId='w162847091',collegeId='w53264903';
export const steps=[
  // centre, wall, width, landing, treads, going. All three face north.
  [18.86,-80.32,1.94,1.14,9,.345],[14.2,7.4,1.52,.53,4,.32],[17.04,7.4,1.52,.53,4,.32]
];
export const rise=.18,pavement=.045;
export const ramp=1.79,entry=24.66; // local depth at the east doors of Gordon Stephenson
export function cambridgeLevel(x,z){
  if(x<1||x>71||z<352||z>480)return;
  const [u,d]=uv(frame,x,z);
  for(const [c,v,w,a,n,b] of steps){
    if(Math.abs(u-c)>w/2+.02||d>v+.05||d<v-a-n*b-.55)continue;
    return pavement+rise*Math.max(0,Math.min(n,Math.ceil((d-v+a+n*b)/b)));
  }
  if(Math.abs(d-entry)<1.3&&u>=57.37&&u<=59.35+ramp)
    return pavement+.137*Math.min(1,(59.35+ramp-u)/ramp);
}

// The two entrances sit on the same boundary, with a lower pub extension
// behind them. Preserve the mapped party walls along the south and west.
export const pub=[[3.8,7.4],[10,7.4],[10,18.56],[9.64,30.1],[3.4,30.03]];
export const press=rect(10,7.4,21.34,18.56);
export const house=rect(4.02,-80.32,22.08,-46.25);
export const annex=rect(22,-80,33,-70.7);
export const collegeEnds=fromMap([[-71.8,580.4],[-40.9,483.2],[-7.7,492.8],[-25.4,595.8]]);
// Faceted arc tangent to the studio wall and the recessed bridge.
export const gallery=Array.from({length:10},(_,i)=>{
  const a=i*Math.PI/18;
  return [-16.8+6.9*Math.cos(a),75+6.9*Math.sin(a)];
});
export const link=[[-16.8,81.9],[-16.8,95.34],[-10.9,95.34],[-10.9,103.8]];
export const college=[...collegeEnds.slice(0,3),...gallery,...link.slice(1),collegeEnds[3]];
export const court=[[-41.95,103.45],[-27.7,106.66],[-31.35,122.87],[-45.6,119.66]];
// Bedford House has open parking under the southern end. The ground
// core and columns have their own colliders, separate from the upper slab.
export function cambridgeBuilding(b){
  const plan=(p,h,extra={})=>({...b,h,rings:[onMap(p).flat()],...extra});
  if(b.id===ids[0])return plan(house,12.38,{minHeight:2.48});
  if(b.id===ids[1])return plan([pub[0],press[1],press[2],...pub.slice(2)],10.82);
  if(b.id===ids[2])return {...b,h:14.92};
  if(b.id===ids[3])return {...b,h:17.96};
  if(b.id===schoolId){
    const p=fromMap(Array.from({length:12},(_,i)=>b.rings[0].slice(2*i,2*i+2)));
    // The original simplified way intruded into the parallel parking.
    // Keep the surveyed Back Bedford side and the south gable fixed.
    p[5][0]=p[6][0]=2.03;
    return plan(p,14);
  }
  if(b.id===collegeId)return plan(college,15.31,{rings:[onMap(college).flat(),onMap(court).reverse().flat()]});
  if(b.id===gordonId){
    const ring=Array.from({length:b.rings[0].length/2},(_,i)=>b.rings[0].slice(2*i,2*i+2));
    // Cut the vestibule into the collision outline as well as the facade.
    return plan([...fromMap(ring),[58.57,entry-2.36],[57.4,entry-2.36],
      [57.4,entry+2.36],[58.53,entry+2.36]],10.94);
  }
}

// Resolve the conflict between the simplified road and the west wall of
// Pilkington. Return to the existing kerbs at the Mulberry Place junction.
export const mulberry=[[-.29,-87.13],[0,-6.3],[0,3.2],[-1.31,21.2],[-2.05,36],
  [-3.43,49.6],[-3.85,53.34],[-3.85,90.7],[-3.26,94.4],[-.58,103.85],[-.07,106.8],[-.07,108]];
export const bedford=[[65.78,-68.46],[65.78,-10.6],[65.67,-5],[65.69,2.1],[65.66,27.6]];
export const streetParking=[
  ...Array.from({length:6},(_,i)=>[71.28,-63.51+2.49*i]),
  ...Array.from({length:14},(_,i)=>[71.28,-43.17+2.455*i]),
  ...[[71.31,11.61],[71.31,15.18],[71.31,18.69],[71.31,21.18],[71.31,23.67]]
];
// Kerbside spaces follow the west rail and turn along the south side
// of the square. Leave the axial garden gate and pavement routes open.
export const squareBays=[...Array.from({length:14},(_,i)=>[90.06+i*2.46,-3.997]),
  ...Array.from({length:14},(_,i)=>[133.91+i*2.46,-3.997])];
export const parallel=[...[-54.58,-29.32,-14.07].map(z=>[63.96,z]),
  ...[57.64,63.05,68.46,79.28,84.69,90.1].map(z=>[-1.73,z]),
  ...[117.63,129.92,136.07,142.22,148.37].map(z=>[1.812,z])];
export const parkBays=[7.52,18.06].flatMap((u,j)=>Array.from({length:16},(_,i)=>
  [u,-44.18+2.432*i]).filter(([,d])=>!j||Math.abs(d+27.3)>3.2));
const car=([u,d],i,a=0)=>[...frame.xy(u,d),frame.angle+a+(i%4===1||i%7===3?Math.PI:0),[1,7,5,6,0,4,3,2,6,1,3,5,2][i%13]];
export const parkCars=parkBays.flatMap((b,i)=>[1,6,12,15,18,23,25].includes(i)?[]:[car(b,i)]);
export const cambridgeCars=[...parkCars,
  ...parallel.map((p,i)=>car(p,i+2,Math.PI/2)),
  // Leave the two bays occupied by street furniture clear.
  ...squareBays.flatMap((p,i)=>[2,4,11,16,17,18,24].includes(i)?[]:[car(p,i,Math.PI/2-.044)]),
  ...streetParking.flatMap((b,i)=>
  [1,4,8,11,17,20,21,23].includes(i)?[]:[car(b,i+3,b[1]<0?0:.09)]),
  ...[6.37,10.65,18.04].map((x,i)=>car([x,-49.23],i+2,Math.PI/2))];

export const hard=[
  ribbon(mulberry,10.64),rect(-11.61,42.56,-3.7,105.7),rect(-4.6,5.4,4,33),
  rect(2.1,-84.8,33.12,-5.56),rect(1,-7.54,78.3,7.49),
  rect(58.48,-70,76.18,27.54),rect(53.32,29,62.55,34.32),
  rect(21.25,6.77,26.28,28.89),rect(9.32,18.03,22.36,30.23),
  rect(25.1,6.7,58.85,10.22),rect(25.25,20.41,42.78,21.74),
  rect(41.19,21.23,42.75,32.42),rect(25.14,31.06,44.67,37.58),
  rect(-26.14,43.56,-7.83,56.14),rect(-16.94,75,-8.8,99.77),
  rect(-14.1,-30,-10.82,43.93),rect(-29,-4.5,-4.03,8.23),
  rect(-1.02,51.92,2.22,91.26),
  // Follow the rounded garden rail past the last parking bay. The east
  // edge meets the Chatham granite at a small angle to the terrace.
  [[75.98,-8.7],[167.57,-8.7],[175.01,-8.84],[175.9,-8.94],[176.75,-9.24],
    [177.51,-9.71],[178.14,-10.35],[178.62,-11.11],[178.78,-11.57],
    [178.60,6.12],[75.98,6.12]],
  [[-10.89,103.42],[-2.5,103.42],[-2.45,156.29],[-18.64,157.3]],
  rect(-13.95,-39.2,-4.25,-29.3),rect(-16.57,-70.5,-3.94,-64.8)
];
export const roads=[
  ribbon(mulberry,5.82),rect(.09,-3.02,80.57,3.02),ribbon(bedford,6.28),
  rect(68.45,-65.4,73.95,-49.815),rect(68.45,-44.3975,73.95,-9.98),
  rect(68.6,7.49,74.01,27.64),rect(4.49,-55.9,21.7,-5.98),
  rect(21.65,-70.9,31.82,-5.96),rect(25.95,-6.42,30.55,-2.88)
];
export const additionalRoads=[rect(-1.52,53.33,-.55,91.11),
  [[76.32,-2.93],[178.69,-2.93],[178.63,3.02],[76.32,3.02]],
  rect(88.5,-6.47,123.51,-1.14),rect(132.34,-6.47,167.56,-1.14)];
export const lane=rect(21.24,3.01,26.08,28.78);
export const gardens=[
  rect(32.67,-79.39,48.8,-7.58),rect(21.99,-68.34,24.64,-46.1),
  rect(26.36,21.65,41.25,31.14),rect(53.58,34.06,59.97,48.75),
  rect(-13.3,-28.86,-5.5,-5.3),[[-10.9,8.72],[-6,8.72],[-8.04,42.61],[-11,42.61]],
  rect(-21.44,-45.89,-5.55,-39.56)
];
export const cambridgeMap=[
  ...hard.map(p=>[onMap(p),'#f4eee5']),...[...roads,...additionalRoads].map(p=>[onMap(p),'#c6c3bf']),
  [onMap(lane),'#be9f91'],...gardens.map(p=>[onMap(p),'#88a878']),
  ...[...parkBays,...streetParking].map(([x,z])=>[onMap(rect(x-2.31,z-1.1,x+2.31,z+1.1)),'#ebe6d8']),
  ...squareBays.map(([x,z])=>[onMap(rect(x-1.11,z-2.33,x+1.11,z+2.33)),'#ebe6d8']),
  ...parallel.map(([x,z])=>[onMap(rect(x-1,z-2.46,x+1,z+2.46)),'#ebe6d8']),
  [onMap(annex),'#495d70']
];
export const cambridgePaving=[...hard,...roads,...additionalRoads,lane].map(p=>({k:'paving',rings:[onMap(p).flat()]}));
export const cambridgeExtent=onMap([[-25,-86],[58.84,-86],[59,-70],[76,-69],[77,27.89],
  [59,33],[59,48.33],[24,48.33],[23,31],[13,31],[.61,56],[.62,104],[-2,107],[-1,154],[-19,155],[-40,49],[-29,43]]);
export const cambridgeTrees=[
  [35.8,-76.52,1.49],[36.52,-68.67,1.12],[36.38,-58.6,1.51],[37.21,-43,1.22],
  [36.7,-38.12,1.37],[36,-24.56,1.01],[39.18,-12.12,1.26],[51.3,-6.68,1.08],
  [23.68,-60.53,.85],[28.86,25.23,1.41],[37.21,28.49,.94],[55.26,42.53,1.06],
  [-8.13,13.28,1.19],[-8.98,31.81,.92],[-8.33,-17.03,1.51],[-8.1,-24.58,1.09],[-8.31,-9.22,1.56],
  [-7.57,-43.67,1.14],[-21.8,-42.92,1.33]
].map(([u,d,r],i)=>[...frame.xy(u,d),i%3===2?2:0,r,r*1.12]);

export function cambridgeName(x,z){
  if(x< -48||x>88||z<346||z>547)return;
  const [u,d]=uv(frame,x,z);
  if(Math.abs(d)<7.31&&u>2.8&&u<62.53)return 'Cambridge Street';
  if(u>20.48&&u<26.1&&d>=7.31&&d<28.72)return 'Back Bedford Street';
  if(d< -5.97&&d> -46.29&&u>=4.16&&u<=32)return 'Cambridge Street Car Park';
  if(u>=58.52&&u<74.16&&d> -68.44&&d<27.54)return 'Bedford Street South';
  if(d< -86.5||d>107.79)return;
  for(let i=1;i<mulberry.length;i++){
    const [a,b]=mulberry[i-1],[c,e]=mulberry[i];
    if(d>=b&&d<=e&&Math.abs(u-a-(c-a)*(d-b)/(e-b))<=5.31)return 'Mulberry Street';
  }
}
