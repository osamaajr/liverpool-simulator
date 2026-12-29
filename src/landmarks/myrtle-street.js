import {staticArt} from './static-art.js';
import {vineVerge} from './vine-street.js';
import {exterior,line} from './exterior.js';
import {crossingArt} from './crossing-art.js';
import {rng} from '../geom.js';
import {west,main,walk,section,receptionPaving,paradeZ,kerbRow,myrtleTrees,crown,spur} from './myrtle-plan.js';
import {coffeeFront} from './myrtle-coffee.js';
import {streetFurniture} from './myrtle-furniture.js';

const white=0xece8da,kerb=0xb3afa6,yellow=0xeabe46,tar=0xe1e0df,pi=Math.PI;
const rect=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]];
function paintSetts(mat,grey){
  // 2:1 herringbone, period four. Draw through both edges of the repeat.
  const g=mat.canvas(512,512),r=rng(615);
  g.fillStyle=grey?'#605e57':'#6c605e';g.fillRect(0,0,512,512);
  for(let i=0;i<16;i++)for(let j=0;j<16;j++){
    const k=(i-j+16)%4;
    if(k!==0&&k!==3)continue;
    g.fillStyle=grey?'hsl(37,5%,'+(59+r()*12)+'%)':'hsl('+(7+r()*9)+',29%,'+(44+r()*15)+'%)';
    const x=32*i+1,y=32*j+1,w=k===0?62:30,h=k===0?30:62;
    g.fillRect(x,y,w,h);
    if(x+w>512)g.fillRect(x-512,y,w,h);
    if(y+h>512)g.fillRect(x,y-512,w,h);
  }
  const map=mat.texture(g);map.repeat.setScalar(.61);map.rotation=grey?-.059:pi/4;
  map.userData.paving=true;
  return map;
}
const greySetts=staticArt(mat=>paintSetts(mat,true));
const redSetts=staticArt(mat=>paintSetts(mat,false));
export function setts(T,mat,grey=false){
  const map=(grey?greySetts:redSetts)(mat).clone();
  const material=new T.MeshLambertMaterial({map,vertexColors:true});
  material.userData.uv=true;
  return material;
}
export function myrtleStreet(T,data,buildings){
  const mat=crossingArt(T),m=exterior(T,buildings,mat),red=setts(T,mat);
  const {box,local,finish,solid}=m,{flags,asphalt}=mat;
  const sheet=new T.PlaneGeometry().rotateX(-pi/2);
  function patch(path,h,material=flags,col=0xffffff){
    const shape=new T.Shape(path.map(([x,z])=>new T.Vector2(x,-z)));
    solid(new T.ShapeGeometry(shape).rotateX(-pi/2),0,h,0,1,1,1,col,material);
  }
  function print(x,z,w,d,art,y=.063){solid(sheet,x,y,z,w,1,d,0xffffff,mat.decals,art)}
  function run(a,b,draw){
    const f=line(a,b);
    local((a[0]+b[0])/2,(a[1]+b[1])/2,f.angle,()=>draw(f.len));
  }
  function stripe(a,b,w,col=white,h=.036){
    run(a,b,n=>box(0,h,0,n+.004,.003,w,col));
  }
  function strip(a,b,w,h,material,tint){
    run(a,b,n=>patch(rect(-n/2,n/2,-w/2,w/2),h,material,tint));
  }
  // [station, side, carriageway half-width, length, skew]. Each mouth
  // removes the corresponding length of kerb and double yellow lines.
  const links=[[-223.6,0,5.4,44,-.32],[-158.7,-1,3.4,32,-.32],[-120.4,1,3.38,51,-.347],
    [-78.6,-1,2.3,43,-.31],[-7.9,-1,2.85,37,-.085],[16.9,1,1.94,51,-.073],
    [60.3,1,3.42,136,-.084],[180.1,0,3.49,54,-.09],[248.3,1,3,47,-.084],
    [315.4,0,4.84,63,-.087],[374.7,-1,3.4,42,-.105]];
  const gaps=(s,x)=>links.some(([u,v,r])=>(!v||v===s)&&Math.abs(x-u)<r+2.65);
  function band(r){
    const path=r===walk;
    const cuts=new Set(r.map(p=>p[0]));
    if(r===main)for(const x of [71.27,165.03])cuts.add(x);
    const start=r[0][0],end=r.at(-1)[0];
    for(const [x,,w] of links)for(const a of [x-w-2.65,x+w+2.65])if(a>start&&a<end)cuts.add(a);
    const nodes=[...cuts].sort((a,b)=>a-b).map(x=>section(x,r));
    const walks=[[],[]];
    function finishWalk(s){
      const row=walks[(s+1)/2];
      if(row.length>1){
        const dark=row[0][2];
        const drop=x=>Math.min(1,...[-212.3,-39.52,64.49,175.22,303.6,325.4,360.2].map(u=>
          Math.max(0,(Math.abs(x-u)-(u<0?3.6:2.14))/1.42)));
        buildings.walks.add(row,s,{width:2.72,tint:dark?0x84848a:0xe0ded7,drop,road:.022,base:.034});
      }
      row.length=0;
    }
    for(let i=1;i<nodes.length;i++){
      const a=nodes[i-1],b=nodes[i],x=(a[0]+b[0])/2;
      function pt(p,s,back=false){return [p[0],p[1]+s*p[(back?4:2)+(s>0?1:0)]]}
      patch([pt(a,-1),pt(b,-1),pt(b,1),pt(a,1)],.022,path?red:asphalt,path?0xf1e6df:tar);
      for(const s of [-1,1]){
        const A=pt(a,s),B=pt(b,s);
        const blacktop=x>0&&x<175&&(s<0||x>60)||s>0&&x>=248.3&&x<315.4;
        patch([A,B,pt(b,s,true),pt(a,s,true)],.042,blacktop?asphalt:flags,blacktop?0xfffdf9:x>180&&x<312?0xfff9f2:0xdadada);
        if(gaps(s,x)||x< -230||x>598||x>447&&x<458||x> -34&&x< -20){finishWalk(s);continue}
        const row=walks[(s+1)/2];
        if(row.length&&row[0][2]!==blacktop)finishWalk(s);
        if(!row.length)row.push([...A,blacktop]);
        row.push([...B,blacktop]);
        run(A,B,w=>{
          box(0,.023,-s*.117,w,.006,.224,0x555353);
          if(w>6&&!path)print(-w*.35,-s*.254,.315,.44,mat.art.drain,.029);
          if(path||x>351||x> -55&&x< -32||s<0&&(x>194&&x<216.52||x>257&&x<290)||s>0&&(x>21&&x<48||x>71.27&&x<165.03))return;
          for(const off of [.28,.46])box(0,.03,-s*off,w+.015,.004,.091,yellow);
        });
      }
    }
    finishWalk(-1);finishWalk(1);
    // Paint follows the surveyed bends even when a mark straddles two sections.
    function dashed(a,b,len,period,z,w=.105){
      for(let x=a;x<b;x+=period){
        const X=Math.min(x+len,b);
        stripe([x,section(x,r)[1]+z],[X,section(X,r)[1]+z],w);
      }
    }
    if(r===main){
      for(const [a,b] of [[-18,-12],[-3,13],[21,55],[186,300],[330,345],[355,369],[381,442]])dashed(a,b,2.1,5.55,0);
      dashed(66,174,2.1,5.55,-1.46);
      dashed(kerbRow[0]-2.93,kerbRow.at(-1)+2.93,.57,1.21,1.53,.086);
      for(const x of [kerbRow[0]-2.93,kerbRow.at(-1)+2.93])
        for(const v of [1.53,2.64])stripe([x,section(x)[1]+v],[x-.052,section(x)[1]+v+.64],.093);
      for(const [a,b,s] of [[21,48,3.28],[194.2,216.51,-3.52],[257.3,289.7,-3.52]])dashed(a,b,.56,1.18,s,.084);
      for(const [a,b] of [[185.8,243.8],[253.7,301],[328.5,349.4]])dashed(a,b,1.05,2.97,2.33,.085);
      for(const x of [203,238,272,297,341])local(x,section(x)[1]+3.01,-.068,cycle);
    }else if(path){
      dashed(457,596,1.38,3.6,0,.086);
      for(const x of [463,500,540,581])for(const d of [-1,1])local(x,section(x)[1]+d*.83,-.064+(d<0?pi:0),cycle);
    }else dashed(-212,-56,2.8,6.13,0);
  }
  function cycle(){
    for(const x of [-.55,.55])for(let i=0;i<12;i++){
      const pt=i=>[x+.239*Math.cos(i*pi/6),.1+.204*Math.sin(i*pi/6)];
      stripe(pt(i),pt(i+1),.048);
    }
    for(const [a,b] of [[[-.55,.1],[-.24,-.25]],[[-.24,-.25],[.03,.1]],[[.03,.1],[-.55,.1]],
      [[-.24,-.2],[.32,-.2]],[[.32,-.2],[.03,.1]],[[.55,.1],[.21,-.36]],[[.22,-.36],[.48,-.36]],[[-.36,-.3],[-.15,-.3]]])stripe(a,b,.049);
  }
  function branch([x,s,w,len,k]){
    const z=section(x)[1],slope=x< -30?.307:.072;
    for(const d of s?[s]:[-1,1]){
      const end=len;
      const point=(a,b)=>[x+a+k*b*d,z+d*b+a*slope];
      const roadEdge=x===248.3?3.94:x===315.4?3.35:x< -30?4.48:2.85;
      // The skew of Hope Street carries the far corners across the main
      // kerb line. Fill the whole bell mouth through to the centre line.
      patch([point(-w-2.32,roadEdge),point(w+2.32,roadEdge),point(w,0),point(-w,0)],.044,asphalt,tar);
      for(const i of [-1,1]){
        const edge=[[w+2.32,roadEdge],[w+.78,roadEdge+1.1],[w+.14,roadEdge+2.1],[w,roadEdge+3.5],[w,end]].map(([a,b])=>point(a*i,b));
        patch([...edge,point((w+2.46)*i,end),point((w+2.46)*i,roadEdge)],x===248.3?.043:.038,x===248.3?asphalt:flags);
        patch([point(0,roadEdge),...edge,point(0,end)],.047,asphalt,tar);
        // Bedford has three lane mouths, and no painted centre line.
        // Split its kerb and markings at each side road.
        const bedford=x===60.3;
        const runs=!bedford?[[roadEdge+3.5,end]]:i<0?[[6.35,24.97],[30.1,end]]:
          [[6.35,10.3],[16.8,59.63],[67.33,end]];
        for(let j=1;j<edge.length-1;j++)stripe(edge[j-1],edge[j],.136,kerb,.05);
        for(const [a,b] of runs){
          // Heading reverses on northern arms. The pavement must
          // remain outside the swept carriageway on both approaches.
          buildings.walks.add([point(w*i,a),point(w*i,b)],-i*d,
            {width:2.14,road:.047,base:.035,tint:0xe0ded7});
          if(bedford&&i<0&&a>30)continue;
          for(const off of [.27,.45])stripe(point((w-off)*i,a),point((w-off)*i,b),.084,yellow,.051);
        }
        if(i===1&&x!==315.4)for(let p=-w+.4;p<w-.1;p+=.94)
          stripe(point(p,roadEdge+1.03),point(p+.57,roadEdge+1.03),.137,white,.051);

      }
      if(w>2.6&&x!==60.3&&x!==248.3)for(let u=w+2.4;u<end-1;u+=5.2)stripe(point(0,u),point(0,u+2.25),.115,white,.051);
    }
  }
  band(west);band(main);band(walk);
  for(const l of links)if(l[0]!==180.1)branch(l); // See myrtle-returns for Chatham Street.
  patch([[-221,550],[-202,557],[-219,588],[-234,585]],.035,flags,0xdadada);
  patch([[-44,598],[-36,587],[-20,595],[-14,608],[-31,599.4]],.034,flags,0xdadada);
  patch([[-70,604],[-41,612],[-30,622],[-38,647],[-63,645]],.034,flags,0xdadada);
  // The western through road bends into Catharine Street. The narrower
  // shopping street joins the outside of the turn.
  function bend(points,w){
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];
      const off=(p,k)=>[p[0]+p[2]*k,p[1]+p[3]*k];
      for(const s of [-1,1]){
        patch([off(a,s*w),off(b,s*w),off(b,s*(w+3.6)),off(a,s*(w+3.6))],.039);
        stripe(off(a,s*w),off(b,s*w),.14,kerb,.043);
        if(s<0||i>=5)for(const k of [.32,.49])stripe(off(a,s*(w-k)),off(b,s*(w-k)),.084,yellow,.035);
      }
      patch([off(a,w),off(b,w),off(b,-w),off(a,-w)],.028,asphalt,tar);
    }
  }
  bend([[-31.8,604.9,0,-1],[-29,606.8,.63,-.8],[-26.8,610.6,.96,-.45],[-25.7,614.2,1,0],
    [-28.4,625.7,1,.31],[-41.6,657.4,.96,.34],[-44.7,666.8,.96,.31]],5.15);
  patch([[-30,607.88],[-21.7,610.3],[-20.36,615.61],[-23.44,625.7],[-36.67,657.69],
    [-46.55,656.89],[-33.3,624.63],[-30.85,614.2]],.046,asphalt,tar);
  for(const k of [.31,.48]){
    for(const d of [-1,1]){
      const a=[-28.4+d*(5.15-k),625.7+d*1.59],b=[-41.6+d*(4.94-k),657.4+d*1.75];
      stripe(a,b,.087,yellow,.05);
    }
  }
  patch([[-26,609.9],[-16,608.25],[-16,615.56],[-26.6,616.8]],.048,asphalt,tar);
  bend([[452.3,648.7,.78,-.66],[455.5,654.6,1,-.15],[455.6,659.5,1,.1],[453,683,1,.1]],3.24);
  patch([[448.9,643.1],[455,640.5],[459.2,640.86],[458.6,650.54],[454,651.7]],.04);
  patch([[450.2,644.4],[458.8,644.83],[458.8,648.4],[452.3,650.7]],.046,red);
  for(let i=1;i<crown.length;i++){
    const a=crown[i-1],b=crown[i];
    strip(a,b,16,.043,flags,0xdad9d1);
    strip(a,b,11,.048,asphalt,tar);
    run(a,b,n=>{
      for(let u=-n/2;u<n/2-2;u+=5)box(u+1,.052,0,2,.004,.123,white);
      for(const s of [-1,1])for(const k of [5.12,5.3])box(0,.052,k*s,n,.004,.082,yellow);
    });
  }
  for(let i=1;i<spur.length;i++)strip(spur[i-1],spur[i],3.35,.045,red,0xebdcda);
  // Main forecourt paving stops behind the continuous street footway.
  const lane=(x,k)=>[x,paradeZ(x)+k];
  patch([lane(63,-6),lane(175,-6),[175,650.5],[102,651.1],[64,649.2]],.041,flags,0xe2ded8);
  for(const x of [64.49,175.22]){
    const z=section(x)[1];
    for(const s of [-1,1])local(x,z+s*(s>0?4.31:section(x)[2]+.66),-.072,()=>
      print(0,0,1.53,1.03,mat.art.tactile,.071));
  }
  // Carry the entrance apron back under the recessed glazed drum.
  patch(receptionPaving,.037,flags,0xfff9f2);
  for(const x of [242.25,243.02,254.2,255.01]){
    const [a,b,n]=section(x);
    strip([a+.51,b-11],[a,b-n-.23],.37,.046,red,0xf3dfda);
  }
  for(const [x,z] of myrtleTrees)if(x>186&&x<201||x< -32){
    local(x,z,-.073,()=>{
      box(0,.046,0,1.66,.006,1.66,0x433d31);
      for(const s of [-1,1])for(let i=0;i<15;i++)box((i-7)*.104,.052,s*.54,.066,.009,.46,0x605c54);
    });
  }
  coffeeFront(T,m,mat,{patch,run,strip,stripe});
  finish('Myrtle Street · carriageway, access lanes and pavements',330);
  vineVerge(T,m,mat,patch);
  streetFurniture(T,m,mat,{patch,print,run,stripe});
  return m.root;
}
