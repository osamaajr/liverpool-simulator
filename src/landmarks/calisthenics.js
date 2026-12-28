import {rng} from '../geom.js';
import {line} from './exterior.js';

// The rings face the steps at 502. Local +z follows University Place south.
// Edges in metres estimated from the aerial view, including the grass breaks.
export const gymAxis=line([97.6,206.62],[107.6,207.43]);
const pads=[[-14.9,-5.16],[-1.61,1.61],[5,10.04],[14.43,17.59]];
export const gymPads=pads.map(([a,b])=>({rings:[[
  ...gymAxis.xy(-2.8,a),...gymAxis.xy(2.8,a),...gymAxis.xy(2.8,b),...gymAxis.xy(-2.8,b)
]]}));
const trees=[[-1.48,-16.84],[-2,-3.4],[-1.94,3.51],[-1.62,10.86]];
export const gymTrees=trees.flatMap(p=>gymAxis.xy(...p));
const pi=Math.PI,black=0x252b31,steel=0xcbd3d3,alloy=0x909ea4,sage=0xb0af8b,blue=0x1654bb;
const left=-7.44,right=6.02,north=-18.4,south=17.72;

// Paint the four flush surfaces and both paths together so their markings
// stay sharp at eye height and there are no overlapping coplanar patches.
function surfacing(T){
  const canvas=document.createElement('canvas'),rand=rng(502);
  canvas.width=768;canvas.height=2048;
  const g=canvas.getContext('2d');
  g.scale(canvas.width/(right-left),canvas.height/(south-north));
  g.translate(-left,-north);
  function fill(col,x,z,w,d){g.fillStyle=col;g.fillRect(x,z,w,d)}
  fill('#747475',left,north,right-left,south-north);
  g.save();g.rotate(pi/4);g.scale(.117,.117);
  const pavers=['#939191','#9c9694','#88888a','#969397','#8d8989','#999694'];
  for(let j=-162;j<162;j++)for(let i=j%4-164;i<163;i+=4){
    fill(pavers[Math.floor(rand()*6)],i,j,1.96,.96);
    fill(pavers[Math.floor(rand()*6)],i+3,j,.96,1.96);
  }
  g.restore();
  fill('#7b8846',-2.8,north,5.6,30.04);
  for(let i=0;i<32000;i++){
    const x=rand()*5.6-2.8,z=north+rand()*30;
    fill(rand()<.53?'#cabc7560':'#46683266',x,z,.02+rand()*.106,.024+rand()*.084);
  }
  for(const [x,z] of trees){
    const falloff=g.createRadialGradient(x,z,0,x,z,1.64);
    falloff.addColorStop(0,'#554331');falloff.addColorStop(.42,'#8d744aa0');falloff.addColorStop(1,'#98855300');
    fill(falloff,x-1.64,z-1.64,3.28,3.28);
  }
  for(const x of [-2.85,2.78])fill('#c3c0b6',x,north,.07,30.04);
  for(const [i,[a,b]] of pads.entries()){
    fill('#bfbeb0',-2.85,a-.053,5.7,b-a+.106);
    fill(i===3?'#b89953':'#304944',-2.78,a,5.56,b-a);
    if(i===3)continue;
    // The worn Sport Liverpool stencil faces the east path.
    g.save();g.translate(i===1?-1.17:-.28,i===0?-8.85:(a+b)/2);g.rotate(-pi/2);
    g.fillStyle=g.strokeStyle='#d8dbca';g.globalAlpha=.86;
    g.lineWidth=.095;
    for(const offset of [0,.19]){
      g.beginPath();g.moveTo(-.9+offset,-.09);
      g.bezierCurveTo(-1.29+offset,-1.28,.5,-1.68,.94-offset,-.13);
      g.stroke();
    }
    g.scale(.01,.01);g.textAlign='center';g.font='italic 900 44px Arial, sans-serif';
    g.fillText('SPORT',0,28,175);
    g.font='bold 29px Arial, sans-serif';g.fillText('LIVERPOOL',0,61,192);
    g.restore();
  }
  // Contact shade under the uprights and the overhanging equipment.
  function shade(x,z,w,d){
    g.save();g.translate(x,z);g.scale(w,d);
    const fade=g.createRadialGradient(0,0,0,0,0,1);
    fade.addColorStop(0,'#0a101585');fade.addColorStop(1,'#0a101500');
    fill(fade,-1,-1,2,2);g.restore();
  }
  shade(0,-13.1,1.38,.52);
  for(let j=0;j<4;j++)shade((j-1.5)*1.17,-10.27,.24,.24);
  for(const s of [-1,1]){
    shade(.18,s*.763,.31,.29);
    shade(s*1.26,7.52,.38,.88);
    shade(s*1.22,15.87,.62,1.25);
    for(const j of [-1,0,1])shade(s*1.03,-7.42+.64*j,.26,.22);
  }
  const pixels=g.getImageData(0,0,canvas.width,canvas.height),data=pixels.data;
  for(let i=0;i<data.length;i+=4){
    const grain=(rand()-.5)*(data[i+1]>data[i]+8?40:19);
    for(let j=0;j<3;j++)data[i+j]+=grain;
  }
  g.putImageData(pixels,0,0);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  return new T.MeshLambertMaterial({map,vertexColors:true});
}

