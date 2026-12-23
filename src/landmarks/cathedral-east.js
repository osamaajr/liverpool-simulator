// Mount Pleasant side of the cathedral. Use the actual aisle endpoint
// to cut a recess out of the podium, preserving the continuous deck above.
import {line} from './exterior.js';
import {rng} from '../geom.js';

const iron=0x2c3032,steel=0xa9abaa,sand=0xb7b1a4;
const left=-3.54,right=6.27,depth=7.85,soffit=3.03;
export const stairFoot=[-56.4,211.14],turn=[-62.88,222.6],head=[-69.51,220.79];
const lower=line(stairFoot,turn),upper=line(turn,head);

export function garagePlan(ring){
  const wall=line(ring[23],ring[22]);
  const centre=line(ring[23],[-82.34,241.26]).len;
  const at=(x,z)=>wall.xy(centre+x,z);
  const cut=[at(right,0),at(right,-depth),at(left,-depth),at(left,0)];
  return {wall,centre,cut,recess:[...ring.slice(0,23),...cut,...ring.slice(23)]};
}

// Historic England 1070607 describes exposed grey aggregate under
// chamfered concrete coping. Draw the flecks once and tile in metres.
function aggregate(T,mat){
  const g=mat.canvas(512,512),r=rng(1967);
  const pixels=g.createImageData(512,512);
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    const fleck=Math.pow(r(),4)*110-r()*52;
    const value=172+fleck+5*Math.cos(x*Math.PI/32)+3*Math.sin((x+y)*Math.PI/64);
    pixels.data.set([value+5,value,value-7,255],4*(512*y+x));
  }
  g.putImageData(pixels,0,0);
  for(let k=0;k<90;k++){
    const x=r()*512,w=1+24*r();
    g.fillStyle='rgba(44,39,35,'+r()*.052+')';g.fillRect(x,0,w,512);
  }
  // Long, shallow exposed aggregate courses, including stained joints.
  for(let y=0;y<512;y+=64){
    g.fillStyle='#352d2266';g.fillRect(0,y,512,2);
    g.fillStyle='#fff8dc55';g.fillRect(0,y+2,512,1);
    for(let i=0;i<10;i++){
      const x=r()*512;
      g.fillStyle='#28302a1d';g.fillRect(x,y+3,4+r()*9,r()*24);
    }
  }
  const material=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true});
  material.userData.tileSize=[4,4];
  return material;
}

export function eastPodium(T,m,mat,stairs,ring,plan,level){
  const stone=aggregate(T,mat);
  mat.aggregate=stone;
  const {box,orient,local,slab,obstacle,overhang}=m;
  slab(plan.cut,level,level-soffit,0x878582);
  // +x runs north on each panel, +z faces outwards. The eastern wall
  // steps twice in plan before meeting the older granite crypt.
  for(let j=18;j<=22;j++){
    const f=line(ring[j+1],ring[j]),garage=j===22;
    orient(f);
    function panels(x0,x1,bottom){
      const n=Math.max(1,Math.round((x1-x0)/2.04)),width=(x1-x0)/n;
      box((x0+x1)/2,(level+bottom)/2,.034,x1-x0,level-bottom,.084,0x605e59);
      for(let i=0;i<n;i++){
        const x=x0+(i+.5)*width;
        for(const [y,h,tint] of [[bottom,4.89,0xaaa9a2],[4.91,level,0xbebbb4]]){
          box(x,(h+y)/2,.117,width-.019,h-y,.163,tint,stone);
        }
      }
      if(!bottom){
        box((x0+x1)/2,.21,.14,x1-x0,.42,.216,0x777572,stone);
        overhang((x0+x1)/2,.7,.203,x1-x0,.56);
        obstacle((x0+x1)/2,.12,x1-x0,.24,level);
      }
    }
    if(garage){
      const a=plan.centre+left,b=plan.centre+right;
      panels(0,a,0);panels(a,b,soffit);panels(b,f.len,0);
      local(plan.centre,0,0,()=>garageEntrance(T,m,mat,level));
    }else panels(0,f.len,0);
    if(j===20)sideDoor(m,mat,line(ring[21],[-64.98,208.43]).len);
    box(f.len/2,4.905,.141,f.len+.04,.128,.244,0x797874);
    overhang(f.len/2,4.839,.203,f.len,.31);
    box(f.len/2,level-.094,.143,f.len+.058,.182,.308,sand);
    overhang(f.len/2,level-.19,.203,f.len,.63);
  }
  eastStairs(m,mat,stairs,level,stone);
}

