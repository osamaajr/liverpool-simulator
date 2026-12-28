import {rng} from '../geom.js';
import {artsReturns} from './lodge-plan.js';
import {lodgeRoofs} from './lodge-roofs.js';

const pi=Math.PI,iron=0x30373a,lead=0x5f6668,steel=0x9ba09f,stone=0xc7b8a3,cream=0xe5e3dc;

// North of Abercromby Square, looking back towards the Georgian terrace.
// The lanes are in the same metre grid as the lab roofs and collision rings.
export function artsCourt(T,m,mat,pave){
  lodgeRoofs(T,m,mat,pave);
  const {box,face,local,rod,post,obstacle,finish,contact}=m;
  function door(x,y){
    box(x,y+1.24,.06,1.36,2.48,.13,iron);
    box(x,y+1.2,.14,1.16,2.32,.058,0x4c575b);
    face(x,y+1.66,.176,.643,.755,mat.art.lab[1]);
    box(x+.43,y+1.09,.208,.157,.048,.092,steel);
    box(x,y+2.551,.119,1.51,.156,.247,stone);
    box(x,y+.065,.158,1.394,.134,.316,lead);
    box(x,y+2.88,.114,.453,.174,.2,iron);
    box(x,y+2.88,.225,.389,.103,.041,0xffefcb);
  }
  function sash(x,y){
    box(x,y,.048,1.24,1.81,.098,0x493b37);
    box(x,y+.984,.09,1.43,.167,.17,0xb29279);
    box(x,y-.972,.093,1.48,.142,.292,stone);
    face(x,y,.103,1.137,1.754,mat.art.office[Math.floor(y)%5]);
    for(const s of [-1,0,1]){
      box(x+s*.55,y,.132,.055,1.79,.073,cream);
      box(x,y+s*.859,.137,1.18,.059,.068,cream);
    }
    for(const s of [-1,1])box(x,y+s*.43,.118,1.13,.026,.036,cream);
  }
  function drain(x,h){
    post(x,h/2,.15,.066,h,iron);
    box(x,h-.174,.161,.265,.26,.29,lead);
    for(let y=.42;y<h;y+=2.34)box(x,y,.127,.172,.078,.237,iron);
  }
  for(const [i,{h,ring}] of artsReturns.entries()){
    const [[a,n],[b],[,s]]=ring,w=b-a;
    local((a+b)/2,n,pi,()=>{
      door(-w*.219,.046);
      sash(w*.209,1.97);
      for(const y of [5.11,8.115])for(const sign of [-1,1])sash(sign*w*.217,y);
      drain(w/2-.205,h);
      box(0,h-.129,.078,w+.12,.126,.252,lead);
      contact(0,.054,.05,w,.85);
    });
    // The narrow central block already has laboratory ribbon windows.
    if(i===0)continue;
    for(const sign of [-1,1])local(sign>0?b:a,(n+s)/2,sign*pi/2,()=>{
      for(const x of [-3.18,-.16,2.89])for(const y of [2.12,5.32,8.48])sash(x,y);
      box(0,h-.116,.11,s-n,.164,.256,lead);
      drain(-sign*4.67,h);
      contact(0,.053,.05,s-n,.74);
    });
  }
  local(-61.57,156.39,-pi/2,()=>door(0,3.24));
  local(-61.72,147.28,-pi/2,()=>door(0,.041));
  // Short clerestories facing the gap between the two projections.
  for(const u of [-40.12,-36.41]){
    const z=151.24,y=4.51;
    box(u,y,z+.06,3.06,1.34,.142,iron);
    for(let j=-1;j<=1;j++)face(u+j*.986,y,z+.142,.936,1.233,mat.art.lab[j+2]);
    box(u,y-.715,z+.128,3.22,.093,.246,steel);
  }
  for(const u of [-60.99,-43.08])local(u,157.53,0,()=>drain(0,6.09));
  finish('School of the Arts · service returns and rear joinery',182);

  stair(m);
  for(const [x,t] of [[-68.03,147.18],[-55.06,161.62],[-43.14,166.69],[-25.5,167.78],[-71.5,157.91]]){
    box(x,.052,t,.654,.012,.638,iron);
    box(x,.061,t,.577,.015,.561,lead);
    for(let j=-3;j<=3;j++)box(x+j*.072,.071,t,.039,.012,.456,iron);
  }
  for(const x of [-74.8,-65.7]){
    box(x,.051,146.38,.138,.019,26.68,lead);
    for(let j=0;j<22;j++)box(x,.064,133.57+j*1.21,.14,.014,.031,iron);
  }
  // Worn keep-clear hatching at the turn and beside the service equipment.
  for(const [x,t] of [[-64.06,131.82],[-63.83,144.88]]){
    const paint=0xc3a964;
    for(const s of [-1,1]){
      box(x,.048,t+s*1.32,2.71,.012,.076,paint);
      box(x+s*1.32,.048,t,.076,.012,2.57,paint);
      local(x,t,s*pi/4,()=>{
        for(let j=-1;j<=1;j++)box(0,.056,j*.936,j?1.815:3.68,.009,.064,paint);
      });
    }
  }
  // The service strip leaves a clear central lane beside Architecture.
  for(const [x,t,d] of [[-74.09,140.2,5.3],[-73.98,156.58,2.73],[-63.12,136.73,3.24]]){
    box(x,.96,t,1.22,1.85,d,0x878c89);
    box(x,1.94,t,1.34,.193,d+.148,0xb4b5ae);
    const n=Math.floor(d/.79);
    local(x,t,x< -70?pi/2:-pi/2,()=>{
      for(let j=0;j<n;j++)face(((j+.5)/n-.5)*d,1.02,.621,d/n-.067,1.51,mat.art.louvres);
    });
    obstacle(x,t,1.28,d,2.04);
  }
  for(let j=0;j<5;j++){
    const x=-74.12,t=147.58+j*1.374;
    box(x,.726,t,.979,1.04,1.18,j%2?0x405956:0x42454b);
    box(x,1.31,t,1.04,.143,1.256,j%3?0x262f33:0x3e5772);
    box(x+.502,.886,t,.028,.22,.375,cream);
    for(const s of [-1,1])post(x+.345,.134,t+s*.434,.079,.263,iron);
    obstacle(x,t,1.049,1.23,1.36);
  }
  finish('Oliver Lodge · access stair, drainage and service strip',124);
  planting(T,m,mat);
}

