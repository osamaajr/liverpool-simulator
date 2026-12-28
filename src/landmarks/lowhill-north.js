// Low Hill, looking north from West Derby Street. The four separate
// lines follow the flaring southbound lanes, two-way refuge and hospital
// service entry in World Imagery. Stations are metres north of the origin.
import {line} from './exterior.js';
import {mountWall} from './vernon-plan.js';

const pi=Math.PI,grey=0x9c9fa3,iron=0x43484c;
const section=[
  // station, hospital kerb, inner and outer median edges, school kerb
  [177.8,365.89,373.20,376.77,392.12],
  [195,367.32,374.62,377.75,393.03],
  [214,368.89,376.29,378.98,394.11],
  [230,370.13,377.62,380.31,395.04],
  [246,371.36,378.94,381.63,395.94],
  [253,371.97,379.52,382.21,396.28],
  [262,372.75,380.26,382.95,396.67],
  [281,374.08,381.92,384.37,397.06],
  [299,375.18,383.35,385.68,397.54],
  [318,376.14,384.62,386.74,398.06],
  [335,376.93,385.67,387.46,398.51]
];
function at(s,index,offset=0){
  for(let i=1;i<section.length;i++){
    const a=section[i-1],b=section[i];
    if(s>b[0]&&i!==section.length-1)continue;
    const t=(s-a[0])/(b[0]-a[0]);
    return [a[index]+(b[index]-a[index])*t+offset,-s];
  }
}
// The join cuts obliquely across all four survey lines at the end
// of lowhill-plan's junction polygon.
const run=(i,z)=>[[section[0][i],z],...section.slice(1).map(a=>[a[i],-a[0]])];
const west=run(1,-178.2),inner=run(2,-177.78);
const outer=run(3,-177.59),school=run(4,-177.2);
const road=[...west,...school.slice().reverse()];
const median=[...inner,...outer.slice().reverse()];
// Road-to-playground differences sampled in the Environment Agency
// composite DTM. The stone retaining wall tapers as the street climbs.
export const lowHillNorthWall=[[...mountWall[0],4.11],[400.8,-230,4.11],[402.1,-255,3.38],
  [401.2,-275,2.96],[399.8,-285,2.9],[399.8,-305,2.4],[400.2,-335,1.76]];
const eastern=[...school,...lowHillNorthWall.slice().reverse().map(([x,z])=>[x,z]),[397.94,-177.2]];
const western=[...west,[367.93,-335],[371.3,-321.2],[367.2,-261.6],[351.6,-262.8],
  [350.1,-240.4],[359.7,-232.5],[355.61,-171.3]];
const drive=[[348.25,-258.84],[366.12,-257.63],[369.46,-258.42],[372.66,-261.04],
  [371.22,-244.54],[368.89,-247.91],[366.33,-249.58],[348.03,-250.75]];
const treesWest=[183.7,191.2,199.4,208.2,216.4,224.6,232.2,239.82,266.1,276.4,286.6,300.2,313.3,324.3];
const treesEast=[181.6,187.2,193.1,199.4,205.55,211.86,218.11,224.44,230.21,236.01,242.04,248.71,255.19,261.52,
  267.71,273.9];
const wallLine=[mountWall[1],...lowHillNorthWall];
const wallX=s=>{
  for(let i=1;i<wallLine.length;i++){
    const [x,z]=wallLine[i-1],[X,Z]=wallLine[i];
    if(s<=-Z)return x+(X-x)*(s+z)/(z-Z);
  }
};
export const lowHillNorthTrees=[
  ...treesWest.map((s,i)=>[...at(s,1,s<245?-4.93:-3.63),.56+.08*Math.sin(i*3.5)]),
  ...treesEast.map((s,i)=>[wallX(s)-1.18,-s,.776+.091*Math.cos(i*3.21)])
];
export const lowHillNorthAreas=[[western,'#ece9df'],[eastern,'#ece9df'],[drive,'#c0bab5'],
  [road,'#d1cfc6'],[median,'#a1acb3']];
export const lowHillNorthGround=[western,eastern,drive,road].map(r=>({k:'paving',rings:[r.flat()]}));
export const lowHillNorthPaving=(x,z)=>z<=-177.2&&z>=-335&&x>at(-z,1)[0]-11.2&&x<(z>=-197?398:wallX(-z))+.24;
export const lowHillNorthStreet=(x,z)=>lowHillNorthPaving(x,z)?'Low Hill':undefined;
export const lowHillNorthStops=[
  ['Low Hill · hospital approach',...at(208,1,-2),-.17,.054,'Royal Liverpool University Hospital service entrance'],
  ['Low Hill · sandstone wall',...at(284,2,1.22),-2.77,.058,'Kensington Fields school wall']
];