function garageEntrance(T,m,mat,level){
  const {box,solid,rod,obstacle,overhang}=m;
  const divider=3.45,walk=(divider+right)/2,traffic=(divider+left)/2;
  const width=right-left,centre=(right+left)/2;
  obstacle(centre,-depth/2,width,depth,level,soffit);
  // Daylight falls away quickly inside the deep rectangular opening.
  // Close the unmodelled car park beyond the first structural bay.
  box(centre,soffit/2,-depth+.036,width,soffit,.084,0x121417);
  box(centre,soffit-.06,-depth/2,width,.127,depth,0x222426);
  const shades=[0x85837f,0x605f5f,0x4b4b4d,0x38393b,0x313236,0x272a2d,0x1b1e21,0x15181c];
  for(const [j,tint] of shades.entries()){
    const z=-(j+.5)*depth/8;
    box(centre,.026,z,width,.051,depth/8+.003,tint);
    for(const x of [left,right])box(x,1.52,z,.09,3.04,depth/8+.006,tint);
  }
  box(traffic,.028,.19,divider-left,.052,.4,0x58595c);
  for(const z of [-1.43,-4.57,-7.32]){
    box(traffic,2.783,z,divider-left,.35,.34,0x38383a);
    for(const s of [-1,1]){
      box(traffic+s*3.19,1.36,z,.34,2.72,.41,0x424344);
      box(traffic+s*1.58,2.59,z,1.171,.063,.131,0x636263);
      for(const t of [-1,1])rod(traffic+s*1.58-.537,2.55,z+t*.036,
        traffic+s*1.58+.537,2.55,z+t*.036,.022,0xfbf5d8);
      obstacle(traffic+s*3.19,z,.34,.41,2.75);
    }
  }
  for(let i=0;i<4;i++)box(traffic,.058,-.72-1.79*i,.104,.012,1.06,0xaaa9a3);
  for(const x of [left,divider,right]){
    box(x,1.56,-.36,.47,3.12,1.25,sand,mat.granite);
    box(x,.223,-.34,.53,.446,1.29,0x6b6966);
    obstacle(x,-.34,.48,1.28,3.12);
  }
  // Inset pedestrian lobby, separated from the two traffic lanes.
  box(walk,.079,-.47,right-divider,.158,1.92,0xaaa8a2);
  box(walk,1.53,-1.43,right-divider,3.06,.123,0x171d21);
  for(const side of [-1,1]){
    const x=walk+side*.557;
    m.glass(x,1.272,-1.359,1.038,2.139,0x586267);
    box(x,2.638,-1.357,1.036,.552,.02,0x30393f);
    rod(walk+.094*side,.972,-1.265,walk+.094*side,1.554,-1.265,.025,steel);
  }
  for(const x of [walk-1.115,walk,walk+1.115])box(x,1.545,-1.34,.062,2.82,.089,iron);
  for(const y of [.213,1.096,2.34])box(walk,y,-1.338,2.28,.065,.071,iron);
  obstacle(walk,-1.43,right-divider,.14,soffit);
  // The sign is fixed to the lintel, slightly proud of the stone.
  box(centre,3.477,-.13,width+.758,.981,1.23,0xe5dfd0,mat.granite);
  box(centre,4.007,.235,width+.862,.115,.676,0xa8a497);
  overhang(centre,3.99,.492,width+.75,.39);
  const panel=mat.canvas(1024,192);
  panel.fillStyle='#28595d';panel.fillRect(0,0,1024,192);
  panel.fillStyle='#fffdf8';panel.textBaseline='middle';panel.font='58px Arial';
  panel.fillText('Metropolitan Cathedral',175,57,655);
  panel.font='bold 57px Arial';panel.fillText('Pay & Display Car Park',175,137,655);
  panel.strokeStyle='#fffdf8';panel.lineWidth=5;
  for(let i=-3;i<=3;i++){
    panel.beginPath();panel.moveTo(89+i*19,152);panel.lineTo(89+i*6,71);
    panel.lineTo(89+i*6,28+Math.abs(i)*4);panel.stroke();
  }
  panel.fillRect(62,67,54,5);panel.fillRect(22,150,136,6);
  panel.lineWidth=18;panel.beginPath();panel.moveTo(926,39);panel.lineTo(926,145);
  panel.moveTo(878,96);panel.lineTo(926,145);panel.lineTo(974,96);panel.stroke();
  const sign=new T.MeshLambertMaterial({map:mat.texture(panel),vertexColors:true});
  box(centre,3.459,.534,3.68,.708,.102,0x263543);
  solid(new T.PlaneGeometry(),centre,3.459,.59,3.651,.686,1,0xffffff,sign,m.full);
  const bell=new T.CylinderGeometry(1,1,1,16).rotateX(Math.PI/2);
  solid(bell,right+.71,2.604,.25,.184,.184,.1,0x34383b);
  solid(bell,right+.71,2.604,.323,.148,.148,.105,0xaa2824);
  for(const x of [9.67,15.31]){
    box(x,2.314,.271,3.66,1.037,.166,0xc3c3bc);
    box(x,2.319,.36,3.482,.896,.046,0x222b31);
    for(const i of [-1,0,1]){
      m.glass(x+1.144*i,2.325,.389,1.098,.821,0x566168);
      box(x+1.144*i-.559,2.324,.406,.043,.883,.046,steel);
    }
    box(x,1.773,.367,3.794,.124,.494,sand);
    overhang(x,1.701,.207,3.748,.392);
  }
}

