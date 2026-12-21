import {clearGlass,reflectPanes} from './glazing.js';
// Footprint outlines from data/liverpool.json (OSM). Street elevations are
// simplified. The detailed frontages face into the Quadrangle.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const harrison=[-44.2,25.7,-48.3,18.7,-58.2,19.7,-58.3,13,-79.8,14.1,-110.2,3.3,-111.5,-2.9,-48.8,-3.8,-20.5,-5.7,-16.2,22.4];
const engineering=11.04, opening=3.48, spring=3.72, entryHeight=spring+opening/2;
// Follow the same angled jambs down to the recessed glass in the walking mesh.
export const engineeringGround=[...harrison.slice(0,-2),
  ...[[1,0],[1,-.48],[-1,-.48],[-1,0]].flatMap(([side,z])=>{
    const x=engineering+side*opening/2,d=Math.hypot(4.3,28.1);
    return [-16.2+(-4.3*x+28.1*z)/d,22.4-(28.1*x+4.3*z)/d];
  }),...harrison.slice(-2)];

// The reveals and the lobby behind each set of doors have actual depth.
// The entrance glass is batched separately to keep the views through it.
export function lobby(box,pane,x,base,z,w,h,metal=0x40545d) {
  const steel=0xc7cbbe;
  const block=(dx,y,dz,b,k,d,c)=>box(x+dx,base+y,z+dz,b,k,d,c);
  block(0,.015,-1.04,w,.045,2.3,0x8a8779);
  block(0,h-.05,-1.08,w,.1,2.2,0x41484b);
  block(0,h/2,-2.15,w,h,.12,0x414b50);
  // Return walls, wall panels and a lit reception desk behind the glass.
  for(const s of [-1,1]){
    block(s*w*.5,h/2,-1.08,.07,h,2.18,0x5d625e);
    block(s*w*.28,h-.12,-1,.12,.055,1.84,0xffefc7);
    block(s*w*.32,1.45,-2.045,w*.26,1.67,.1,0x807d6d);
    block(s*w*.32,1.62,-1.98,w*.21,.72,.04,s===1?0xbc613e:0x305d73);
    block(s*w*.32,1.17,-1.98,w*.2,.072,.04,0xf3ecd6);
    block(s*.39,1.15,-2,.06,2.3,.15,0xb0ada5);
  }
  block(0,1.14,-2.036,.73,2.24,.065,0x18282e);
  if(w<4.5){
    const side=x>20?-1:1;
    block(side*.23*w,.52,-1.54,.48*w,.99,.43,0x895b3b);
    block(side*.23*w,1.04,-1.54,.49*w,.08,.59,0xe4d3af);
    block(side*.27*w,1.24,-1.59,.39,.29,.11,0x161c20);
  }else{
    for(const side of [-1,1]){
      block(side*1.94,.48,-1.38,1.08,.39,.56,w>5.6?0xb3532b:0x203c59);
      block(side*1.94,.24,-1.38,.91,.4,.41,0x282b30);
      block(side*1.94,.8,-1.6,1.08,.44,.11,w>5.6?0xb3532b:0x203c59);
    }
  }
  for(let i=1;i<=3;i++)block(0,.047,-.5*i,w,.008,.012,0x444342);
  block(0,.055,-.31,1.48,.013,.59,0x292c2a);
  // Doors, sidelights, transom bars, kick plates and raised pulls.
  const width=Math.min(w*.34,w===opening?1.16:1.03);
  pane(x,base+h*.5,z,w,h);
  for(const at of [-w*.5,-width,0,width,w*.5])block(at,h/2,.024,.078,h,.12,metal);
  for(const y of [.11,2.2,h-.02])block(0,y,.024,w,.116,.12,metal);
  for(const s of [-1,1]){
    block(s*width/2,.18,.05,width-.058,.21,.075,metal);
    block(s*.127,1.17,.178,.039,.61,.04,steel);
    for(const y of [.9,1.44])block(s*.127,y,.116,.05,.051,.14,metal);
    block(s*(width+.16),1.08,.079,.14,.24,.076,0x293840);
    block(s*(width+.16),1.13,.121,.07,.022,.023,0x7aeaa2);
  }
  for(let j=0;j<15;j++)block((j-7)*w/16,1.42,.091,.047,.047,.012,steel);
}