export function bodyweightStations(T,m){
  const {solid,box,post,rod,piece,obstacle,local,workoutStation}=m;
  const sides=[-1,1];
  // Bent tube sections share the same batch as the straight rails.
  function bend(x,y,z,r,start,arc,thickness=.031){
    const curve=new T.TorusGeometry(r,thickness,7,Math.ceil(arc*6),arc).rotateZ(start);
    solid(curve,x,y,z,1,1,1,steel);
  }
  function upright(x,z,h,sign=0){
    box(x,h/2,z,.129,h,.129,sage);
    box(x,h,z,.139,.034,.139,black);
    box(x,.034,z,.15,.022,.15,0x575c4e);
    obstacle(x,z,.135,.135,h+.017);
    for(const s of sides)rod(x+s*.04,h+.014,z,x+s*.04,h+.021,z,.009,alloy);
    if(!sign)return;
    // Small black-framed exercise plate with a hanging figure and key.
    local(x,z,sign*pi/2,()=>{
      const y=Math.min(1.48,h-.31);
      box(0,y,.068,.104,.258,.012,black);
      box(0,y,.076,.088,.231,.005,0xeeeae0);
      box(0,y+.086,.08,.071,.017,.004,0x386171);
      rod(0,y+.042,.08,0,y+.042,.084,.012,black);
      box(0,y,.082,.014,.054,.005,black);
      for(const s of sides){
        rod(0,y+.013,.081,s*.028,y+.059,.081,.004,black);
        rod(0,y-.023,.081,s*.02,y-.062,.081,.005,black);
      }
      for(let i=0;i<3;i++)box(0,y-.077-.009*i,.08,.067,.004,.005,black);
    });
  }
  function socket(x,y,z,s){
    box(x+s*.072,y,z,.016,.121,.094,alloy);
    for(const k of sides)rod(x+s*.079,y+.043*k,z,x+s*.089,y+.043*k,z,.011,black);
  }

  // North pad, from the Guild end: sit-up board, graduated rails and dips.
  local(0,-13.1,0,()=>{
    for(const s of sides){
      upright(-.84,s*.29,.74);
      rod(.77,.026,s*.16,.77,.395,s*.16,.034,steel);
      rod(-.84,.418,s*.16,.78,.399,s*.16,.03,alloy);
    }
    piece(-.03,.451,0,1.68,.076,.428,0xd4d6cb,-.012);
    workoutStation('sitUps',[0,0,0],pi/2,.72);
    for(const y of [.36,.64]){
      rod(-.84,y,-.3,-.84,y,.3,.033,steel);
      for(const s of sides)rod(-.84,y,s*.058,-.84,y,s*.235,.054,black);
    }
    obstacle(-.03,0,1.69,.43,.49);
    obstacle(-.84,0,.13,.58,.69);
  });
  for(let i=0;i<4;i++){
    const x=(i-1.5)*1.17,y=.51+i*.36,z=-10.27;
    upright(x,z,Math.min(1.23,y)+.14,i===3?1:0);
    if(i===3)break;
    socket(x,y,z,1);socket(x+1.17,y,z,-1);
    rod(x+.078,y,z,x+1.092,y,z,.025,steel);
    obstacle(x+.585,z,1.17,.06,y+.025);
    workoutStation(['pushUps','triceps','rows'][i],[x+.585,0,z]);
  }
  for(const j of [-1,0,1]){
    const z=-7.42+j*.64;
    upright(-1.03,z,1.39,j===-1?-1:0);
    socket(-1.03,1.23,z,1);
    rod(-.96,1.23,z,.87,1.23,z,.034,steel);
    rod(-.95,.96,z,-.68,1.23,z,.026,alloy);
    bend(.87,1.06,z,.17,0,pi/2,.034);
    rod(1.04,1.06,z,1.04,.022,z,.034,steel);
    post(1.04,.04,z,.058,.035,alloy);
    obstacle(0,z,2.12,.07,1.265);
    // Look in from the open side of each lane, clear of the third rail.
    if(j<1)workoutStation('dips',[0,0,z+.32],pi/2,.86).viewSide=j===-1?1:-1;
  }

  // Isolated rings on the short pad directly opposite the timber entrance.
  local(.18,0,-pi/2,()=>{
    workoutStation('rings',[0,0,0]);
    const link=new T.TorusGeometry(.011,.0039,4,8);
    for(const s of sides){
      upright(.763*s,0,2.62,s);
      socket(.763*s,2.47,0,-s);
      const x=.335*s;
      rod(x-.036,2.47,0,x+.036,2.47,0,.042,alloy);
      for(let i=0;i<25;i++)local(x,0,i%2?pi/2:0,()=>{
        solid(link,0,2.423-i*.031,0,1,1.85,1,black);
      });
      bend(x,1.51,0,.11,pi*.78,pi*1.44,.016);
      for(const k of sides)rod(x,1.69,0,x+k*.085,1.58,0,.016,steel);
      obstacle(x,0,.247,.038,2.47,1.38);
    }
    rod(-.7,2.47,0,.7,2.47,0,.025,steel);
    obstacle(0,0,1.52,.05,2.5,2.44);
  });

  // Overhead ladder with two low tread blocks. Keep the route below open.
  local(0,7.52,0,()=>{
    workoutStation('monkeyBars',[0,0,0],-pi/2,3*.329);
    for(const s of sides){
      for(const k of sides){
        upright(s*1.26,k*.5,2.5,s===1&&k===-1?1:0);
        socket(s*1.26,2.34,k*.5,-s);
        bend(s*1.057,2.34,k*.5,.14,s===1?0:pi/2,pi/2,.035);
      }
      rod(-1.06,2.48,s*.5,1.06,2.48,s*.5,.035,steel);
      box(s*1.26,.301,0,.247,.124,.91,black);
      for(let j=-3;j<=3;j++)box(s*1.26+j*.031,.366,0,.012,.008,.86,0x51565a);
      obstacle(s*1.26,0,.25,.91,.37);
    }
    for(let i=-3;i<=3;i++)rod(i*.329,2.48,-.5,i*.329,2.48,.5,.023,steel);
    obstacle(0,0,2.38,1.06,2.52,2.3);
  });
}

