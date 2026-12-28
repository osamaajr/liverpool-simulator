import {line} from './exterior.js';
import {crownWest,crownEast,fork,refuge,splitter,junction} from './clinical-plan.js';
import {derby} from './west-derby-plan.js';
import {kerb,northEnd} from './crown-plan.js';

const pale=0xeeeae0,black=0x292b2b,yellow=0xe9c458,silver=0x959b9a;
const loop=r=>[...r,r[0]];

// Two outbound lanes split around the large island. A second, narrow
// refuge separates the east exit from the turn into Crown Street.
export function crownFork(T,m,{patch,mark,curb,place,sign,art,heightAt}){
  const {box,post,solid,obstacle}=m;
  const disc=new T.CircleGeometry(.186,24),plane=new T.PlaneGeometry().rotateX(-Math.PI/2);
  function pad(x,z,angle,width,depth){
    place(x,z,angle,()=>{
      const c=Math.cos(angle),s=Math.sin(angle);
      const along=(a,b)=>heightAt(x+.5*a,z+.5*b)-heightAt(x-.5*a,z-.5*b);
      m.matrix.elements[1]=along(c,-s);m.matrix.elements[9]=along(s,c);
      solid(plane,0,.088,0,width,1,depth,0xfff5e0,art.decals,art.art.tactile);
    });
  }
  function guard(a,b){
    const f=line(a,b),n=Math.ceil(f.len/1.85),w=f.len/n;
    for(let i=0;i<n;i++)place(...f.xy((i+.5)*w,0),f.angle,y=>{
      for(const u of [-1,1])box(u*(w/2-.021),.61,0,.046,1.07,.052,silver);
      for(const h of [.295,1.11])box(0,h,0,w,.053,.056,0xb3b9b6);
      for(let j=1;j<w/.124-.6;j++)box(j*.124-w/2,.7,0,.017,.811,.019,0x777e7e);
      obstacle(0,0,w,.082,y+1.15,y);
    });
  }
  function paddle(x,z,angle){
    place(x,z,angle,y=>{
      box(0,.165,0,.56,.122,.369,black);
      box(0,.675,0,.356,.93,.142,black);
      box(0,.241,0,.47,.064,.316,0x565858);
      box(0,.519,.076,.292,.547,.019,0xf5b634);
      for(const d of [.093,-.093])solid(disc,0,.98,d,1.13,1.13,1,black);
      sign('arrow',0,.98,.106,.382,.382);
      box(0,.68,-.076,.185,.08,.013,pale);
      obstacle(0,0,.443,.25,y+1.19,y);
    });
  }
  function edge(points,side){
    for(let j=1;j<points.length;j++){
      const a=points[j-1],b=points[j],f=line(a,b);
      if(!side){
        mark(a,b,.138,0xbab6aa,.069,.032);
        continue;
      }
      curb(a,b);
      for(const d of [.224,.412])mark(f.xy(-.061,d*side),f.xy(f.len+.061,d*side),.083,yellow,.064);
      for(let u=1;u<f.len-.1;u+=1.02)mark(f.xy(u,-.084),f.xy(u,.084),.012,0x787775,.114);
    }
  }
  function giveWay(a,b,apex,left,right){
    const f=line(a,b),n=Math.max(3,Math.round(f.len/.62)),step=f.len/n;
    for(const v of [.086,.382])for(let j=0;j<n;j++)
      mark(f.xy((j+.08)*step,v),f.xy((j+.64)*step,v),.117,pale,.068);
    for(const [start,end] of [[apex,left],[left,right],[right,apex]])mark(start,end,.109,pale,.065);
  }

  patch([derby(0,5.46),derby(10,5.46),derby(34.54,5.46),[154.8,-189.22],
    [154.61,-179.83],kerb(northEnd,1,3.15),kerb(northEnd,1),kerb(northEnd,-1),
    kerb(northEnd,-1,3.17),[126,-161.72],[114.15,-167.93],[109,-196.9]],.035,0xfff9eb,art.flags);
  patch(junction,.046,0xd8dbe5,art.asphalt);
  edge(crownWest,-1);edge(crownEast,1);
  for(const r of [fork,refuge]){
    patch(r,.079,0xfffcf3,art.flags);
    edge(loop(r));
  }
  guard([126.99,-201.21],[133.58,-198.5]);
  guard([126.99,-201.21],[129.18,-197.98]);
  guard([133.58,-198.5],[133.14,-197.23]);
  guard([131.39,-194.14],[131.8,-193.83]);
  guard([131.8,-193.83],[132.24,-194.98]);
  paddle(131.76,-194.49,.42);
  paddle(127.47,-200.69,-2.33);

  paddle(...splitter.xy(.09,0),2.845);
  paddle(...splitter.xy(splitter.len-.12,0),-.297);
  // Tactile blisters are separate from rail collisions. The cut-throughs
  // and the approaches to them share a clear diagonal across the fork.
  pad(123.57,-198.24,-.35,1.07,2.06);
  pad(110.25,-205.37,.39,1.36,1.98);
  pad(101.71,-205.74,.09,1.28,2.04);
  pad(130.79,-196.75,.60,.93,1.87);
  pad(132.31,-196.19,-.37,.83,1.8);
  pad(...splitter.xy(splitter.len*.5,0),-.296,1.46,1.95);
  pad(146.21,-189.89,-.256,1.16,2.06);

  giveWay([123.26,-202.95],[126.39,-201.68],[126.18,-200.32],[126.4,-197.97],[127.77,-198.86]);
  giveWay([134.4,-198.26],[139.11,-196.4],[136.36,-196.23],[134.76,-194.28],[136.44,-193.62]);
  const tip=[136.61,-184.78];
  for(const start of [[136.8,-190.46],[138.23,-189.98]])mark(start,tip,.121,pale,.065);
  for(let j=0;j<4;j++)mark([136.94-.066*j,-189.85+j*1.03],[138.08-.282*j,-189.21+j*.94],.19,pale,.065);
  for(const [a,b] of [[[136.62,-184.16],[137.1,-182.09]],[[138.16,-179.97],[139.45,-177.84]],
    [[140.56,-176.18],[141.67,-174.55]]])mark(a,b,.112,pale,.065);
  // Splayed fillets, gullies and the lamp on the cycle peninsula.
  for(const [x,z,angle] of [[124.91,-197.61,.37],[144.91,-186.93,-.24],[134.9,-179.5,.54]]){
    place(x,z,angle,()=>solid(plane,0,.074,0,.354,1,.567,pale,art.decals,art.art.drain));
  }
  place(118.105,-205.09,2.76,y=>{
    post(0,.673,0,.108,1.347,0x454b50);post(0,4.2,0,.069,8.29,0x62696b);
    m.rod(0,8.13,0,0,8.48,1.63,.051,0x656c70);
    box(0,8.48,1.88,.37,.127,.96,0x414952);
    box(0,8.414,1.92,.34,.03,.818,pale);
    obstacle(0,0,.211,.211,y+8.27,y);
  });
}
