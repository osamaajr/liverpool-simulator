import {inside,rng} from '../geom.js';
import {southPeach,fromPeach} from './peach-plan.js';
import {carPark,mathsBays,mathsPits,island,backRow,bollard} from './maths-parking-plan.js';

const pi=Math.PI,ink=0x35393d,galv=0x8c9492,limestone=0xb6b1a3;
const yellow=0xe0b34e,white=0xe0dcc9;
const rect=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]];

// Between the Maths wings and the raised padel deck. All junctions share
// the Peach Street frame, including the flares made by gardenStreet().
export function mathsParking(T,m,mat,{patch:draw,run,grass}){
  // Use the rendered outlines for the player's feet. The pavement system
  // adds its own interpolated kerb rises on top of these flat surfaces.
  const levels=[];
  function patch(ring,y,material,tint){
    levels.push({rings:[ring],y});
    draw(ring,y,material,tint);
  }
  m.orient(southPeach);
  const {box,finish,walks}=m,{asphalt,flags}=mat;
  const edge=(points,h=.087,w=.095,col=limestone)=>{
    for(let i=1;i<points.length;i++)
      run(points[i-1],points[i],len=>box(0,h/2,0,len+.012,h,w,col));
  };
  const path=(points,side,width,tint)=>walks.add(points.map(p=>southPeach.xy(...p)),side,
    {width,road:.043,rise:.099,base:.049,taper:1.55,tint,surface:flags.map,fitTerrain:true});

  // Close the pale margins left by the map's round-ended service roads.
  patch([[-52.4,-55],[-39.2,-55],[-39.2,-78],[-17.34,-78],[-17.34,-57],
    [-5.67,-57],[-5.67,-47.53],[-36.94,-47.53],[-36.94,-37.34],[-52.4,-37.34]],.027,grass,0xd8e0b8);
  patch([[-52.23,-37.84],[-34,-37.84],[-34,-18.23],[-51.38,-18.47],[-51.55,-4.91],[-52.23,-4.91]],.028,grass,0xf5edcf);
  patch([[-37.16,-22.96],[-4.25,-22.96],[-4.25,-18.05],[-37.16,-18.31]],.029,grass,0xe4e5cc);
  // Narrow tree islands between flared driveways. The asphalt comes
  // exactly to the kerb on both sides, including the two splayed ends.
  patch([[-4.39,-38.32],[-3.27,-38.32],[-2.26,-37.14],[-2.26,-28.23],
    [-3.27,-27.05],[-4.39,-27.05]],.034,grass,0xdce5c1);
  patch([[-4.39,-47.64],[-2.25,-47.64],[-2.25,-43.98],[-3.27,-42.8],[-4.39,-42.8]],.040,grass,0xdce5c1);
  patch(carPark,.042,asphalt,0xe5e2df);
  patch(rect(-36.99,-4.38,-37.35,-27.75),.045,asphalt,0xd1cfce);
  patch([[-36.99,-47.66],[-4.39,-47.66],[-4.39,-42.82],[-25,-42.82],[-25,-41.68],[-36.99,-41.68]],.044,asphalt,0xd8d5ce);
  patch(rect(-52.96,-36.93,-47.61,-37.4),.041,flags,0xd1caba);
  patch(rect(-51.91,-39.4,-47.53,-44.81),.044,asphalt,0xd0cecc);
  // A pair of parallel spaces on the paved spur and a flush threshold
  // to the folding post. Leave room on either side for wheelchairs.
  for(const x of [-51.86,-45.66,-39.46])box(x,.054,-46.19,.067,.011,2.61,white);
  box(-45.66,.054,-44.89,12.45,.011,.067,white);
  box(-37.23,.051,-40.6,.37,.012,5.45,galv);
  for(let i=0;i<39;i++)box(-37.23,.059,-43.22+i*.138,.302,.008,.073,ink);

  // The short return from the maths gate bends round the western face
  // of the projecting single-storey wing, ending at its recessed doors.
  patch([[-55.1,-52.18],[-37.08,-52.36],[-31.72,-66.41],[-30.46,-66.35],
    [-30.46,-63.76],[-35.56,-50.21],[-55.1,-49.97]],.045,flags,0xe2dbcb);
  edge([[-51.1,-52.18],[-37.08,-52.36],[-31.72,-66.41],[-30.55,-66.35]],.069);
  // Continue the first dropped end into the route to the garden door.
  patch([[-37.28,-50.43],[-35.4,-50.61],[-35.4,-49.2],[-37.04,-49.2],
    [-37.04,-47.53],[-38.03,-47.53],[-38.03,-48.19]],.046,flags,0xe2dbcb);
  edge([[-30.56,-63.76],[-35.4,-50.62],[-35.4,-49.2]],.069);
  edge([[-38.03,-47.53],[-38.03,-48.19],[-37.36,-50.18],[-51.1,-50.02]],.069);
  // The through route on University Place follows the gym's east edge.
  patch([[-54.18,-52.15],[-51.88,-52.15],[-52.15,-22.49],[-52.64,-1.64],[-54.84,-1.64],[-54.37,-22.49]],.048,asphalt,0xe5e0db);
  patch(rect(-63.24,-52.01,-50.04,-31.65),.021,flags,0xe2dbd2);
  patch(rect(-55.15,-37.26,-42.01,-39.76),.047,flags,0xe8e4db);
  edge([[-51.88,-50.04],[-51.95,-47.61]],.066);
  edge([[-52.01,-37.42],[-52.15,-23.49]],.066);
  edge([[-52.19,-21.36],[-52.6,-2.41]],.066);
  patch(rect(-52.31,-48.74,-23.45,-21.39),.052,asphalt,0xe2dfda);
  edge([[-52.18,-23.45],[-48.74,-23.45],[-48.74,-21.39],[-52.18,-21.39]],.069);
  // On the opposite side of Peach Street keep the lab loading returns
  // flush. Raise only the intact sections between their dropped ends.
  for(const [a,b] of [[-49,-45.45],[-35.5,-22.75],[-12.69,-2.22]])
    path([[2.34,a],[2.34,b]],-1,2.66,0xebe7df);
  path([[-37.04,-47.65],[-5.53,-47.65]],-1,1.55,0xe5e1d9);
  path([[-37.08,-37.54],[-37.08,-23.12]],1,1.22,0xe0dcd3);
  path([[-36.52,-22.56],[-10.96,-22.56]],1,2.11,0xe1ded7);
  // Maintenance strip at the base of the raised courts. Its narrow end
  // runs into the grass verge just before the street trees.
  patch([[-38.3,-20.46],[-10.96,-20.46],[-10.32,-18.09],[-38.3,-18.28]],.049,flags,0xd4cec3);
  // Close the return at the lawn corner on both sides of the dropped end.
  patch([[-37.1,-23.13],[-36.51,-22.58],[-36.51,-20.43],[-38.32,-20.43],
    [-38.32,-23.13]],.048,flags,0xe1ded7);
  edge([[-38.3,-23.12],[-38.3,-18.28]],.098);
  edge([[-10.96,-20.46],[-10.32,-18.09]],.098);
  edge([[-4.35,-42.83],[-4.35,-47.65],[-5.53,-47.65]],.151,.161);
  edge([[-4.34,-38.32],[-4.34,-27.05]],.153,.17);
  edge([[-10.96,-22.57],[-4.34,-22.57]],.128,.15);
  edge([[-36.52,-22.56],[-37.08,-23.12]],.063,.13);
  // Foot of each return flares flush with the two existing street cuts.
  for(const z of [-42.8,-38.32,-27.05,-22.57]){
    const dz=z===-42.8||z===-27.05?-1:1;
    edge([[-4.34,z],[-3.27,z],[-2.26,z+dz*1.18]],.076,.147);
  }
  finish('Peach Street · Maths approaches and dropped kerbs',189);
  markings(T,m,mat,run);
  serviceYard(T,m,mat,patch,edge);
  planting(T,m,mat,draw);
  levels.sort((a,b)=>b.y-a.y);
  return (x,z)=>{
    if(x<89||x>157||z<141||z>224)return 0;
    const [u,v]=fromPeach(x,z);
    for(const level of levels)if(inside(level.rings,u,v))return level.y;
    return 0;
  };
}

