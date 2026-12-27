import {exterior,line} from './exterior.js';
import {rathboneArt} from './eleanor-art.js';
import {roofLevel} from './rathbone-plan.js';
import {rathbonePlant,roxbyPlant,roofFelt} from './rathbone-roofs.js';
import {crossingArt} from './crossing-art.js';
import {entrance as entryFrame} from './myrtle-gate-plan.js';

const H=roofLevel+.34,ink=0x282b31,graphite=0x6e7786,anodisedGold=0xc8a460,steel=0x9b9d98;
const name='Eleanor Rathbone Building';

export function rathbone(T,data,buildings){
  const rec=buildings.records.find(b=>b.id==='r1282618');
  const mat=rathboneArt(T),m=exterior(T,buildings,mat),{local,box,face,overhang,contact,rod}=m;
  const {rings}=rec,[ex,ez]=entryFrame.xy(0,0);
  const {flags}=crossingArt(T);
  const shape=r=>r.map(([x,z])=>new T.Vector2(x,-z));
  const roof=new T.Shape(shape(rings[0]));
  for(const court of rings.slice(1)){
    roof.holes.push(new T.Path(shape(court)));
    const floor=new T.ShapeGeometry(new T.Shape(shape(court))).rotateX(-Math.PI/2);
    m.solid(floor,0,.051,0,1,1,1,0xe5cfaa,flags);
  }
  m.solid(new T.ShapeGeometry(roof).rotateX(-Math.PI/2),0,roofLevel,0,1,1,1,0xdddada,roofFelt(T,mat));
  // North wall runs east to west in the street-facing coordinate system.
  // Keep the doorway on the surveyed entrance node, not the wall centre.
  for(const [k,ring] of rings.entries())for(const [i,p] of ring.entries()){
    const q=ring[(i+1)%ring.length],frame=line(q,p);
    const main=!k&&i===1;
    const door=main?Math.hypot(q[0]-ex,q[1]-ez):null;
    local(...q,frame.angle,()=>wall(frame.len,door,k!==0,i));
  }

  function wall(L,door,court,side){
    const south=!court&&side===3;
    const n=Math.round(L/6),module=L/n;
    const cols=Array.from({length:n+1},(_,i)=>i*module);
    if(door!==null){
      const delta=door-6.5*module;
      for(let j=1;j<n;j++)cols[j]+=delta*Math.min(j/6,(n-j)/5);
    }
    // Three courses of windows. Facing brick stands proud of the
    // recessed gold anodised aluminium windows, with a narrow lip over each opening.
    box(L/2,5.1,-.39,L,11.04,.2,ink);
    for(const [a,b] of [[-.42,.07],[3.01,4.65],[6.1,7.77],[9.22,H]]){
      box(L/2,(a+b)/2,-.128,L,b-a,.27,graphite,mat.brick);
      if(a>0)box(L/2,a+.019,.017,L,.039,.076,0x312d32);
    }
    for(const y of [3.51,6.69])box(L/2,y,.024,L,.052,.079,0x65595a);
    for(const x of cols){
      box(x,5.28,-.1,.396,11.17,.453,0x636b79,mat.brick);
    }
    for(let j=0;j<n;j++){
      const x=(cols[j]+cols[j+1])/2,w=cols[j+1]-cols[j]-.365;
      for(const [floor,y,h] of [[0,1.54,2.94],[1,5.37,1.45],[2,8.5,1.45]]){
        if(door!==null&&floor===0&&j===6){
          local(x,0,0,()=>entrance(m,mat,w));
          continue;
        }
        // The Myrtle elevation has high-level ribbon lights. Only the
        // entrance and its two sidelights reach down to pavement level.
        if(south&&!floor){
          if(j===5)local(x,0,0,()=>myrtleEntrance(m,mat,w));
          else{
            box(x,1.102,-.128,w,2.078,.27,graphite,mat.brick);
            box(x,2.55,-.126,w,.92,.121,anodisedGold);
            for(let s=0;s<4;s++){
              const u=x+(s-1.5)*w/4;
              face(u,2.55,-.058,w/4-.073,.812,mat.art[(s+j)%4]);
            }
            box(x,2.11,-.009,w,.063,.177,anodisedGold);
            overhang(x,3,-.047,w,.22);
          }
          continue;
        }
        const low=y-h/2,shade=court?0xbca47d:anodisedGold;
        box(x,y,-.13,w,h,.113,shade);
        for(let s=0;s<4;s++){
          const u=x+(s-1.5)*w/4;
          const type=(j*13+floor*7+s*s+side*3)%5;
          face(u,y,-.069,w/4-.076,h-.102,mat.art[floor?type:5+type%3],court?0xb8b8b9:0xffffff);
          if(!floor)box(u,2.354,-.026,w/4,.091,.104,shade);
          if(s)box(u-w/8,y,-.036,.092,h,.102,shade);
        }
        box(x,low+.009,-.012,w,.054,.185,shade);
        if(!court)overhang(x,y+h/2-.02,-.055,w,.317);
      }
      if(!court&&door!==null&&j%2===1)light(m,x);
    }
    box(L/2,H-.023,-.108,L+.162,.079,.394,0x797874);
    if(!court){
      contact(L/2,.067,-.02,L,.472);
      // The low tubular edge guard is visible against the sky.
      for(let j=0;j<=n*2;j++)box(j*module/2,H+.235,-.46,.036,1.18,.036,steel);
      for(const y of [H+.28,H+.698])box(L/2,y,-.46,L,.033,.033,steel);
      if(door!==null)for(const j of [2,6,10]){
        const x=j*module;
        rod(x,H-.205,-.48,x,H+.65,-.182,.04,steel);
        box(x,H+.68,-.153,.41,.266,.19,ink);
        box(x,H+.68,-.049,.351,.222,.032,0xe4e4d8);
      }
    }
  }
  const basis=line(rings[0][1],rings[0][2]);
  m.finish(name,345);
  local(...basis.xy(0,0),basis.angle,()=>rathbonePlant(m,roofLevel));
  m.finish(name+' · roof plant',250);
  roxbyPlant(m,buildings);
  return m.root;
}

