import {line} from './exterior.js';
import {drape,registerPaving} from './crown-road.js';
import {front,nose,run,rise,steps,going,railStations,formA,ramp,rampEnd,wall,plazaLevel,plazaOutline} from './research-plan.js';
import {rossDoor,duncanDoor} from './life-plan.js';
import {rng} from '../geom.js';

const steel=0xadb4b6,iron=0x373c41,blue=0x15316b,white=0xf3f2ed;
const pi=Math.PI;
function flags(T,mat){
  const ctx=mat.canvas(768,768),r=rng(608);
  ctx.fillStyle='#766f67';ctx.fillRect(0,0,768,768);
  for(let row=0;row<8;row++)for(let col=-1;col<4;col++){
    const x=col*192+row%2*96,y=row*96,t=177+Math.floor(19*r());
    ctx.fillStyle='rgb('+[t+6,t+3,t-4]+')';ctx.fillRect(x+1,y+1,190,94);
    ctx.fillStyle='#ffffff57';ctx.fillRect(x+1,y+1,190,1.4);
  }
  const a=ctx.getImageData(0,0,768,768);
  for(let i=0;i<a.data.length;i+=4){
    const v=r()*31-15;
    for(let j=0;j<3;j++)a.data[i+j]+=v;
  }
  ctx.putImageData(a,0,0);
  const stone=new T.MeshLambertMaterial({map:mat.texture(ctx),vertexColors:true});
  stone.userData.uv=true;
  return stone;
}