// Two flights, with a landing at the storey door and a short roof bridge.
function stair({box,rod,obstacle}){
  const low=149.82,high=155.67,rise=3.16;
  for(const i of [0,1]){
    const x=-62.43-1.354*i,y=.075+rise*i,z=i?high:low,d=(high-low)*(i?-1:1);
    for(let j=1;j<=18;j++){
      const t=(j-.5)/18;
      box(x,y+rise*j/18-.035,z+d*t,1.252,.091,.333,steel);
    }
    for(const s of [-1,1]){
      const u=x+s*.616;
      for(const h of [-.039,.614,1.114])rod(u,y+h,z,u,y+rise+h,z+d,h<0?.087:.034,lead);
      for(let j=0;j<=6;j++)rod(u,y+rise*j/6,z+d*j/6,u,y+rise*j/6+1.12,z+d*j/6,.031,iron);
    }
    const top=y+rise,t=z+d+Math.sign(d)*.775;
    box(-62.99,top-.084,t,2.94,.179,1.575,lead);
    for(const u of [-64.36,-61.81]){
      rod(u,.04,t+.62,u,top,t+.62,.069,lead);
      const outer=t+Math.sign(d)*.727;
      rod(u,top,outer,u,top+1.11,outer,.044,lead);
    }
    for(const h of [.59,1.09]){
      box(-62.99,top+h,t+Math.sign(d)*.727,2.86,.065,.068,steel);
      box(-64.39,top+h,t,.065,.064,1.521,steel);
    }
  }
  // Continue the top landing onto the roof with an opening in the rail.
  box(-61.55,6.28,149.04,.59,.153,1.56,lead);
  for(const [a,b] of [[143.68,148.26],[149.84,157.35]]){
    const count=Math.ceil((b-a)/1.59);
    for(let j=0;j<=count;j++){
      const t=a+(b-a)*j/count;
      rod(-61.44,6.1,t,-61.44,7.35,t,.033,iron);
    }
    for(const h of [6.82,7.34])rod(-61.44,h,a,-61.44,h,b,.036,lead);
  }
  obstacle(-63.09,153.49,2.73,7.42,6.42);
  obstacle(-63,149.04,2.94,1.56,7.43,6.06);
}

