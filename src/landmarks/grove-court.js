import {line} from './exterior.js';
import {rng} from '../geom.js';
import {crossingArt} from './crossing-art.js';
import {apron,approach,courtLane,garden,lawn,tables,gardenWalk,groveBeds,yardGate,fence,yardBox} from './grove-court-plan.js';

const zincRoof=0x959c9f,iron=0x353a40,navy=0x213965,metal=0xa5a9a5,white=0xf3f2e8,yellow=0xe6bb49;
const halfway=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
const pi=Math.PI;

export function groveCourt(T,m,mat,uni,{patch,border,court,check,grey,turf,seat,lamp,bed}){
  const {box,local,post,rod,solid,finish,obstacle,sit}=m;
  const {asphalt,art,decals}=crossingArt(T),random=rng(12503);
  const tile=new T.PlaneGeometry().rotateX(-pi/2);
  function run(a,b,fn){
    const f=line(a,b);
    local(...a,f.angle,()=>fn(f.len));
  }
  function strip(a,b,w,h,col,material){
    run(a,b,len=>box(len/2,h-.012,0,len+.026,.024,w,col,material));
  }
  patch(courtLane,court,.057);
  patch([[267.9,136.45],[289.61,137.21],[287.14,142.34],[268.33,140.23]],court,.067);
  patch([[267.98,136.62],[289.52,137.47],[289.24,141.66],[268.09,139.67]],check,.069);
  patch([[293,144.6],[286.9,145.91],[283.97,180.28],[285.62,180.27],[288.67,147.7],[292.98,147.71]],check,.063);
  patch(approach,asphalt,.05,0xd7d5d3);
  patch(apron,asphalt,.059,0xbabbbc);
  patch([[334.19,156.59],[346.29,152.8],[350.28,152.56],[349.89,164.19],[349.26,172.57],
    [342.84,172.17],[334.92,170.01]],court,.064);
  // The loading apron continues south of the gate and meets the flight
  // of steps on the short return. Leave a clear route to the lower doors.
  patch([[334.4,160.46],[343.32,159.76],[343.23,170.39],[334.99,169.79]],grey,.073);
  for(const x of [337.24,341.62]){
    box(x,.087,164.32,.453,.022,.386,iron);
    for(let i=-3;i<=3;i++)box(x+.056*i,.103,164.32,.023,.012,.347,metal);
  }
  patch([[294.64,139.65],[329.84,142.27],[333.91,148.7],[294,145.34]],grey,.064);
  // Narrow granite bands divide the wide pink block paving on the diagonal.
  const left=[311.61,110.29],right=[320.87,106.95];
  for(const t of [.05,.19,.33,.47,.61,.75,.89,.97])
    strip(halfway(left,[334.19,150.96],t),halfway(right,[342.25,146.41],t),.22,.054,0xc2bcb6);
  for(const [x,z,a] of [[348.68,141.53,-.03],[348.73,153.74,-.02]])
    local(x,z,a,()=>solid(tile,0,.079,0,2.49,1,1.02,0xe1c182,decals,art.tactile));
  // Unlike a rectangular decal, these lines meet both splayed kerb edges.
  const [A,B,C,D]=yardBox;
  border(yardBox,.094,.077,.024,yellow);
  for(let j=1;j<9;j++){
    const t=j/9;
    const top=halfway(A,B,t),bottom=halfway(D,C,t);
    const facing=halfway(A,D,t),far=halfway(B,C,t);
    strip(top,facing,.069,.078,yellow);
    strip(bottom,far,.069,.078,yellow);
    strip(bottom,halfway(A,D,1-t),.069,.078,yellow);
    strip(top,halfway(B,C,1-t),.069,.078,yellow);
  }
  const words=mat.canvas(512,1024);
  words.textAlign='center';words.fillStyle='#fbf9ee';words.font='bold 92px Arial';
  ['NO','PARKING','KEEP CLEAR','AT ALL','TIMES'].forEach((s,j)=>words.fillText(s,256,117+146*j,493));
  words.fillStyle='#262930';
  words.fillText('5',256,869);
  words.fillStyle='#fcfbef';words.font='bold 33px Arial';
  words.fillText('Push bar',99,826,176);words.fillText('to open',99,862,174);
  words.fillStyle='#22252a';
  words.font='bold 51px Arial';
  words.fillText('GROVE',256,949);
  words.fillText('STREET',256,997);
  words.font='bold 25px Arial';words.fillText('7',431,998);
  const stencil=new T.MeshLambertMaterial({map:mat.texture(words),vertexColors:true,alphaTest:.5});
  local(340.02,151.6,1.96,()=>solid(tile,0,.091,0,3.14,1,6.89,white,stencil,[0,.25,1,.75]));
  for(const x of [349.41,349.78])for(let j=0;j<8;j++)box(x,.07,143.33+j*1.16,.158,.018,.701,white);
  // The red-brick wing surrounds a south-facing lawn. Two little spurs
  // connect the tables to the main garden walk along the south edge.
  patch(garden,turf,.052,0xd3dda7);
  border(garden,1.27,.058,.026,0xb6b4a8);
  patch(lawn,turf,.074,0xc5ddb5);
  patch([[287.76,212.69],[288.32,224.32],[283.07,224.19],[282.74,213.77]],court,.059);
  patch([[283.04,224.04],[288.37,224.14],[322.56,226.59],[322.15,229.76],[283.07,227.17]],grey,.058);
  patch(gardenWalk,court,.086);
  patch([[289.84,181.23],[292.8,181.79],[290.69,209.15],[287.61,209.03]],check,.067);
  patch([[320.31,183.65],[327.91,184.04],[325.69,212.06],[318.87,211.22]],grey,.07);
  for(const [x,z] of tables){
    local(x,z,-.075,()=>{
      box(0,.076,3.37,1.24,.043,6.74,0xd7d4c9);
      for(let i=0;i<9;i++)box(0,.098,1.52+.612*i,1.23,.008,.021,0x8d8880);
      post(0,.071,0,1.87,.071,0xbcb7ae);
      post(0,.442,0,.127,.735,iron);
      for(let j=-6;j<=6;j++)box(0,.838,.112*j,2*Math.sqrt(.75**2-(j*.112)**2),.086,.102,0xa37651,mat.timber);
      for(let i=0;i<4;i++)local(0,0,pi*i/2,()=>{
        for(const s of [-1,1]){
          rod(s*.32,.197,1.1,s*.32,.533,1.1,.039,iron);
          rod(s*.32,.197,1.1,0,.197,0,.037,iron);
        }
        for(let k=-1;k<2;k++)box(0,.552,1.11+k*.132,1.16,.07,.121,0xa7794f,mat.timber);
        obstacle(0,1.11,1.16,.37,.587);sit(0,.588,1.086,1.16,0);
      });
      obstacle(0,0,1.29,1.29,.88);
    });
  }
  seat(295.24,191.45,pi-.074,2.33,true,0x638477);
  lamp(291.59,190.12,4.14);lamp(317.61,196.68,4.14);
  lamp(286.84,155.91,5.08);lamp(290.17,175.97,5.09);
  finish('Grove Walk · paths, tactile paving and Chemistry garden',280);
  const leaf=new T.IcosahedronGeometry(1,0);
  const bloom=new T.OctahedronGeometry(.96);
  for(const [a,b,d,h] of groveBeds){
    if(h<.8){bed(a,b,d,h,true);continue}
    run(a,b,w=>{
      box(w/2,.109,0,w,.097,d,0x534838);
      box(w/2,.087+h*.367,0,w,.73*h,d*.92,0x7c975a,uni.shrub);
      const n=Math.ceil(w/.59);
      for(let j=0;j<n;j++){
        const k=.77+random()*.24;
        solid(leaf,w*(j+.5)/n,.09+.62*h*k,0,.54,.43*h*k,d*.687,
          [0xa7b776,0x9fb574,0x839f5e,0xb3c078][j%4],uni.shrub);
      }
      obstacle(w/2,0,w,d*.93,h*.9);
    });
  }
  // Low blue municipal troughs follow the drop away from the gate.
  for(let j=0;j<2;j++)local(335.61+j*2.39,156.97-.672*j,.275,()=>{
    box(0,.36,0,1.96,.66,.74,navy);box(0,.69,0,2.042,.087,.821,0x33567e);
    box(0,.73,0,1.922,.038,.699,0x524637);
    for(let k=0;k<12;k++){
      const x=(random()-.5)*1.65,z=(random()-.5)*.509;
      solid(leaf,x,.806,z,.306,.22,.201,0xa9bc6b,uni.shrub);
      for(let l=0;l<4;l++)solid(bloom,x+.079*l-.118,.963+random()*.172,z+random()*.12,.072,.084,.068,
        [0xea551d,0xd33b35,0xffad27,0xf6c252][(k+l)%4]);
    }
    obstacle(0,0,2,.76,.829);
  });
  for(const [x,z,w,d] of [[342.4,155.75,5.87,1.29],[347.1,157.92,2.54,1.46],[345.77,166.15,1.79,1.03]]){
    box(x,.51,z,w,.81,d,0x89955e,uni.shrub);
    for(let i=0;i<Math.ceil(w/.4);i++)
      solid(leaf,x-w*.45+i*w*.9/(Math.ceil(w/.4)-1),.907,z,.361,.217+random()*.125,d*.59,0xa4b977,uni.shrub);
    obstacle(x,z,w,d,1.06);
  }
  finish('Grove Walk · mixed borders, clipped hedges and entrance planters',185);
  // Secure the goods court independently from the pedestrian through route.
  function screen(a,b,gate=false){
    run(a,b,len=>{
      const n=gate?2:Math.ceil(len/2.43);
      for(let j=0;j<=n;j++)box(j*len/n,1.29,0,.1,2.59,.122,iron);
      for(const y of [.16,1.08,2.43])box(len/2,y,0,len,.064,.081,iron);
      for(let x=.12;x<len;x+=.116)box(x,1.3,0,.023,2.36,.028,iron);
      if(gate){
        for(const s of [1,-1])rod(len/2,2.386,0,len/2+s*(len/2-.07),.18,0,.036,iron);
        box(len*.26,1.549,.077,1.02,.714,.055,white);
        box(len*.26,1.75,.11,.96,.213,.01,0x9c3135);
        for(let j=0;j<4;j++)box(len*.26,1.547-j*.077,.109,.75-j*.057,.043,.016,iron);
      }
      obstacle(len/2,0,len,.151,2.5);
    });
  }
  for(let j=1;j<fence.length;j++)screen(fence[j-1],fence[j]);
  screen(...yardGate,true);screen(yardGate[1],[334.84,165.84]);
  for(let j=0;j<6;j++)local(313.05+j*1.63,150.78+.116*j,-.07,()=>{
    box(0,.723,0,1.36,1.06,.91,j%3?0x425459:0x344c65);
    box(0,1.267,0,1.43,.132,.969,j%3?0x333e3d:0xe3b954);
    for(const s of [-1,1])post(s*.52,.145,.32,.092,.211,iron);
    box(0,.817,.46,.44,.256,.026,white);
    obstacle(0,0,1.37,.91,1.34);
  });
  local(310.56,154.6,-.075,()=>{
    box(0,2.43,0,4.03,.146,2.54,zincRoof);
    for(const s of [-1,1]){
      for(const t of [-1,1])post(1.91*s,1.21,t*1.15,.058,2.43,metal);
      for(let i=0;i<5;i++)box(0,.287+i*.48,1.15*s,3.82,.04,.041,metal);
      for(let j=-10;j<=10;j++)box(j*.185,1.218,s*1.151,.019,2.306,.022,metal);
    }
    obstacle(0,0,3.89,2.36,2.47);
  });
  for(const [a,b,n] of [[[333.81,149.87],[341.82,146.09],4],[[330.9,140.87],[333.48,145.7],3],
     [[323.42,127.14],[325.56,131.38],3],[[345.03,113.56],[346.71,115.89],2]]){
    run(a,b,w=>{
      for(let j=0;j<n;j++){
        const u=w*j/(n-1);
        post(u,.575,0,.071,1.034,metal);post(u,.962,0,.073,.104,white);
        post(u,1.094,0,.072,.037,iron);obstacle(u,0,.155,.155,1.113);
      }
    });
  }
  local(344.51,144.12,1.89,()=>{
    post(0,1.31,0,.051,2.62,metal);
    const disc=new T.CylinderGeometry(1,1,1,32).rotateX(pi/2);
    function sign(x,y){
      solid(disc,x,y,.088,.369,.369,.07,0xb7212b);
      solid(disc,x,y,.126,.294,.294,.015,white);
    }
    sign(0,2.37);obstacle(0,0,.15,.15,2.754);
    local(3.56,-6.56,0,()=>{
      post(0,3.7,0,.091,7.4,iron);rod(0,7.38,0,1.02,7.63,0,.055,iron);
      box(1.13,7.61,0,.71,.139,.387,iron);box(1.13,7.539,0,.62,.051,.327,white);
      sign(0,2.57);solid(new T.PlaneGeometry(),0,2.575,.164,.31,.439,1,white,stencil,[.424,.128,.152,.11]);
      const tri=new T.CylinderGeometry(1,1,1,3).rotateX(-pi/2);
      for(const [r,z,c] of [[.604,.081,0xba2b32],[.469,.124,white]])solid(tri,0,3.44,z,r,r,.064,c);
      rod(0,3.617,.174,0,3.366,.174,.034,iron);box(0,3.274,.174,.07,.071,.04,iron);
      obstacle(0,0,.19,.19,7.44);
    });
  });
  finish('Grove Street · gates, bollards and approach signs',198);
  return stencil;
}
