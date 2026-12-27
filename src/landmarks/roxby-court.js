import {rng} from '../geom.js';
import {lot,tennis,banks,refuges,service} from './myrtle-gate-plan.js';

// The low return at the foot of the tower, its service apron and the
// small paved court between the shrub beds share the car park bearing.
export function roxbyCourt(T,m,mat,{patch,edge}){
  const {local,box,post,rod,solid,obstacle,finish,contact}=m;
  const iron=0x394246,aluminium=0xb5b8b3,slate=0x626467;
  const random=rng(86127525);
  local(...service[0],lot.angle,()=>{
    const w=6.39,d=7.61;
    box(w/2,1.74,d/2,w,3.48,d,0x77746c,mat.brick);
    obstacle(w/2,d/2,w,d,3.62);
    box(w/2,3.53,d/2,w+.22,.16,d+.22,slate);
    box(w/2,3.62,d/2,w+.06,.038,d+.06,0xa09f96);
    box(1.82,3.89,3.59,3.21,.54,6.56,0xc1beb1);
    for(const z of [.84,3.57,6.26])box(1.82,4.17,z,3.3,.062,.12,aluminium);
    for(const x of [3.94,5.93])for(const z of [.87,6.81])post(x,3.89,z,.038,.62,iron);
    for(const x of [3.94,5.93])for(const y of [3.84,4.18])rod(x,y,.87,x,y,6.81,.03,iron);
    for(let i=0;i<3;i++){
      const z=1.85+i*1.75;
      box(4.92,3.96,z,1.51,.67,1.53,slate);
      for(let j=-5;j<=5;j++)box(4.92,4.33,z+j*.127,1.46,.064,.063,aluminium);
    }
    // Recessed doors and louvres below the short canopy.
    box(w/2,1.37,d,w-.56,2.62,.11,iron);
    for(const x of [1.02,2.26]){
      box(x,1.31,d+.073,1.207,2.48,.058,0x686c6b);
      box(x,2.16,d+.114,.91,.48,.036,0x323e45);
      box(x,1.17,d+.147,.99,.05,.085,aluminium);
      box(x,2.783,d+.141,.53,.085,.23,0xe9e5d8);
    }
    for(let j=0;j<24;j++)box(4.58,.185+j*.103,d+.095,2.93,.056,.118,0x777d7b);
    box(w/2,3.08,d+.28,w+.1,.12,.69,aluminium);
    for(const x of [.13,3.13,w-.13])post(x,1.5,d+.11,.056,2.96,iron);
    for(const y of [1.3,1.51,1.72,1.93])rod(-.08,y,.85,-.08,y,d-.8,.05,aluminium);
    for(const z of [1.3,3.9,6.38])box(-.071,1.62,z,.14,.87,.058,iron);
    contact(w/2,.069,d,w,1.37);
  });
  local(...lot.xy(0,0),lot.angle,()=>{
    const triangle=[[-3.98,-18.52],[-.16,-15.07],[.22,-15.28],[.22,-18.07],[3.62,-18.07],
      [3.62,-20.32],[-3.98,-20.32]];
    patch(triangle,.059,mat.flags,0xdad5c0);
    for(let i=0;i<triangle.length;i++)edge(triangle[i],triangle[(i+1)%triangle.length],.136,0xaea896,.077);
    for(const off of [.21,.41]){
      const points=[[-4.19-off,-18.39],[-.29,-14.83+off],[.37+off,-15.11],[.37+off,-17.92+off],[3.66,-17.92+off]];
      for(let i=1;i<points.length;i++)edge(points[i-1],points[i],.084,0xe8c255,.051);
      edge([3.43-off,-17.18],[3.43-off,-10.44],.084,0xe8c255,.05);
    }
    for(const x of [-2.57,-.02,2.72]){
      post(x,.562,-18.9,.056,1.02,iron);
      post(x,.948,-18.9,.06,.085,aluminium);
      obstacle(x,-18.9,.14,.14,1.08);
    }
    for(const x of [1.38,2.54]){
      box(x,.675,-19.67,1.09,1.206,.65,0x808883);
      box(x,1.296,-19.67,1.16,.083,.71,0x66726e);
      for(let i=0;i<5;i++)box(x,1.126-i*.048,-19.33,.69,.028,.06,iron);
      obstacle(x,-19.67,1.11,.69,1.33);
    }
    for(const [x,z] of [[2,-12.31],[7.45,-11.36],[11.26,-18.59],[-5.86,-5.38],[-6.68,14.5]]){
      box(x,.06,z,.518,.012,.516,0x46474a);
      for(let j=-4;j<=4;j++)box(x,.069,z+j*.053,.466,.01,.024,0x72716e);
    }
  });
  finish('Roxby · south service return and apron',226);
  local(...tennis,lot.angle,()=>{
    // 2.74 × 1.525 m outdoor table. The mesh is a perforated steel plate.
    contact(0,.061,-1.08,3.14,2.22);
    for(const s of [-1,1]){
      box(s*.845,.122,0,.346,.127,1.26,0x94968e);
      box(s*.845,.434,0,.235,.59,1.113,0xbcbeb4);
      box(s*.845,.688,0,.467,.096,1.353,aluminium);
      box(0,.707,s*.5,2.39,.114,.072,iron);
      box(0,.766,s*.754,2.74,.082,.028,0x21497a);
      box(s*1.364,.758,0,.023,.106,1.52,0x394951);
      box(0,.826,s*.739,2.716,.006,.019,0xf2f3f0);
      box(s*1.349,.826,0,.019,.006,1.495,0xf2f3f0);
      post(0,.862,s*.796,.02,.246,iron);
    }
    box(0,.783,0,2.74,.078,1.525,0x217cbc);
    box(0,.826,0,2.694,.006,.009,0xd8e7ec);
    for(let i=-24;i<=24;i++)box(0,.9,i*.032,.009,.148,.008,iron);
    for(let j=0;j<5;j++)box(0,.837+j*.028,0,.009,.008,1.584,iron);
    box(0,.98,0,.021,.019,1.637,0xdcded8);
    obstacle(0,0,2.74,1.55,.845);
  });
  finish('Roxby · blue outdoor table',109);

  // Plant the actual stepped edges. Leave the two entrances to the pad
  // free and keep crowns inside the refuge kerbs at tyre height.
  const bush=new T.IcosahedronGeometry(1,0);
  for(const [i,p] of banks.entries()){
    const w=Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]);
    const d=Math.hypot(p[3][0]-p[0][0],p[3][1]-p[0][1]);
    const island=i>=banks.length-refuges.length;
    patch(p,.058,mat.chip,0x785736);
    for(let j=0;j<4;j++)edge(p[j],p[(j+1)%4],island?.139:.07,island?0xc3bcb0:0x817667,island?.098:.067);
    local(...p[0],lot.angle,()=>{
      obstacle(w/2,d/2,w-.08,d-.08,island?.63:.82);
      const nx=Math.ceil(w/.65),nz=Math.ceil(d/.65);
      for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){
        const u=(a+.36+random()*.27)*w/nx,v=(b+.36+random()*.27)*d/nz;
        const g=(island?.52:.87)*(.68+.23*Math.sin(u*1.56+v*.95)+random()*.48);
        const c=[0x86a364,0x8cad61,0x9fad67,0x5e894f,0x699457][Math.floor(random()*5)];
        solid(bush,u,.1+g*.34,v,.55,g*.59,.56,c,mat.shrub);
        if(random()<.5)solid(bush,u+.145,.1+g*.56,v-.092,.344,g*.54,.388,0x8f9f48,mat.shrub);
      }
      if(island){
        const u=w/2,v=d*.49;
        post(u,1.45,v,.064,2.79,0x705740);
        for(const s of [-1,1]){
          post(u+s*.37,.69,v,.041,1.26,0x927353);
          box(u+.18*s,1.21,v,.45,.067,.063,iron);
          rod(u,1.65,v,u+s*.365,2.49,v+s*.14,.035,0x715645);
        }
        for(let j=0;j<8;j++)solid(bush,u+.4*Math.sin(j*2.4),2.68+.135*j,v+.38*Math.cos(j*2.4),
          .62,.73,.65,j%3?0x86a340:0x719a45,mat.shrub);
      }
    });
  }
  local(...lot.xy(0,0),lot.angle,()=>{
    const corner=[[-4.49,-14.52],[.43,-10.33],[3.8,-10.33],[3.8,-9.93],[-4.49,-9.93]];
    patch(corner,.059,mat.chip,0x845e43);
    edge(corner[0],corner[1],.133,0xbdb6a9,.076);
    for(let i=0;i<55;i++){
      const u=-4.21+random()*4.61,v=-10.09-random()*(.44-u*.78);
      solid(bush,u,.29,v,.46,.32+random()*.28,.43,i%3?0x829b4b:0x96ad6e,mat.shrub);
    }
    for(const [u,v,w] of [[-3.53,-11.29,1.69],[-1.49,-10.65,2.39]])obstacle(u,v,w,1.51,.6);
  });
  finish('Roxby · mixed border and planted crossing refuges',183);
}
