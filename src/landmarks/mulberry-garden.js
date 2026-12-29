import {oxfordFrontage} from './mulberry-front.js';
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
  patch(northHall,[[-5,-.61],[-2.6,-1.99],[34.7,-1.99],[34.7,-.49]],0xada897,mat.flags,.063);
  patch(eastHall,[[32,-8],[36.9,-8],[36.9,12.38],[32,15.43]],0xd8cebc);
  // The radius of the lawn is visible even through the gap in the wings.
  for(let j=0;j<garden.length;j++){
    const f=line(garden[j],garden[(j+1)%garden.length]);
    orient(f);
    box(f.len/2,.062,0,f.len+.025,.065,.121,0xaba49a);
  }
  orient(northHall);
  // The west gallery projects 5.8 m into the court. Keep the two beds
  // on the lawn side of the path, with a gap opposite the glazed doors.
  for(const [x,z,w,d] of [[9.12,21.84,1.51,6.67],[9.12,32.97,1.51,6.61],
    [37.86,20.2,2.55,7.55],[37.86,27.62,2.55,3.31]]){
    shrubs(x,z,w,d,.71);
    for(const s of [-1,1]){
      box(x+(w/2+.046)*s,.146,z,.092,.182,d+.162,0xa59883);
      box(x,.146,z+(d/2+.041)*s,w,.182,.082,0xb39f89);
    }
  }
  shrubs(13.61,41.31,10.14,.69,.59);
  shrubs(15.84,17.24,12.51,.616,.576);
  shrubs(30.1,36.52,1.99,2.58,.76);
  shrubs(31.57,18.027,2.86,1.276,.738);
  for(const [x,z] of [[8.15,18.22],[32.99,23.81],[8.15,40.01],[32.41,32.67]]){
    post(x,.485,z,.102,.91,iron);post(x,.945,z,.109,.195,0xf2e9bf);
    post(x,1.057,z,.123,.052,iron);obstacle(x,z,.224,.224,1.096);
  }
  // Break the canopy at the projecting core. Columns, fascia and lights
  // follow the slab right round the north-east corner of the walk.
  function walk(x1,x2,z,d,n){
    const mid=(x1+x2)/2,w=x2-x1,pitch=(w-.55)/n;
    box(mid,2.929,z-d/2,w,.302,d,0xb5ae9e);
    box(mid,3.13,z-d/2,w+.042,.131,d+.066,steel);
    box(mid,2.908,z+.03,w,.327,.109,0xd2cdc2);
    box(mid,2.797,z+.098,w,.048,.057,0x564f4a);
    for(let i=0;i<=n;i++){
      const x=x1+.275+i*pitch;
      box(x,1.432,z-.296,.232,2.862,.268,0xab9e88);
      box(x,.231,z-.296,.279,.356,.326,0x7a7468);
      obstacle(x,z-.296,.279,.326,2.86);
      if(i===n)continue;
      box(x+pitch/2,2.746,z-d/2,1.421,.065,.21,0x665e53);
      box(x+pitch/2,2.7,z-d/2,1.313,.04,.172,0xf3ebc6);
      box(x+pitch/2,3.203,z-d/2,.04,.019,d,0x5b5d5c);
    }
  }
  walk(-1.62,8.91,12.81,2.958,3);
  walk(16.03,40.3,12.81,2.899,6);
  orient(eastHall);
  walk(2.72,32.45,12.478,2.337,7);
  finish('Mulberry Court · covered walks and garden',162);

  // June 2026 site photographs show scaffold, white printed wrap, a
  // stacked office and blue temporary panels. Keep these as separate
  // batches from the concrete elevations and roof structure.
  const amber=0xcca340;
  function scaffold(frame,start,end,z){
    orient(frame);
    const n=Math.ceil((end-start)/2.22),w=(end-start)/n;
    const length=end-start,mid=(start+end)/2;
    for(let j=0;j<=n;j++){
      const u=start+j*w;
      rod(u,3.18,z,u,16.02,z,.035,steel);
      rod(u,3.18,z-1.44,u,15.77,z-1.44,.031,steel);
      for(const y of [3.42,5.53,7.64,9.75,11.86,13.97,15.41])
        rod(u,y,z-1.6,u,y,z+.123,.031,steel);
      if(j%3===0&&j<n)for(let k=0;k<3;k++)
        rod(u,3.41+4.193*k,z-1.48,u+w,7.594+4.193*k,z-1.48,.034,steel);
    }
    box(mid,15.911,z,length,.052,.063,steel);
    box(mid,15.691,z-1.431,length,.054,.066,steel);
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
      rod(u,.227,z,u,1.826,z,.069,amber);
      for(const y of [.488,1.517])box(u,y,z,.142,.122,.144,iron);
      box(u,.143,z,.324,.151,.362,iron);
      obstacle(u,z,.287,.291,3.42);
    }
    const panels=Math.ceil(length/9.67);
    for(let i=0;i<=panels;i++)
      box(start+length*i/panels,9.535,z+.137,.04,12.214,.018,0xb2b8bd);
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
        // Frame the painted end with corner posts. A full-width steel
        // plate here would share the wall's face at x = ±3.045 m.
        for(const side of [-1,1])box(s*3.01,y,side*1.22,.13,2.53,.119,steel);
        box(0,y+s*1.321,0,6.174,.133,2.546,steel);
        for(let j=-13;j<=13;j++)box(j*.213,y,1.253*s,.039,2.547,.027,0x9d9168);
        box(-1.277,y+.23,1.276*s,1.714,1.229,.079,pale);
        box(-1.277,y+.23,1.318*s,1.447,1.064,.053,iron);
        for(let k=0;k<7;k++)box(-1.94+.22*k,y+.23,1.351*s,.023,1.09,.047,steel);
        box(1.481,y-.146,1.28*s,1.085,2.351,.056,0x746342);
      }
    }
    obstacle(0,0,6.17,2.54,5.562);
    // A return flight reaches the top portacabin within the fenced pad.
    box(1.895,2.882,1.906,2.26,.162,1.172,steel);
    for(const x of [.93,2.906]){
      rod(x,.11,2.398,x,3.943,2.398,.047,steel);
      box(x,.139,2.398,.283,.164,.267,iron);
    }
    for(const y of [3.44,3.921])box(1.86,y,2.426,2.222,.055,.055,amber);
    for(let j=0;j<16;j++)
      box(-2.982+.24*j,.195+.173*j,1.913,.259,.073,1.072,steel);
    for(const z of [1.417,2.411]){
      rod(-3.104,.071,z,.836,2.858,z,.078,iron);
      rod(-3.104,1.126,z,.836,3.921,z,.03,amber);
      for(let i=0;i<4;i++)
        rod(-3.104+i*.985,.071+i*.697,z,-3.104+i*.985,1.126+i*.697,z,.028,steel);
    }
    obstacle(0,1.927,6.19,1.148,3.949);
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
    box(0,1.806,0,2.97,.59,.132,0xf1eee7);
    label('LSH',-1.032,1.81,.097,.726,.353,0x172e58,false);
    label('Liverpool Student Homes',.375,1.81,.097,1.901,.136,0x323943,false);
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
  oxfordFrontage(T,m,mat,shrubs);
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