function markings(T,m,mat,run){
  const {box,local,post,rod,obstacle,finish,solid}=m;
  function stripe(a,b,w=.067,col=white){
    run(a,b,len=>box(0,.057,0,len,.01,w,col));
  }
  const {left,right,mid,depth}=island;
  stripe([left,mid],[right,mid]);
  for(const b of mathsBays){
    if(b.accessible)continue;
    const x=b.x-b.w/2;
    stripe([x,b.z-2.4],[x,b.z+2.4]);
    box(x+.154,.056,b.z+(b.z<mid&&b.z> -40?-2.36:2.36),.299,.009,.069,white);
  }
  stripe([right,mid-depth],[right,mid+depth]);
  const {z,start,accessEnd,end}=backRow;
  stripe([end,z],[end,z+4.8]);
  // Diagonal exclusion zones, with the transfer strip continued across
  // the foot of the wider bays. Leave the north path clear of paint.
  function hatch(x,z,w,d){
    const p=[[x,z],[x+w,z],[x+w,z+d],[x,z+d],[x,z]];
    for(let j=1;j<p.length;j++)stripe(p[j-1],p[j],.077,yellow);
    for(let t=.6;t<w+d-.1;t+=.69){
      const a=Math.max(0,t-d),b=Math.min(t,w);
      stripe([x+a,z+t-a],[x+b,z+t-b],.069,yellow);
    }
  }
  for(let i=0;i<4;i++)hatch(start+3.6*i,z,1.2,4.8);
  hatch(start,z+4.8,accessEnd-start,1.16);
  for(const b of mathsBays)if(b.accessible)local(b.x,b.z,0,()=>{
    const tick=(a,b,c,d)=>stripe([a,b],[c,d],.105,yellow);
    post(-.22,.059,-.76,.146,.012,yellow);
    tick(-.22,-.56,-.11,.07);tick(-.19,-.28,.29,-.28);
    tick(-.14,.07,.36,.07);tick(.36,.04,.6,.53);tick(.59,.52,.79,.42);
    for(let i=0;i<15;i++){
      const p=j=>[-.15+.49*Math.cos(.28+j*.273),.34+.49*Math.sin(.28+j*.273)];
      tick(...p(i),...p(i+1));
    }
  });
  const flat=new T.PlaneGeometry().rotateX(-pi/2);
  for(const [x,v] of [[-34.7,-24.9],[-6.15,-26.74],[-11.31,-40.51],[-42.32,-39.69]]){
    box(x,.052,v,.7,.011,.64,ink);
    solid(flat,x,.061,v,.659,1,.608,0xbbb9b1,mat.decals,mat.art.drain);
  }
  local(...bollard,0,()=>{
    box(0,.084,0,.29,.079,.274,ink);
    box(0,.49,0,.113,.81,.113,galv);
    for(const y of [.64,.81])box(0,y,0,.119,.059,.119,0xb3392b);
    box(0,.913,0,.125,.044,.125,ink);
    rod(-.094,.16,0,.094,.16,0,.041,ink);
    obstacle(0,0,.15,.15,.94);
  });
  // Paired lanterns centred on the seam, clear of bay doors.
  for(const [x,v] of [[left+(right-left)*6/island.count,mid],[-23.22,-49.82]]){
    post(x,3.82,v,.077,7.56,0x596166);
    post(x,.58,v,.135,1.13,ink);
    obstacle(x,v,.26,.26,7.8);
    for(const s of [-1,1]){
      rod(x,7.21,v,x+.55*s,7.54,v,.042,galv);
      box(x+.63*s,7.56,v,.45,.14,.37,ink);
      box(x+.63*s,7.48,v,.39,.038,.31,0xfff7d6);
    }
  }
  finish('Mathematics car park · markings, bollard and lighting',157);
}