export default function quad(T,buildings) {
  const group = new T.Group(), detail = [], brick = [], glazing = [], clear=[];
  const stone = 0xe7d6b9, ivory = 0xfff3d7, terra = 0xb05438, slate = 0x494b51;
  const ink = 0x442e2a, glass = 0x3e5260, red = 0x8d4437;
  const face = new T.Matrix4();
  let W,H;
  function add(g, c, masonry=false) {
    if (g.index) g = g.toNonIndexed();
    g.applyMatrix4(face);
    const pos = g.attributes.position, col = new T.Color(c);
    const rgb = new Float32Array(pos.count*3);
    for(let i=0;i<pos.count;i++){
      col.toArray(rgb,3*i);
      if(masonry===true) g.attributes.uv.setXY(i,(pos.getX(i)+pos.getZ(i))/4,pos.getY(i)/2);
    }
    g.setAttribute('color',new T.BufferAttribute(rgb,3));
    (masonry==='clear'?clear:masonry==='glass'?glazing:masonry?brick:detail).push(g);
  }
  function box(x,y,z,w,h,d,c,rx=0,rz=0,m=false){
    add(new T.BoxGeometry(w,h,d).rotateX(rx).rotateZ(rz).translate(x,y,z),c,m);
  }
  const pane=(x,y,z,w,h)=>add(new T.PlaneGeometry(w,h).translate(x,y,z),0x87b8cb,'clear');
  function blocker(x,z,w,d,top=4){
    if(!buildings)return;
    const ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
      const pt=new T.Vector3(x+i*w/2,0,z+j*d/2).applyMatrix4(face);
      return [pt.x,pt.z];
    });
    const X=ring.map(p=>p[0]),Z=ring.map(p=>p[1]);
    buildings.grid.add({rings:[ring],base:0,top},Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z));
  }
  function align(a,b){
    const dx=b[0]-a[0], dz=b[1]-a[1];
    W=Math.hypot(dx,dz);
    face.makeRotationY(-Math.atan2(dz,dx)).setPosition(a[0],0,a[1]);
  }
  // The final tile is a plain light for fanlights and roundels. Keep
  // tracery in the solid batch so only the glass catches the reflection.
  function glazed(g,type=7,tint=0xffffff){
    const uv=g.attributes.uv;
    for(let j=0;j<uv.count;j++){
      uv.setXY(j,(type%4+.01+uv.getX(j)*.98)/4,1-(Math.floor(type/4)+.99-uv.getY(j)*.98)/2);
    }
    add(g,tint,'glass');
  }
  function lights(x,y,w,h,z,type=0,tint=0xffffff){
    glazed(new T.PlaneGeometry(w,h).translate(x,y,z),type,tint);
  }
  function elevation(width,height,c){
    const n=Math.max(1,Math.round(width/3.25)), f=Math.round(height/4.45);
    const classical=c===0xad6047, trim=classical?stone:terra;
    const step=width/n;
    band(.38,.75,.1,0x5c4640);
    band(height-.3,.26,.23,trim);
    band(height,.13,.29,slate);
    for(let i=0;i<f;i++){
      const spacing=(height-1.25)/f;
      const y=.84+(i+.5)*spacing;
      if(i) band(y-spacing/2,.12,.09,trim);
      for(let j=0;j<n;j++){
        const x=(j+.5)*step,w=Math.min(step*.64,2.3);
        lights(x,y,w,spacing*.79,.053,classical?2:(i+j)%3,0xffffff);
        if(i===0 || width<22)box(x,y-spacing*.395,.08,w+.11,.145,.23,trim);
      }
    }
    for(let i=0;i<=n;i+=3)box(.14+i*(width-.28)/n,height/2,.08,.15,height,.14,ink);
  }
  function mass(points,h,c,a,b,skip=[],recesses=[]){
    H=h;
    const s = new T.Shape();
    for(let i=0;i<points.length;i+=2){
      s[i?'lineTo':'moveTo'](points[i],-points[i+1]);
      for(const [edge,x,w,k] of recesses){
        if(edge!==i/2)continue;
        const j=(i+2)%points.length;
        align([points[j],points[j+1]],[points[i],points[i+1]]);
        for(const [dx,z] of [[w/2,0],[w/2,-3.2],[-w/2,-3.2],[-w/2,0]]){
          const p=new T.Vector3(x+dx,0,z).applyMatrix4(face);
          s.lineTo(p.x,-p.z);
        }
        box(x,(H+k)/2,-1.6,w+.005,H-k,3.198,c,0,0,true);
      }
    }
    face.identity();
    add(new T.ExtrudeGeometry(s,{depth:H,bevelEnabled:false}).rotateX(-Math.PI/2),c,true);
    for(let i=0;i<points.length;i+=2){
      const j=(i+2)%points.length;
      if(skip.includes(i/2)||(a[0]===points[j]&&a[1]===points[j+1]))continue;
      align([points[j],points[j+1]],[points[i],points[i+1]]);
      if(W>3.7)elevation(W,H,c);
    }
    align(a,b);
    const cut=recesses.find(([i])=>points[(2*i+2)%points.length]===a[0]);
    if(cut){
      const [,x,w]=cut;
      for(const [left,right] of [[0,x-w/2],[x+w/2,W]])box((left+right)/2,.33,.03,right-left,.66,.16,ink);
    }else box(W/2,.33,.03,W,.66,.16,ink);
  }
  function band(y,h,d,c){box(W/2,y,0,W+.12,h,d*2,c)}
  function roof(h,depth){
    const angle=Math.atan2(h,depth/2);
    for(const side of [1,-1]) box(W/2,H+h/2,-depth/2+side*depth/4,W+.22,.24,Math.hypot(h,depth/2)+.5,side>0?slate:0x3c3d43,angle*side);
    band(H,.21,.32,ink);
    box(W/2,H+h,-depth/2,W+.34,.28,.28,0x745846);
    for(const side of [1,-1]){
      const g=new T.Shape();
      g.moveTo(0,0);g.lineTo(depth,0);g.lineTo(depth/2,h);g.closePath();
      add(new T.ExtrudeGeometry(g,{depth:.15,bevelEnabled:false}).rotateY(Math.PI/2)
        .translate(side<0?0:W-.15,H,0),red,true);
    }
  }
  function gable(x,y,w,h,c,d=4,z=.36){
    const s = new T.Shape();
    s.moveTo(-w/2,0); s.lineTo(w/2,0); s.lineTo(0,h); s.closePath();
    add(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}).translate(x,y,z-d),c,c!==stone && c!==slate);
    for(const sign of [1,-1])
      box(x+sign*w/4,y+h/2,z-d/2,Math.hypot(w/2,h)+.22,.2,d+.44,slate,0,-sign*Math.atan2(h,w/2));
  }
  function windowBay(x,y,w,h,n=2,rows=3,c=terra,z=.12){
    box(x,y,(z+.08)/2,w+.28,h+.28,z+.14,c);
    lights(x,y,w,h,z+.114,3+Math.abs(Math.round((x+y)*3.76))%3);
    box(x,y+h/2+.12,z+.06,w+.37,.12,.19,c);
    box(x,y-h/2-.12,z+.08,w+.43,.16,.38,c);
    for(let i=1;i<n;i++)box(x-w/2+w*i/n,y,z+.15,.08,h,.055,c);
    for(let i=1;i<rows;i++)box(x,y-h/2+h*i/rows,z+.15,w,.07,.055,c);
  }
  function arch(x,y,r,c,z=.12,fill=ink){
    const fan=new T.CircleGeometry(r,16,0,Math.PI).translate(x,y,z+.05);
    if(fill===glass)glazed(fan);
    else add(fan,fill);
    add(new T.RingGeometry(r,r+.25,16,1,0,Math.PI).translate(x,y,z+.1),c);
    for(let i=1;i<6;i++){
      const a=i*Math.PI/6;
      box(x+r*Math.cos(a)/2,y+r*Math.sin(a)/2,z+.065,r,.05,.025,c,0,a);
    }
  }
  function nameplate(text,x,y,width,z,color='#fff2dc',height=width*76/1024){
    const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=76;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=color;ctx.font=height>.16 && width<2?'bold 65px Arial':'62px Georgia, serif';ctx.textAlign='center';
    ctx.translate(512,0);
    ctx.scale(970/Math.max(1,ctx.measureText(text).width),1);
    ctx.fillText(text,0,60);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    group.add(new T.Mesh(new T.PlaneGeometry(width,height).translate(x,y,z).applyMatrix4(face),
      new T.MeshLambertMaterial({map,alphaTest:.3})));
  }

  function stoneArch(x,y,r,z,c){
    const arch=new T.Shape();
    arch.moveTo(-r,0);
    for(let i=1;i<=20;i++){
      const a=Math.PI*(1-i/20);
      arch.lineTo(r*Math.cos(a),r*Math.sin(a));
    }
    arch.lineTo(r,r+.05);arch.lineTo(-r,r+.05);arch.closePath();
    add(new T.ExtrudeGeometry(arch,{depth:z+.48,bevelEnabled:false}).translate(x,y,-.48),red,true);
    for(let j=0;j<3;j++){
      const outer=r+.09*(j+1);
      add(new T.TorusGeometry(outer,.065,5,24,Math.PI).translate(x,y,z+.065*j),c);
      for(const s of [-1,1])box(x+s*outer,y/2,z*.5+j*.065,.096,y,z+.14,c);
    }
    for(let j=0;j<17;j++){
      const a=(j+.5)*Math.PI/17;
      box(x+Math.cos(a)*(r+.24),y+Math.sin(a)*(r+.24),z+.135,.18,(r+.22)*.18,.126,
        j%2===0?c:0x784437,0,a);
    }
    for(const s of [-1,1]){
      const at=x+s*(r+.18);
      box(at,y/2,z/2-.13,.37,y,z+.24,c,0,0,true);
      for(const [h,k] of [[.24,.48],[.57,.12],[y-.04,.17]])box(at,h,z/2,.45,k,z+.37,c);
      blocker(at,z*.5,.38,z+.12);
    }
  }

  function accessPanel(x,y,z){
    box(x,y,z,.21,.41,.09,0x969998);
    box(x,y+.07,z+.049,.159,.11,.02,0x253743);
    box(x,y+.06,z+.062,.059,.012,.02,0x43e0b6);
    for(const side of [-1,1])box(x+side*.04,y-.07,z+.058,.044,.051,.021,ivory);
  }
  function oakDoors(x,z,c,steps=true){
    for(const s of [-1,1]){
      const at=x+s*.59;
      for(const y of [.76,2]){
        box(at,y,z,.99,1.09,.08,c);
        for(const side of [-1,1]){
          box(at+side*.46,y,z+.06,.061,1.04,.07,0x9b5931);
          box(at,y+side*.5,z+.06,.98,.065,.068,0x9b5931);
        }
      }
      box(x+s*.155,1.29,z+.1,.11,.4,.039,0x55392a);
      add(new T.SphereGeometry(.067,8,6).translate(x+s*.155,1.28,z+.165),0xe1b164);
      box(at,.14,z+.08,1.13,.127,.037,0xc09158);
      box(x+s*1.52,1.41,z,.54,2.82,.72,stone);
      for(let k=0;k<6;k++)box(x+s*1.54,.24+.463*k,z+.34,.59,.438,.097,stone);
    }
    if(steps){
      for(let i=0;i<3;i++)box(x,.038+i*.072,z+.65-i*.149,3.64-i*.2,.074,1.42-i*.3,0xbeb3a1);
      blocker(x,(z+1.28)/2,3.61,z+1.28,.22);
    }else box(x,.035,z,3.61,.07,1.12,stone);
    accessPanel(x+1.52,1.41,z+.45);
  }

  // Canted oriels with glazing on the two returns as well as the face.
  function oriel(x,y,w,h,z,trim){
    const projection=.75,corner=.72,base=face.clone();
    box(x,y,z+projection*.48,w,h+.48,projection,red,0,0,true);
    windowBay(x,y,w-.26,h,4,2,trim,z+projection);
    for(const sign of [-1,1]){
      face.copy(base).multiply(new T.Matrix4().makeRotationY(sign*Math.atan2(projection,corner))
        .setPosition(x+sign*(w+corner)/2,0,z+projection/2));
      const width=Math.hypot(projection,corner);
      box(0,y,-.21,width,h+.47,.45,red,0,0,true);
      windowBay(0,y,width-.23,h,1,2,trim,.04);
    }
    face.copy(base);
    for(const sign of [-1,1])box(x,y+sign*(h/2+.28),z+.38,w+.63,.135,1.13,trim);
  }
  function lamp(x,y,z){
    box(x,y,z+.16,.135,.141,.42,ink);
    box(x,y,z+.4,.48,.179,.339,0x383736,.26);
    box(x,y-.07,z+.42,.39,.086,.31,0xffe5a0,.26);
  }

  // Harrison Hughes and the Walker frontage share this continuous elevation.
  mass(harrison,
    11.5,0x995947,[-16.2,22.4],[-20.5,-5.7],[],[[8,engineering,opening,entryHeight]]);
  roof(4.2,13);
  for(const x of [2.5,5.5]) {
    box(x,14,-6,1.05,6,1.05,red,0,0,true);
    box(x,16.9,-6,1.23,.35,1.23,ink);
  }
  for(const [x,w,c] of [[4.5,9,0x793c32],[W-4.2,8.4,0xaa644e]]){
    box(x,6.25,.18,w,12.5,.5,c,0,0,true);
    gable(x,12.5,w,5.7,c,9,.44);
    for(const side of [-1,1])box(x+side*(w/2-.16),6.2,.4,.42,12.6,.35,c,0,0,true);
  }
  for(let j=0;j<5;j++) {
    const x=[2.22,3.32,4.64,6,7.1][j];
    windowBay(x,2.8,.87,3.1,2,5,terra,.52);
    arch(x,4.4,.43,terra,.61,glass);
  }
  for(const x of [2.7,6.3])windowBay(x,7,1.6,3.45,2,2,terra,.52);
  for(const x of [2.65,4.5,6.35])windowBay(x,11.5,1.45,3.15,2,2,terra,.52);
  for(const y of [5,9.3,13.55])box(4.5,y,.46,y>13?7.62:9,.18,.38,terra);
  for(const side of [-1,1])windowBay(4.5+side*.49,14.85,.64,1.35,1,4,terra,.5);
  for(const [label,y] of [['WALKER',3.13],['BUILDING',2.83]])
    nameplate(label,1,y,1.31,.45,'#eee9de',.219);
  for(const y of [7.35,11.03])oriel(W-4.2,y,3.82,2.88,.48,0xbcaa95);
  box(W-4.2,12.98,.71,5.31,.24,1.61,slate,.18);
  lamp(engineering,6.69,.04);lamp(W-.72,4.69,.51);
  windowBay(W-4.2,2.6,1.86,1.71,3,3,0xb19a83,.55);
  for(let j=0;j<3;j++){
    const x=[engineering,14.94,18.38][j];
    stoneArch(x,j?3.45:spring,j?1.39:opening/2,.52,0x754137);
    if(j){
      arch(x,3.45,1.39,ink,.16,glass);
      windowBay(x,2.53,2.68,1.72,3,2,0x674b44);
      windowBay(x,.91,2.68,1.04,3,2,0x674b44);
      for(let b=0;b<11;b++)box(x-1.28+.256*b,.73,.59,.035,1.28,.035,0x24262f);
      for(const y of [.16,1.26])box(x,y,.59,2.79,.05,.056,0x24262f);
    }
    windowBay(x,8,1.92,2.95,3,3,0x705348);
    box(x,12.25,-.85,2.33,1.9,2.3,red);
    windowBay(x,12.27,1.61,1.43,2,1,0x7e6456,.29);
    add(new T.ConeGeometry(1.93,1.35,4).rotateY(Math.PI/4).translate(x,13.875,-.85),slate);
  }
  box(14.4,10.42,.17,10.8,.23,.6,0x76584a);
  box(14.54,6.12,.26,10.92,.655,.6,0x995947,0,0,true);
  nameplate('HARRISON HUGHES BUILDING',14.54,6.12,10,.578,'#fff7ed',.54);
  for(const x of [1.5,3,4.5,6,7.5]) {
    const h=4.3-Math.abs(4.5-x)*1.1;
    box(x,13.65+h/2,.51,.13,h,.13,terra);
    box(x,13.65+h,.51,.21,.28,.24,terra);
  }
  for(const x of [9.03,19.96,W-.35]){
    box(x,5.74,.53,.13,11.48,.15,ink);
    for(const y of [.43,3.24,6.47,9.88,11.36])box(x,y,.26,.18,.087,.62,ink);
  }
  lobby(box,pane,engineering,.02,-.48,opening,entryHeight-.02,0x28373a);
  box(engineering,.023,.41,opening,.046,1.86,0x857e72);
  box(engineering,.052,.06,2.36,.018,.93,0x383738);
  box(engineering,spring,-.426,opening,.085,.092,0x29383e);
  for(const [text,y,w] of [['The',3.43,.55],['School of',3.08,1.49],['Engineering',2.73,1.93]])
    nameplate(text,engineering,y,w,-.383,'#ffffff',.302);
  accessPanel(engineering+opening/2+.18,1.19,.74);
  box(8.58,1.73,.53,.65,.78,.11,0x1d3765);
  for(const y of [1.84,1.66,1.49])box(8.58,y,.6,.53,.031,.015,ivory);

  // Walker along Brownlow Hill. Lab centre is OSM node 1669223582.
  mass([-12.8,51.9,-147,67.1,-149.9,41.5,-85.2,34.1,-83.9,45.6,-42.2,38.9,-44.2,25.7,-16.2,22.4],
    15.7,0x824237,[-147,67.1],[-12.8,51.9],[6,7],
    [[0,77,4.5,4.22],[7,Math.hypot(3.4,29.5)*7.5/9,2.48,5.25]]);
  const span=W;
  // The modern engineering wing wraps the old building on the west.
  // Brownlow Hill has a dark brick plinth, horizontal ribbon glazing and
  // pale cladding below the faceted lab. The east end steps back to red brick.
  for(const [a,b] of [[0,74.75],[79.25,96]])box((a+b)/2,2.14,.13,b-a,4.28,.38,0x524746,0,0,true);
  box(48,5.25,.35,96,1.94,.21,0x182735);
  for(let j=0;j<64;j++)lights(.75+1.5*j,5.25,1.41,1.72,.49,3+(j%4===1?1:0),0xc1e3e4);
  for(const y of [4.35,6.15,11.8])box(48,y,.39,96,.13,.33,0xb2babc);
  for(const x of [5,19,33,47,61,89]){
    box(x,2.14,.42,4.55,4.23,.26,0x9c9a86);
    lights(x-1.45,2.28,1.09,3.57,.59,3);
    for(let j=0;j<4;j++)box(x-.64+j*.84,2.12,.551,.018,4.22,.013,0x797769);
    box(x-1.45,2.31,.61,.74,2.71,.072,0x882a38);
  }
  box(48,8.99,.09,96,5.51,.45,0x5b5251,0,0,true);
  box(48,9,.37,37,5.54,.35,0xbfc2c0);
  for(let j=0;j<38;j++)box(29.5+j,9,.55,.023,5.5,.025,0x7d8386);
  for(let j=0;j<7;j++)box(48,6.75+j*.75,.55,37,.023,.025,0x7d8386);
  for(const x of [12,81,91])windowBay(x,9.21,8.46,1.8,7,1,0x909c9c,.4);
  box(48,13.78,.14,96,4,.42,0x464240);
  for(let j=0;j<48;j++)lights(1+j*2,14.14,1.91,2.61,.39,3,0x97b6c2);
  lobby(box,pane,77,.19,-.25,4.46,4,0x859293);
  for(const s of [-1,1]){
    const at=77+2.42*s;
    box(at,2,.38,.35,4,1.33,0x959d99);
    box(at,.22,.41,.47,.43,1.41,0x4c4e4a);
    blocker(at,.52,.47,1.08);
  }
  box(77,.098,.36,4.59,.18,1.31,0xaea798);
  blocker(77,.43,4.55,.79,.18);
  box(77,4.06,.77,5.88,.37,2.13,0x303c44);
  box(77,3.78,1.75,5.68,.53,.2,0x1f3954);
  nameplate('SCHOOL OF ENGINEERING',77,3.79,5.04,1.868);
  accessPanel(79.39,1.34,1.09);
  // Projecting glazed box with a second skin of dotted blue glass.
  box(48,18.6,-11,30,13.4,25.22,0x364659);
  const street = face.clone();
  function labSide(width){
    const count=Math.round(width/1.875);
    for(let j=0;j<count;j++){
      for(let i=0;i<6;i++){
        const x=(j+.5)*width/count,y=13.25+i*2.13;
        lights(x,y,width/count-.055,2.085,.07,6,[0xd2dedf,0xb9d9eb,0xf4ffff,0xa9d0e9][(j*7+i*13+i*j)%4]);
        if(i%2===0)box(x,y+1.045,.099,.18,.12,.2,0xd6d9d7);
      }
      if(j%2===0)box(j*width/count,18.6,.12,.08,13,.23,0xd6e2e0);
    }
    for(const y of [12.05,18.58,25.13])box(width/2,y,.05,width+.15,.22,.32,0xb8c7ca);
  }
  face.multiply(new T.Matrix4().makeTranslation(33,0,1.61));labSide(30);
  for(const sign of [-1,1]){
    face.copy(street).multiply(new T.Matrix4().makeTranslation(48+15*sign,0,sign<0?-23.61:1.61));
    face.multiply(new T.Matrix4().makeRotationY(sign*Math.PI/2));labSide(25.22);
  }
  face.copy(street);
  for(let j=0;j<5;j++){
    const x=100+j*7.57;
    box(x,8,.13,7.49,16,.45,j%2?0x8e4638:0x783b32,0,0,true);
    if(j%2===0)gable(x,16,7.74,4.95,red,12,.36);
    for(const y of [1,5.4,11.19,15.8])box(x,y,.39,7.56,.19,.3,terra);
    for(const s of [-1,0,1]){
      const at=x+s*1.94;
      for(const [y,h] of [[2.84,2.55],[7.68,3.45],[13.15,2.84]]){
        windowBay(at,y,1.28,h,2,3,terra,.43);
        arch(at,y+h/2,.64,terra,.54,glass);
      }
    }
    if(j%2===0){
      windowBay(x,17.38,1.4,1.72,2,3,terra,.44);
      arch(x,18.25,.7,terra,.56,glass);
      box(x,19.87,-4,.82,3.6,.88,red,0,0,true);
      box(x,21.62,-4,1.03,.25,1.09,terra);
    }
    for(const s of [-1,1])box(x+s*3.4,8,.38,.4,16,.41,red,0,0,true);
  }
  box((96+span)/2,17.47,-4,(span-96),.26,9.1,slate,.4);
  box((96+span)/2,17.47,-12,(span-96),.26,9.1,slate,-.4);
  align([-12.8,51.9],[-16.2,22.4]);
  roof(4.25,14);
  for(const y of [5.64,6.05,11.1,15.25])band(y,.21,.19,terra);
  for(let j=0;j<9;j++){
    const x=(j+.5)*W/9;
    if(j===5||j===8){
      box(x,8,.23,3.48,16,.51,red,0,0,true);
      gable(x,16,3.58,3.44,red,6,.5);
      windowBay(x,16.93,1.25,1.38,2,2,terra,.58);
    }
    const z=(j===5||j===8)?.56:.13;
    for(const [y,h] of [[3.08,3.43],[8.18,3.57],[12.78,2.96]]){
      if(j===7 && y<4){
        stoneArch(x,4,1.24,.66,terra);
        lobby(box,pane,x,.16,-.36,2.46,5.02,0x564339);
        box(x,.076,.2,2.49,.148,1.14,0x897c6c);
        blocker(x,.32,2.46,.67,.18);
        accessPanel(x+1.39,1.29,.91);
      }else {
        windowBay(x,y,1.68,h,2,4,terra,z);
        if(y<4||y>12)arch(x,y+h/2,.84,terra,z+.13,glass);
      }
    }
  }


  // Ashton: pale classical entrance, rusticated stone base and tall sash windows.
  mass([52.6,-24.2,55.8,19.2,36.4,20.6,35.5,8.2,31.7,8.5,29.4,-22.5],
    18.9,0xad6047,[29.4,-22.5],[31.7,8.5],[0]);
  const mid=W/2;
  band(2.12,4.22,.19,stone);
  for(let j=1;j<10;j++)band(j*.42,.022,.2,0x987e6a);
  for(const y of [4.4,14.6,17.8,18.12,18.92])band(y,.23,y>17?.58:.31,stone);
  for(let j=0;j<63;j++)box(.22+j*.49,17.53,.27,.25,.33,.38,stone);
  box(mid,9.51,.37,10.2,19.02,.81,stone);
  for(let i=-4;i<=4;i++){
    if(!i)continue;
    const x=mid+i*3.47,z=Math.abs(i)===1?.84:.28;
    for(const [y,h] of [[2.24,2.48],[6.6,3.05],[11.8,3.05],[16.13,2.25]]){
      windowBay(x,y,1.6,h,4,5,ivory,z);
      box(x,y+h/2+.31,z,.43,.43,.27,stone);
    }
  }
  for(const s of [-1,1])for(const offset of [2.14,4.89]){
    const x=mid+offset*s;
    box(x,9,.97,.53,18,.62,stone);
    for(const y of [4.38,14.5,17.84])box(x,y,1,.95,.46,1,ivory);
  }
  box(mid,1.37,.86,2.38,2.74,.3,0x8c4821);
  arch(mid,2.74,1.19,ivory,1,0x8c4821);
  oakDoors(mid,1.05,0x723214,false);
  box(mid-2.22,1.61,.895,.5,.65,.13,0x25406b);
  for(let i=0;i<4;i++)box(mid-2.22,1.71-i*.08,.97,.36,.024,.03,ivory);
  blocker(mid,.53,10.2,1.03);
  windowBay(mid,8.89,3.1,5.65,5,7,ivory,.95);
  gable(mid,12,4.57,1.35,stone,1.41,1.54);
  box(mid,15.95,.97,5.8,2.24,.49,ivory);
  for(const y of [4.47,14.45,18.12])box(mid,y,.84,10.9,.27,1.35,stone);
  box(mid,15.97,1.339,5.28,1.71,.211,stone);
  for(const s of [-1,1]){
    box(mid,15.97+s*.797,1.47,5.43,.109,.156,ivory);
    box(mid+s*2.547,15.97,1.47,.104,1.48,.141,ivory);
  }
  box(mid,4.89,1.03,4.54,.79,1.07,stone);
  nameplate('ASHTON BUILDING',mid,4.92,3.91,1.583,'#675747',.32);
  box(mid,19,.59,10.48,.32,1.34,stone);
  for(const offset of [-4.68,-2.1,2.1,4.68])box(mid+offset,19.58,.84,.63,1.17,.8,stone);
  for(let j=0;j<18;j++)box(mid-4.2+j*.49,19.55,.98,.14,1.03,.14,ivory);
  box(mid,20.1,.84,10.26,.18,.84,stone);
  for(const s of [-1,1])for(const offset of [2.14,4.89]){
    for(let k=-1;k<=1;k++)box(mid+s*offset+k*.15,9.45,1.28,.045,9.56,.045,0xbca989);
    for(let k=-1;k<=1;k++)box(mid+s*offset,14.2+k*.14,1.05,.85+k*.13,.095,1.12+k*.09,stone);
  }
  for(let j=0;j<12;j++){
    const angle=(j+.5)*Math.PI/12;
    box(mid+1.42*Math.cos(angle),2.74+1.42*Math.sin(angle),1.18,.39,.344,.29,stone,0,angle);
  }
  // Window surrounds, scroll capitals, shield and rusticated entrance blocks.
  for(const sign of [-1,1]){
    const x=mid+sign*1.83;
    box(x,5.85,1.46,.67,.23,.78,ivory);
    box(x,11.99,1.39,.71,.21,.86,ivory);
    add(new T.CylinderGeometry(.19,.24,5.67,16).translate(x,8.94,1.51),ivory);
    for(const y of [5.94,6.11,11.72,11.92])box(x,y,1.48,.56,.155,.63,stone);
    for(const u of [2.14,4.89]){
      for(const side of [-1,1])add(new T.TorusGeometry(.126,.045,6,16)
        .translate(mid+u*sign+side*.301,14.08,1.627),ivory);
    }
    for(let j=0;j<9;j++)for(let i=0;i<3;i++){
      const u=2.04+i*1.09+(j%2)*.24;
      if(Math.abs(u-3.47)<1.06&&j>=2&&j<9)continue;
      box(mid+sign*u,.26+j*.47,.796,1.067,.445,.097,stone);
    }
    lamp(mid+sign*12.28,5.63,.17);
  }
  box(mid,12,1.04,4.61,.31,1.54,stone);
  box(mid,13.65,1,.99,1.62,.98,stone);
  box(mid,5.46,1.07,4.74,.42,1.76,0x9e8971);
  box(mid,5.73,1.18,4.83,.15,1.77,ivory);
  for(let i=-5;i<=5;i++)box(mid+i*.372,12.12,1.53,.217,.195,.28,ivory);
  for(const [r,z,c] of [[.737,1.41,0xb39a7d],[.61,1.54,ivory]]){
    const shield=new T.Shape();
    shield.moveTo(-r,.48);shield.lineTo(r,.48);shield.quadraticCurveTo(r,-.37,0,-.66);
    shield.quadraticCurveTo(-r,-.37,-r,.48);
    add(new T.ExtrudeGeometry(shield,{depth:.16,bevelEnabled:false}).translate(mid,13.68,z),c);
  }
  for(const [u,v] of [[-.29,.21],[.29,.21],[0,-.217]])box(mid+u,13.68+v,1.711,.19,.19,.099,0xb89a77,0,.785);
  // Ashton Street pediment and its row of giant fluted pilasters.
  align([55.8,19.2],[52.6,-24.2]);
  const centre=W/2;
  band(2.15,4.3,.18,stone);
  for(let j=1;j<9;j++)band(j*.47,.027,.19,0xa59380);
  for(const y of [4.45,14.2,17.88,18.24])band(y,.22,.53,stone);
  box(centre,11.44,.25,24.1,13.93,.64,stone);
  gable(centre,18.53,24.86,4.2,stone,4,.87);
  for(let j=0;j<69;j++)box((j+.5)*W/69,17.55,.56,.3,.34,.39,stone);
  for(let j=-4;j<=4;j++){
    if(j===-4)continue; // The rounded bay is modelled with the gallery.
    const x=centre+j*4.59,z=Math.abs(j)<=2?.64:.23;
    windowBay(x,1.85,2.56,1.91,5,2,j===0?ink:ivory,.27);
    arch(x,2.8,1.28,ivory,.41,j===0?ink:glass);
    if(!j){
      box(x,1.4,.48,2.7,2.8,.1,0x653320);
      oakDoors(x,.56,0x48271e);
    }
    for(const [y,h] of [[6.46,2.98],[11.53,3.32],[16.12,2.23]])windowBay(x,y,2.34,h,4,4,ivory,z);
    if(Math.abs(j)<3)box(x,8.94,.64,2.74,.57,.24,0xc0af97);
  }
  for(let j=0;j<6;j++){
    const x=centre+(j-2.5)*4.59;
    box(x,9.36,.73,1.24,9.53,.72,stone);
    for(let k=-3;k<=3;k++)box(x+k*.16,9.33,1.1,.054,8.63,.07,0xbfaf99);
    for(const y of [4.61,4.93,13.78,14.08])box(x,y,.88,1.56,.26,.79,ivory);
    box(x,15.98,.58,1.41,3.19,.28,ivory);
  }
  for(const s of [-1,1]){
    const a=Math.atan2(4.2,12.43);
    box(centre+s*6.2,20.46,1.06,13.3,.27,.43,ivory,0,-s*a);
    for(let j=0;j<18;j++)box(centre+s*(.5+j*.68),22.2-j*.23,1.07,.3,.34,.35,stone,0,-s*a);
  }

  // Thompson Yates: tall paired lights and projecting gabled bays.
  mass([-41.3,-35.6,-36.9,-36,-35.8,-40.2,-32.1,-41.4,-30.4,-62.9,-28,-62.7,-26.9,-75.9,-5.2,-74.2,-5.7,-68.7,-16.8,-69.4,-17.3,-61.9,-15.1,-61.7,-16.6,-39.7,-6.4,-40.6,-6.8,-43.7,-2.7,-44.1,-.6,-25.9,-35.4,-22.8,-35.8,-26.3,-40.4,-26],
    12.15,0x844032,[-35.4,-22.8],[-.6,-25.9],[5,6,7]);
  // Behind the older laboratories, the infill on Dover Street has flush
  // brick panels, narrow white sashes, concrete bands and roof services.
  function labReturn(a,b,positions){
    align(a,b);
    box(W/2,5.87,.016,W,12.59,.064,0x965840,0,0,true);
    for(const y of [.82,4.47,8.21,11.97])band(y,.244,.158,0xb6a697);
    band(12.195,.108,.205,0x544c48);
    band(.17,.68,.089,0x61544f);
    for(const u of positions){
      for(let j=0;j<3;j++){
        const h=j===2?2.12:2.36,y=2.78+j*3.73;
        box(u,y,.072,1.47,h+.29,.098,0x553d35);
        lights(u,y,1.28,h,.129,7,0xb8c6cb);
        for(const s of [-1,1]){
          box(u+s*.661,y,.143,.074,h+.16,.081,ivory);
          box(u,y+s*h/2,.144,1.373,.072,.084,ivory);
        }
        box(u,y+h*.232,.144,1.37,.079,.098,ivory);
        box(u,y-h*.5-.085,.166,1.51,.113,.18,0xa69989);
      }
    }
    for(const x of [1.08,W-.716]){
      box(x,6.11,.184,.114,12.21,.123,ink);
      for(const y of [1.4,5.46,9.46])box(x,y,.169,.191,.081,.235,0x615656);
    }
  }
  labReturn([-5.2,-74.2],[-26.9,-75.9],[3.61,6.53,11.26,15.92,18.83]);
  box(W/2,12.16,-2.69,W,.081,5.32,0x655b56);
  box(W-5.36,12.175,-8.99,10.48,.073,7.8,0x605754);
  box(14.6,12.96,-4.05,5.25,1.6,2.98,0x907e73);
  for(let i=0;i<10;i++)box(14.6,12.31+i*.142,-2.51,4.86,.088,.127,0x474649);
  for(const x of [4.18,6.39,8.54]){
    box(x,12.58,-3.24,1.84,.84,1.93,0xb4b3ac);
    add(new T.CylinderGeometry(.65,.65,.138,16).translate(x,13.05,-3.24),0x454448);
  }
  labReturn([-26.9,-75.9],[-28,-62.7],[2.82,7.29,10.24]);
  labReturn([-5.7,-68.7],[-5.2,-74.2],[2.32]);
  align([-35.4,-22.8],[-.6,-25.9]);

  roof(4.4,14);
  for(let j=0;j<9;j++){
    const x=(j+.5)*W/9, prominent=j===0||j===3||j===8;
    if(prominent){
      box(x,6.86,.19,3.81,13.72,.58,red,0,0,true);
      gable(x,13.72,4,2.43,red,5,.52);
      windowBay(x,12.69,2.22,1.43,3,1,ivory,.56);
      box(x-1.45,14,-2,.66,5,.75,red,0,0,true);
    }
    for(const [y,h] of [[2.93,4.3],[8.78,4.62]]){
      const z=prominent?.58:.16;
      windowBay(x,y,2.24,h,2,3,terra,z);
      for(const side of [-1,1])box(x+side*1.14,y,z+.14,.08,h,.08,ivory);
      box(x,y,z+.166,.11,h+.14,.096,ivory);
      box(x,y+h*.17,z+.17,2.31,.111,.094,ivory);
    }
  }
  band(5.64,.17,.86,ink);
  band(5.91,.18,.76,terra);
  for(let i=0;i<56;i++){
    const x=(i+.5)*W/56;
    box(x,11.58,.063,.29,.65,.17,ink);
    box(x,11.26,.18,.39,.12,.24,terra);
  }
  for(let j=0;j<9;j++){
    const x=(j+.5)*W/9;
    if(j===0 || j===3 || j===8){
      for(const side of [-1,1]){
        box(x+side*1.8,6.85,.48,.27,13.7,.36,terra);
        box(x+side*1.8,13.91,.48,.38,.27,.52,terra);
      }
      box(x,15.3,.58,.18,2.35,.22,terra);
      box(x,16.58,.58,.3,.35,.3,terra);
    }
  }

  // Recessed northern wings
  mass([-4.6,-61.9,9.4,-63.5,11.9,-39,17.8,-39.5,12.29,-33.19,-1.3,-31.8],
    14.9,red,[-1.3,-31.8],[12.29,-33.19]);
  for(const y of [4.4,9.5,14.9])band(y,.23,.26,stone);
  roof(4.3,10.4);
  for(let j=0;j<4;j++){
    const x=(j+.5)*W/4;
    const bay=j===0||j===2;
    if(bay){
      box(x,8,.27,4,16,.67,red,0,0,true);
      gable(x,16,4.56,3.07,red,6,.64);
      oculus(x,16.89,.53,.66);
      for(const s of [-1,1]){
        box(x+s*1.81,8,.66,.29,16,.26,terra);
        box(x+s*1.81,16.22,.66,.38,.59,.37,terra);
      }
    }
    for(const y of [2.5,6.97,12.28]){
      windowBay(x,y,bay?2.73:1.67,2.8,bay?4:2,3,stone,bay?.7:.12);
      if(bay)box(x,y+1.69,.82,3.21,.38,.37,stone);
    }
    if(!bay)box(x,14,-4,.92,10,.97,red,0,0,true);
  }
  // The lower bridge between Johnston and Holt contains a closed iron gate.
  align([12.29,-33.19],[18.3,-33.8]);
  const gx=W/2;
  box(gx,3.69,-2.22,W,7.38,4.48,red,0,0,true);
  stoneArch(gx,2.35,2.31,.49,terra);
  box(gx,1.196,.077,4.62,2.41,.06,0x151c21);
  add(new T.CircleGeometry(2.31,32,0,Math.PI).translate(gx,2.35,.111),0x151c21);
  for(let i=-15;i<=15;i++){
    const x=i*.146,h=2.33+Math.sqrt(2.305**2-x*x);
    box(gx+x,h/2,.215,i%5?.031:.074,h,.069,0x44484a);
    if(i%5===0)box(gx+x,1.72,.26,.11,.11,.055,0xb99a64,0,.785);
  }
  for(const y of [.22,1.71,2.24])box(gx,y,.24,4.61,.071,.087,0x565759);
  for(const y of [4.97,6.63,7.38])band(y,.16,.34,stone);
  windowBay(gx,5.83,2.88,1.12,4,1,stone,.26);
  box(gx,4.67,.61,.36,.71,.16,stone);
  for(let i=0;i<29;i++)box(.1+i*.208,7.96,.073,.037,1.08,.037,ink);
  for(const y of [7.64,8.44])box(gx,y,.07,W,.055,.058,ink);
  lamp(gx,7.16,.31);lamp(.32,3.64,.35);
  // George Holt: leave the mapped footway open below Ashton Street arch.
  mass([38.5,-32.15,37.9,-37.6,29.3,-36.8,29.5,-34.9,18.3,-33.8,15.6,-61.1,36.5,-63.1,36.6,-60.7,49.8,-61.9,52,-33.45],
    16.3,0x994934,[18.3,-33.8],[29.5,-34.9],[1,8,9]);
  roof(4.46,14);
  function oculus(x,y,r,z){
    glazed(new T.CircleGeometry(r,24).translate(x,y,z+.03));
    add(new T.TorusGeometry(r,.107,7,24).translate(x,y,z+.06),stone);
    for(const a of [0,Math.PI/2])box(x,y,z+.07,r*2,.05,.079,ink,0,a);
  }
  function stripedArch(x){
    const r=1.77,y=3.07;
    arch(x,y,r,terra,.57,0x23433e);
    for(let j=0;j<17;j++){
      const a=j*Math.PI/17,b=(j+1)*Math.PI/17,shape=new T.Shape();
      shape.absarc(0,0,r+.6,a,b,false);
      shape.absarc(0,0,r,b,a,true);
      shape.closePath();
      add(new T.ExtrudeGeometry(shape,{depth:.88,bevelEnabled:false,curveSegments:3})
        .translate(x,y,-.06),j%2?stone:terra);
    }
    for(const t of [-1,1])for(let j=0;j<8;j++)
      box(x+t*2.07,.192+j*.384,.37,.6,.384,.9,j%2?stone:terra);
    box(x,y,.53,3.55,.12,.34,stone);
    blocker(x,.36,4.76,.82);
  }
  // The projecting laboratory bay sits above the left glazed arch.
  const bayX=3.08,tower=8.62;
  stripedArch(bayX);
  windowBay(bayX,1.66,3.2,2.54,4,2,stone,.31);
  box(bayX,10.8,.24,5.6,10.68,.64,red,0,0,true);
  gable(bayX,16.14,5.74,3.81,red,8,.57);
  for(const s of [-1,1]){
    windowBay(bayX+s*1.19,14.28,1.46,2.57,2,2,stone,.62);
    box(bayX+s*.91,17.86,.59,1.95,.16,.23,stone);
  }
  oriel(bayX,8.6,3.8,3.9,.55,stone);
  for(const y of [5.57,6.27,10.97])box(bayX,y,.62,5.65,.28,1.81,stone);
  for(let j=-3;j<=3;j++)box(bayX+j*.77,5.94,.85,.34,.61,1.19,terra);
  for(let j=-14;j<=14;j++)box(bayX+j*.185,11.56,1.38,.052,1,.052,ink);
  box(bayX,12,1.38,5.31,.073,.09,ink);
  // Continuous tower returns carry the four-sided roof and the belfry.
  box(tower,10,-1.72,5.2,20,5.2,red,0,0,true);
  for(const y of [4.66,10.49,15.76,19.89])box(tower,y,-1.72,5.47,.32,5.47,stone);
  for(const y of [2.26,7.59,12.84])windowBay(tower,y,y<4?2.94:2,2.77,y<4?3:2,2,stone,.96);
  arch(tower,14.22,1,stone,1.08,glass);
  windowBay(tower,17.97,3.86,2.47,4,1,stone,.96);
  nameplate('GEORGE HOLT BUILDING',tower,5.38,4.69,.907,'#f4dfbd',.276);
  blocker(tower,.46,5.2,.92);
  add(new T.ConeGeometry(4.16,6.8,4).rotateY(Math.PI/4).translate(tower,23.4,-1.72),slate);
  box(tower,26.85,-1.72,.086,1.97,.086,ink);
  align([29.3,-36.8],[37.9,-37.6]);
  const door=W/2;
  for(const y of [1.07,5.63,10.28,15.91])band(y,.18,.29,stone);
  gable(door,16.31,5.46,3.42,red,6,.28);
  oculus(door,17.24,.51,.29);
  for(const y of [7.92,13.1]){
    windowBay(door,y,3.15,3.18,3,2,stone,.19);
    for(const t of [-1,1])windowBay(door+t*3.16,y,1.63,2.66,2,2,stone,.15);
  }
  box(door,1.54,.24,3.55,3.08,.52,0x593223);
  stripedArch(door);
  for(const t of [-1,1]){
    lights(door+t*.854,1.886,1.36,1.72,.507,4);
    box(door+t*.14,1.16,.556,.05,.5,.11,stone);
    box(door+t*.856,.54,.53,1.38,.64,.08,0x74422c);
  }
  accessPanel(door-2.69,1.4,.05);
  align([52,-33.45],[49.8,-61.9]);
  const entry=W/2;
  roof(4.02,13.4);
  for(const y of [.7,4.67,10.07,15.08,16.3])band(y,.23,.27,stone);
  for(let j=0;j<7;j++){
    const x=entry+(j-3)*3.91;
    if(j!==3){
      windowBay(x,2,2.1,2,3,2,stone);
      arch(x,3,1.05,terra,.24,glass);
    }
    for(const y of [7,12.35]){
      windowBay(x,y,2.27,3.24,3,3,stone);
      arch(x,y+1.63,1.14,terra,.23,glass);
    }
    if(j===0||j===3||j===6){
      gable(x,16.32,4.87,3.84,red,6,.38);
      windowBay(x,17.29,1.66,1.32,3,2,stone,.42);
    }
  }
  // Striped voussoirs around the original physics school entrance.
  box(entry,1.59,.32,3.08,3.18,.29,0x48271e);
  arch(entry,3.18,1.54,stone,.58,0x28574c);
  for(let j=0;j<15;j++){
    const a=j*Math.PI/15;
    add(new T.RingGeometry(1.55,2.14,3,1,a,.206).translate(entry,3.18,.8),j%2?stone:terra);
  }
  for(const s of [-1,1]){
    for(let j=0;j<8;j++)box(entry+s*1.88,.2+j*.4,.41,.67,.39,.79,j%2?stone:terra);
    lights(entry+s*.67,2,1,1.43,.48,3,0x806658);
    box(entry+s*.12,1.13,.52,.08,.51,.09,stone);
  }
  box(entry-2.72,1.88,.26,.92,1.24,.14,0x243971);
  for(let j=0;j<3;j++)box(entry-2.72,1.82-j*.17,.35,.78,.033,.03,ivory);
  nameplate('GEORGE HOLT',entry-2.72,2.13,.82,.35,'#ffffff',.118);
  nameplate('PHYSICS',entry,3.78,1.37,.82,'#d6c38e',.29);
  for(const s of [-1,1]){
    box(entry+s*1.28,1.53,.58,.28,3.04,.41,stone);
    box(entry+s*.65,.74,.51,.96,.66,.1,0x37231b);
    box(entry+s*.66,2.04,.55,1.1,.073,.08,0x342a22);
    box(entry+s*.119,1.18,.64,.046,.43,.14,0xc69b61);
  }
  box(entry,3.04,.61,2.8,.3,.41,stone);
  accessPanel(entry+1.86,1.39,.88);
  blocker(entry,.43,4.35,.85);

  // Ashton Street. Local +z faces the library. The two portals sit on
  // the ends of the mapped bridge, with the open gates folded inwards.
  align([52.2,-31],[50.9,-44.5]);
  const depth=W,archRadius=2.48,springLine=3.94,rail=0x24252b,limestone=0xd5c7b2;
  const portal=face.clone();
  box(2.66,springLine/2,-depth/2,.42,springLine,depth,red,0,0,true);
  box(-4.71,5.61,-depth/2,4.52,11.22,depth,0x9d593e,0,0,true);
  const archShape=new T.Shape();
  archShape.moveTo(-archRadius,springLine);
  archShape.absarc(0,springLine,archRadius,Math.PI,0,true);
  archShape.lineTo(archRadius,11.22);archShape.lineTo(-archRadius,11.22);archShape.closePath();
  add(new T.ExtrudeGeometry(archShape,{depth,bevelEnabled:false,curveSegments:24})
    .translate(0,0,-depth),0xe1d8c8);
  // Each rib and wedge has an underside and two returns into the vault.
  function voussoir(r,w,z,d,a,b,c){
    const shape=new T.Shape();
    shape.absarc(0,0,r+w,a,b,false);
    shape.absarc(0,0,r,b,a,true);shape.closePath();
    add(new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,curveSegments:b-a>1?24:2})
      .translate(0,springLine,z),c);
  }
  for(const s of [-1,1]){
    face.copy(portal).multiply(new T.Matrix4().makeRotationY(-s*Math.PI/2)
      .setPosition(s*2.45,0,-depth/2));
    box(0,.22,.03,depth,.44,.19,limestone);
    box(0,3.81,.038,depth,.31,.24,stone);
    box(0,3.62,.05,depth,.084,.19,limestone);
    for(const x of [-4.5,0,4.5]){
      if(s<0){
        windowBay(x,2.01,1.56,2.36,2,3,ivory,.07);
        box(x,3.04,.242,1.48,.29,.055,0x4a4c4a);
        for(let k=0;k<5;k++)box(x,2.92+k*.056,.28,1.5,.021,.04,limestone);
      }else{
        box(x,2,.041,3.37,2.95,.093,0x282325);
        for(let k=-11;k<=11;k++)box(x+.145*k,2,.122,.034,3,.052,rail);
        for(const y of [.5,1.32,3.43])box(x,y,.123,3.39,.068,.068,rail);
      }
    }
    for(const x of [-2.25,2.25])box(x,1.81,.091,.43,3.62,.23,red,0,0,true);
  }
  face.copy(portal);
  for(const z of [-.19,-depth/3,-2*depth/3,-depth+.19]){
    voussoir(2.36,.16,z-.13,.26,0,Math.PI,limestone);
    for(const dz of [-.16,.16])voussoir(2.42,.08,z+dz-.037,.074,0,Math.PI,stone);
  }
  // Wrought-iron fan rail and continuous square fret over the street gates.
  const gateZ=-.48;
  for(const y of [3.18,3.74])box(0,y,gateZ,4.82,.074,.087,rail);
  for(const s of [-1,1]){
    for(let j=0;j<=14;j++){
      const z=gateZ-j*.152;
      box(s*2.12,1.6,z,.047,3.01,.041,rail);
      add(new T.OctahedronGeometry(1).scale(.069,.16,.069).translate(s*2.12,3.16,z),rail);
    }
    for(const y of [.19,.86,2.85])box(s*2.12,y,gateZ-1.064,.072,.072,2.22,rail);
    box(s*2.12,1.65,gateZ,.119,3.3,.125,rail);
    blocker(s*2.25,gateZ-1.06,.39,2.28,3.25);
    for(let j=0;j<5;j++){
      const x=s*(.25+j*.425);
      for(const [u,v,w,h] of [[0,0,.032,.54],[.16,.164,.32,.032],[.31,.046,.032,.26],
        [.21,-.072,.23,.032],[.11,-.143,.032,.17],[.26,-.216,.33,.032]]){
        box(x+s*u,3.46+v,gateZ,w,h,.052,rail);
      }
    }
  }
  box(0,3.46,gateZ,.5,.54,.091,rail);
  for(let i=0;i<8;i++)box(0,3.46,gateZ+.056,.398,.024,.04,limestone,0,i*Math.PI/8);
  // The paired seated sphinxes on the court cornice face out over the lawn.
  function sphinx(x){
    const carved=(y,z,w,h,d,c=limestone,tilt=0)=>add(new T.SphereGeometry(1,12,8)
      .scale(w,h,d).rotateX(tilt).translate(x,y,z),c);
    box(x,11.58,-.12,1.31,.51,2.76,limestone);
    box(x,11.88,-.12,1.44,.16,2.87,stone);
    for(let k=-6;k<=6;k++)box(x+k*.093,11.63,1.269,.04,.31,.054,stone);
    carved(12.29,-.36,.51,.436,.96);
    carved(12.53,.217,.449,.641,.43,stone,-.27);
    for(const side of [-1,1]){
      add(new T.SphereGeometry(1,10,7).scale(.243,.339,.55).translate(x+side*.332,12.24,-.82),limestone);
      add(new T.SphereGeometry(1,10,7).scale(.17,.142,.59).translate(x+side*.226,12.071,.729),stone);
      for(let k=-1;k<=1;k++)carveToe(side,k);
    }
    function carveToe(side,k){
      add(new T.SphereGeometry(.069,7,5).translate(x+side*.226+k*.085,12.056,1.277),limestone);
    }
    carved(13.076,.33,.366,.495,.383,limestone);
    carved(13.13,.535,.252,.35,.254,stone);
    carved(13.12,.794,.063,.094,.067);
    box(x,12.79,.73,.142,.293,.118,limestone,.24);
    for(const s of [-1,1]){
      box(x+s*.122,13.21,.766,.119,.028,.036,0x988972);
      box(x+s*.284,13.007,.467,.099,.64,.27,limestone,.29);
    }
    box(x,13.366,.54,.584,.074,.48,stone);
  }
  for(let end=0;end<2;end++){
    if(end)face.copy(portal).multiply(new T.Matrix4().makeTranslation(0,0,-depth)).multiply(new T.Matrix4().makeRotationY(Math.PI));
    const side=end?1:-1;
    box(0,9.24,.071,8.01,4.19,.19,limestone);
    for(const s of [-1,1]){
      box(s*3.17,5.66,.09,1.43,11.32,.29,limestone);
      for(let j=0;j<10;j++)box(s*3.18,.196+j*.39,.24,1.46,.367,.45,stone);
      for(const y of [.24,3.72,3.91])box(s*3.18,y,.238,1.55,y<1?.48:.145,.57,ivory);
      for(let j=0;j<6;j++)box(s*3.68,4.23+j*.52,.242,.49,.492,.4,stone);
    }
    voussoir(2.4,1.01,-.1,.439,0,Math.PI,0x8f7d6b);
    for(let j=0;j<23;j++){
      voussoir(2.39,.85,.23,j===11?.44:.265,(j+.018)*Math.PI/23,(j+.982)*Math.PI/23,j%2?stone:0xe1d0b7);
    }
    for(const [r,w,d,c] of [[2.32,.095,.55,ivory],[3.22,.13,.56,stone],[3.35,.068,.49,ivory]])
      voussoir(r,w,-.019,d,0,Math.PI,c);
    box(0,6.91,.429,.52,1.11,.54,ivory);
    for(let k=-2;k<=2;k++)box(.087*k,6.95,.706,.036,.53,.04,limestone);
    for(const y of [7.46,10.83,11.27])box(0,y,.34,8.25,.3,.62,stone);
    for(let i=0;i<18;i++)box(-3.74+.44*i,10.56,.42,.23,.27,.32,ivory);
    for(const s of [-1,1]){
      box(s*1.98,9.03,.31,.26,2.94,.38,ivory);
      box(s*1.98,10.45,.36,.43,.23,.54,stone);
      if(end)sphinx(s*3.19);
    }
    windowBay(0,9.02,3.37,2.43,4,4,ivory,.31);
    for(const y of [2.04,5.12,8.89])windowBay(5.36*side,y,1.48,2.12,3,4,ivory,.19);
    gable(0,11.35,8.19,1.62,stone,2,.61);
  }

  const atlas=document.createElement('canvas');
  atlas.width=1024;atlas.height=768;
  const pen=atlas.getContext('2d');
  for(let t=0;t<8;t++){
    pen.save();pen.translate(t%4*256,Math.floor(t/4)*384);
    const fill=(c,x,y,w,h)=>{pen.fillStyle=c;pen.fillRect(x,y,w,h)};
    const outer=['#ad5941','#914a35','#e0d1b6'][t];
    const grad=pen.createLinearGradient(0,0,40,380);
    grad.addColorStop(0,t===6?'#d3edf2':'#7d99a6');
    grad.addColorStop(.5,t===6?'#81b8d0':'#425664');
    grad.addColorStop(1,t===6?'#457f99':'#202932');
    fill(grad,0,0,256,384);
    if(t===4 || t===1)for(let j=0;j<15;j++)fill('#ded7c96b',0,j*10,256,7);
    if(t===5)for(let j=0;j<9;j++)fill('#dfceae7f',0,j*10,256,9);
    if(t<3){
      const trim=t===2?'#eae5d6':'#ba9476';
      for(let i=1;i<4;i++)fill(trim,64*i-3,0,i===2?10:4,384);
      for(let j=1;j<6;j++)fill(trim,0,j*64,256,j===2?9:4);
      for(let i of [32,23]){
        pen.lineWidth=i;pen.strokeStyle=i===32?'#452f28':outer;pen.strokeRect(5,5,245,373);
      }
      fill('#00000044',21,21,214,13);
    }
    if(t===6)for(let i=0;i<256;i+=8)for(let j=0;j<384;j+=8)fill('#d6f6ff99',i,j,4,4);
    pen.restore();
  }
  const panes=new T.CanvasTexture(atlas);
  panes.colorSpace=T.SRGBColorSpace;panes.anisotropy=4;
  const tile=document.createElement('canvas');
  tile.width=512;tile.height=256;
  const ctx=tile.getContext('2d');
  ctx.fillStyle='#bcad9d';ctx.fillRect(0,0,512,256);
  for(let row=0;row<16;row++)for(let col=-1;col<16;col++){
    const v=199+Math.round(50*(.5+.5*Math.sin(row*242+col*135+row*col*8.31)));
    const x=col*32+16*(row%2),y=row*16;
    ctx.fillStyle='rgb('+[v,v-6,v-6].join(',')+')';
    ctx.fillRect(x,y,30.7,14.6);
    ctx.fillStyle='#ffefe32b';ctx.fillRect(x,y,31,1);
    ctx.fillStyle='#20151738';ctx.fillRect(x,y+13,31,1.5);
    for(let i=0;i<27;i++)ctx.fillRect(x+(v*i*1.72)%30,y+(v*i*.32)%14,1,1);
  }
  const map=new T.CanvasTexture(tile);
  map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
  group.add(new T.Mesh(mergeGeometries(clear),clearGlass(T,.23,1.38)));
  for(const parts of [brick,detail,glazing]){
    const mat=new T.MeshLambertMaterial({vertexColors:true,map:parts===brick?map:parts===glazing?panes:null});
    if(parts===glazing)reflectPanes(mat,[],.15,1.63);
    group.add(new T.Mesh(mergeGeometries(parts),mat));
    parts.forEach(g=>g.dispose());
  }
  return group;
}