function light({box},x){
  box(x,3.219,.172,.291,.265,.218,ink);
  box(x,3.208,.251,.248,.208,.109,0xf5efcb);
}

function entrance(m,{art},w){
  const {box,face,post,glass,rod,local,obstacle,contact,overhang}=m;
  const frame=0x404149,verdigris=0x459893;
  // Vestibule and projected centre pair. The two sidelights sit behind
  // the post line. A separate right-hand leaf has its own activation pad.
  box(0,1.517,-.218,w,3.055,.153,0x292b2e);
  for(const side of [-1,1]){
    box(side*(w/2-.045),1.52,-.025,.081,2.976,.19,ink);
    box(side*1.464,1.244,.185,.18,2.495,.677,frame);
    box(side*2.1,2.303,.01,w/2-1.42,.093,.119,frame);
    glass(side*2.086,1.533,.067,w/2-1.48,2.922,0xb6bebf);
    box(side*2.095,1.01,.093,w/2-1.403,.184,.103,frame);
    face(side*2.215,1.58,.083,.214,.297,art.notice);
    box(side*.755,2.959,.25,.287,.255,.45,ink);
    light(m,side*(w/2+.195));
    box(side*1.675,2.928,.141,.251,.114,.289,ink);
    for(let i=0;i<4;i++)box(side*(.855+i*.42),1.493,-.107,.052,2.905,.043,0x605744);
  }
  box(0,1.374,-.121,2.62,2.61,.037,0x756254);
  for(const x of [-1.19,-.596,.596,1.19])box(x,1.253,-.069,.064,2.47,.056,0x554841);
  box(0,2.153,-.031,1.382,.039,.106,0xede1c8);
  for(let i=0;i<5;i++)box((i-2)*.692,1.195,.417,.097,2.39,.123,frame);
  for(let i=0;i<4;i++)glass((i-1.5)*.692,1.2,.449,.605,2.227,0x9caeb1);
  for(const y of [.127,1.018,2.235])box(0,y,.436,2.825,.153,.146,frame);
  for(const x of [-.092,.092])box(x,1.281,.521,.03,.37,.088,steel);
  box(1.74,1.227,.138,.105,.162,.112,ink);
  box(1.74,1.267,.202,.074,.02,.012,0xe78574);
  box(-1.482,1.299,.551,.085,.085,.033,steel);
  face(1.473,1.745,.536,.286,.278,art.access);
  // Lettering is individually masked, letting the brick joints show between letters.
  for(const [x,y,z,c] of [[.017,3.368,.064,0x1d1921],[0,3.398,.079,0xfffdf6]])
    face(x,y,z,w-.175,.44,art.name,c);
  box(0,2.522,.83,3.329,.48,1.755,verdigris);
  box(0,2.279,.831,3.337,.056,1.769,0x294d4c);
  box(0,2.524,1.71,.014,.478,.015,0x305f5e);
  for(const x of [-.932,.932])post(x,2.241,1.266,.11,.027,0xffefcb);
  overhang(0,2.26,.528,2.842,.84);
  box(0,.065,.98,3.29,.036,1.28,0x514d49);
  contact(0,.086,.488,3.05,1.657);
  obstacle(0,.204,3.13,.6,2.28);
  obstacle(0,.866,3.321,1.731,2.77,2.243);
  // Access rail, tactile control and hooded green bin to the right.
  for(const z of [.44,1.856])post(3.51,.54,z,.029,1.049,steel);
  rod(3.51,1.066,.44,3.51,1.066,1.856,.032,steel);
  box(3.51,.908,1.85,.29,.322,.071,ink);
  face(3.51,.911,1.891,.262,.291,art.access);
  obstacle(3.51,1.143,.12,1.49,1.088);
  box(4.011,.395,1.133,.575,.712,.502,0x21433a);
  box(4.011,.693,1.133,.628,.157,.561,0x19352e);
  box(4.011,.762,1.133,.379,.032,.306,0x141a19);
  obstacle(4.011,1.133,.61,.541,.783);
  local(5.58,2.635,-.297,()=>{
    for(const x of [-.438,.438])post(x,1.037,0,.036,2.074,steel);
    box(0,1.585,0,.822,1.054,.09,0x203452);
    face(0,1.588,.053,.807,1.036,art.directory);
    obstacle(0,0,.962,.108,2.099);
  });
}