// Small fenced plant compound below the blank brick gable. Keep the
// corridor past the west side of the tower open to the courtyard.
function serviceYard(T,m,mat,patch,edge){
  const {box,local,rod,obstacle,finish}=m;
  patch(rect(-18.12,-5.48,-57.05,-48.85),.039,mat.flags,0xe5ded3);
  patch(rect(-17.42,-6.34,-55.44,-49.62),.049,mat.chip,0xb1b9a3);
  edge([[-17.42,-55.44],[-17.42,-49.62],[-6.34,-49.62],[-6.34,-55.44]],.163,.15);
  function fence(w){
    const n=Math.ceil(w/1.86);
    for(let j=0;j<=n;j++)box(w*j/n,.99,0,.069,1.89,.069,ink);
    for(const h of [.23,1.69])box(w/2,h,0,w,.047,.041,ink);
    for(let i=0;i<n*12;i++)box((i+.5)*w/(n*12),1,0,.024,1.73,.034,0x3c4948);
    obstacle(w/2,0,w,.074,1.87);
  }
  local(-17.42,-49.62,0,()=>fence(11.08));
  for(const x of [-17.42,-6.34])local(x,-49.62,pi/2,()=>fence(7.24));
  for(const s of [0,1])rod(-9.1+s*1.34,.23,-49.57,-7.76+s*1.34,1.69,-49.57,.027,galv);
  local(-12.77,-51.58,0,()=>{
    box(0,1.29,0,8.08,2.46,2.86,0x51776c);
    box(0,2.57,0,8.31,.134,3.02,0x7aafa0);
    for(let j=-9;j<=9;j++)box(j*.428,2.65,0,.041,.044,3,0x689283);
    for(const y of [.19,2.41])box(0,y,1.44,8.11,.127,.12,0x315953);
    for(let i=-2;i<=2;i++){
      const x=i*1.56;
      box(x,1.32,1.44,1.48,1.98,.07,0x365e57);
      for(let j=0;j<17;j++)box(x,.51+j*.099,1.51,1.36,.049,.096,0x688a7a);
    }
    obstacle(0,0,8.12,2.87,2.64);
  });
  box(-7.51,.72,-53.19,1.38,1.36,1.33,0x9d4640);
  box(-7.51,1.43,-53.19,1.5,.1,1.43,0x7e3934);
  obstacle(-7.51,-53.19,1.38,1.33,1.51);
  // Drainage and a clipped bed at the corner with Peach Street.
  patch(rect(-5.59,-3.47,-54.28,-49.24),.05,mat.chip,0xb1a087);
  edge([[-5.59,-54.28],[-3.47,-54.28],[-3.47,-49.24],[-5.59,-49.24],[-5.59,-54.28]],.143,.129);
  finish('Mathematics · fenced equipment yard',146);
}