export function lowHillNorth(T,m,{patch,strip,dash,kerb,symbol,mat,turf}){
  const {box,local,post,obstacle,rod,finish}=m;
  m.matrix.identity();
  patch(western,.029,mat.flags,0xe5e4e1);
  patch(eastern,.035,mat.flags,0xdedddb);
  patch(road,.0376,mat.asphalt,0xb8b9bf);
  patch(median,.073,mat.flags,0xdad4c5);
  kerb(inner,0,.082);kerb(outer,0,.082);
  kerb(school,-1);
  kerb([...west.slice(0,4),drive[4]],1);
  kerb([drive[3],...west.slice(6)],1);
  // The service lane opens into the yellow box in the northbound
  // carriageway, between the main block and clinical support building.
  patch(drive,.039,mat.asphalt,0xb1b0b2);
  kerb(drive.slice(0,4),1);kerb(drive.slice(4).reverse(),-1);
  dash(drive[4],drive[3],.53,.54,.125);
  const cage=line(at(245.39,1,.31),at(260.95,1,.31)),w=6.87,amber=0xdeb452;
  for(const side of [-1,1]){
    const u=side>0?cage.len:0,d=side>0?w:0;
    strip(cage.xy(u,0),cage.xy(u,w),.117,.061,amber);
    strip(cage.xy(0,d),cage.xy(cage.len,d),.117,.061,amber);
    for(let n=-3;n<9;n++){
      const x=2.21*n,a=Math.max(0,-x),b=Math.min(w,cage.len-x);
      if(b>a)strip(cage.xy(x+a,d-side*a),cage.xy(x+b,d-side*b),.096,.062,amber);
    }
  }
  // Proportional lane centres let the extra turn lane begin at the end
  // of the taper. Keep dash phase continuous between survey sections.
  const lane=(s,column,f)=>{
    const [x]=at(s,column),[X]=at(s,column+1);return [x+(X-x)*f,-s];
  };
  for(let s=180.78;s<334;s+=5.04){
    const end=Math.min(335,s+2.66);
    if(s>261||end<245)strip(lane(s,1,.5),lane(end,1,.5),.113);
    for(const f of [.25,.5,.75]){
      const approach=u=>lane(u,3,f*Math.min(1,.869+(u-177.8)*.0039));
      strip(approach(s),approach(end),.113);
    }
  }
  for(const s of [196.9,235.4]){
    for(const [i,t] of ['right','ahead','ahead','left'].entries())
      symbol(...lane(s,3,(i+.5)/4),pi+.064,t,1.41,4.58);
  }
  for(const f of [.25,.75])symbol(...lane(279.3,1,f),-.072,'ahead',1.37,4.35);
  for(const s of [183.15,218.1,253.63,289.12,324.52]){
    local(...lane(s,2,.5),-.074,()=>{
      const H=10.46;
      post(0,H/2,0,.083,H,grey);post(0,.82,0,.139,1.536,iron);
      post(0,1.61,0,.136,.065,grey);
      for(const side of [-1,1]){
        const arm=[[0,H-.35],[.064,H+.16],[.221,H+.458],[.476,H+.61],[.89,H+.688],[1.451,H+.707]];
        for(let j=1;j<arm.length;j++)rod(side*arm[j-1][0],arm[j-1][1],0,side*arm[j][0],arm[j][1],0,.045,grey);
        box(side*1.781,H+.705,0,.823,.112,.308,iron);
        box(side*1.822,H+.639,0,.624,.038,.267,0xfff7dc);
      }
      obstacle(0,0,.255,.255,H);
    });
  }
  // Individual square tree pits on the Royal side. The opposite row
  // grows from a continuous narrow bed, ending at the narrowing footway.
  for(const [x,z] of lowHillNorthTrees.slice(0,treesWest.length))local(x,z,-.078,()=>{
    box(0,.042,0,1.52,.029,1.54,0x635343);
    for(const side of [-1,1]){
      box(0,.069,side*.727,1.51,.071,.083,0xadaca6);
      box(side*.729,.069,0,.078,.071,1.425,0xadaca6);
      for(let i=0;i<5;i++)box(side*(.265+i*.091),.064,0,.058,.025,1.32,iron);
    }
  });
  const rim=[...wallLine.slice(0,5).map(([x,z])=>[x,z]),[wallX(279),-279]];
  const low=rim.map(([x,z])=>[x-1.72,z]);
  patch([...rim,...low.slice().reverse()],.049,turf,0x9eac78);
  kerb(low,0,.068);
  for(const [x,z] of lowHillNorthTrees.slice(treesWest.length)){
    post(x,.056,z,.524,.022,0x675545);
  }
  finish('Low Hill · north carriageways and central reservation',340);
  retainingWall(T,m);
  clinicalFront(m);
}

