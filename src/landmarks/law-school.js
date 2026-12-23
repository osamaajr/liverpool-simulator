import {exterior,line} from './exterior.js';
import {rng} from '../geom.js';
import {lawArt} from './law-art.js';
import {lawAtrium} from './law-atrium.js';

// The east elevation is the datum. From the south-east corner, +x runs
// north along Chatham Street and -z runs west towards the Rendall courtyard.
// The cross-wing and the old Cypress block step back independently.
export function lawSchool(T,buildings,points){
  const art=lawArt(T),m=exterior(T,buildings,art),r=rng(47122778);
  const {box,face,glass,local,solid,overhang,contact,obstacle}=m;
  const {brick,office,panel,vinyl,skyline}=art;
  const east=line(points[8],points[7]),L=east.len,pi=Math.PI,sheet=new T.PlaneGeometry();
  const dark=0x262224,bronze=0x796354,rail=0x403b39,alum=0xaa9b90,masonry=0x735757,
    led=0xfff7d8,white=0xf2efe7,shadow=0x342e30;
  const base=3.92,roof=19.19,cap=22.28,front=1.27,corner=6.24;
  m.orient(east);
  // A drop from flight lands on the local roof plate, not the height of
  // the tallest extract fan over the rear wing.
  const record=buildings?.records?.find(b=>b.id==='w47122778');
  if(record)record.top=21.39;
  // Cassette widths follow the grouped openings rather than a regular
  // window pitch. The panels stop at the jambs, leaving a deep reveal.
  const tones=[0xc49974,0xc19d83,0xbd9e88,0xbfa590,0xbca491,0xbda493,0xb6a193,0xb5a299,0xb6a497,0xb9a89c,0xb6a597,0xb9a99b];
  function cassette(a,b,y,Y,z,row){
    const n=Math.max(1,Math.round((b-a)/1.61)),w=(b-a)/n;
    for(let j=0;j<n;j++){
      const colour=new T.Color(tones[row]).multiplyScalar(.95+.085*r());
      face(a+(j+.5)*w,(y+Y)/2,z,w-.019,Y-y-.019,panel,colour);
    }
  }
  function punched(a,b,windows,H=roof,width=1.58){
    const cuts=[base,5.76,7.36,8.86,10.46,11.96,13.56,15.06,16.66,18.18];
    if(H>20)cuts.push(19.66,21.14);
    cuts.push(H);
    box((a+b)/2,(base+H)/2,-.42,b-a,H-base,.23,dark);
    // Align the vertical panel joints through all storeys. Each pier
    // spans the whole block, with horizontal returns just at the reveals.
    let start=a;
    function pierRun(end){
      box((start+end)/2,(base+H)/2,-.162,end-start,H-base,.312,0x624f44);
      for(let i=0;i<cuts.length-1;i++)cassette(start,end,cuts[i],cuts[i+1],.016,i);
    }
    for(const x of windows){
      pierRun(x-width/2);
      for(let i=0;i<cuts.length-1;i++){
        const y=cuts[i],Y=cuts[i+1],mid=(Y+y)/2,h=Y-y;
        if(i%2===0||i>7){
          box(x,mid,-.162,width,h,.312,0x624f44);
          cassette(x-width/2,x+width/2,y,Y,.016,i);
          continue;
        }
        const v=Math.floor(r()*office.length);
        face(x,mid,-.298,width-.068,h-.058,panel,bronze);
        face(x,mid-.018,-.279,width-.20,h-.19,office[v]);
        box(x,y+.015,-.13,width,.03,.304,bronze);
        overhang(x,Y-.09,-.264,width-.2,.43);
      }
      start=x+width/2;
    }
    pierRun(b);
    box((a+b)/2,H,-.124,b-a+.018,.07,.299,alum);
  }
  // Vertical aluminium fins on the new west wing continue across the
  // setback storey of the original building.
  function screen(w,y,Y,bays){
    const h=Y-y,mid=(Y+y)/2;
    box(w/2,mid,-.23,w,h,.41,dark);
    const n=Math.round(w/.484),p=w/n;
    for(let j=0;j<n;j++){
      const x=(j+.5)*p;
      if(bays.some(b=>Math.abs(x-b)<.49))continue;
      box(x,mid,-.017,p-.015,h,.149,[0xa07753,0x986e51,0x90684c,0x967456][j%4]);
      box(x-p*.46,mid,.08,.033,h,.146,bronze);
    }
    const floors=Math.max(1,Math.round(h/3.23));
    for(let i=0;i<floors;i++){
      const yy=y+i*h/floors;
      box(w/2,yy+.043,.062,w,.054,.037,rail);
      for(const x of bays){
        face(x,yy+h/(2*floors),-.014,.84,h/floors-.13,office[(i+3)%8]);
        box(x,yy+h/(2*floors),.12,.036,h/floors,.36,bronze);
        box(x,yy+h/floors-.19,.036,.94,.055,.18,rail);
      }
    }
    box(w/2,Y,.019,w,.072,.249,alum);
  }
  // Three, two, two, four offices, with a glazed two-storey oriel over
  // the entrance replacing the central pair on levels two and three.
  const eastWindows=[8.62,11.25,13.88,17.09,19.89,23.15,25.78,29.01,31.64,34.27,36.90];
  punched(0,corner,[],cap);
  local(corner,0,-pi/2,()=>punched(0,front,[]));
  local(0,front,0,()=>{
    punched(corner,L,eastWindows);
    const x=18.49,y=11.21,w=4.44,h=5.16;
    box(x,y,1.136,w,h,2.33,0x90745f);
    for(const s of [-1,1]){
      local(x+s*w/2,1.15,s*pi/2,()=>{
        for(let j=0;j<3;j++)cassette(-1.15,1.15,y+h*(j/3-.5),y+h*((j+1)/3-.5),.008,3);
      });
    }
    overhang(x,y-h/2,.033,w,1.56);
    box(x,y,2.307,w-.31,h-.32,.067,rail);
    for(const s of [-1,1])for(let j=-1;j<=1;j++){
      const u=x+s*1.02,v=y+j*1.58;
      face(u,v,2.35,1.99,1.53,panel,[0x5294d3,0x599ee1,0x72b2f3][j+1]);
      glass(u,v,2.37,1.99,1.53,0x9bc5e5);
    }
    for(const s of [-1,1]){
      box(x+s*w/2,y,2.305,.09,h+.04,.136,alum);
      box(x,y+s*h/2,2.305,w,.09,.136,alum);
    }
    box(x,y-h/2-.04,1.11,w,.095,2.401,shadow);
    if(buildings)obstacle(x,1.174,w,2.38,y+h/2,y-h/2-.08);
  });
  // The upper storey rises behind the Chatham-facing parapet.
  local(0,-.174,0,()=>{
    local(corner,0,0,()=>screen(13.6-corner,roof,cap,[2.22,4.04]));
    local(13.6,0,0,()=>screen(L-13.6,roof,21.94,[2.95,6.51,10.06,13.62,17.19,20.76,24.32]));
  });
  // South lawn, north return, then the rear recesses in plan order.
  local(0,-27.2,-pi/2,()=>{
    punched(0,13.64,[2.84,5.94,9.04,12.14]);
    punched(13.64,27.2,[15.08,18.18,21.28,24.38],cap);
    screen(13.64,roof,21.94,[1.54,4.64,7.74,10.84]);
  });
  local(L,front,pi/2,()=>{
    punched(0,15.58,[2.77,5.92,9.07,12.22]);
    local(1.27,0,0,()=>screen(14.31,roof,21.94,[2.71,5.8,8.91,12.02]));
  });
  local(L,-14.31,pi,()=>{
    punched(0,L-35.65,[]);
    screen(L-35.65,roof,21.94,[]);
  });
  local(35.65,-14.31,pi/2,()=>screen(27.25,base,22.12,Array.from({length:9},(_,i)=>2.13+2.79*i)));
  local(35.65,-41.56,pi,()=>screen(14.36,base,22.12,[1.7,3.93,6.14,8.37]));
  local(21.29,-41.56,-pi/2,()=>screen(7.8,base,22.12,[]));
  local(13.6,-27.2,pi,()=>{
    punched(0,6.41,[],roof);
    punched(6.9,13.6,[],roof);
    box(6.65,roof/2,-.156,.58,roof,.218,rail);
    for(let i=0;i<6;i++)face(6.65,1.6+i*3.14,-.04,.52,3,office[3]);
    screen(13.6,roof,21.94,[]);
  });
  // Contact shadows and upstands follow each of the stepped roof plates.
  function deck(x,z,w,d,y){
    box(x+w/2,y-.285,z+d/2,w,.38,d,0x646568);
    if(buildings)obstacle(x+w/2,z+d/2,w,d,y-.095,21.36);
    for(const s of [-1,1]){
      const u=x+w/2+s*(w-.19)/2,v=z+d/2+s*(d-.19)/2;
      box(u,y-.03,z+d/2,.19,.35,d,0xb8aea1);
      box(x+w/2,y-.03,v,w-.38,.35,.19,0xb8aea1);
      box(u-.26*s,y-.084,z+d/2,.34,.018,d-.38,0x44474a);
      box(x+w/2,y-.084,v-.26*s,w-.38,.018,.34,0x44474a);
    }
  }
  deck(0,-13.56,13.6,13.56,cap);
  deck(0,-27.2,13.6,13.64,21.94);
  deck(13.6,-14.31,L-13.6,14.31,21.94);
  deck(21.29,-41.56,14.36,27.25,22.12);
  deck(13.6,-33.76,7.69,19.45,21.49);
  box((corner+L)/2,roof-.147,.46,L-corner,.24,1.64,0x666462);
  box((corner+L)/2,roof-.147,-.25,L-corner,.27,.38,shadow);
  box(6.8,20.98,-13.56,13.6,2.75,.14,bronze);
  box(13.6,20.98,-7.15,.14,2.7,14.31,bronze);
  box(28.49,20.92,-14.31,14.34,2.48,.12,bronze);
  // Low dark arrays on the south wing. The ducts and extract plant
  // concentrate on the longer wing at the Abercromby end.
  for(const [z,y] of [[-20.37,21.94],[-6.84,cap]]){
    if(buildings)obstacle(6.62,z,12.12,11.41,y+.158,y-.12);
    for(let i=0;i<4;i++){
      const x=2+i*3.08;
      box(x,y+.038,z,2.88,.19,11.41,0x353b41);
      for(let j=0;j<8;j++)box(x,y+.142,z+(j-3.5)*1.401,2.8,.032,1.36,0x45515a);
    }
  }
  for(const [x,z,w,d] of [[29.4,-29.7,6.45,12.2],[33.74,-20.7,1.6,16.54],[25.24,-22.2,7.6,1.56],
    [27.94,-14.39,1.4,15.62],[23.4,-6.6,10.45,1.46],[18.36,-8.77,1.6,5.61]]){
    box(x,22.17,z,w+.51,.13,d+.51,rail);
    box(x,22.54,z,w,.72,d,0x9b9d98);
    if(buildings)obstacle(x,z,w,d,w===6.45?23.19:22.91,21.81);
    for(let j=1;j<Math.max(w,d)/1.66;j++){
      const k=j*1.66-Math.max(w,d)/2;
      box(x+(w>d?k:0),22.9,z+(d>w?k:0),w>d?.055:w,.038,d>w?.055:d,0xc5c3bb);
    }
  }
  for(const z of [-33.25,-29.69,-26.13]){
    box(29.4,23,z,5.76,.19,2.96,0x73807e);
    for(const x of [28.02,30.78]){
      m.post(x,23.11,z,1.23,.1,0xbcc3bf);
      m.post(x,23.17,z,1.09,.041,rail);
      for(let i=-2;i<=2;i++)box(x,23.209,z+i*.366,2.08-.25*Math.abs(i),.032,.043,0x989e9d);
    }
  }
  for(const [x,z] of [[24,-3.72],[20.14,-3.72],[33.6,-37.91]]){
    box(x,22.54,z,1.7,1.07,1.28,0xaaa9a3);
    if(buildings)obstacle(x,z,1.7,1.28,23.08,21.81);
    for(let i=0;i<6;i++)box(x,22.15+i*.147,z+.641,1.56,.063,.07,rail);
  }
  // Ground level. Keep the threshold flush with Chatham Street. The
  // floor-to-ceiling glazing is supported by blue-red engineering brick.
  function pier(x,X,z=0,d=.52){
    box((x+X)/2,base/2,z-d/2,X-x,base,d,masonry,brick);
  }
  function curtain(a,b,n,z=0,doors=[],frost=false){
    const step=(b-a)/n,mid=(a+b)/2;
    glass(mid,1.979,z,b-a,3.78);
    for(let i=0;i<=n;i++)box(a+i*step,1.966,z+.016,.062,3.84,.122,rail);
    for(const y of [.11,3.82])box(mid,y,z,b-a,.14,.2,rail);
    for(let i=0;i<n;i++){
      const x=a+(i+.5)*step;
      if(frost){
        face(x,.899,z+.012,step-.06,.655,art.frosted);
        if(i%3!==1)box(x,3.16,z-.13,step-.04,1.23,.026,0xbfbdb5);
      }
      if(doors.includes(i)){
        for(const s of [-1,1])box(x+s*(step/2-.081),1.2,z+.032,.072,2.31,.11,bronze);
        box(x,2.35,z+.04,step,.11,.14,bronze);
        box(x,1.15,z+.109,step*.7,.132,.014,0xc03331);
        box(x,1.15,z+.121,step*.46,.03,.01,white);
        box(x+step*.34,1.06,z+.154,.035,.48,.049,alum);
      }
    }
    overhang(mid,base,z+.086,b-a,.48);
  }
  const left=15.55,right=21.83,door=(left+right)/2;
  box((L+corner)/2,base-.006,.325,L-corner,.14,2.01,shadow);
  pier(0,corner);
  pier(corner,7.04,front,1.74);
  pier(14.66,left,front,1.74);
  pier(right,22.71,front,1.74);
  pier(27.05,28,front);
  pier(L-.86,L,front);
  curtain(7.04,14.66,4,1.118);
  solid(sheet,10.85,2.013,1.144,7.62,3.644,1,0xffffff,vinyl,skyline);
  for(let j=1;j<=3;j++)box(7.04+1.905*j,2.013,1.172,.035,3.65,.034,dark);
  curtain(22.71,27.05,3,1.118);
  curtain(28,L-.86,7,1.118,[],true);
  if(buildings){
    obstacle((corner+left)/2,.64,left-corner,1.28,roof);
    obstacle((right+L)/2,.64,L-right,1.28,roof);
    obstacle(door,.68,right-left,1.36,roof,base-.1);
  }
  face(22.28,1.54,front+.018,.515,.47,art.sign);
  face(15.14,1.58,front+.018,.28,.34,art.sign);
  box(door,.037,.742,right-left,.074,1.58,0x525354);
  for(let i=-5;i<=5;i++)box(door+.552*i,.076,.742,.014,.004,1.573,0x929289);
  for(const z of [.16,.69,1.22])box(door,.076,z,right-left,.004,.016,0x929289);
  for(const z of [.073,-2.78]){
    const w=z>0?right-left:4.14;
    curtain(door-w/2,door+w/2,4,z);
    for(const s of [-1,1]){
      const x=door+s*.477;
      for(const t of [-1,1])box(x+t*.455,1.17,z+.094,.064,2.24,.106,rail);
      box(x,.119,z+.093,.93,.105,.11,rail);
      for(let i=0;i<3;i++)box(door+s*(i+.5)*w/6,1.19,z+.162,w/6,.078,.021,0xced3cd);
    }
    box(door,2.4,z+.072,w,.164,.231,rail);
    box(door,2.313,z+.211,.28,.072,.094,dark);
    face(door,2.812,z+.079,2.24,.422,art.welcome);
  }
  contact(door,.081,.06,right-left,1.41);
  overhang(door,3.83,.174,right-left,1.16);
  local(0,-27.2,-pi/2,()=>{
    pier(0,1.1);pier(13.11,14.16);pier(23.48,27.2);
    curtain(1.1,13.11,12,0,[1,2,9,10],true);
    curtain(14.16,23.48,9,0,[0],true);
    box(11.77,1.92,-4.22,23.47,3.86,.19,0x84766a);
    for(let i=0;i<8;i++){
      box(1.6+i*2.87,3.56,-2.23,1.32,.045,.26,led);
      box(1.6+i*2.87,.766,-2.23,1.68,.09,.87,bronze);
    }
  });
  local(L,front,pi/2,()=>{
    pier(0,2.31);pier(9.16,10.06);pier(14.12,15.58);
    curtain(2.31,9.16,5,0,[],true);curtain(10.06,14.12,4,0,[1,2]);
    box(7.82,1.93,-3.42,15.64,3.86,.16,0x6b605c);
  });
  local(L,-14.31,pi,()=>pier(0,L-35.65));
  local(35.65,-14.31,pi/2,()=>{
    for(let i=0;i<3;i++){
      const x=i*9.08;
      pier(x,x+.87);curtain(x+.87,x+8.99,6,0,i===1?[2,3]:[],true);
    }
    box(13.57,1.92,-2.64,27.4,3.86,.18,0x716861);
  });
  local(35.65,-41.56,pi,()=>{
    curtain(0,14.36,9,0,[],true);
    box(7.18,1.95,-3.6,14.36,3.9,.2,rail);
    box(12.05,1.95,-.21,4.62,3.9,.24,0x514d49);
  });
  local(21.29,-41.56,-pi/2,()=>curtain(0,7.8,5));
  local(13.6,-27.2,pi,()=>{pier(0,6.41);pier(6.9,13.6)});
  lawAtrium(m,art,door,buildings);
  m.finish('School of Law and Social Justice');
  return m.root;
}
