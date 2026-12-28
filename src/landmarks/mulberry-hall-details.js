import {rng} from '../geom.js';
import {hallHeight as h} from './mulberry-plan.js';

const ivory=0xd3cdbf,pebble=0xbcb19d,iron=0x2f3230,pipe=0x87593f;

// The roof is not a rectangle. A single atlas tile runs right into the
// projecting part of the north wing without a seam at the return.
export function gravelTile(a,tile,rect){
  const rand=rng(52816);
  return tile(1230,1050,400,396,(w,d)=>{
    rect(0,0,w,d,'#aaa69a');
    for(let j=0;j<86;j++){
      const x=rand()*w,z=rand()*d,r=5+rand()*53;
      const g=a.createRadialGradient(x,z,1,x,z,r);
      g.addColorStop(0,j%3?'#393c382f':'#efe7d451');
      g.addColorStop(1,'#22201b00');
      rect(x-r,z-r,2*r,2*r,g);
    }
    for(let j=0;j<27000;j++)
      rect(rand()*w,rand()*d,.74+rand(),1.4+rand()*2.5,j%2?'#26252052':'#efece05b');
  });
}

// The two end elevations differ in width even on the same block. Keep
// the slot windows at the ends and share the balance across seven panels.
export function precastEnd(m,art,width,pane){
  const {box,face,overhang,local}=m;
  const pitch=(width-1.31)/7;
  local(width/2,0,0,()=>{
    box(0,1.122,.04,width,2.248,.17,0x817767);
    for(let i=-2;i<=2;i++){
      box(i*width/5,1.143,.115,width/5-.038,2.163,.101,0xa29887);
      face(i*width/5,1.143,.168,width/5-.042,2.163,art.concrete,0xa29c90);
    }
    box(0,2.676,.091,width+.22,1.018,.476,pebble);
    box(0,2.207,.313,width+.234,.081,.066,0x857b6b);
    overhang(0,2.164,.348,width,1.294);
    box(0,h-.154,.13,width+.253,.469,.494,pebble);
    box(0,h+.099,.141,width+.268,.078,.508,ivory);
    box(0,h-.404,.176,width+.198,.035,.331,0x695f56);
    for(const sign of [-1,1]){
      const x=sign*(width/2-.323);
      box(x,8.53,.039,.659,10.79,.131,0x272a2a);
      box(sign*(width/2-.013),8.53,.153,.082,10.79,.29,ivory);
      for(let i=0;i<4;i++){
        const y=4.51+i*2.69;
        pane(x,y+.321,.097,.521,1.879,i+2);
        box(x,y+.869,.186,.562,.044,.067,iron);
      }
    }
    for(let floor=0;floor<4;floor++){
      const y=4.523+floor*2.69;
      for(let j=-3;j<=3;j++){
        const x=j*pitch;
        box(x,y,.079,pitch-.032,2.648,.222,0xb2a895);
        face(x,y,.194,pitch-.035,2.643,art.concrete,
          [0xc6bba6,0xbfb5a5,0xbeb4a4,0xc9bdaa][(floor+3*j+12)%4]);
        if(Math.abs(j)>1)continue;
        for(let k=0;k<3;k++){
          const v=y+.926-k*.118;
          box(x,v,.21,pitch*.68,.074,.033,iron);
          box(x,v+.043,.232,pitch*.71,.024,.074,pebble);
        }
      }
    }
  });
}

// A pair of raised housings, each with a narrow run of roof lights on
// the garden side. Core height is relative to the hall below. Trims,
// pipe diameters and individual weather marks are visual approximations.
export function hallRoof(T,m,mat,frame,ring){
  const {box,orient,local,solid,rod,contact}=m;
  const [u,v]=frame.xy(0,0),c=Math.cos(frame.angle),s=Math.sin(frame.angle);
  const w=frame.len;
  orient(frame);
  const shape=new T.Shape(ring.map(([x,z])=>new T.Vector2(
    (x-u)*c-(z-v)*s,-(x-u)*s-(z-v)*c)));
  const roof=new T.ShapeGeometry(shape).rotateX(-Math.PI/2);
  const {position,uv}=roof.attributes;
  for(let i=0;i<position.count;i++)
    uv.setXY(i,(position.getX(i)+.12)/(w+.24),1-position.getZ(i)/14.28);
  solid(roof,0,h-.126,0,1,1,1,0xffffff,mat.decals,mat.art.gravel);
  // Perimeter flashing, low exposed pipe on saddles and the two
  // right-angle branches from the long run to the raised cores.
  box(w/2,h-.072,.205,w-.24,.136,.227,0x605e58);
  rod(.66,h+.079,1.079,w-.59,h+.079,1.079,.046,pipe);
  for(let i=0;i<13;i++)
    box(.78+(w-1.56)*i/12,h-.044,1.079,.153,.178,.42,0x87877e);
  for(const [i,x] of [8.62,w-9.075].entries()){
    const side=i===0?1:-1;
    local(x,3.449,0,()=>{
      const y=h+2.936;
      box(0,h-.038,0,3.46,.299,4.055,0x605e59);
      box(0,h+1.514,0,3.205,2.915,3.764,0xc6c3b9);
      box(0,y,0,3.371,.15,3.944,0xe2e0d7);
      box(0,y+.079,0,3.139,.047,3.725,0xc2c0b5);
      box(0,h+1.823,-1.89,2.416,1.135,.119,iron);
      for(let k=0;k<8;k++)
        box(0,h+1.34+.136*k,-1.99,2.366,.061,.145,0x837f75);
      for(const sign of [-1,1]){
        box(sign*1.244,h+1.828,-1.947,.07,1.274,.153,ivory);
        box(0,h+1.828+sign*.609,-1.947,2.438,.07,.153,ivory);
        box(sign*1.609,h+1.514,.18,.021,2.898,.027,0xa5a395);
      }
      const d=side*1.967;
      rod(d,h+.079,-2.37,d,h+.079,1.26,.046,pipe);
      rod(d,h+.079,1.26,side*1.575,h+.079,1.26,.046,pipe);
      for(let j=0;j<3;j++)box(d,h-.046,-1.93+1.363*j,.296,.177,.138,pebble);
      // Recessed panes in a white upstand, slightly off the core axis.
      const a=side*.319;
      box(a,h+.037,3.281,1.2,.342,2.737,0x6f6d64);
      box(a,h+.223,3.281,1.201,.14,2.74,0xe2dfd5);
      for(let j=-1;j<=1;j++){
        const z=3.28+j*.842;
        box(a,h+.303,z,1.021,.025,.782,0x4f6c7b);
        box(a-.408,h+.322,z,.135,.018,.777,0x728e9c);
      }
      contact(0,h-.102,1.975,3.431,.801);
      contact(a,h-.102,4.628,1.249,.451);
    });
  }
}