function planting(T,m,mat){
  const {box,solid,face,local,rod,profile,obstacle,finish}=m;
  const r=rng(4304),leaf=new T.IcosahedronGeometry(1,1);
  function bed(x,t,w,d){
    box(x,.154,t,w,.25,d,0x766b5c);
    box(x,.289,t,w-.141,.034,d-.128,0x524534);
    for(const s of [-1,1]){
      box(x+s*(w-.093)/2,.33,t,.104,.126,d,stone);
      box(x,.33,t+s*(d-.093)/2,w-.17,.126,.104,stone);
    }
    for(let j=0;j<Math.ceil(w*d*3);j++){
      const u=x+(r()-.5)*(w-.34),z=t+(r()-.5)*(d-.34);
      solid(leaf,u,.439,z,.224,.164+.212*r(),.34,j%2?0xabb876:0xc4ce8d,mat.shrub);
      local(u,z,r()*pi,()=>face(0,.581,0,.768,.693,mat.art.sprays[j%4]));
    }
    obstacle(x,t,w,d,.62);
  }
  function tree(x,t,h){
    const bark=0x5c4c40;
    rod(x,.22,t,x+.083,h*.76,t-.064,h*.019,bark);
    for(let j=0;j<16;j++){
      const a=j*2.4+.47*r(),reach=h*(.226-.009*j);
      const u=x+reach*Math.cos(a),v=t+reach*Math.sin(a),y=h*(.487+.028*j);
      const b=h*(.123+.072*r());
      rod(x+.036,y-h*.264,t,u,y,v,h*.0087,bark);
      solid(leaf,u,y,v,b,b*1.14,b*.961,j%3?0xced68c:0xa9c492,mat.shrub);
      local(u,v,a,()=>face(0,y,0,b*2.56,b*2.62,mat.art.sprays[j%4]));
    }
    obstacle(x,t,.32,.32,h*.76);
  }
  for(const [x,t,size,h] of [[-54.22,166.98,2.16,7.34],[-15.22,168.72,1.42,4.81]]){
    bed(x,t,size,size);tree(x,t,h);
  }
  // Barrel roof in the small pocket between the two buildings.
  local(-70.87,168.49,0,()=>{
    const edge=Array.from({length:13},(_,i)=>{
      const a=(i/12-.5)*2.32;
      return [1.042*Math.sin(a),1.879+.784*Math.cos(a)];
    });
    profile([...edge,...edge.slice().reverse().map(([x,y])=>[x,y-.067])],-3,6,0x77a8a3);
    for(const s of [-1,1]){
      bed(s*1.936,0,1.19,5.68);
      box(s*.953,2.16,0,.084,.106,6.08,lead);
    }
    for(const z of [-3,-1.5,0,1.5,3]){
      for(const s of [-1,1])rod(.954*s,.048,z,.954*s,2.23,z,.04,lead);
      for(let j=1;j<edge.length;j++){
        const [x,y]=edge[j-1],[u,v]=edge[j];
        rod(x,y,z,u,v,z,.028,steel);
      }
    }
    for(const z of [-3,0,3])for(const s of [-1,1])obstacle(s*.954,z,.094,.094,2.23);
    obstacle(0,0,1.98,6,2.69,2.15);
  });
  finish('School of the Arts · planted pockets and curved shelter',173);
}
