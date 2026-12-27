import {ashtonRoad as axis,westKerb,cedarBend,cedarTangent} from './ashton-plan.js';
import {street,path,band,mouth,crossingU,bay,depth,count,accessStart,accessEnd,apron,layby} from './ashton-street-plan.js';
import {entrance} from './boiler-plan.js';
import {tangent} from './dover-plan.js';
import {doverSurfaces} from './dover-surfaces.js';
import {energyFrontage} from './ashton-planting.js';
import {campusArt} from './campus-art.js';
import {line} from './exterior.js';

const stone=0xc4bbaf,white=0xeeeadd,yellow=0xe3b744,iron=0x343338;
export function ashtonSurface(T,m,mat,heightAt){
  const {fill,edge,mark,strip,tar,pavers,flags,setts,stone:slabs}=doverSurfaces(T,m,mat,heightAt);
  const {matrix,finish}=m;
  const patch=(a,b,l,r,material,y,col)=>fill(band(a,b,l,r),material,y,col,axis.angle);
  const run=(a,b,d,w,col,y=.042)=>patch(a,b,d-w/2,d+w/2,mat.paint,y,col);
  const trace=(points,w,col,h)=>{
    for(let j=1;j<points.length;j++)mark(points[j-1],points[j],w,col,h);
  };
  matrix.identity();
  // One continuous surface from the Dover turn up to the flared mouth.
  patch(tangent,mouth,-3.56,3.56,tar,.021);
  // Circulation behind the diagonal row. Stop at the separate sloping
  // landing mesh and retain the full-width accessible route under 311a.
  patch(6.95,67.26,3.53,9.15,flags,.016,0xeeeae5);
  patch(10.06,67.26,6.67,7.02,pavers,.019);
  patch(117.4,mouth,3.53,10.21,pavers,.016,0xfffbf1);
  patch(118.42,mouth,-8.425,-3.53,slabs,.019);
  // Broad stone apron and darker blocks beside the old engine house.
  patch(8,46,-18.41,-12.17,slabs,.014);
  patch(43,98,-13.83,-3.53,slabs,.016,0xf0f0ed);
  patch(53.43,96,-7.45,-4.13,pavers,.024,0xfff6df);
  for(const d of [-4.14,-7.44])run(53.43,96,d,.138,stone,.032);
  // The curbside strip is laid on a different axis to the door approach.
  patch(10,46,-4.38,-3.53,pavers,.014);
  energyFrontage(T,m,campusArt(T),heightAt,(a,b,w,c,h)=>{
    if(w<.16)mark(a,b,w,c,h);
    else strip(a,b,w,slabs,.019,0xffefda);
  });
  matrix.identity();
  // Drives between the two plants and beside Cedar. Cobbled channels
  // meet the pavement without a raised kerb across either entrance.
  const drive=(points,colour,back)=>{
    fill(points,tar,.026,colour,axis.angle);
    edge([points[1],points[2]],.143,.047);
    edge([points[back],points[back+1]],.143,.047);
  };
  drive(entrance,0xd6d4d2,3);
  drive([street(96.6,-3.53),street(97.57,-6.18),[34.03,-180.42],[21.16,-181.84],
    [21.23,-184.63],[34.22,-183.32],...cedarBend(3.53)],0xe4e1df,4);
  strip(street(44.92,-5.37),street(52.19,-5.37),.37,setts,.033);
  strip(street(97.39,-5.91),street(100.01,-5.91),.38,setts,.034);

  // White lines run along the long edges of the spaces. The open ends
  // line up on the carriageway. Two wider spaces share yellow hatching.
  fill(apron,tar,.026,0xdad8d7,axis.angle);
  fill([street(7,3.53),bay(0,0),bay(0,depth),street(10.37,6.69)],tar,.026,0xe2dfdc,axis.angle);
  fill([bay(accessEnd,0),street(83.65,3.53),street(82.33,6.69),bay(accessEnd,depth)],tar,.026,0xe2dfdc,axis.angle);
  for(let i=0;i<=count;i++)mark(bay(i,.08),bay(i,depth-.07),.086,white);
  const accessible=[accessStart,accessStart+1.09,accessEnd-1.09,accessEnd];
  for(const i of accessible)mark(bay(i,.035),bay(i,depth),.098,yellow);
  for(const d of [0,depth])mark(bay(accessStart,d),bay(accessEnd,d),.092,yellow);
  for(let i=0;i<8;i++){
    const d=i*(depth-.4)/7;
    mark(bay(accessible[1],d),bay(accessible[2],d+.4),.081,yellow);
  }
  for(const i of [accessStart+.545,accessEnd-.545]){
    const f=line(bay(i,0),bay(i,depth));
    const tick=(x,d,X,D,w=.078)=>mark(f.xy(x,d),f.xy(X,D),w,yellow,.045);
    for(let k=2;k<16;k++){
      const circle=n=>[2.92+.43*Math.sin(n*.34),-.18+.43*Math.cos(n*.34)];
      tick(...circle(k),...circle(k+1));
    }
    tick(3.39,-.16,2.45,-.03);tick(3.04,-.07,3.04,.4);
    tick(2.62,-.05,2.62,.47);tick(2.62,.47,2.21,.69);tick(3.54,-.21,3.55,-.21,.219);
  }
  edge([street(7,3.53),street(10.37,6.69),bay(0,depth),bay(accessEnd,depth),street(82.33,6.69),street(83.65,3.53)],.166);
  fill(layby,tar,.026,0xe4e1de,axis.angle);
  m.walks.add(layby,1,{width:2.12,road:.026});
  m.walks.add(path(10.37,82.33,6.63),1,{width:2.1,road:.028,tint:0xd4d4d1});
  // Edge channels and short paving units continue round the entrance
  // radii. The tactile threshold replaces the kerb at the crossing.
  function kerb(a,b,side){
    patch(a,b,side*3.245,side*3.57,setts,.032,0xdedbd8);
    m.walks.add(path(a,b,side*3.43),side,{width:2.23,road:.021,tint:0xd4d4d1});
    for(const d of [3.02,3.19])run(a,b,side*d,.091,yellow);
  }
  for(const [a,b] of [[tangent,46.2],[52.3,96.6],[cedarTangent,102.8],[106.04,mouth]])kerb(a,b,-1);
  for(const [a,b] of [[83.65,102.8],[106.04,118.8],[132.16,mouth]])kerb(a,b,1);
  for(const d of [3.02,3.19])trace(cedarBend(d),.091,yellow,.045);
  edge(cedarBend(3.53),.216,.053);
  for(const [a,b,u,v] of [[46.2,44.23,-3.53,-6.4],[52.3,51.96,-3.53,-7.51],[96.6,97.57,-3.53,-6.18]])
    edge([street(a,u),street(b,v)],.176);
  // Repair seams and iron covers break up the long sloping carriageway.
  for(const [a,b,d,w] of [[13,25,-2.64,.29],[37.22,38.15,-.47,4.54],[51.1,57,-2.14,.34],
    [70,89,-2.4,.53],[82.7,98,.97,.152],[107,123,-2.21,.54],[115.24,130,.22,.527],[110,127.6,2.49,.36]]){
    patch(a,b,d-w/2,d+w/2,tar,.029,0xdedee0);
    run(a,b,d-w/2,.021,0x525257,.034);
  }
  for(const [a,d] of [[12.2,-3.35],[25,-3.35],[43.26,-3.35],[54.9,-3.35],[77,-3.35],[94.9,-3.35],
    [102.16,3.35],[106.57,-3.35],[106.57,3.35],[110.44,.158],[111.91,.44],[115.76,.39],[129.02,-3.35]]){
    run(a-.31,a+.31,d,.285,iron);
    for(let j=-4;j<=4;j++)run(a+j*.063-.012,a+j*.063+.012,d,.241,0x827d78,.048);
  }
  for(const [u,d] of [[17,1.03],[30.92,-.46],[48.97,.61],[66,-.34],[78.28,-1.78],[99.33,-.42],[112.6,-1.16],[126.85,-1.78]]){
    run(u-.345,u+.345,d,.69,iron);
    run(u-.301,u+.301,d,.604,0x565252,.047);
    for(let i=-3;i<=3;i++)run(u-.265,u+.265,d+i*.072,.022,0x454243,.052);
  }
  for(let j=-3;j<=3;j++)run(crossingU-1.57,crossingU+1.57,j*1.004,.5,white,.046);
  // Blister paving opposite the matching landing outside Sherrington.
  patch(102.84,105.98,-4.7,-westKerb,flags,.053,0xcfb48f);
  for(let k=-3;k<=3;k++)run(crossingU+k*.38-.01,crossingU+k*.38+.01,-4.165,1.05,0xa18e74,.059);
  for(let k=0;k<6;k++)run(102.84,105.98,-3.76-k*.163,.027,0xaa8f6d,.059);
  for(const s of [-1,1]){
    mark(street(106.19,.805),street(107.47,.805+s*.539),.097,white);
    mark(street(107.47,.805+s*.539),street(110.71,.805+s*.539),.092,white);
    mark(street(110.71,.805+s*.539),street(112.13,.805),.097,white);
  }
  finish('Ashton Street · road, footways and parking',249);
}