export function calisthenics(T,m){
  const {orient,solid,box,piece,obstacle,local,post,rod}=m;
  orient(gymAxis);
  solid(new T.PlaneGeometry().rotateX(-pi/2),(left+right)/2,.024,(north+south)/2,
    right-left,1,south-north,0xffffff,surfacing(T),[0,0,1,1]);
  bodyweightStations(T,m);
  resistanceMachines(m);
  // The low brick bed separates the south approach from the car park.
  local(-9.43,18.98,-pi/2,()=>{
    box(0,.195,0,7.4,.39,1.46,0x995e43);
    for(let j=1;j<5;j++)box(0,.076*j,0,7.407,.009,1.468,0xc89675);
    box(0,.424,0,7.49,.084,1.54,0x656266);
    box(0,.514,0,7.25,.12,1.26,0x3a4c24);
    obstacle(0,0,7.49,1.54,1.18);
    const leaf=new T.IcosahedronGeometry(),rand=rng(433);
    for(let i=0;i<24;i++)for(const z of [-.36,0,.36]){
      solid(leaf,i*.306-3.52,.85,z,.41,.43+rand()*.08,.42,
        [0x456729,0x537a2e,0x486d26,0x608333][Math.floor(rand()*4)]);
    }
  });
  // Column and hanging banner just outside the west edge of the ochre pad.
  local(-2.99,16.1,0,()=>{
    post(0,3.1,0,.086,6.2,0x4f575c);
    post(0,.68,0,.106,1.36,black);
    obstacle(0,0,.22,.22,6.2);
    for(const y of [2.37,4.58])rod(0,y,0,-.85,y,0,.019,alloy);
    box(-.49,3.476,0,.7,2.18,.032,0x116a99);
    for(let j=0;j<4;j++)piece(-.49,2.86+j*.21,.019,.58,.091,.009,j%2?0x3a9cb3:0x2587b2,.47);
    box(-.37,6.18,0,.89,.095,.18,black);
    box(-.56,6.12,0,.45,.047,.16,0xffefc4);
  });
}

