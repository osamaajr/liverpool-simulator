import {line} from './exterior.js';
import {northHall,eastHall,aisle,garden} from './mulberry-plan.js';
import {rng} from '../geom.js';

const pi=Math.PI,brick=0x99604e,iron=0x343a3a,pale=0xd2c7b1,steel=0x83898a;
export function courtGarden(T,m,mat,ground){
  const {box,orient,post,local,solid,face,rod,obstacle,label,finish,overhang}=m;
  const {art}=mat,random=rng(12709);
  const bush=new T.IcosahedronGeometry(1,1);
  function shrubs(x,z,w,d,h){
    box(x,.101,z,w,.093,d,0x534739);
    const n=Math.ceil(w/.644),v=Math.ceil(d/.721);
    for(let k=0;k<n;k++)for(let j=0;j<v;j++){
      const l=x-w/2+w*(k+.5)/n,t=z-d/2+d*(j+.5)/v;
      const a=h*(.81+random()*.31);
      solid(bush,l,.11+a*.44,t,.72*w/n,a*.58,.76*d/v,
        [0xa4ab76,0xb5c681,0xc3c48d,0xbac780,0x889868][Math.floor(random()*5)],mat.shrub);
    }
    obstacle(x,z,w,d,h);
  }
  const patch=(f,pts,c,tex=mat.flags,y=.059)=>ground(pts.map(p=>f.xy(...p)),y,c,tex);
  // Three walks connect the garden to the service lane, the tree belt
  // and the narrow path just past the bus stop on Mount Pleasant.
  patch(northHall,[[32.21,1.15],[43.71,1.15],[43.55,14],[30.51,14]],0xd8cbb4);
  patch(northHall,[[34.34,1.44],[37.02,1.44],[37.02,-8.86],[35.05,-10.34]],0xd9d4c5);
  patch(northHall,[[-10.4,-2.42],[2.64,-2.42],[2.64,14.94],[-3.04,14.94],[-3.04,3.58],[-11.27,3.58]],0xd3cabb);
  patch(eastHall,[[32,-8],[36.9,-8],[36.9,12.38],[32,15.43]],0xd8cebc);
  // The radius of the lawn is visible even through the gap in the wings.
  for(let j=0;j<garden.length;j++){
    const f=line(garden[j],garden[(j+1)%garden.length]);
    orient(f);
    box(f.len/2,.062,0,f.len+.025,.065,.121,0xaba49a);
  }
  orient(northHall);
  for(const x of [2.02,37.86])for(const [z,d] of [[20.2,7.55],[27.62,3.31]]){
    shrubs(x,z,2.55,d,.847);
    for(const s of [-1,1])box(x+1.33*s,.153,z,.101,.247,d+.13,0xa59883);
  }
  shrubs(11.77,41.31,10.14,.69,.59);
  shrubs(15.84,14.87,12.51,.616,.576);
  shrubs(30.1,36.52,1.99,2.58,.76);
  shrubs(31.57,18.027,2.86,1.276,.738);
  for(const [x,z] of [[5,15.41],[32.99,23.81],[5,40.01],[32.41,32.67]]){
    post(x,.485,z,.102,.91,iron);post(x,.945,z,.109,.195,0xf2e9bf);
    post(x,1.057,z,.123,.052,iron);obstacle(x,z,.224,.224,1.096);
  }
  // Raised strip of covered circulation behind the north wing.
  box(17.82,2.929,11.66,39.98,.302,2.3,0xc1b9a8);
  box(17.82,3.13,11.66,40.05,.131,2.366,steel);
  for(let i=0;i<10;i++){
    const x=-1.54+i*4.285;
    box(x,1.432,12.44,.232,2.862,.268,0xab9e88);
    obstacle(x,12.44,.232,.268,2.86);
    if(i<9)box(x+2.13,2.746,11.701,1.421,.034,.172,0xf3ebc6);
  }
  orient(eastHall);
  box(17.88,2.916,11.13,30.35,.255,2.212,0xb2aa98);
  box(17.88,3.102,11.13,30.39,.127,2.231,steel);
  for(let j=0;j<7;j++){
    const x=3.18+j*4.79;
    box(x,1.451,11.97,.215,2.91,.261,0xb7ab99);
    obstacle(x,11.97,.215,.261,2.91);
  }
  finish('Mulberry Court · covered walks and garden',162);

  // June 2026 site photographs show scaffold, white printed wrap, a
  // stacked office and blue temporary panels. Keep these as separate
  // batches from the concrete elevations and roof structure.
  function scaffold(frame,start,end,z){
    orient(frame);
    const n=Math.ceil((end-start)/2.22),w=(end-start)/n;
    const length=end-start,mid=(start+end)/2;
    for(let j=0;j<=n;j++){
      const u=start+j*w;
      post(u,9.41,z,.035,12.41,steel);
      for(const y of [3.42,5.53,7.64,9.75,11.86,13.97,15.41])
        rod(u,y,z-1.6,u,y,z+.123,.031,steel);
      if(j%3===0&&j<n)for(let k=0;k<3;k++)
        rod(u,3.41+4.193*k,z,u+w,7.594+4.193*k,z,.034,steel);
    }
    for(let j=0;j<6;j++){
      const y=3.398+j*2.086;
      box(mid,y,z-.662,length,.104,1.511,steel);
      box(mid,y+.127,z,length+.046,.203,.071,0xa99f89);
      box(mid,y+1.037,z,length,.066,.061,steel);
    }
    // The reverse of the printed cover is plain. Return it at both
    // ends so the sheeting and decks meet, even from a low angle.
    box(mid,9.535,z+.071,length,12.212,.029,0xb4bcc3);
    for(const u of [start,end])box(u,9.535,z-.627,.044,12.212,1.398,0xc6ced3);
    for(let j=0;j<=n;j++){
      const u=start+j*w;
      post(u,1.76,z,.043,3.41,steel);
      box(u,.143,z,.324,.151,.362,iron);
      obstacle(u,z,.287,.291,3.42);
    }
    const panels=Math.ceil(length/9.67);
    for(let i=0;i<panels;i++){
      const x=start+length*(i+.5)/panels;
      for(let j=0;j<3;j++){
        const y=5.477+j*4.064;
        face(x,y,z+.112,length/panels+.015,4.067,art.wrap,j%2?0xe1e6e9:0xf5f5f5);
        overhang(x,y+2.029,z+.138,length/panels,.259);
      }
    }
  }
  scaffold(northHall,.23,32.66,15.128);
  scaffold(eastHall,5.84,28.15,13.41);
  // Temporary panels with steel feet, diagonal bracing and safety notices.
  function fence(x1,z1,x2,z2,plates=false){
    const f=line([x1,z1],[x2,z2]),w=f.len,n=Math.ceil(w/3.44),d=w/n;
    local(x1,z1,f.angle,()=>{
      for(let i=0;i<=n;i++){
        const x=i*d;
        box(x,.121,0,.448,.136,.635,iron);post(x,1.13,0,.035,2.117,steel);
        if(i===n)continue;
        for(const y of [.212,2.126])box(x+d/2,y,0,d,.053,.065,steel);
        face(x+d/2,1.146,0,d-.033,1.887,art.mesh);
        if(i%2===1)rod(x,.212,-.029,x+d,2.091,-.029,.025,steel);
      }
      obstacle(w/2,0,w,.22,2.15);
      if(plates)for(const [i,tile] of [art.office,art.sign].entries()){
        const u=w/2+(i-.5)*1.163,h=i?1.084:.586;
        box(u,1.236,.043,i?.95:1.248,h,.042,pale);
        face(u,1.236,.071,i?.95:1.248,h,tile);
      }
    });
  }
  orient(aisle);
  local(-11.39,30.891,pi/2,()=>{
    for(let i=0;i<2;i++){
      const y=1.477+i*2.794,c=i?0xdbc477:0xb3a58b;
      box(0,y,0,6.09,2.76,2.483,c);
      for(const s of [-1,1]){
        box(s*2.98,y,0,.13,2.786,2.559,steel);
        box(0,y+s*1.321,0,6.174,.133,2.546,steel);
        for(let j=-13;j<=13;j++)box(j*.213,y,1.253*s,.039,2.547,.027,0x9d9168);
        box(-1.277,y+.23,1.276*s,1.714,1.229,.079,pale);
        box(-1.277,y+.23,1.318*s,1.447,1.064,.053,iron);
        for(let k=0;k<7;k++)box(-1.94+.22*k,y+.23,1.351*s,.023,1.09,.047,steel);
        box(1.481,y-.146,1.28*s,1.085,2.351,.056,0x746342);
      }
    }
    obstacle(0,0,6.17,2.54,5.562);
  });
  fence(-15.61,36.44,-15.61,26.11);
  fence(-15.61,26.11,-5.5,26.11);
  fence(-5.5,36.44,-15.61,36.44);
  fence(-5.5,36.44,-5.5,26.11,true);
  finish('Mulberry Court · refurbishment',180);

  // Mount Pleasant end, independent of the curved 126 entrance.
  orient(northHall);
  shrubs(-2.056,.84,2.297,3.128,1.06);
  local(-2.411,2.19,-pi/2,()=>{
    box(0,1.806,0,2.97,.59,.132,0x223855);
    label('Liverpool Student Homes',0,1.81,.09,2.716,.219,0xf1eee7,false);
    for(const s of [-1,1])post(1.371*s,.763,0,.044,1.532,iron);
    obstacle(0,0,2.871,.136,2.12);
  });
  for(let i=0;i<3;i++)local(-5.24,1.039+1.41*i,-pi/2+.11*i,()=>{
    box(0,.769,0,1.27,1.094,1.002,i===1?0x22589e:0xd6d5cf);
    box(0,1.356,0,1.391,.135,1.081,iron);
    box(0,.978,.508,.526,.236,.019,i===1?0xbad8dd:0xbdbeb9);
    for(const k of [-1,1])box(.537*k,.755,.504,.046,.885,.073,i===1?0x184776:0xc0beb8);
    box(0,1.426,0,1.322,.066,.931,i===1?0x27538b:0xb8b7ad);
    for(const s of [-1,1])for(const v of [-1,1])
      box(s*.501,.153,v*.426,.119,.216,.135,iron);
    obstacle(0,0,1.37,1.05,1.41);
  });
  const front=line([-46.34,327.5],[3.1,331.64]);
  orient(front);
  for(const x of [20.46,30.63,39.74,49.26]){
    box(x,.235,2.674,4.69,.413,1.27,brick,mat.brick);
    box(x,.455,2.674,4.82,.087,1.331,pale);
    shrubs(x,2.674,4.52,1.168,.765);
  }
  orient(aisle);
  shrubs(-6.24,99.56,3.119,7.716,.818);
  shrubs(-9.26,53.187,1.12,3.536,.747);
  local(-4.677,104.26,-.38,()=>{
    box(0,1.417,0,1.364,1.942,.109,0x2c4165);
    label('Campus Map',0,2.21,.066,1.046,.139,0xffffff,false);
    box(0,1.301,.064,1.231,1.467,.024,0xe2e1d8);
    for(let i=0;i<42;i++){
      const x=(i%6-2.5)*.188,z=(Math.floor(i/6)-3)*.19;
      box(x,1.302+z,.087,.102+.051*random(),.071+.082*random(),.015,i%5?0x75858b:0x859561);
    }
    for(const s of [-1,1])post(s*.58,.595,0,.05,1.178,steel);
    obstacle(0,0,1.35,.178,2.39);
  });
  finish('Mulberry Court · Mount Pleasant and Oxford Street forecourts',134);
}
