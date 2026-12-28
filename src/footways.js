// Ground plans used by the street models, in campus metres. Use the local
// kerbs at variable-width streets instead of buffering a second centreline.
import {offsetLine} from './pavements.js';
import {inside,closest,toPts,Grid} from './geom.js';
import {crossing,fromStreet,westEnd,eastEnd,limits,kerb} from './landmarks/oxford-plan.js';
import {streetPoint,kerbRuns,eastFlare} from './landmarks/pleasant-road.js';
import {hillFront,sections,kerbAt} from './landmarks/brownlow-plan.js';
import {newtonWalks,verge} from './landmarks/newton-street.js';
import {northEnd,southEnd,across,way} from './landmarks/newton-plan.js';
import {at} from './landmarks/brownlow-street-plan.js';
import {along,bay,bays,outer,inner} from './landmarks/dover-plan.js';
import {onGrove} from './landmarks/grove-plan.js';
import {line} from './landmarks/exterior.js';

const sides=[-1,1];
const warm=0xf4e7d1;
const cool=0xcacdd1;
const city={tint:cool,width:2.38,rise:.098};
function stations(a,b,step=1){
  const n=Math.ceil((b-a)/step);
  return Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
}

export function campusFootways(data,walks){
  const {add}=walks;
  newtonWalks(walks,city);
  for(const s of sides){
    // Surfaces follow the eastbound bus flare and stop at each driveway.
    for(const [a,b] of kerbRuns(s)){
      // Mount Pleasant crossing at the north end, centred on -28.84.
      const ranges=a< -30.7?[[a,-30.7],[-26.98,b]]:[[a,b]];
      for(const [lo,hi] of ranges)
        add(stations(lo,hi,.5).map(u=>streetPoint(u,4.08*s-(s<0?eastFlare(u):0))),s,
          {tint:warm,width:a<0?2.48:2.93,road:.027,base:.026});
    }
    // Oxford Street, including the width changes outside the bus stop and
    // the two tactile landings either side of the signalised crossing.
    for(const [a,b] of [[westEnd,-2.24],[2.24,eastEnd]]){
      add([a,...limits.filter(u=>u>a&&u<b),b].map(u=>crossing.xy(u,kerb(u,s))),s,
        // The Oxford approach narrows at the foot of Cambridge House.
        {width:s<0?2.07:a<0?1.63:2.71,road:.013,base:.022});
    }
    // The northern and southern offsets in the Engineering plan are
    // measured from the labs, so their signs are opposite the road normal.
    for(const [a,b] of s<0?[[-66,-35.8],[-26.55,137.61],[141.49,157.112]]:
      [[-66,-57.48],[-50.85,-24.17],[-18.5,157.112]]){
      const knots=[a,...sections.map(r=>r[0]).filter(u=>u>a&&u<b),b];
      add(knots.map(u=>hillFront.xy(u,kerbAt(u,-s)-s*.10)),s,{road:.033,tint:warm,base:.021});
    }
    const ranges=s<0?[[northEnd,-96.02],[-87.85,southEnd]]:[[northEnd,-97.04],[-89,26.18]];
    for(const [a,b] of ranges){
      add(verge(a,b,s),-s,{...city,road:.059,base:.036,startTaper:a===northEnd?0:1.45,
        drop:(x,z)=>s>0?Math.max(.09,Math.min(1,(Math.abs(z+202.4)-2.33)/.88)):1});
    }
    for(const [a,b] of [[-24.59,-4.38],[4.38,53.6]])
      add([across.xy(a,s*3.32),across.xy(b,s*3.32)],s,{...city,width:2.05,road:.082,base:.042});
    add([way.xy(1.1,s*3.06),way.xy(48,s*3.06)],s,{...city,road:.058});
    const from=[-180.28+s*2.85,-99.44],to=[-167.45+s*2.85,-212.94];
    add([from,to],s,{...city,road:.042});
  }
  // Brownlow Street turns into Dover. Follow the backs of the parking
  // recesses, leaving the aisle and the two ward drives at carriageway level.
  for(const [k,a,b] of [[-2.78,-239.8,-218],[-2.78,-215.4,-210],
    [2.78,-239.8,-218],[2.78,-215.4,-197.2],[-7.45,-206.03,-184.12],
    [-7.73,-177.75,-165],[-7.73,-160.3,-102.1],[8.16,-197.2,-154],[2.82,-154,-98.64],[-7.77,-82.95,-25.3],[2.88,-84,-19]])
    add([at(a,k),at(b,k)],-Math.sign(k),{...city,width:1.94,road:.042});
  for(const [a,b] of [[-105,-65.1],[-58.2,-24.84],[-18.29,8.08],[14.93,35]])
    add([along(a,-2.94),along(b,-2.94)],-1,{...city,road:.021});
  add([bay(0,4.97),bay(bays,4.97)],1,{...city,width:1.86});
  add(outer.slice(0,12),-1,city);
  add(outer.slice(21),-1,city);
  add(inner.slice(0,15),1,{...city,width:1.6});
  for(const [a,b] of [[398,458.76],[473.18,561]])
    add([onGrove(a,-4.41),onGrove(b,-4.41)],1,{width:2.84,road:.061,base:.034});
  add([onGrove(398,5.5),onGrove(561,5.5)],-1,{width:2.94,road:.061,base:.034});
  mappedStreets(data,walks);
}