// September 2026, looking north from 14 Myrtle Street.
function myrtleEntrance(m,{art},width){
  const {box,glass,face,contact,overhang}=m;
  box(0,1.53,-.23,width,3,.133,0x233230);
  for(const s of [-1,1]){
    const x=s*(width/4+.69);
    face(x,1.55,-.15,width/2-1.43,2.88,art[1]);
    glass(x,1.54,.011,width/2-1.44,2.9,0x749595);
    box(x,1.21,.032,width/2-1.42,.71,.026,0xbecccb);
    for(const y of [.13,2.29,2.962])box(x,y,.055,width/2-1.4,.085,.11,ink);
    for(const x of [s*(width/2-.04),s*1.385])box(x,1.53,.039,.1,2.99,.17,ink);
    // The inner set of doors sits behind the outer pair.
    face(s*.67,1.13,-.145,1.307,2.21,art[0]);
    box(s*.67,1.87,-.107,1.31,.147,.036,0xb3bea9);
    box(s*.78,1,-.092,.061,2.1,.09,ink);
    glass(s*.669,1.19,.039,1.269,2.19,0x839899);
    box(s*.67,.461,.054,1.269,.766,.028,0x7b8c8e);
    box(s*.67,.092,.069,1.37,.067,.077,ink);
    box(s*.67,1.085,.063,1.28,.04,.016,0xb5c3bf);
    box(s*.099,1.216,.102,.03,.401,.066,steel);
  }
  box(0,1.177,.061,.079,2.276,.096,ink);
  box(0,2.36,.107,2.82,.146,.25,ink);
  box(0,2.692,.21,2.994,.558,.547,0xd6c193);
  box(0,2.413,.24,3,.043,.543,0x564939);
  box(0,2.331,.208,.297,.086,.115,0x101a1e);
  box(-3.358,1.631,.071,.593,.715,.146,ink);
  face(-3.358,1.635,.146,.575,.699,art.directory);
  box(-1.615,1.159,.081,.115,.212,.114,ink);
  box(-1.615,1.209,.141,.059,.027,.021,0x8cc883);
  box(0,.065,.54,2.98,.035,.975,0x353942);
  overhang(0,2.32,.087,2.78,.49);
  contact(0,.088,.02,3,1.18);
}
