import {noseStation} from './clinical-plan.js';
import {hospitalSurface} from './dental-surface.js';
import {derbySurface} from './west-derby-road.js';
import {londonRoad} from './london-road.js';
import {line} from './exterior.js';
import {approach as ashton,join} from './ashton-street-plan.js';
import {road,start,end,stops,daulby,carPark,brownlowStreet,refuges,crossing as C,half,station,centre,
  yardRows,bayWidth,bayDepth} from './pembroke-plan.js';

const yellow=0xe6b95d,white=0xe5e2d9,granite=0xb0a89d;
// All markings and kerbs sample the same terrain triangles as the player.
// Keep texture coordinates continuous across the short strips on the bend.
export function roadSurface(T,m,mat,heightAt){
  const {solid,matrix,finish}=m;
  function ribbon(left,right,n,y,col,material=mat.paint,uv=null){
    matrix.identity();
    const p=[],tex=[],idx=[];
    for(let i=0;i<=n;i++){
      for(const [j,edge] of [left,right].entries()){
        const [x,z]=edge(i/n);
        p.push(x,heightAt(x,z)+y,z);
        if(uv)tex.push(j,i/n);
        else tex.push(x*.463+z*.051,z*.316-x*.035);
      }
      const k=i*2;
      if(i)idx.push(k-2,k-1,k,k,k-1,k+1);
    }
    if((p[5]-p[2])*(p[6]-p[0])<(p[3]-p[0])*(p[8]-p[2]))idx.reverse();
    const mesh=new T.BufferGeometry();
    mesh.setAttribute('position',new T.Float32BufferAttribute(p,3));
    mesh.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
    mesh.setIndex(idx);mesh.computeVertexNormals();
    solid(mesh,0,0,0,1,1,1,col,material,uv);
  }
  function patch(fn,a,b,c,d,y,col,material,uv){
    const n=Math.ceil(Math.abs(b-a)/.87),k=Math.ceil(Math.abs(d-c)/1.1);
    const edge=j=>t=>fn(a+(b-a)*t,c+(d-c)*j/k);
    for(let j=0;j<k;j++){
      const sub=uv&&[uv[0]+uv[2]*j/k,uv[1],uv[2]/k,uv[3]];
      ribbon(edge(j),edge(j+1),n,y,col,material,sub);
    }
  }
  function stripe(A,B,w,col=white,h=.052){
    const f=line(A,B);
    ribbon(t=>f.xy(f.len*t,-w/2),t=>f.xy(f.len*t,w/2),Math.ceil(f.len/.75),h,col);
  }
  const run=(a,b,d,w,col,h)=>patch(road,a,b,d-w/2,d+w/2,h,col);
  const pave=(a,b,c,d,col=0xf2efea,y=.031)=>patch(road,a,b,c,d,y,col,mat.flags);
  const top=half+.18,westEnd=start-33.42;
  // Fine asphalt on the carriageway, large flags on the pedestrian routes,
  // darker brick paving under the paired Dental Hospital colonnades.
  patch(road,westEnd,end,-half-.08,half+.08,.018,0xd8dbe5,mat.asphalt);
  pave(westEnd,-171.98,half,11.53);
  pave(-171.98,-105.11,half,16.76);
  pave(-105.11,-63,half,10.61);
  pave(-63,-10.1,half,17.02);
  pave(-10.1,40.05,half,11.77);
  pave(40.05,58.37,half,8.31);
  // End both returns on the actual centreline of the last Ashton segment.
  // Its axis is oblique, so the two tangency points have different offsets.
  const edge=s=>{
    const [u,d]=station(...ashton.xy(join,s*3.53));
    return [u,d-centre(u)];
  };
  const [west,cw]=edge(-1),[east,ce]=edge(1);
  // Ashton owns the last parking recess. Start the corner flags beyond it.
  patch(ashton.xy,6,13.37,-7.63,-3.51,.033,0xf2efea,mat.flags);
  patch(ashton.xy,6,13.37,3.51,9.18,.033,0xf2efea,mat.flags);
  pave(58.37,102,half,8.62);
  pave(102,end,half,7.46);
  pave(westEnd,-230.64,-half,-14.61);
  pave(-230.64,-88,-half,-10.684);
  pave(-88,-63,-half,-16.32);
  pave(-63,45.6,-half,-12.18);
  pave(45.6,60.4,-half,-13.47);
  pave(60.4,98,-half,-10.43);
  pave(98,end,-half,-8.02);
  patch(road,-58.9,22.62,-10.21,-15.15,.039,0xb3a199,mat.chip);
  // Darker replacements and granite edge courses.
  for(const [a,b,s] of [[-54,39.4,1],[-62,44.2,-1],[59,96,-1],[55,96,1]]){
    pave(a,b,s*6.41,s*7.21,0xd2d2d3,.041);
    for(let i=1;i<b-a;i+=7.23)pave(a+i,a+i+.71,s*5.72,s*6.38,0xc9c6c2,.041);
  }
  // Kerbs end at the two open driveways, the side streets and the lights.
  for(const [s,ranges] of [[-1,[[westEnd,-253.14],[-218.24,-209.16],[-204.84,carPark-3.881],[carPark+3.881,-93.18],[-90.12,-78.43],[-62.9,44.65],[58.8,C-2.16],[C+2.16,end]]],
    [1,[[westEnd,-231.11],[-217.81,-209.16],[-204.84,-171.98],[-161.48,-105.11],[-94.54,-87.63],[-84.51,-70.72],[-67.64,-62.46],[-58.47,-10.13],[-5.24,40.24],[54.56,C-2.16],[C+2.16,101.74],[noseStation,end]]]]){
    for(const [a,b] of ranges){
      run(a,b,s*half,.41,0x5a5551,.049);
      m.walks?.run(road,a,b,s*(half-.06),s,{road:.018,width:2.41,base:.026,rise:.119});
      if(a>=54&&b<C||a>C&&a<C+3)continue;
      const clear=stops.find(p=>p.side===s);
      for(const [left,right] of [[a,Math.min(b,clear.from)],[Math.max(a,clear.to),b]]){
        if(right<=left)continue;
        for(let k=0;k<(s===-1&&left>=22?1:2);k++)
          run(left,right,s*(5.25-k*.17),.087,yellow,a===noseStation?.061:.039);
      }
    }
  }
  // The short north parking strip continues around the bend, stopping
  // just short of the service apron beyond Elizabeth Street.
  for(let x=C+20.2;x<end-.12;x+=1.23)run(x,Math.min(end,x+.62),-3.32,.08,white,.053);
  stripe(road(C+20.2,-5.37),road(C+20.2,-3.32),.09);
  for(const [a,b] of [[-117.61,-95.48],[-7.43,42.24],[45.13,C-20.1],[C+20.2,end-1]])
    for(let i=a;i<b-1;i+=5.98)run(i,Math.min(i+2.96,b),0,.111,white,.041);
  for(const [u,s] of [[-42.59,-1],[-25.4,1],[-2.19,1],[7.26,-1],[14.44,-1],[32.6,1],[42,-1],[59,1],[73.5,-1],[95,1]]){
    const d=s*5.24;
    run(u-.27,u+.27,d,.35,0x27282a,.064);
    for(let k=-4;k<=4;k++)run(u+k*.055-.012,u+k*.055+.012,d,.29,0x646261,.068);
  }
  finish('Pembroke Place · granite kerbs and flagstones',231);
  // Both lanes point straight ahead. The approach divider drifts north
  // to lead into the smaller island, then resumes west of Brownlow Street.
  const split=u=>Math.max(-1.57,Math.min(0,1.57*(u+10)/44));
  for(let u=-60.81;u<-9;u+=5.98){
    stripe(road(u,split(u)),road(u+2.97,split(u+2.97)),.11);
    for(const x of [u,u+2.99])if(x< -13.4)
      stripe(road(x,2.06+.61*(x+61)/51),road(x+1.21,2.06+.61*(x+62.21)/51),.111);
  }
  for(const u of [-49.87,-23.43])for(const d of [u< -40?.42:.85,3.765]){
    run(u-1.53,u+2.19,d,.191,white,.049);
    for(const side of [-1,1]){
      stripe(road(u-1.71,d),road(u-.168,d+side*.54),.174);
      stripe(road(u-.21,d+side*.54),road(u-.67,d),.156);
    }
  }
  // Stop clearways and worn two-line yellow legends, reading in opposite directions.
  for(const {u,side:s,from:a,to:b} of stops){
    run(a,b,5.14*s,.43,0x535055,.044);
    run(a,b,5.26*s,.245,yellow,.05);
    for(let x=a;x<b-.16;x+=2.99)run(x,Math.min(x+1.28,b),2.75*s,.103,yellow,.047);
    for(const x of [a,b])stripe(road(x,2.71*s),road(x,5.28*s),.11,yellow);
    patch(road,u+3.43*s,u-3.43*s,4.93*s,3.08*s,.051,yellow,mat.decals,mat.art.bus);
    patch(road,u-3.42,u+3.42,s*5.81,s*7.94,.048,0x958783,mat.flags);
  }
  // Ashton flares towards the junction. The entrance opposite runs obliquely
  // towards the ambulance parking. Interpolate both quarter-circle returns.
  function mouth(s,x1,x2,a,b,c,d,controlled=false,slip=false){
    const pt=(sign,t,v=0)=>{
      const r=Math.PI*t/2,k=sign<0?x1:x2,dx=(sign<0?a:b)-k,dz=(sign<0?c:d)-half;
      return road(k+(dx+sign*v)*Math.sin(r),s*(half+dz-(dz-v)*Math.cos(r)));
    };
    const section=(side,t)=>pt(side,t);
    for(let j=0;j<18;j++){
      const edge=k=>t=>{
        const [x,z]=section(-1,t),[X,Z]=section(1,t);
        return [x+(X-x)*k/18,z+(Z-z)*k/18];
      };
      ribbon(edge(j),edge(j+1),16,.049,0xdadce4,mat.asphalt);
    }
    for(const k of [-1,1]){
      if(slip&&k<0)continue;
      ribbon(t=>pt(k,t,-.09),t=>pt(k,t,.165),18,.061,granite);
      if(s===1||controlled)for(const v of [-.25,-.42])
        ribbon(t=>pt(k,t,v-.09*t-.043),t=>pt(k,t,v-.09*t+.043),18,.058,yellow);
    }
    if(controlled)return;
    for(let u=x1+1.23;u<x2-1.49;u+=.99){
      run(u,u+.576,s*5.55,.149,white,.061);
      if(u>x1+2&&u<x2-2.24&&(u<(x1+x2)/2)===(s>0))run(u,u+.576,s*5.88,.149,white,.061);
    }
  }
  londonRoad(m,mat,{patch,pave,stripe,run,mouth,ribbon},westEnd);
  // Daulby runs north, Brownlow joins from the south almost 30 m
  // further west. Follow their separate centre lines and curb returns.
  const north=(x,d)=>road(daulby+x-.015*d,d);
  mouth(-1,carPark-3.881,carPark+3.881,carPark-3.11,carPark+3.11,7.45,7.45);
  // Barrier island and two separately marked yards on the north side.
  patch(road,carPark-3.11,carPark+3.11,-7.42,-10.63,.047,0xd9dcde,mat.asphalt);
  patch(road,-129.35,-89.52,-10.61,-26.58,.046,0xd1cecb,mat.asphalt);
  patch(road,-162.21,-145.46,-9.72,-24.57,.043,0xb8bac0,mat.asphalt);
  patch(road,-210.96,-162.21,-24.29,-41.47,.046,0xbabcc1,mat.asphalt);
  patch(road,-162.21,-159.31,-24.57,-41.47,.046,0xbabcc1,mat.asphalt);
  patch(road,-159.31,-145.46,-24.57,-27.04,.046,0xbabcc1,mat.asphalt);
  patch(road,-145.46,-129.35,-19.8,-27.04,.046,0xbabcc1,mat.asphalt);
  pave(-89.52,-86.62,-15.84,-30.21,0xc9c5bf,.043);
  // Delivery passage between the research centre and Dover Court.
  patch(road,-211.9,-169.74,50.64,60.61,.038,0xbcbfc1,mat.asphalt);
  // A narrow footway and service access run along the back of the clinic.
  pave(-210.94,-162.21,-24.31,-25.34,0xd9d6cf,.052);
  for(const {u,d,side,bays,hatch} of yardRows){
    const a=d+side*bayDepth/2,b=d-side*bayDepth/2;
    run(u,u+bays*bayWidth,a,.092,white,.063);
    for(let i=0;i<=bays;i++){
      const x=u+i*bayWidth;
      stripe(road(x,a),road(x,b),.086,white,.064);
      if(i!==hatch)continue;
      run(x,x+bayWidth,b,.093,yellow,.065);
      for(let j=-2;j<=4;j++){
        const l=Math.max(0,-j),r=Math.min(bayWidth,bayDepth-j);
        stripe(road(x+l,a-side*(j+l)),road(x+r,a-side*(j+r)),.092,yellow,.065);
      }
    }
  }
  for(const [u,mark,s] of [[carPark-1.426,mat.art.in,1],[carPark+1.414,mat.art.out,-1]]){
    patch((d,x)=>road(x,d),-12.68+s,-12.68-s,u-.81*s,u+.81*s,.059,white,mat.decals,mark);
    stripe(road(u-1.16,-14.01),road(u+1.16,-14.01),.182,white,.059);
  }
  for(let j=0;j<=8;j++){
    const u=-109.18+2.41*j;
    stripe(road(u,-10.91),road(u,-16.03),.086,white,.058);
    if(j)run(u-2.41,u,-10.91,.09,white,.058);
  }
  for(const u of [-118.27,-114.42,-110.57]){
    for(const x of [u,u+1.27])stripe(road(x,-10.87),road(x,-16.09),.081,yellow,.057);
    for(let j=0;j<7;j++)stripe(road(u,-10.87-j*.641),road(u+1.27,-12.14-j*.641),.079,yellow,.058);
  }
  for(const u of [-116.977,-113.145]){
    run(u,u+2.55,-10.91,.093,yellow,.057);
    const x=u+1.284;
    for(let j=0;j<15;j++){
      const pt=i=>road(x+.46*Math.cos(i*.33),-13.59+.521*Math.sin(i*.33));
      stripe(pt(j),pt(j+1),.074,yellow,.058);
    }
    stripe(road(x-.38,-12.71),road(x-.38,-13.63),.116,yellow,.059);
    run(x-.38,x+.279,-13.61,.089,yellow,.059);
    stripe(road(x+.29,-13.61),road(x+.583,-14.132),.102,yellow,.059);
  }
  for(let i=0;i<=5;i++){
    const d=-11.04-i*2.58;
    run(-161.68,-156.57,d,.082,white,.057);run(-150.71,-145.64,d,.082,white,.057);
  }
  // Two westbound lanes approaching the lights. The hatched taper
  // separates the opposing lane from the parking strip outside Wolfson.
  for(let i=-202.2;i< -117.7;i+=5.96){
    const divider=x=>-.618*Math.min(1,(-x-117.3)/29);
    stripe(road(i,divider(i)),road(i+3.29,divider(i+3.29)),.117);
    for(let k=0;k<2;k++){
      const x=i+k*2.98;
      if(x< -135)run(x,x+1.21,2.282,.103,white,.051);
    }
  }
  for(let i=-201.89;i< -166;i+=3.01)run(i,i+1.395,-3.229,.092,white,.055);
  for(const u of [-195,-188.58,-182.16,-175.74,-169.32,-162.9])
    stripe(road(u,-3.22),road(u,-4.956),.091);
  const taper=x=>-2.504+1.77*(x+158)/26;
  for(let i=-157.97;i< -133;i+=3.011)stripe(road(i,taper(i)),road(i+1.566,taper(i+1.566)),.108);
  for(let i=-157.65;i< -134;i+=2.41)stripe(road(i,taper(i)+.136),road(i+1.519,-.74),.129);
  for(const u of [-156.62,-194.33])for(const d of [.778,3.776]){
    run(u-1.72,u+2.586,d,.184,white,.047);
    for(const k of [-1,1]){
      stripe(road(u-1.852,d),road(u-.24,d+k*.488),.18);
      stripe(road(u-.239,d+k*.48),road(u-.766,d),.119);
    }
    if(d>2){
      stripe(road(u+1.133,d),road(u+.44,d+.962),.171);
      stripe(road(u+.44,d+.962),road(u+.456,d+.365),.143);
      stripe(road(u+.44,d+.962),road(u+1.1,d+.692),.146);
    }
  }
  patch(road,-185.11,-189.22,1.801,-.235,.052,white,mat.decals,mat.art.roadNumber);
  stripe(road(-202.91,-.58),road(-202.91,5.32),.304);
  for(const s of [-1,1]){
    patch(road,-209.12,-204.88,s*5.439,s*6.817,.059,0xd9a38e,mat.crossDecals,mat.crossArt.tactile);
    for(let j=0;j<20;j++)stripe(road(-207+s*1.84,-5.3+j*.55),road(-207+s*1.84,-5.154+j*.55),.115);
  }
  mouth(-1,-233.44,-218.24,-228.854,-222.784,8.71,8.71,true,true);
  mouth(1,-231.11,-217.81,-227.86,-220.94,9.2,9.2,true);
  // Follow the diagonal slip past Prime Prams into Anson Street.
  const slip=v=>t=>{
    const s=1-t;
    return road(-253.14*s**3+3*t*s*s*(-233.17+v)+3*t*t*s*(-230.61+v)+(-234.23+v)*t**3,
      -(5.5-v)*s*s*(1+2*t)-3*t*t*s*13.22-22.42*t**3);
  };
  for(let j=0;j<6;j++)ribbon(slip(j*.582),slip((j+1)*.582),48,.053,0xd9dcde,mat.asphalt);
  // Fill the throat right up to the edge of the incoming lane.
  const throat=v=>t=>{
    const [x,z]=slip(3.447)(.338+t*.662),[u,d]=station(x,z),offset=d-centre(u);
    return road(u+v*(-225.92+(offset+8.71)*.392-u),offset);
  };
  for(let i=0;i<8;i++)ribbon(throat(i/8),throat((i+1)/8),36,.05,0xd9dcde,mat.asphalt);
  for(const v of [.263,.44])ribbon(slip(v-.043),slip(v+.043),48,.058,yellow);
  ribbon(slip(-.17),slip(.088),48,.061,granite);
  for(let i=0;i<=3;i++)run(-257.54+i*6.06,-254.68+i*6.06,.27,.121,white,.053);
  for(let j=0;j<6;j++)run(-254.41+j*3.02,-253.16+j*3.02,-2.94,.107,white,.053);
  stripe(road(-234.94,-2.65),road(-234.94,.28),.268);
  stripe(road(-234.89,-2.51),road(-239.17,-6.04),.209);
  stripe(road(-234.83,-2.414),road(-232.81,-4.703),.123);
  const anson=(x,d)=>road(x+.392*(d+8.71)-1.134,d),newton=(x,d)=>road(x+.224*(d-9.2),d);
  for(const [axis,a,b,c,d] of [[anson,-227.72,-221.65,-8.68,-35.2],[newton,-227.86,-220.94,9.16,48.1]]){
    patch(axis,a,b,c,d,.049,0xd9dcde,mat.asphalt);
    for(const [x,k] of [[a,-1],[b,1]]){
      patch(axis,x,x+k*3.59,c,d,.044,0xe8e4df,mat.flags);
      const first=axis===anson&&k===-1?-22.42:c;
      stripe(axis(x,first),axis(x,d),.24,granite,.061);
      for(const v of [.26,.436])stripe(axis(x-k*v,first),axis(x-k*v,d),.088,yellow,.057);
    }
  }
  finish('Pembroke Place · Wolfson approach and north forecourts',211);
  mouth(1,-171.98,-161.48,-169.64,-163.64,8.08,8.08);
  const link=(x,d)=>road(x+.016*(d-8),d);
  patch(link,-169.64,-163.64,8.06,49.62,.048,0xd9dcde,mat.asphalt);
  for(const k of [-1,1]){
    const x=-166.64+k*2.351;
    patch(link,x,x+k*.86,8.12,49.62,.054,0xb6b0a7,mat.flags);
    stripe(link(x,8.12),link(x,49.62),.169,granite,.062);
    for(const v of [.25,.412])stripe(link(x-k*v,8.13),link(x-k*v,49.61),.081,yellow,.056);
  }
  mouth(-1,-78.43,-62.9,daulby-3.86,daulby+4.14,9.32,9.32,true);
  mouth(1,-105.11,-94.54,brownlowStreet-2.61,brownlowStreet+3.11,8.52,8.52);
  patch(north,-4,4,-9.29,-68.91,.05,0xe1e0e2,mat.asphalt);
  for(const s of [-1,1]){
    patch(north,s*4,s*(s<0?5.82:9.72),-9.3,-64.1,.04,0xe7e4df,mat.flags);
    stripe(north(s*4,-9.32),north(s*4,-68.91),.237,granite,.061);
    if(s===-1)for(const off of [.295,.473])stripe(north(-4+off,-9.32),north(-4+off,-68.91),.083,yellow,.061);
    patch(north,s*3.89,s*4.97,-9.52,-12.11,.067,0xd2a799,mat.crossDecals,mat.crossArt.tactile);
    for(let k=0;k<15;k++){
      const x=-3.72+k*.52,v=-10.83+s*1.27;
      stripe(north(x,v),north(x+.146,v),.109,white,.062);
    }
  }
  stripe(north(.55,-13.18),north(3.83,-13.18),.245,white,.061);
  stripe(north(.52,-13.19),north(.52,-20.52),.113,white,.061);
  for(let d=-24;d> -67;d-=5.87){
    stripe(north(.43,d),north(.43,d-2.73),.101,white,.062);
    stripe(north(1.94,d+.38),north(1.94,d-4.9),.087,white,.061);
    stripe(north(1.91,d+.38),north(3.81,d+.38),.087,white,.061);
  }
  // Studs terminate on the island edge. Keep a separate tactile panel
  // for each half crossing and a south landing opposite the practice.
  for(const {a,b,d,r,north:n,south:s} of refuges){
    for(const [u,k] of n?[[n,-1],[s,1]]:[[-69.18,1]]){
      const edge=n?d+k*r:0;
      patch(road,u-1.53,u+1.53,k*5.43,k*6.63,.061,0xd9ad9c,mat.crossDecals,mat.crossArt.tactile);
      for(const j of [-1,1]){
        const x=u+1.366*j;
        for(let z=edge+k*.26;Math.abs(z)<5.3;z+=k*.55)
          stripe(road(x,z),road(x,z+k*.146),.113,white,.062);
      }
    }
    const x=n?a-.45:-67.27;
    stripe(road(x,n?-5.3:5.32),road(x,n?d-.15:d+r+.087),.282,white,.064);
  }
  for(const x of [-81.37,-78.56,-75.74,-72.9,-70.07])run(x,x+1.26,-1.32,.111,white,.051);
  patch(road,-62.63,-58.46,5.45,16.48,.047,0xc5beb6,mat.flags);
  finish('Daulby Street · junction and staggered crossing',205);
  mouth(1,40.24,54.56,west,east,cw,ce);
  mouth(-1,44.65,58.8,48.64,57.19,9.5,9.5);
  patch(ashton.xy,join-.02,join+.24,-3.53,3.53,.045,0xdadce4,mat.asphalt);
  patch((u,d)=>road(u-.268*(d+9.5),d),48.64,57.19,-9.4,-21,.047,0xd5d4da,mat.asphalt);
  // Widen the paved hospital forecourt right up to the security island.
  patch(road,57.26,71.52,-10.33,-19.64,.03,0xc7c5bf,mat.asphalt);
  patch(road,71.52,98,-10.34,-24.42,.038,0xdedddc,mat.flags);
  patch(road,98,155.61,-7.99,-24.42,.038,0xdedddc,mat.flags);
  patch(road,58.1,71.52,-19.64,-40.6,.022,0xd3d5d9,mat.asphalt);
  patch(road,-10.13,-5.24,5.36,15.9,.047,0xe1dbd4,mat.flags);
  patch(road,-25.54,-17.14,5.5,15.87,.045,0xcfcac1,mat.flags);
  for(let i=0;i<4;i++){
    const u=13.38-1.51*i;
    stripe(ashton.xy(u-.515,0),ashton.xy(u+.515,0),.129,white,.06);
  }
  hospitalSurface(mat,{patch,stripe});
  // Crossing outside Sherrington. Leave the tactile landing free between
  // each pair of posts, with a stop line for the approaching lane only.
  for(const s of [-1,1]){
    patch(road,C-2.16,C+2.16,s*5.46,s*7.02,.054,0xe9dacc,mat.crossDecals,mat.crossArt.tactile);
    for(let j=0;j<20;j++)stripe(road(C+s*1.85,-5.3+j*.55),road(C+s*1.85,-5.14+j*.55),.115);
    stripe(road(C+3.42*s,0),road(C+3.42*s,s*5.19),.224);
    for(const off of [-5.1,0,5.1]){
      const zig=i=>road(C+s*(3.54+i*2),off+(i%2?.34:-.34));
      for(let i=0;i<8;i++)stripe(zig(i),zig(i+1),.109);
    }
  }
  for(const u of [57.33,65.57,87.53,-9.31,21.88,39.63]){
    const d=u<0?3.64:u===21.88?-1.88:.72;
    run(u-.352,u+.352,d,.59,0x403f41,.056);
    run(u-.304,u+.304,d,.505,0x656262,.059);
    for(let j=0;j<6;j++)run(u-.265+j*.105,u-.251+j*.105,d,.45,0x464649,.061);
  }
  finish('Pembroke Place · bus clearways and Sherrington crossing',194);
  derbySurface(m,mat,{patch,ribbon,stripe});
}
