import {schoolApproach,verge,dock} from './newton-street.js';
import {line} from './exterior.js';
import {drawBump,newtonBumps} from './speed-bumps.js';
import {northEnd,southEnd,point,across,way,flags,spine} from './newton-plan.js';

const yellow=0xe2bd60,white=0xe7e3d6,coal=0x454346,steel=0x898b88,dark=0x373337;
export function newtonRoad(ctx){
  const {m,mat,p,unit,solid}=ctx;
  schoolApproach(ctx);
  const {box,post,rod,face,local}=m,{tar,flags:slabs,mark,strip,fill,edge}=p;
  m.matrix.identity();
  const course=(a,b,d)=>[point(a,d),...spine.filter(([,z])=>z>a&&z<b).map(([,z])=>point(z,d)),point(b,d)];
  const run=(a,b,d,w,col,h=.068)=>{
    const pts=course(a,b,d);
    for(let i=1;i<pts.length;i++)mark(pts[i-1],pts[i],w,col,h);
  };
  for(let i=1;i<spine.length;i++){
    const a=spine[i-1][1],b=spine[i][1],angle=line(spine[i-1],spine[i]).angle;
    fill(flags(a,b,-6.31,6.42),slabs,.045,0xdad6ce,angle);
    fill(flags(a,b,-3.49,3.49),tar,.055,0xeeeef0,angle);
  }
  fill(flags(northEnd,-99,3.42,6.12),p.stone,.058,0xe4e5e0,1.7);
  // Tarmac repairs and permit bays.
  for(const [a,b,d,w] of [[-202,-181,-2.67,.46],[-157,-102,-2.8,.56],[-73,-36,3.9,.48],
    [-33,-20,-4.32,.72],[-15,13,4.52,.6],[-12,24,-3.92,.72],[-84,-53,1.68,.53]]){
    run(a,b,d,w,0x565251,.062);
  }
  // The inset bay faces iQ. Follow its angled ends with the stones
  // and leave the driveway at the north end open for deliveries.
  fill([point(dock[0],3.29),point(dock[1],3.68),point(dock[2],3.68),point(dock[3],3.29)],tar,.064,0xe5e4e0);
  for(const [a,b,s] of [[dock[1],dock[2],1],[-84.14,-6.84,-1],[3.44,17,-1]]){
    for(let z=a;z<b-.6;z+=1.25){
      if(newtonBumps.some(bump=>Math.abs(z+.304-bump.z)<bump.l+.56))continue;
      run(z,z+.607,s*1.324,.096,white,.077);
    }
    for(const z of [a,b])mark(point(z,s*3.19),point(z,s*1.3),.091,white,.078);
  }
  for(const b of newtonBumps)drawBump(p,b);
  // Great Newton Street has priority over both side roads.
  for(const [s,ranges] of [[-1,[[northEnd,-96.02],[-87.85,southEnd]]],
    [1,[[northEnd,-205.35],[-199.56,-97.04],[-89,26.18]]]]){
    for(const [a,b] of ranges){
      const kerb=verge(a,b,s);
      edge(kerb,.18,.078);
      for(let j=1;j<kerb.length;j++){
        const [x,u]=kerb[j-1],[X,v]=kerb[j];
        if(s>0&&u===dock[1])continue;
        for(const d of [.219,.406]){
          if(s<0){
            if(u>=-87.85&&u<17)continue;
            if(v< -98&&v> -190&&d>.23)continue;
          }
          if(s>0&&d>.23&&u>=dock[3]&&v<=-26)continue;
          mark([x-s*d,u],[X-s*d,v],.085,yellow,.073);
        }
      }
    }
  }
  for(const d of [2.94,3.12])run(17,southEnd,-d,.084,yellow,.077);
  for(let z=-212;z< -202;z+=4.11)run(z,z+1.96,0,.101,white,.077);
  const cross=across.xy;
  strip(cross(-24.59,0),cross(53.6,0),10.97,slabs,.053,0xd4cfc7);
  strip(cross(-24.59,0),cross(53.6,0),6.78,tar,.083,0xeeece9);
  for(const s of [-1,1]){
    for(const [a,b] of [[-24.5,-5.32],[5.32,53.4]]){
      edge([cross(a,s*3.4),cross(b,s*3.4)],.198,.098);
      mark(cross(a,s*3.106),cross(b,s*3.106),.081,yellow,.096);
    }
    // Paved radii instead of square gaps in the four corner kerbs.
    for(const t of [-1,1]){
      const arc=d=>Array.from({length:10},(_,i)=>{
        const a=i*Math.PI/18,r=1.92+d;
        return cross(t*(5.32-r*Math.sin(a)),s*(5.32-r*Math.cos(a)));
      });
      fill([cross(3.35*t,3.35*s),...arc(0)],tar,.088,0xeeece9);
      edge(arc(0),.183,.105);
      const paint=arc(.29);
      for(let j=1;j<paint.length;j++)mark(paint[j-1],paint[j],.084,yellow,.101);
    }
    for(const d of [3.52,3.91])for(let j=0;j<4;j++){
      const v=s*(j*.812+.09);
      mark(cross(d*s,v),cross(d*s,v+s*.493),.137,white,.109);
    }
    for(let i=0;i<7;i++){
      const z=-3.08+i*.91;
      mark(cross(3.15*s,z),cross(3.15*s,z+.52),.092,white,.105);
    }
    mark(cross(3.66*s,0),cross(6.89*s,0),.113,white,.11);
  }
  // Side road surfacing returns past the veterinary landing.
  strip([-185.6,-94.65],[-180.28,-99.44],5.92,tar,.086);
  strip([-180.28,-99.44],[-167.45,-212.94],5.94,tar,.052);
  for(const s of [-1,1])edge([[-180.28+s*2.94,-99.44],[-167.45+s*2.94,-212.94]],.18,.066);
  // Newton Way is closed to vehicles at its eastern end. Continuous flags
  // across the opening, red parking strips behind the concrete bollards.
  const q=way.xy;
  strip(q(-1,0),q(49,0),12.93,slabs,.046,0xd9d3c5);
  strip(q(1.09,0),q(49,0),6.13,tar,.054);
  for(const k of [-1,1]){
    strip(q(1.18,k*2.16),q(43.8,k*2.16),1.92,p.pavers,.061,0xd3a18b);
    edge([q(1.1,k*3.14),q(48,k*3.14)],.17,.08);
    for(let j=1.4;j<43;j+=1.3)mark(q(j,k*1.22),q(j+.54,k*1.22),.083,white,.072);
  }
  strip(q(.66,-3.3),q(.66,3.31),1.13,p.setts,.074);
  m.finish('Great Newton Street · road, parking, Newton Way and Dansie Street');
  for(const t of [-3.15,-1.66,0,1.64,3.18]){
    unit(q(.64,t),way.angle);
    post(0,.37,0,.164,.676,0x908878);solid(0,0,.29,.29,.706);
  }
  unit(q(.49,.91),way.angle);
  post(0,4.08,0,.138,8.16,0x4b3326);solid(0,0,.24,.24,8.16);
  for(const k of [-1,1])for(let i=0;i<4;i++){
    const d=5+i*7;
    rod(0,8.02,0,d/2,6.34,4.17*k,.012,dark);
    rod(d/2,6.34,4.17*k,d,5.45,8.42*k,.012,dark);
  }
  for(const [z,s] of [[9,-1],[-25.8,1],[-54.2,-1],[-84.6,1],[-111,1],[-145.1,1],[-174.1,-1],[-207.81,1]]){
    unit(point(z,3.843*s),-1.71);
    post(0,3.47,0,.074,6.94,steel);
    post(0,.61,0,.117,1.18,0x757570);
    rod(0,6.91,0,0,7.26,s*.36,.064,steel);
    box(0,7.26,.63*s,.295,.126,.71,dark);
    box(0,7.187,.64*s,.228,.043,.582,0xede3ce);
    if(z===-54.2||z===9)local(0,0,Math.PI/2,()=>{
      box(0,2.37,0,.448,.384,.045,coal);
      face(0,2.37,.093,.437,.367,mat.art.parking);
    });
    solid(0,0,.167,.167,7.26);
  }
  for(let z=-156;z< -99;z+=4.67){
    unit(point(z,-3.908));post(0,.48,0,.077,.876,0x483733);post(0,.909,0,.088,.086,steel);
    solid(0,0,.15,.15,.93);
  }
  for(const z of [-198.63,-170,-141,-110,-99,-83,-67,-51,-26,-9,12,24]){
    unit(point(z,3.01),-1.71);
    box(0,.075,0,.52,.014,.331,0x343332);
    for(let i=-3;i<=3;i++)box(i*.062,.087,0,.03,.017,.321,0x66625d);
  }
  m.finish('Great Newton Street · lamps, parking plates and poles',210);
}