function sideDoor(m,mat,x){
  const {box,glass,overhang,obstacle}=m;
  const white=0xe3e1d8;
  box(x,1.913,.232,3.66,2.836,.233,white);
  for(let i=-2;i<=2;i++){
    const u=x+i*.681;
    box(u,1.764,.371,.643,2.384,.077,0x2a3438);
    glass(u,1.905,.418,.596,1.979,0x829096);
    box(u,.733,.427,.632,.342,.041,white);
    box(u,1.607,.428,.648,.069,.038,white);
    box(u,3.102,.353,.628,.239,.07,0x546063);
  }
  box(x,3.422,.587,4.249,.204,1.47,0xc3bfb5,mat.granite);
  overhang(x,3.278,.48,3.722,.7);
  for(const s of [-1,1])box(x-.342+.093*s,1.676,.479,.037,.442,.093,steel);
  obstacle(x,.328,3.68,.266,3.5);
}

// w533372692 has 24 mapped steps. Use those for the long flight, then
// a return up to the simulator's higher deck, shared with the main stairs.
export function eastStairs(m,mat,stairs,level,stone){
  const {box,orient,obstacle,local,rod}=m;
  const base=.51,rise=(level-base)/43,width=2.72;
  const half=base+12*rise,bend=base+24*rise;
  const start=1.5,landing=1.58,run=(lower.len-start-landing-1.65)/2;
  function flight(x,y,end,span,count){
    stairs.flight(x,0,0,y,end,span,width,count);
    const d=span/count;
    for(let j=0;j<count;j++){
      const h=y+rise*(j+1);
      obstacle(x+d*(j+.5),0,d,width,h-.41);
    }
    if(y>0)box(x+span/2,y/2,0,span,y,width-.07,0xa49f94,stone);
  }
  orient(lower);
  flight(start,base,half,run,12);
  stairs.landing(start+run+landing/2,half,0,landing,width,half);
  for(const s of [-1,1])stairs.railing(start+run,half+.074,s*(width/2-.09),landing);
  flight(start+run+landing,half,bend,run,12);
  stairs.landing(lower.len,bend,0,3.3,3.22,bend);
  stairs.railing(lower.len-1.65,bend+.074,-1.47,3.16);
  local(lower.len+1.51,-1.47,-Math.PI/2,()=>stairs.railing(0,bend+.074,0,2.91));

  orient(upper);
  // The foot of the return is skew to the bottom flight. Bridge the
  // wedge of daylight between their square ends with a short landing.
  stairs.landing(.94,bend,0,1.64,width,bend);
  flight(1.76,bend,level,upper.len-2.45,19);
  stairs.landing(upper.len-.211,level,0,.96,width,.42);
  for(const s of [-1,1]){
    stairs.railing(upper.len-.69,level+.074,s*(width/2-.09),.683);
    rod(1.76,bend+1.14,s*1.27,s<0?1.12:.84,bend+1.14,s<0?-1.74:1.27,.041,iron);
  }
}
