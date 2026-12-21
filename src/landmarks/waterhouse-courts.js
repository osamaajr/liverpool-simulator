import {line} from './exterior.js';
import {campusArt} from './campus-art.js';
import {along} from './dover-plan.js';
import {eastCourt,westCourt,bayPoint,difBays,accessibleBays,eastCount,outerRow,plantDrive,plantCount} from './waterhouse-plan.js';

const iron=0x27282c,cream=0xe9e3d3,ochre=0xe9bd49,stone=0x938575;
export function wardCourts(T,m,mat,heightAt,paving){
  const {box,matrix,obstacle,solid,post,finish,rod}=m;
  const {strip,fill,mark,edge,tar,pavers,flags,setts}=paving;
  const shrub=campusArt(T).shrub,ball=new T.IcosahedronGeometry(1,1);
  const patch=(p,x,y,u,v)=>[p(x,y),p(u,y),p(u,v),p(x,v)];
  function at([x,z],a=0){
    const y=heightAt(x,z);
    matrix.makeRotationY(a).setPosition(x,y,z);
    return y;
  }
  function border(a,b,wall,rail){
    const l=line(a,b),count=Math.ceil(l.len/1.82);
    const w=l.len/count;
    for(let i=0;i<count;i++){
      const y=at(l.xy((i+.5)*w,0),l.angle);
      if(wall){
        for(let j=0;j<3;j++)for(let k of [-1,1])
          box(k*w*.25,j*.245+.091,0,w/2-.012,.24,.414,[0x7e756d,0x685e57,0x72685d][(j+i+k+1)%3]);
        box(0,.742,0,w-.01,.119,.504,stone);
      }
      const h=wall ? .8 : 0;
      if(rail){
        box(-w/2,h+.847,0,.079,1.79,.079,iron);
        for(const y of [.13,1.22,1.43])box(0,h+y,0,w,.046,.053,iron);
        const pickets=Math.floor(w/.141);
        for(let j=0;j<pickets;j++)box((j/pickets-.5)*w,h+.79,0,.026,1.55,.028,iron);
        for(const s of [-1,1])rod(s*w*.49,h+1.34,0,0,h+1.72,0,.019,iron);
      }
      obstacle(0,0,w,wall ? .42 : .092,y+h+(rail?1.65:0),y-.08);
    }
    matrix.identity();
  }
  function planting(p,u,v,len){
    for(let j=0;j<len;j++){
      const [x,z]=p(u+(j%2)*.24,v+j*.76);
      solid(ball,x,heightAt(x,z)+.4,z,.58,.43+.12*Math.sin(j),.591,j%3?0x9baf64:0x748443,shrub);
    }
  }
  // Stone wall and paired wrought iron gates between B and A. The
  // leaves stand open, leaving a clear route along the centre line.
  const a=eastCourt,b=westCourt,back=12.95+eastCount*2.57;
  fill(patch(a,-10.98,3.05,4.85,8.1),pavers,.014);
  fill(patch(a,-3.14,5.85,3.14,13.1),tar,.024);
  fill(patch(a,-8.72,12.9,8.72,back),tar,.022);
  fill(patch(a,-4.31,back,4.31,58.4),tar,.022);
  for(const s of [-1,1]){
    border(a(s*2.88,5.92),a(s<0?-10.95:4.79,5.92),true,true);
    border(a(s*2.89,5.97),a(s*3.16,8.93),false,true);
    for(const d of [2.29,2.47])mark(a(s*d,6.18),a(s*d,12.53),.075,ochre);
    for(let j=0;j<=eastCount;j++){
      const v=12.95+j*2.57;
      mark(a(s*3.85,v),a(s*8.64,v),.071,cream);
    }
    edge([a(s*8.74,12.96),a(s*8.74,back)]);
  }
  planting(a,-10.47,14,17);
  // B–C court has a low parapet flanking a ramp, parallel bays and
  // two short islands with trees. Leave the turn across the ends open.
  const entrance=[b(-3.36,3.02),b(3.36,3.02),b(2.47,6.2),b(2.47,11.8),
    b(4.29,13.85),b(-4.29,13.85),b(-2.47,11.8),b(-2.47,6.2)];
  fill(entrance,tar,.023);
  edge(entrance.slice(1,5));edge([...entrance.slice(5),entrance[0]]);
  fill(patch(b,-12.3,13.75,11.01,47.63),tar,.022);
  fill(patch(b,-8.74,47.62,8.74,54),tar,.023);
  for(const s of [-1,1]){
    const e=line(b(2.72*s,6.2),b(2.72*s,12.33));
    for(let i=0;i<5;i++){
      const y=at(e.xy((i+.5)*e.len/5,0),e.angle);
      box(0,.425,0,e.len/5,.835,.308,0x985447,mat.brick);
      box(0,.884,0,e.len/5-.012,.102,.427,0x504b49);
      box(0,.73,-s*.24,e.len/5,.069,.08,iron);
      obstacle(0,0,e.len/5,.34,y+.93,y);
    }
    matrix.identity();
    for(const d of [2.03,2.22])mark(b(s*d,5.84),b(s*d,12.01),.081,ochre);
    for(let j=0;j<2;j++){
      const island=patch(b,s*2.76,14.85+j*13.2,s*4,24.14+j*13.2);
      fill(island,setts,.032,0xb7ab96);edge([...island,island[0]],.149);
    }
    for(const u of [4.05,Math.abs(outerRow(s))-1.205]){
      const n=s===1&&u>8?5:6;
      for(let j=0;j<=n;j++)mark(b(s*u,14.1+j*5.57),b(s*(u+2.41),14.1+j*5.57),.072,cream);
      mark(b(s*u,14.1),b(s*u,14.1+n*5.57),.077,cream);
    }
    planting(b,s*7.19,6.82,4);
    const y=at(b(4.53*s,7.32),-.089);
    post(0,1.015,0,.043,2.04,0x6b6c6c);
    box(0,1.84,0,.536,.647,.048,0x275687);
    box(0,1.94,.029,.49,.39,.018,0xe7e7da);
    box(0,1.94,.043,.421,.048,.018,0x303e61);
    obstacle(0,0,.126,.126,y+2.18,y);
    matrix.identity();
  }
  // Timber stores on the C side of the drive.
  for(let i=0;i<5;i++){
    const y=at(b(-14.22,15.23+i*2.48),Math.PI/2-.082);
    box(0,1.12,0,2.47,2.19,2.58,0x754030,mat.timber);
    for(let j=-5;j<=5;j++)box(j*.215,1.15,1.31,.19,1.97,.056,j%3?0x985839:0x7e4835);
    box(0,2.28,0,2.49,.145,2.97,iron);
    obstacle(0,0,2.48,2.65,y+2.32,y);
  }
  matrix.identity();
  // Alongside the Energy Centre there is only one row. The eastern
  // walk and the access lane stay open to the turning head.
  const e=plantDrive;
  fill(patch(e,-2.47,10.4,2.47,41.37),tar,.025);
  fill(patch(e,-7.53,14.7,-2.42,14.7+plantCount*2.55),tar,.023,0xe5e2e1);
  fill(patch(e,2.47,8,8.81,41.37),pavers,.019);
  edge([e(-2.49,10.58),e(-2.49,14.7),e(-7.58,14.7),e(-7.58,14.7+plantCount*2.55)]);
  edge([e(2.49,10.62),e(2.49,41.37)]);
  for(let j=0;j<=plantCount;j++){
    const v=14.7+j*2.55;
    mark(e(-7.49,v),e(-2.53,v),.078,cream);
    if(j===plantCount)continue;
    mark(e(-6.94,v+.52),e(-6.94,v+2.03),.159,iron);
    for(let k=0;k<3;k++)mark(e(-6.94,v+.57+k*.58),e(-6.94,v+.78+k*.58),.09,cream,.043);
  }
  planting(e,-8.99,15.05,31);
  finish('Waterhouse · ward courtyards',151);

  // Taper into the old street beyond C. The surfaced strip at the
  // back of the parking spaces is a continuous pedestrian route.
  const west=-41.3,north=x=>along(x,-3.02),south=x=>along(x,3.04);
  fill([north(-105),[-107,-100],[-91,-99],[-90,-96],[-70,-94.3],
    b(-3.45,5.51),b(3.51,5.51),[-54,-94],[west,-93.9],north(west)],pavers,.014);
  fill([north(-105),north(west),south(west),south(-105)],tar,.021);
  fill([south(-105),south(west),[-37.46,-76.43],[-54.42,-73.66],[-106,-80.1]],pavers,.014);
  for(const [l,r] of [[-105,-98.91],[-92.24,-64.78],[-58.05,west]]){
    edge([north(l),north(r)]);
    for(const v of [-2.79,-2.605])mark(along(l,v),along(r,v),.079,ochre);
  }
  fill([north(-98.91),[-97.94,-100.3],[-93.29,-100.03],north(-92.24)],tar,.023);
  edge([south(-105),south(-74.1)]);
  for(const d of [2.64,2.81])mark(along(-105,d),along(-74.1,d),.077,ochre);
  const {start,pitch,count}=difBays,end=start+count*pitch;
  fill(patch(bayPoint,start,2.95,end,7.49),tar,.025);
  for(let j=0;j<=count;j++){
    const x=start+j*pitch;
    mark(bayPoint(x,3),bayPoint(x,7.43),.077,cream);
    if(j===count)continue;
    const u=x+pitch/2;
    mark(bayPoint(u-.79,6.95),bayPoint(u+.79,6.95),.18,iron);
    for(const offset of [-.57,0,.57])mark(bayPoint(u+offset-.099,6.95),bayPoint(u+offset+.099,6.95),.115,cream,.044);
  }
  edge([bayPoint(start,3),bayPoint(start,7.55),bayPoint(end,7.55),bayPoint(end,3)]);
  fill(patch(bayPoint,-81.72,3.04,-74.13,9.7),flags,.028);
  // Three marked spaces with a 1.3 m access strip and rear transfer area.
  const p=bayPoint;
  fill(patch(p,-53.91,3,-41.32,8.36),tar,.025,0xdedede);
  for(const x of accessibleBays){
    const l=x-1.225,r=x+1.225;
    for(const u of [l-1.3,l,r])mark(p(u,3.04),p(u,7.05),.08,ochre);
    mark(p(l-1.3,7.04),p(r,7.04),.08,ochre);
    for(let j=0;j<6;j++)mark(p(l-1.26,3.08+j*.665),p(l-.03,3.68+j*.665),.081,ochre);
    const icon=(u,v)=>p(x+u,4.9+v);
    for(let j=0;j<14;j++){
      const point=i=>icon(.41*Math.cos(i*.366)-.124,.41*Math.sin(i*.366)-.241);
      mark(point(j),point(j+1),.086,ochre);
    }
    mark(icon(-.15,.58),icon(-.065,-.167),.113,ochre);
    mark(icon(-.15,.66),icon(-.15,.84),.204,ochre);
    mark(icon(-.07,-.104),icon(.466,-.104),.099,ochre);
    mark(icon(.43,-.13),icon(.644,-.54),.096,ochre);
  }
  for(let j=0;j<17;j++)mark(p(-53.83+j*.648,7.11),p(-53.23+j*.648,8.27),.07,ochre);
  edge([p(-53.9,3),p(-53.9,8.36),p(-42.6,8.36),p(-42.6,3)]);
  // The low wall turns down the west return of the laboratory. Keep the
  // walk from the crossing to the Quadrangle open all the way along it.
  strip([-39.13,-80.45],[-40.08,-76.77],3.52,flags,.028);
  strip([-40.08,-76.92],[-37.14,-45.7],3.61,flags,.024);
  border([-28.35,-75.92],[-29.39,-63.33],true,true);
  border([-29.39,-63.33],[-31.78,-63.58],true,true);
  fill([[-26.9,-75.88],[-28.38,-75.98],[-29.41,-63.29],[-27.74,-63.1]],flags,.018);
  // Granite traffic table west of the entrance and its painted teeth.
  strip(along(-90.2,-2.92),along(-90.72,2.93),2.54,setts,.031);
  for(const s of [-1,1])for(const v of [-1.34,1.34]){
    fill([p(-90.47+s*1.12,v-.42),p(-90.47+s*1.12,v+.42),p(-90.47+s*.36,v)],mat.paint,.042,cream);
  }
  finish('Dover Street · DIF approach',163);
}
