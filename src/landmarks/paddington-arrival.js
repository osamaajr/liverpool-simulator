import {pavingMaterial} from '../paving-stone.js';
import {line} from './exterior.js';
import {grassClump,plazaPines} from './paddington-gardens.js';
import {rng} from '../geom.js';

// Use the recessed lobby as the origin. The return wing projects about
// five metres and its planter carries the line of the forecourt bollards.
export function hotelArrival(T,m,ground,{patch,flags,flat,shrub}){
  const {box,post,rod,local,solid,obstacle,contact,sit}=m;
  const front=line(ground[0],ground.at(-1));
  const granite=pavingMaterial('granite');
  granite.vertexColors=true;
  const metal=0xbabdbb,base=0x686969;
  const rand=rng(618);
  local(...ground[0],front.angle,()=>{
    // Pale slabs under the cantilever, with darker blocks running down
    // the vehicle approach and a pair of narrow drainage channels.
    patch([[-.9,-.1],[17.33,-.1],[17.33,4.5],[31.84,4.5],[31.84,9.45],[-.9,9.45]],
      .032,granite,0xf4f6f7);
    patch([[-.9,9.45],[31.84,9.45],[37.74,9.45],[37.74,14.46],
      [3.25,14.46],[-.9,12.64]],.048,flags,0xb6b5b9);
    patch([[17.34,5],[31.84,4.65],[31.84,9.44],[17.34,9.44]],.039,flags,0xbebdc0);
    for(let i=0;i<6;i++){
      const u=.9+i*3;
      solid(flat,u,.038,4.71,.6,1,9.42,0xd3cecd,granite,[u-.3,-9.42,.6,9.42]);
    }
    for(const d of [7.89,8.09])box(8.25,.046,d,18.2,.013,.043,base);
    for(const u of [1.43,8.44,15.45]){
      box(u,.049,7.99,.381,.017,.32,0x404342);
      for(let j=-3;j<=3;j++)box(u+.046*j,.059,7.99,.019,.009,.27,metal);
    }
    for(const u of [1.3,3.04,4.78,6.52,8.26,9.87,11.74,13.84,15.58,17.32,19.06]){
      const d=7.46;
      post(u,.066,d,.112,.054,base);
      post(u,.575,d,.084,1.01,metal);
      post(u,1.036,d,.086,.018,base);
      post(u,1.075,d,.082,.024,0xdee1dc);
      contact(u,.052,d-.07,.218,.23);
      obstacle(u,d,.17,.17,1.088);
    }
    // Sloping masonry joints along the drive. The planting rises from a
    // low bed behind the timber-topped recess at the lobby end.
    const start=20.29,end=31.84,w=end-start,mid=(start+end)/2;
    box(mid,.212,6.405,w,.353,2.19,0x7e7d76);
    box(mid,.392,6.378,w-.38,.03,1.55,0x514338);
    obstacle(mid,6.405,w,2.19,.51);
    for(let i=0;i<8;i++){
      const x=start+w*(i+.5)/8;
      box(x,.263,7.325,w/8-.014,.442,.39,i%3?0x989892:0xa19e96);
    }
    for(const u of [start+.24,end-.24])box(u,.265,6.235,.466,.438,1.78,0xa29d92);
    contact(mid,.057,7.5,w,.53);
    for(let i=-2;i<=2;i++)box(start+.249,.502,6.278+i*.31,.45,.042,.299,0xc79d71);
    for(const d of [5.74,6.82]){
      for(const x of [start+.08,start+.41])rod(x,.51,d,x,.684,d,.019,metal);
      rod(start+.08,.684,d,start+.41,.684,d,.019,metal);
    }
    local(start+.25,6.278,-Math.PI/2,()=>sit(0,.526,0,1));
    const bush=new T.IcosahedronGeometry(1,0),grass=grassClump(T);
    for(let j=0;j<22;j++)for(let i=0;i<3;i++){
      const x=start+.7+j*.48+rand()*.12,d=5.82+.46*i+rand()*.19;
      solid(bush,x,.49,d,.32,.13+.18*rand(),.28,[0x6c843c,0x7f964b,0x526c38][j%3],shrub);
      if(rand()<.57)solid(grass,x,.43,d,.31,.29+rand()*.46,.33,rand()<.7?0x98af56:0xbca95f);
    }
  });

  // The rail beside the hotel sits above the cycle path, on a separate
  // low wall inside the pedestrian guardrail at the carriageway edge.
  const bend=[[384.84,-78.36],[385.97,-80.56],[387.94,-83.29],[389.75,-84.92],
    [391.77,-86.29],[393.62,-87.43],[395.76,-88.39]];
  const grass=grassClump(T);
  for(let i=1;i<bend.length;i++){
    const f=line(bend[i-1],bend[i]),w=f.len,n=Math.ceil(w/.132);
    local(...bend[i-1],f.angle,()=>{
      box(w/2,.203,0,w+.045,.353,.263,0x9d9c98);
      box(w/2,.388,0,w+.047,.045,.291,0xbebbb2);
      box(w/2,.217,.765,w+.051,.335,1.39,0x8f8b82);
      box(w/2,.392,.741,w+.051,.042,1.195,0x5b5246);
      for(const y of [.491,1.38])box(w/2,y,0,w+.017,.044,.059,0x797f82);
      for(let k=0;k<n;k++)box(k*w/n,.899,0,k?.021:.056,1,.042,0x7b8387);
      box(w,.899,0,.044,1,.046,0x7b8387);
      for(let u=.14;u<w;u+=.286){
        const v=.54+rand()*.52;
        local(u,v,rand()*6.28,()=>solid(grass,0,.387,0,.39,.47+rand()*.41,.42,
          rand()<.53?0xb5b595:0x9ba67b));
      }
      obstacle(w/2,0,w,.23,1.41);
      obstacle(w/2,.756,w,1.38,.43);
    });
  }
  const pine=plazaPines(T,m,shrub);
  pine(386.33,.37,-79.26,4.28,1.26);
  // Between the shared path and the north windows the planted bank
  // widens to the east. Its handrail returns towards the hotel at the
  // west end, leaving the passage under the projecting rooms clear.
  const rim=[[396.24,-87.32],[403.76,-88.26],[411.37,-87.24],[436.34,-82.69],[449.36,-80.71]];
  const bed=[...rim,[447.29,-68.99],[441.55,-70.14],[439.83,-73.74],
    [418.1,-77.85],[406.91,-79.09],[397.13,-79.72]];
  patch(bed,.074,flags,0x594f3d);
  for(let j=1;j<rim.length;j++){
    const f=line(rim[j-1],rim[j]),n=Math.ceil(f.len/1.56);
    local(...rim[j-1],f.angle,()=>{
      box(f.len/2,.126,0,f.len+.03,.208,.23,0x888783);
      for(let k=0;k<n;k++)post(f.len*k/n,.63,0,.032,1.04,metal);
      box(f.len/2,1.13,0,f.len+.033,.064,.055,metal);
      obstacle(f.len/2,0,f.len,.22,1.14);
      for(let x=.14;x<f.len;x+=.46)for(let r=0;r<3;r++){
        const z=.48+r*.41+rand()*.21;
        solid(grass,x,.083,z,.49,.44+rand()*.73,.52,
          [0xb8b591,0xb1bb8d,0x7c9547,0x8e9c6a][Math.floor(rand()*4)]);
      }
    });
  }
  const bush=new T.IcosahedronGeometry(1,0);
  for(let i=0;i<71;i++){
    const x=397.66+i*.709,z=-84.75+Math.max(0,x-406)*.16;
    for(let j=0;j<3;j++){
      const h=.43+.26*Math.cos(x*.38)+.3*rand();
      solid(bush,x,.15+h*.45,z+j*1.65+rand(),.87,h,.99,[0x7d923f,0x657e3a,0x71804b][j],shrub);
    }
  }
  for(const [x,z,h] of [[398.7,-82.55,4.77],[403.6,-83.4,5.36],[407.8,-82.71,5.87],
    [412.1,-82.09,4.88],[425.8,-79.87,4.49],[432.23,-78.3,3.93]]){
    pine(x,.08,z,h,1.58);
    obstacle(x,z,.31,.31,h);
  }
  // Two street cabinets beside the end of the guardrail.
  local(395.21,-87.16,-.36,()=>{
    for(const u of [-.45,.36]){
      const h=u<0?1.16:1.39;
      box(u,h/2,0,.694,h,.487,0x34373c);
      box(u,h,0,.729,.056,.51,0x495156);
      box(u,.93,-.254,.26,.14,.017,0xd1d1cb);
      obstacle(u,0,.72,.5,h);
    }
  });
}
