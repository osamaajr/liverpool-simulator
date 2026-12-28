import {inside} from '../geom.js';
import {offsetLine} from '../pavements.js';
import {line} from './exterior.js';
import {crossingArt} from './crossing-art.js';

// Follow the three chords of the east elevation from Elm Grove. The same
// mitres define the outer edge, the walking surface and the balustrade.
const toe=[472.6,90.6],bend=[472.7,80.3],corner=[475,70.1];
const stair=line(toe,bend),end=line(corner,[478.5,62.2]);
const start=.32,count=9,tread=.33,rise=.164,run=tread*count;
const width=1.72,top=rise*count;
const wall=[stair.xy(start+run,0),bend,corner,end.xy(6.22,0)];
const outside=offsetLine(wall,width),landing=[...wall,...outside.slice().reverse()];

export function courtFloor(x,z){
  if(inside([landing],x,z))return top;
  const dx=x-toe[0],dz=z-toe[1],c=Math.cos(stair.angle),s=Math.sin(stair.angle);
  const u=dx*c-dz*s-start,v=dx*s+dz*c;
  if(u>=0&&u<run&&v>=0&&v<=width)return rise*(1+Math.floor(u/tread));
}

// Align the eight bays with the kerb, leaving the centre aisle open.
const row=offsetLine([toe,bend,corner],width+.31);
const south=line(row[0],row[1]),north=line(row[1],row[2]);
const alongWall=Array.from({length:9},(_,i)=>{
  const u=.86+2.54*i,f=u<south.len?south:north;
  const d=u<south.len?u:u-south.len;
  // Fan the lines gradually so the bays stay wide at the outside of the bend.
  const a=south.angle+(north.angle-south.angle)*Math.min(1,Math.max(0,(i-1)/6));
  const [x,z]=f.xy(d,0);
  return [[x,z],[x+4.97*Math.sin(a),z+4.97*Math.cos(a)]];
});
// The first half of the short return is occupied by the cycle stands.
const rear=line([478.31,62.63],[494.26,68.22]);
const acrossEnd=Array.from({length:4},(_,i)=>{
  const u=8.44+2.52*i;
  return [rear.xy(u,.28),rear.xy(u,5.25)];
});
function parked(lines,paints){
  return paints.map((paint,i)=>{
    const [a,b]=lines[i],[c,d]=lines[i+1];
    const mid=k=>(a[k]+b[k]+c[k]+d[k])*.25;
    return [mid(0),mid(1),(line(a,b).angle+line(c,d).angle)*.5,paint];
  });
}
export const courtLot=1135518469;
export const courtLines=[...alongWall,...acrossEnd];
export const courtCars=[...parked(alongWall,[1,2,0,4,3,2,1,5]),...parked(acrossEnd,[0,3,5])];

export function collegeCourt(T,m){
  const {orient,box,slab,rod,obstacle,finish}=m;
  const concrete=0xa39e92,steel=0x8b8a83,trim=0xc5c2b9;
  orient(line([0,0],[1,0]));
  slab(landing,top-.14,top-.14,0x78766e);
  slab(landing,top,.14,concrete);
  // The timber trough sits beside the stair toe, clear of the approach.
  box(477.04,.061,90.62,5.46,.046,1.58,0xbab6ab);
  m.local(476.67,90.63,0,()=>{
    for(const x of [-.88,.88])box(x,.129,0,.18,.1,.69,0x615543);
    for(let i=0;i<3;i++)box(0,.251+i*.161,0,2.32,.152,.773,0xa39176);
    for(const x of [-1.07,1.07])box(x,.406,0,.047,.476,.79,0x5f6159);
    box(0,.65,0,2.19,.031,.68,0x4a4036);
    const leaf=new T.IcosahedronGeometry(1,0),{shrub}=crossingArt(T);
    for(let j=0;j<17;j++){
      m.solid(leaf,(j-8)*.124,.755+.071*Math.sin(j*5),.134*Math.cos(j*4),
        .238,.182+.059*Math.cos(j),.211,[0x617737,0x4e682d,0x879347][j%3],shrub);
    }
    obstacle(0,0,2.33,.8,.93);
  });
  orient(stair);
  for(let i=0;i<count;i++){
    const h=rise*(i+1),u=start+(i+.5)*tread;
    box(u,h/2,width/2,tread,h,width,concrete);
    box(u-tread/2+.024,h,width/2,.048,.007,width,trim);
  }
  for(const v of [.12,width-.072]){
    rod(start-.21,.953,v,start+run,top+.953,v,.036,trim);
    for(const [x,y] of [[start-.21,0],[start+run,top]]){
      rod(x,y,v,x,y+.953,v,.029,steel);
    }
  }
  for(let j=0;j<21;j++){
    const x=(j+.5)*run/21,h=rise*(1+Math.floor(x/tread));
    const length=.94+top*x/run-h;
    box(start+x,h+length/2,width-.072,.028,length,.028,steel);
  }
  obstacle(start+run/2,width-.072,run+.33,.074,top+1);
  const rail=offsetLine(wall,width-.072);
  rail.push(wall.at(-1));
  for(let i=1;i<rail.length;i++){
    const f=line(rail[i-1],rail[i]),w=f.len,n=Math.ceil(w/.143);
    orient(f);
    if(i<rail.length-1){
      for(let x=1.48;x<w-.15;x+=1.48)box(x,top+.001,-.773,.013,.004,1.537,0x79776d);
    }
    rod(0,top+.953,0,w,top+.953,0,.036,trim);
    box(w/2,top+.093,0,w,.049,.042,steel);
    for(let j=0;j<n;j++){
      const d=j%9===0 ? .052 : .024;
      box(j*w/n,top+.476,0,d,.953,d,steel);
    }
    obstacle(w/2,0,w+.035,.079,top+1);
  }
  finish('International College · Elm Grove landing and steps',170);
}