export function researchPlaza(T,buildings,m){
  const {box,post,rod,obstacle,local,solid,mat,matrix}=m;
  matrix.identity();
  const base=buildings.heightAt,top=(x,z)=>plazaLevel(base,x,z),toe=(x,z)=>top(x,z)-steps*rise;
  const floors=[],stone=flags(T,mat);
  function surface(points,height,col=0xffffff,material=stone,walk=true){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    const geom=new T.ShapeGeometry(shape).rotateX(-pi/2);
    const {position:p,uv}=geom.attributes;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i);
      uv.setXY(i,(x*.934+z*.357)/3.2,(x*.357-z*.934)/3.2);
    }
    const g=drape(T,geom,height);
    if(walk)floors.push(g);
    solid(g,0,0,0,1,1,1,col,material);
  }
  function span(a,b,y,Y,width,depth,color){
    const f=line(a,b);
    local(...f.xy(f.len/2,0),f.angle,()=>{
      m.piece(0,(y+Y)/2,0,Math.hypot(f.len,Y-y)+.006,depth,width,color,Math.atan2(Y-y,f.len));
    });
  }
  function strip(a,b,width,y,col,dy=.006){
    const f=line(a,b),n=Math.ceil(f.len/1.6);
    for(let j=0;j<n;j++){
      const A=f.xy(f.len*j/n,0),B=f.xy(f.len*(j+1)/n,0);
      span(A,B,y(...A)+dy,y(...B)+dy,width,.009,col);
    }
  }
  // The head and foot of the stairs meet different grades. Build the
  // approaches up to the nosings so an underlying terrain face cannot
  // cover a riser. Expose only the sloped and horizontal faces to feet.
  surface(plazaOutline,top);
  const [west,bend,east]=nose(0);
  const limit=2.6;
  const apron=(x,z)=>{
    const d=(x-bend[0])*Math.sin(front.angle)+(z-bend[1])*Math.cos(front.angle);
    const back=(z-west[1]+.182*(x-west[0]))*.984;
    const t=Math.min(1,Math.max(0,-Math.min(d,back)/limit));
    return toe(x,z)*(1-t)+(base(x,z)+.045)*t;
  };
  surface([...nose(-limit),...nose(0).reverse()],apron);
  // Narrow access strip on the Ross side. The coping and its guarding
  // separate the rising path from the through pavement beside the bus stop.
  const rampGrade=(x,z)=>{
    const u=(x-239.9)*Math.cos(ramp.angle)-(z+150.7)*Math.sin(ramp.angle);
    const k=Math.max(0,Math.min(1,(u-1.4)/(rampEnd-1.4)));
    const d=(x-239.9)*Math.sin(ramp.angle)+(z+150.7)*Math.cos(ramp.angle);
    return top(...ramp.xy(0,d))*(1-k)+(base(x,z)+.044)*k;
  };
  const corner=ramp.xy(0,wall),far=ramp.xy(rampEnd,wall),end=nose(run)[2];
  for(const [a,b] of [[0,1.4],[1.4,rampEnd]]){
    surface([ramp.xy(a,wall),ramp.xy(b,wall),ramp.xy(b,.18),ramp.xy(a,.18)],rampGrade);
  }
  // Low pavement in front of the retaining wall.
  const [left,elbow,right]=nose(-limit);
  const low=(x,z)=>{
    const u=(x-east[0])*Math.cos(front.angle)-(z-east[1])*Math.sin(front.angle);
    const q=Math.max(0,1-Math.abs(u)/2.8);
    return (base(x,z)+.045)*(1-q)+apron(x,z)*q;
  };
  // Continue the staggered flags to the public footway, including the
  // triangles beside both ends of the stairs and the corner of the ramp.
  surface([[206.38,-168.94],[244.51,-155.35],[248.54,-153.87],
    [265.9,-146.88],[265.64,-140.72],ramp.xy(rampEnd,0),far,
    corner,end,east,right,elbow,left,[216.22,-158.67],[215.86,-161.6],
    [206.29,-165.68]],low);
  function guard(a,b,height,low){
    const f=line(a,b),n=Math.ceil(f.len/1.66);
    local(...a,f.angle,()=>{
      let prev;
      for(let i=0;i<=n;i++){
        const u=f.len*i/n,h=height(...f.xy(u,0));
        post(u,h+.637,0,.027,1.06,steel);post(u,h+.126,0,.076,.045,steel);
        if(prev){
          const [v,H]=prev;
          for(const d of [.565,1.131])rod(v,H+d,0,u,h+d,0,.031,steel);
          const l=low(...f.xy(v,0)),r=low(...f.xy(u,0));
          m.profile([[v,l-.13],[u,r-.13],[u,h+.101],[v,H+.101]],-.153,.306,0x817d77);
          m.piece((v+u)/2,(H+h)/2+.106,0,Math.hypot(h-H,u-v),.075,.354,0xb0aaa0,Math.atan2(h-H,u-v));
          obstacle((v+u)/2,0,u-v,.296,Math.max(h,H)+1.17,Math.min(l,r)-.17);
        }
        prev=[u,h];
      }
    });
  }
  guard(corner,far,rampGrade,base);
  guard(end,corner,top,base);
  // Dark riser faces, fine pale nosings and occasional cross joints.
  function flight(d,e){
    return [...nose(d),...nose(e).reverse()];
  }
  for(let i=0;i<steps;i++){
    const d=i*going,y=(x,z)=>toe(x,z)+(i+1)*rise;
    const edge=nose(d);
    if(i<steps-1)surface(flight(d,d+going),y,0xf5f1e9);
    for(let j=0;j<2;j++){
      const a=edge[j],b=edge[j+1],f=line(a,b);
      span(a,b,y(...a)-rise/2,y(...b)-rise/2,.023,rise+.004,0x6e6862);
      span(a,b,y(...a)-.013,y(...b)-.013,.051,.031,0xe0dacf);
      const band=nose(d+.049);
      strip(band[j],band[j+1],.038,y,0x494949);
      if(i<steps-1)for(let u=.8;u<f.len-.2;u+=1.2){
        const P=f.xy(u,.1),Q=f.xy(u,.337);
        strip(P,Q,.01,y,0x797574);
      }
    }
  }
  // Corduroy warning strips run parallel with both legs of the stair.
  for(const d of [-.61,run+.22]){
    const h=d<0?apron:top;
    surface(flight(d,d+.39),(x,z)=>h(x,z)+.012,0x74716f,mat.paint,false);
    for(let i=0;i<6;i++){
      const a=nose(d+.032+.065*i);
      for(let j=0;j<2;j++)strip(a[j],a[j+1],.031,h,0xaaa8a1,.024);
    }
  }
  function stairRail(f,u){
    const y=(v)=>top(...f.xy(u,v))-run*rise/going+v*(rise/going);
    local(...f.xy(u,0),f.angle,()=>{
      for(const v of [.045,run/2,run-.045]){
        post(0,y(v)+.445,v,.031,.937,steel);post(0,y(v)+.017,v,.081,.034,steel);
      }
      rod(0,y(0)+.91,0,0,y(run)+.91,run,.036,steel);
      for(const [a,b] of [[0,-.365],[run,run+.365]]){
        rod(0,y(a)+.91,a,0,y(a)+.91,b,.036,steel);
        rod(0,y(a)+.91,b,0,y(a)+.81,b,.033,steel);
      }
      obstacle(0,run/2,.102,run+.72,y(run)+.95,y(0)-.23);
    });
  }
  for(const u of railStations)stairRail(front,u);
  stairRail(line(west,bend),2.35);
  // The two exposed cheeks at the ends of the flight.
  for(const index of [0,2]){
    const a=nose(0)[index],b=nose(run)[index],f=line(a,b);
    local(...a,f.angle,()=>{
      for(let i=0;i<steps-1;i++){
        const v=i*f.len/(steps-1),h=toe(...f.xy(v,0))+(i+1)*rise;
        box(v+.17,h-.66,0,.36,1.31,.037,0x777572);
      }
    });
  }
  // Drainage channels in the flags, returning around the tiled porch.
  for(const chain of [
    [[218.7,-155],[219.94,-134.3],[232.53,-114.4],[231.1,-111.38]],
    [[233.32,-151.93],[234.7,-140.3],[234.94,-129.42],[234.11,-116.02]]]){
    for(let i=1;i<chain.length;i++){
      strip(chain[i-1],chain[i],.186,top,0x8b8783);
      strip(chain[i-1],chain[i],.045,top,0x454746,.012);
    }
  }
  for(const [x,z,s] of [[234.11,-145.5,-1],[220.51,-138,1],[235.26,-131.1,-1],[227.65,-122.42,1],[234.78,-116.1,-1]]){
    const h=top(x,z);
    post(x,h+2.74,z,.065,5.5,iron);
    solid(new T.CylinderGeometry(.004,.064,.66,10),x,h+5.79,z,1,1,1,iron);
    rod(x,h+5.08,z,x+s*.43,h+5.08,z,.047,iron);
    post(x+s*.435,h+5.07,z,.304,.096,iron);
    post(x+s*.435,h+4.99,z,.232,.061,0xfff3cf);
    obstacle(x,z,.16,.16,h+6.15,h);
  }
  // Flush utility hatch on the top landing.
  const hatch=front.xy(5.62,6.73);
  local(...hatch,front.angle,()=>{
    const h=top(...hatch);
    box(0,h+.011,0,.613,.022,.946,0x966a4e);
    for(let i=-3;i<4;i++)box(i*.073,h+.023,0,.009,.006,.909,0x643e31);
  });
  for(const [door,offset,title,second] of [[rossDoor,-5.83,'Ronald Ross','Building'],[duncanDoor,-5.36,'William Henry','Duncan Building']]){
    const [x,z]=door.xy(offset,1.77),y=top(x,z);
    matrix.makeTranslation(0,y,0);
    local(x,z,door.angle,()=>{
      box(0,1.24,0,1.067,2.488,.154,blue);
      box(0,1.966,.083,1.052,1.02,.021,white);
      solid(new T.PlaneGeometry(),0,2.26,.106,.931,.219,1,blue,mat.campus.decals,mat.campus.art.brand);
      m.label(title,0,1.901,.12,.925,.144,blue,false);
      m.label(second,0,1.711,.12,second==='Building'?.549:.975,.139,blue,false);
      // The small directory lettering is indistinct in the approach views.
      for(const [i,w] of [.53,.74,.47,.58].entries()){
        box(-.309+w/2,1.17-i*.192,.084,w,.025,.009,0xabb3cb);
        box(-.414,1.17-i*.192,.084,.048,.048,.009,white);
      }
      obstacle(0,0,1.082,.166,y+2.49,y);
    });
    matrix.identity();
  }
  // Form A. Sixteen thin plates alternate faces at the joints. Broad
  // folded edges give both blades a silhouette from the street and court.
  const y=top(...formA);
  matrix.makeTranslation(0,y,0);
  local(...formA,-.31,()=>{
    for(const s of [-1,1])local(.89*s,.335*s,-s*.36,()=>{
      const corner=(j,k)=>{
        const t=j/8;
        return [-s*1.83*t+k*(.078+.247*t),.03+9.97*t+(j>0&&j<8?k*s*.104:0)];
      };
      for(let j=0;j<8;j++){
        const p=[corner(j,-1),corner(j,1),corner(j+1,1),corner(j+1,-1)];
        if(j===7)p[s===1?3:2][1]-=.9;
        m.profile(p,j%2*.019,.02,[0xaab3b8,0xd4d2cc,0x85929e,0xc4c8c9][(j+(s===1?2:0))%4]);
      }
      box(0,.038,0,.324,.064,.249,steel);
      obstacle(-.172*s,0,.572,.221,y+2.32,y);
    });
  });
  matrix.identity();
  m.finish('West Derby Street · plaza, stairs and Form A');
  registerPaving(buildings,floors);
}