// Named local streets without bespoke ground geometry. Service aisles,
// parking courts and pedestrianised routes do not acquire lane markings.
// Include the connecting roads in the clearance test even when their
// surfacing is supplied by a different model.
const dedicated=new Set(['Myrtle Street','Myrtle Parade','Pembroke Place',
  'West Derby Street','Elizabeth Street','Lower Gill Street','Moor Place','Great Newton Street',
  'Newton Way','Dansie Street','Brownlow Street','Dover Street','Ashton Street',
  'Low Hill','Mount Vernon Green','North View','Irvine Street','Mount Vernon Road','Smithdown Lane','Elm Grove','Albert Street',
  'Chesnut Street','Mulberry Street','Cambridge Street','Bedford Close','Mulberry Place','Back Bedford Street']);
function custom(name,x,z){
  if(dedicated.has(name))return true;
  switch(name){
    case 'Brownlow Hill':return x>=-219;
    case 'Anson Street':return z>=-285;
    case 'Crown Street':return z<40;
    case 'Mount Pleasant':return x> -100&&z<336.7;
    case 'Oxford Street':{
      const [u]=fromStreet(x,z);return u>=westEnd&&u<=eastEnd;
    }
    case 'Chatham Street':return z<112||z>592&&z<736;
    case 'Grove Street':return z<352||z>398&&z<561||z>575&&z<698;
    case 'London Road':return z> -310;
    case 'Pembroke Street':return z>=-213&&z<=-18;
    // Bespoke kerbs run from the crossing past both Maths aisles.
    case 'Peach Street':return z<222;
    case 'Vine Street':return z<678;
    case 'Bedford Street South':return z<533||z>618;
    case 'Hope Street':return z>533&&z<598;
    case 'Catharine Street':return z<658;
    case 'Sugnall Street':return z<630;
    case 'Melville Place':return z>596;
  }
  return false;
}

export function mappedStreets(data,{add,stripe}){
  const grid=new Grid(12),links=[];
  for(const p of data.paths){
    if(p.k!=='road'&&p.k!=='path')continue;
    const pts=toPts(p.p).filter(([x,z],i,a)=>!i||Math.hypot(x-a[i-1][0],z-a[i-1][1])>.02);
    const segments=[];
    let chain=0;
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i],f=line(a,b);
      if(f.len<.02)continue;
      const seg={a,b,f,p,chain,index:i-1},r=p.w/2+3.6;
      chain+=f.len;
      grid.add(seg,Math.min(a[0],b[0])-r,Math.min(a[1],b[1])-r,Math.max(a[0],b[0])+r,Math.max(a[1],b[1])+r);
      segments.push(seg);
    }
    if(segments.length&&p.k==='road'&&p.name&&!dedicated.has(p.name))links.push({p,pts,segments});
  }
  const playable=(x,z)=>inside([data.edge],x,z)&&!(data.northMask&&inside([data.northMask],x,z));
  function conflict({p,f},x,z,foot=false){
    for(const q of grid.at(x,z)){
      if(q.p===p||q.p.name===p.name)continue;
      const path=q.p.k==='path';
      if(path&&!foot)continue;
      // Paths parallel to a road are the pavement itself.
      if(path&&Math.abs(Math.sin(q.f.angle-f.angle))<.56)continue;
      const r=q.p.w/2+(path?.18:.45);
      if(closest(x,z,...q.a,...q.b)[2]<r*r)return true;
    }
    return false;
  }
  for(const {p,pts,segments} of links){
    const main=p.w>=7,half=p.w/2;
    const samples=[];
    for(const seg of segments){
      const {f}=seg;
      const ticks=stations(0,f.len,.68);
      for(const t of samples.length?ticks.slice(1):ticks){
        const [x,z]=f.xy(t,0);
        samples.push({seg,t,present:playable(x,z)&&!custom(p.name,x,z)});
      }
    }
    if(!samples.some(v=>v.present))continue;
    for(const s of sides){
      // Cambridge supplies both fronts of the west street and the path
      // on the garden side of the south street, behind the parked cars.
      if(p.name==='Abercromby Square'&&(s>0||Math.abs(pts[0][0]-pts.at(-1)[0])<10))continue;
      // Interpolate between mitres, retaining a single run through
      // bends. Only openings should reset the ramp and slab courses.
      const normals=offsetLine(pts,1);
      const offsets=pts.map(([x,z],i)=>[normals[i][0]-x,normals[i][1]-z]);
      let run=[],lines=[];
      const flush=()=>{
        if(run.length>1)add(run,s,{width:main?2.78:2.38,road:0,base:-.006,rise:main?.111:.096});
        run=[];
      };
      const endLine=()=>{
        if(lines.length>1)stripe(lines,.084,0xe5bb54);
        lines=[];
      };
      for(const {seg,t,present} of samples){
        const {f,index}=seg;
        const [x,z]=f.xy(t,0),l=t/f.len;
        const [u,v]=offsets[index].map((n,i)=>s*(n*(1-l)+offsets[index+1][i]*l));
        const at=d=>[x+u*d,z+v*d];
        const face=at(half);
        if(!present||conflict(seg,...face)||conflict(seg,...at(half+2.46))){
          flush();endLine();continue;
        }
        if(main)lines.push(at(half-.22));
        // The Lennon Centre has an independently graded forecourt.
        const apron=p.name==='Oxford Street'&&x>271&&x<325&&v>0;
        if(apron||conflict(seg,...face,true))flush();
        else run.push(face);
      }
      flush();endLine();
    }
    if(main)for(const seg of segments){
      const {f,chain}=seg;
      // Keep the 2 m mark / 4 m gap phase through polyline vertices.
      for(let a=3-chain%6;a<f.len;a+=6){
        const lo=Math.max(a,0),hi=Math.min(a+2,f.len);
        if(hi-lo<.02)continue;
        const dash=stations(lo,hi,.6).map(t=>f.xy(t,0));
        if(dash.every(([x,z])=>playable(x,z)&&!custom(p.name,x,z)&&!conflict(seg,x,z)))
          stripe(dash,.1,0xeeeade);
      }
    }
  }
}
