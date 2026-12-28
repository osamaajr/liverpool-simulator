import {line} from './exterior.js';

const slate=0x45494e,flash=0x817f79,lead=0x767779,brick=0x9a523d,dark=0x3b3432;
const stone=0xc0aa8d,clay=0x894637,metal=0x777975,ash=0xb9b9af;
const pi=Math.PI;

export function derbyRoofs(T,m,mat,derby,hartley){
  const {box,slab,piece,profile,glass,local,rod,post,finish,matrix}=m;
  const [r,q]=[derby,hartley].map(b=>b.rings[0]);
  function along(a,b,pad=derby.pad){
    const f=line(a,b);
    m.orient(f);matrix.elements[13]=pad;
    return f.len;
  }
  function wall(w,h,c=brick){
    box(w/2,h/2,-.19,w+.06,h,.382,c,mat.brick);
    box(w/2,.32,.05,w,.64,.14,dark);
    box(w/2,h+.04,-.07,w+.18,.14,.53,flash);
  }
  function light(x,y,w,h){
    box(x,y,.029,w+.24,h+.22,.1,0x633d32);
    box(x,y,.087,w+.076,h+.088,.058,ash);
    glass(x,y,.122,w-.09,h-.076,0x687c88);
    for(const d of [-.16,.16])box(x+w*d,y,.14,.048,h,.046,ash);
    box(x,y+.13*h,.14,w,.057,.057,ash);
    box(x,y-h/2-.11,.13,w+.34,.128,.29,stone);
    box(x,y+h/2+.14,.071,w+.37,.176,.179,clay);
  }
  function vents(x,y,z,w,d){
    box(x,y+.12,z,w+.2,.25,d+.2,dark);
    box(x,y+.67,z,w,1.1,d,0x95978f);
    for(const s of [-1,1])for(let j=0;j<7;j++)
      box(x,y+.39+j*.098,z+s*d/2,w*.92,.059,.042,0x434646);
    for(const dx of [-.238,.238]){
      post(x+w*dx,y+1.237,z,.386,.078,0x3c4141);
      for(let j=-2;j<=2;j++)box(x+w*dx,y+1.284,z+j*.128,.742,.02,.025,metal);
    }
  }
  function lantern(x,y,z,w,d){
    box(x,y+.153,z,w,.31,d,0x575b5a);
    for(const s of [-1,1]){
      piece(x+w*.238*s,y+.412,z,w*.51,.073,d-.071,0x93aaa9,-s*.23);
      for(let j=0;j<=Math.round(d);j++)
        piece(x+w*.238*s,y+.461,z-d/2+d*j/Math.round(d),w*.516,.064,.063,ash,-s*.23);
    }
    box(x,y+.52,z,.095,.105,d+.09,metal);
  }

  // Exposed elevations after the removal of the lower transverse block.
  // The retained south bay has a flat roof. The higher roof starts at
  // the chimney gable, several bays back from the south parapet.
  const south=along(r[1],r[0]);
  wall(south,18.47,0x9e5942);
  box(south/2,3.05,.024,south-.12,5.32,.1,0xbab09c);
  for(const h of [5.67,14.76,17.61])box(south/2,h,.08,south+.13,.185,.22,h>15?clay:stone);
  for(const x of [.39,5.96,12.39,south-.19]){
    box(x,9.44,.122,.38,17.69,.213,0x8b4b39,mat.brick);
    box(x,5.65,.158,.55,.255,.32,stone);
  }
  for(const x of [1.96,3.48,10.21]){
    box(x,2.97,.119,1.21,2.13,.127,0x5c5c59);
    for(let i=0;i<14;i++)box(x,2.04+i*.144,.201,1.18,.069,.051,lead);
  }
  for(const x of [5.51,13.63]){
    post(x,8.79,.274,.08,17.06,dark);
    for(let j=0;j<7;j++)post(x,.77+j*2.61,.274,.118,.154,lead);
  }
  for(const [x,y] of [[2.6,9.18],[13.52,12.77],[7.18,6.29],[7.4,16.34]]){
    box(x,y,.061,.613,.45,.14,dark);
    for(let j=0;j<4;j++)box(x,y+.141-j*.092,.14,.585,.032,.049,flash);
  }
  const west=along(r[2],r[1]);
  wall(west,18.46,0x91513e);
  box(west*.5,5.26,.033,west-.18,9.84,.095,0xc2b49d);
  for(const x of [1.5,7.31,13.68])box(x,5.46,.106,.34,10.25,.19,clay,mat.brick);
  for(const y of [.72,5.67,10.15,17.42])box(west/2,y,.134,west,.209,.271,0x86604d);
  for(let j=0;j<4;j++){
    const x=2.56+j*3.278;
    box(x,8.14,.139,1.71,2.4,.089,0x473e38);
    box(x,8.12,.21,1.56,2.26,.048,j===2?0x908375:0x526e88);
    box(x,8.13,.243,.047,2.28,.04,0x394c5f);
    box(x,6.89,.132,1.87,.183,.392,stone);
    light(x,13.29,1.44,2.34);
    for(const h of [1.14,4.24,9.81])box(x+1.05,h,.204,.48,.24,.16,dark);
  }
  for(const x of [5.15,11.85]){
    rod(x,.16,.34,x,16.79,.34,.086,dark);
    rod(x,16.79,.34,x-.51,17.32,.34,.086,dark);
    for(const h of [2,5,8,11,14])box(x,h,.259,.28,.081,.47,metal);
  }
  finish('Derby · exposed masonry, former floor lines and boarded openings');

  // Work in the axes of the long front wall. Local X crosses the building,
  // -Z runs towards Hartley. A broad, glazed ridge links the roof slopes.
  const front=line(r[0],r[5]);
  m.orient(front);matrix.elements[13]=derby.pad;
  local(0,-8.82,-pi/2,()=>{
    const half=8.78,near=-11.88,far=-46.98,run=near-far,mid=(near+far)/2;
    const eaves=20.14,rise=5.86,theta=Math.atan2(rise,half),length=Math.hypot(half,rise);
    box(0,18.93,mid,half*2,2.23,run,brick,mat.brick);
    // A closed brick gable to the south, with stone kneelers and flue.
    for(const z of [near-.21,far]){
      profile([[-half,eaves-.12],[0,eaves+rise],[half,eaves-.12]],z,.26,clay);
      for(const k of [-1,1]){
        piece(k*half/2,eaves+rise/2+.155,z+.14,length+.17,.29,.495,0x994b35,-k*theta);
        piece(k*half/2,eaves+rise/2+.344,z+.14,length+.21,.113,.55,0xa98a70,-k*theta);
      }
    }
    for(const k of [-1,1]){
      const cx=k*half/2;
      piece(cx,eaves+rise/2,mid,length,.192,run,slate,-k*theta);
      for(let i=1;i<25;i++){
        const t=i/25;
        box(k*half*t,26.119-rise*t,mid,.081,.046,run-.17,i%4?0x53565a:0x393e44);
      }
      for(let z=near-2.19;z>far;z-=4.25)
        piece(cx,eaves+rise/2+.137,z,length,.069,.11,lead,-k*theta);
      box(k*8.73,eaves,mid,.34,.31,run+.16,0x66382d);
      box(k*8.76,19.66,mid,.27,.146,run,stone);
      for(let i=0;i<16;i++)box(k*8.77,19.82,near-.86-i*2.22,.269,.321,.237,clay);
    }
    box(0,26.148,mid,.34,.28,run,clay);
    // Sections of roof glazing either side of the high entrance bay.
    for(const [z,d] of [[-17.56,8.96],[-36.73,14.36]])lantern(0,25.89,z,2.94,d);
    for(const x of [-1.51,1.51])box(x,25.265,mid,.14,.25,run-.15,lead);
    for(const x of [-1.31,-.65,.02,.68])post(x,27.59,near+.45,.238,1.09,0xa8664c);
    box(-.35,23.474,near+.42,2.92,6.78,1.189,brick,mat.brick);
    for(const h of [21.121,25.89,26.57,26.918])box(-.35,h,near+.42,3.21,.216,1.397,clay);
    for(const x of [-5.8,4.93])box(x,19.36,near+.17,1.52,2.77,.68,clay);
    box(.91,17.977,-5.89,14.85,.205,11.7,0x79756f);
    lantern(2.87,18.092,-5.72,3.31,3.58);
    for(const x of [-4.51,-3.43])post(x,18.334,-2.34,.191,.889,lead);
    for(const z of [-16.4,-22.84,-30.12]){
      local(-6.48,z,-pi/2,()=>{
        box(0,22.09,-.609,2.31,2.69,2.19,0x605f5f);
        box(0,21.005,.53,2.164,.121,.193,stone);
        box(0,22.02,.49,1.89,2.01,.089,ash);
        glass(0,22.02,.547,1.73,1.86,0x697e87);
        box(0,22,.566,.068,1.89,.054,ash);
        box(0,22.28,.568,1.77,.067,.046,ash);
        box(0,23.506,-.527,2.55,.183,2.58,lead);
      });
    }
    // The entrance tower is cross-ridged, with a short leaded crown.
    box(5.631,23.14,-front.len/2,6.252,2.44,7.414,0x974c36,mat.brick);
    for(const h of [22.32,23.95,24.41])box(5.631,h,-front.len/2,6.59,.191,7.68,stone);
    local(5.63,-front.len/2,pi/2,()=>{
      for(const k of [-1,1])piece(1.94*k,25.34,-.05,4.29,.197,6.89,slate,-k*.426);
      profile([[-3.89,24.39],[0,26.21],[3.89,24.39]],3.09,.21,clay);
      for(let j=-3;j<=3;j++)box(j*.503,25.01,3.326,.21,.63,.092,dark);
      box(0,26.268,0,.272,.217,7.17,lead);
    });
  });
  // Stair projection at the Hartley end, with recessed landing lights.
  along(r[4],r[3]);
  box(5.46,10.28,.522,10.68,20.57,1.684,0x884631,mat.brick);
  box(5.46,20.572,.49,10.98,.22,1.941,lead);
  for(const y of [3.28,7.37,11.43,15.43,18.79]){
    box(5.63,y,1.39,7.16,1.36,.105,dark);
    for(let j=-2;j<=2;j++)glass(5.63+j*1.39,y,1.451,1.313,1.16,0x6d8088);
    box(5.63,y-.717,1.38,7.39,.115,.392,stone);
  }
  m.obstacle(5.46,.667,10.69,1.47,derby.pad+20.7,derby.pad-.25);
  finish('Derby · pitched slate roof, lanterns, chimney and stair tower');

  // Hartley: the laboratory return is considerably lower than the taller
  // Dover elevation. Retain the offset and the steps beside the main block.
  matrix.identity();
  slab([q[1],q[2],q[3],q[4],q[5]],hartley.pad+10.94,.23,0x7c7973);
  for(const [i,j] of [[1,2],[2,3],[3,4],[4,5],[0,1]]){
    const w=along(q[j],q[i],hartley.pad),h=i===0?16.96:11.46;
    if(i!==0)wall(w,h,0x8d4936);
    if(w<4)continue;
    const n=Math.round(w/2.88);
    for(let k=0;k<n;k++){
      const x=w*(k+.5)/n;
      for(const y of i===0?[3.1,7.22,11.53,14.76]:[2.14,5.77,9.29])light(x,y,1.45,1.726);
      if(!k||k===n-1)post(x-1.059,h/2,.234,.064,h,dark);
    }
  }
  along(q[3],q[2],hartley.pad);
  for(const z of [-3.37,-8.67])vents(3.05,10.96,z,3.38,1.7);
  box(6.22,11.274,-6.1,1.13,.626,8.12,0x898882);
  for(let i=0;i<11;i++)box(6.22,11.298,-2.21-i*.761,1.18,.684,.067,ash);
  along(q[7],q[6],hartley.pad);
  // Four slopes meeting at the east–west ridge over the older rooms.
  function plane(points){
    const g=new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p)));
    g.setIndex(points.length===3?[0,1,2]:[0,1,2,0,2,3]);
    g.computeVertexNormals();
    if(g.attributes.normal.getY(0)<0){g.setIndex(points.length===3?[0,2,1]:[0,2,1,0,3,2]);g.computeVertexNormals()}
    m.solid(g,0,0,0,1,1,1,slate);
  }
  const a=[9.6,17.24,-.32],b=[30.55,17.24,-.32],c=[30.55,17.24,-12.82],d=[9.6,17.24,-12.82];
  const l=[15.1,20.59,-6.51],h=[25.18,20.59,-6.51];
  for(const points of [[a,b,h,l],[b,c,h],[c,d,l,h],[d,a,l]])plane(points);
  for(const [u,v] of [[a,l],[b,h],[c,h],[d,l],[l,h]])rod(...u,...v,.137,lead);
  for(let i=0;i<9;i++){
    const x=15.22+i*1.21;
    rod(x,17.29,-.36,x,20.62,-6.51,.034,metal);
    rod(x,20.62,-6.51,x,17.29,-12.78,.034,metal);
  }
  box(19.99,17.06,-6.51,21.04,.36,12.57,0x675042);
  box(4.91,17.043,-6.21,9.6,.214,11.85,0x8a867d);
  for(const x of [1.86,5.64])vents(x,17.18,-4.22,2.83,1.59);
  lantern(6.64,17.17,-8.97,3.61,3.53);
  for(const z of [-8.92,-10.386])post(2.36,18.48,z,.218,2.75,lead);
  finish('Hartley · low brick laboratory, hipped roof and plant deck');
}
