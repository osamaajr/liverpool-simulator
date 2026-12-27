// Local distances in metres. The two former ward courts have different
// parking layouts. Positive v runs north from the centre of Dover Street.
import {along,cars} from './dover-plan.js';
const tilt=.082;
const court=x=>(u,v)=>along(x+u+v*tilt,-v*(1+.089*tilt));
export const plantDrive=court(11.4),plantCount=10;
export const eastCourt=court(-21.6),westCourt=court(-61.6);
export const bayPoint=(x,v)=>along(x-v*.089,v);
export const difBays={start:-73.31,pitch:2.57,count:12};
export const accessibleBays=[-90.09,-86.34,-75.835];
export const courtTrees=[
  ...[16.5,26.6,37.2].map(v=>eastCourt(10.48,v)),
  ...[-1,1].flatMap(s=>[18.9,32.1].map(v=>westCourt(s*3.45,v))),
  westCourt(-5.95,7.92),westCourt(6.39,8.2)
];
// The projecting northern stair tower cuts off the last pair of bays.
// B's rear wall also runs closer to the drive than C's.
export const eastCount=13,outerRow=side=>side<0?-10.85:9.68;
export const verge=[-104.33,3.07,-91.45,7.85];
const difCars=[],eastCars=[],blockCars=[],plantCars=[];
const paints=[1,0,3,6,2,7,8,5,4,0,1];
function car(row,pos,angle,index){
  row.push([...pos,angle+(index%3===0?Math.PI:0),paints[index%paints.length]]);
}
for(const j of [0,1,2,4,5,8,9]){
  car(plantCars,plantDrive(-5.01,14.7+(j+.5)*2.55),-.0888,j+1);
}
for(const v of [16.84,22.97])car(plantCars,plantDrive(3.71,v),Math.PI/2-.082,v<20?1:6);
for(const j of [0,2,3,4,5,7,8,10,11]){
  const x=difBays.start+(j+.5)*difBays.pitch;
  car(difCars,bayPoint(x,5.22),Math.PI/2-.0888,j+3);
}
for(const s of [-1,1]){
  for(let j=0;j<eastCount;j++){
    if((j*3+s)%8===2||j===10&&s===1)continue;
    car(eastCars,eastCourt(s*6.21,12.95+(j+.5)*2.57),-.0888,j+4+s*3);
  }
  for(let j=0;j<6;j++){
    const v=14.1+(j+.5)*5.57;
    if(j!==2&&j+s!==4)car(blockCars,westCourt(s*5.26,v),Math.PI/2-.082,j+9+s);
    if(j!==4&&j+s!==1&&!(j===5&&s===1))car(blockCars,westCourt(outerRow(s),v),Math.PI/2-.082,j+3+s);
  }
}

// Each lot replaces the procedural scatter for its corresponding OSM way.
export const streetLots=new Map([
  [264210359,[...cars,...difCars]],[42736277,eastCars],[42736766,blockCars],[264210364,plantCars]
]);
export const doverFleet=[...streetLots.values()].flat();
function area(frame,u,v,U,V){
  return [frame(u,v),frame(U,v),frame(U,V),frame(u,V)];
}
export const courtMap=[
  [area(plantDrive,2.32,13.78,5.01,32.18),'#c0bcb5'],
  [area(plantDrive,-7.53,14.7,-2.47,14.7+plantCount*2.55),'#c0bcb5'],
  [area(along,-105,-3.02,-41.3,3.04),'#fffffb'],
  [area(eastCourt,-8.72,12.9,8.72,12.95+eastCount*2.57),'#c0bcb5'],
  [area(westCourt,-12.3,13.75,12.3,47.63),'#c0bcb5'],
  [area(bayPoint,...verge),'#88ad83'],
  ...accessibleBays.map(x=>[area(bayPoint,x-1.225,4.04,x+1.225,8.04),'#8cabbf']),
  [area(bayPoint,difBays.start,3,-42.47,7.56),'#c0bcb5']
];