function retainingWall(T,m){
  const {box,solid,obstacle,local,post}=m;
  // A battered face of long red sandstone blocks with staggered beds.
  // The cap follows the playing field, whose fall differs from the road.
  const wall=lowHillNorthWall;
  const blocks=[0x9a5344,0x995947,0x8f4f42,0xa46049,0x95533f,0x885042];
  const wallPlane=new T.PlaneGeometry();
  for(let i=1;i<wall.length;i++){
    const a=wall[i-1],b=wall[i],f=line(a,b);
    const h=u=>a[2]+(b[2]-a[2])*u/f.len;
    local(a[0],a[1],f.angle,()=>{
      const n=Math.ceil(f.len/2.06),pitch=f.len/n;
      for(let k=0;k<n;k++){
        const u=k*pitch,v=(k+1)*pitch,x=(u+v)/2,H=h(x);
        box(x,H*.5-.082,0,pitch+.012,H+.066,.41,0x603e36);
        box(x,H-.062,0,pitch+.017,.155,.584,0x95614f);
        obstacle(x,0,pitch+.013,.434,H+1.13);
        post(u,h(u)+.57,0,.042,1.19,iron);
        for(const y of [.171,1.056]){
          m.rod(u,h(u)+y,0,v,h(v)+y,0,.026,iron);
        }
        for(let j=1;j<13;j++){
          const t=u+j*pitch/13;
          box(t,h(t)+.588,0,.022,1.034,.022,iron);
        }
      }
      for(let j=0;j<Math.ceil(a[2]/.354);j++){
        const base=j*.354;
        for(let k=0;k<Math.ceil(f.len/.885)+1;k++){
          const u=Math.max(0,(k-.5*(j%2))*.885),v=Math.min(f.len,(k+1-.5*(j%2))*.885);
          const x=(u+v)/2,H=Math.min(.343,h(x)-base-.125);
          if(H<.016||v-u<.021)continue;
          // The wall faces west (negative local z).
          local(x,-.223,pi,()=>solid(wallPlane,0,base+H*.5,-.003,v-u-.012,H,1,blocks[(i+j*5+k*13)%blocks.length]));
        }
      }
    });
  }
  m.finish('Low Hill · north sandstone retaining wall',298);
}

// The Clinical Science and Support Building has an existing footprint
// (w596647449). Keep its collision ring and fit panels to its east face.
// The mechanical enclosure across the centre is distinct in the DSM.
function clinicalFront(m){
  const {local,box,glass}=m;
  const f=line([371.3,-321.2],[367.2,-261.6]);
  local(...f.xy(0,0),f.angle,()=>{
    const n=16,w=f.len/n;
    box(f.len/2,7.72,-.083,f.len,20.49,.218,0x676b6b);
    for(let k=0;k<n;k++)local((k+.5)*w,-.206,pi,()=>{
      box(0,1.841,0,w-.029,7.12,.114,0x53575a);
      for(let r=0;r<3;r++){
        const y=5.85+4.089*r;
        box(0,y,.092,w-.031,1.863,.115,r===1?0xddded8:0xd6d7d4);
        box(0,y+2.054,.132,w-.025,2.195,.134,0x292f32);
        if(k===7||k===8){
          for(let j=0;j<8;j++)box(0,y+1.145+j*.243,.236,w-.19,.089,.102,0x747a7c);
        }else{
          glass(0,y+2.07,.211,w-.18,1.962,0x8596a0);
          for(const x of [-w/6,w/6])box(x,y+2.061,.25,.072,2.032,.083,0x999a97);
        }
      }
      box(0,17.144,.104,w-.022,1.679,.163,0xd6d6cf);
    });
    box(f.len/2,18.121,-.19,f.len+.17,.218,.582,0x858a8b);
    box(34.2,21.964,10.14,19.68,7.92,19.56,0x666e72);
    for(let j=0;j<17;j++)box(34.2,18.32+j*.454,.29,19.71,.16,.19,0x858984);
    for(const u of [24.39,29.27,34.2,39.13,44.01])box(u,21.94,.21,.157,8.11,.159,0x53575b);
    box(34.2,25.987,10.14,20.11,.205,20.12,0xb5b4b1);
  });
  m.finish('Low Hill · hospital clinical support facade',340);
}