function planting(T,m,mat,patch){
  const {solid,obstacle,box,local,finish}=m;
  const random=rng(264339741),leaf=new T.IcosahedronGeometry(1,0);
  const pit=new T.CircleGeometry(1,20).rotateX(-pi/2);
  for(const [x,z,w] of mathsPits){
    const r=Math.min(w*.81,.98);
    solid(pit,x,.052,z,r,1,r*.93,0x997965,mat.chip);
    for(let j=0;j<12;j++){
      const a=j*2.4,d=r*(.59+.27*random());
      solid(leaf,x+d*Math.sin(a),.116,z+d*Math.cos(a),.21,.1+random()*.177,.21,0x738837,mat.shrub);
    }
  }
  // Clipped hedge along the two sides of the lawn; the gap on the
  // University Place side gives access to the inspection pad.
  function hedge(x,z,angle,w,h){
    local(x,z,angle,()=>{
      patch(rect(0,w,-.71,.71),.051,mat.chip,0xa2896e);
      box(w/2,h*.54,0,w,h*.89,1.13,0x425128,mat.shrub);
      const n=Math.ceil(w/.47);
      for(let i=0;i<n;i++)for(const s of [-1,1]){
        const shade=[0x566526,0x63752e,0x545d26,0x667435,0x727837][Math.floor(random()*5)];
        solid(leaf,(i+.5)*w/n,h*.59,s*.39,.529,h*(.51+.1*random()),.39+random()*.11,shade,mat.shrub);
      }
      obstacle(w/2,0,w,1.38,h*1.14);
    });
  }
  hedge(-50.65,-36.57,0,11.67,1.38);
  hedge(-38.97,-36.64,-pi/2,17.32,1.41);
  hedge(-50.68,-36.56,-pi/2,5.16,1.22);
  hedge(-4.55,-53.73,-pi/2,3.98,.77);
  // The small, separate utility access on the west isn't a crossing.
  patch(rect(-49.14,-46.5,-23.69,-21.28),.055,mat.flags,0xd6ccc0);
  for(const x of [-48.31,-47.29]){
    box(x,.089,-22.48,.91,.071,1.61,galv);
    box(x,.124,-22.48,.85,.023,1.56,0x5e6060);
    for(let j=0;j<11;j++)box(x,.14,-23.17+j*.138,.79,.013,.075,0x767c79);
  }
  for(const [x,z] of [[-44.31,-24.4],[-41.53,-24.4],[-47.11,-28.71]]){
    box(x,.061,z,.62,.06,.68,limestone);box(x,.099,z,.52,.019,.58,galv);
  }
  finish('University Place · lawn, tree pits and clipped hedge',175);
}