// On the ochre pad both blue columns face south, with the seat to the west.
export function resistanceMachines({local,box,rod,obstacle,exercise}){
  for(const s of [-1,1])local(s*1.22,15.45,0,()=>{
    box(0,.079,0,.39,.11,.39,black);
    box(0,.153,0,.31,.046,.31,0x143d84);
    box(0,1.047,0,.197,1.77,.179,blue);
    box(0,1.931,0,.211,.054,.191,black);
    box(0,1.846,.093,.152,.062,.008,0xd9dcd6);
    obstacle(0,0,.26,.24,1.96);
    for(const a of [-1,1])for(const b of [-1,1])
      rod(a*.153,.13,b*.153,a*.153,.15,b*.153,.016,alloy);
    if(s<0){
      // Seat, back pad, centre beam, footplates and pivoting handles.
      box(0,.14,.49,.122,.114,.97,blue);
      box(0,.09,.92,.417,.13,.151,0x304a71);
      box(0,.397,.41,.097,.48,.121,alloy);
      box(0,.636,.427,.433,.085,.392,black);
      box(0,.973,.165,.369,.435,.112,black);
      box(0,.98,.121,.129,.146,.11,alloy);
      rod(-.34,.18,.894,.34,.18,.894,.043,alloy);
      for(const k of [-1,1]){
        box(k*.135,.196,.94,.155,.047,.29,black);
        for(let j=-2;j<=2;j++)box(k*.135,.222,.94+.049*j,.152,.012,.013,0x4f575a);
      }
      exercise('chest',[0,.678,.408],[0,.18,.894],[.358,.952,.778],({rod})=>{
        for(const k of [-1,1]){
          rod(k*.31,.18,.894,k*.358,.409,1.08,.029,steel);
          rod(k*.358,.409,1.08,k*.358,.952,.948,.029,steel);
          rod(k*.358,.952,.948,k*.358,.952,.713,.034,black);
        }
      });
      obstacle(0,.448,.45,.64,.68);
      obstacle(0,.939,.77,.332,1);
    }else{
      // Paired arms on a common pivot, each with a grip and end weight.
      rod(0,1.61,.078,0,1.41,.376,.061,alloy);
      rod(0,.921,.092,0,1.41,.376,.042,steel);
      rod(-.344,1.409,.376,.344,1.409,.376,.057,steel);
      exercise('shoulder',[0,.024,1.5],[0,1.409,.376],[.247,1.124,1.055],({rod})=>{
        for(const k of [-1,1]){
          const x=k*.247;
          rod(x-.059,1.409,.376,x+.059,1.409,.376,.077,alloy);
          rod(x,1.408,.376,x,1.158,.974,.046,steel);
          rod(x,1.158,.974,x,1.088,1.14,.083,black);
          rod(x,1.09,1.137,x,1.08,1.158,.054,alloy);
          rod(x,1.218,.851,k*.5,1.218,.851,.022,alloy);
          rod(k*.321,1.218,.851,k*.5,1.218,.851,.032,black);
          rod(k*.318,1.409,.376,k*.353,1.409,.376,.029,black);
        }
      });
      obstacle(0,.459,.62,.82,1.52);
      obstacle(0,.986,.98,.351,1.3);
    }
  });
}
