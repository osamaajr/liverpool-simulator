import {seatFoundation} from './ashton-grade.js';
// Northern district. The local x axis runs along each mapped elevation,
// positive z faces the street. All bays and roof details are generated here.
import {toPts,rng} from '../geom.js';
import {lobby} from './quad.js';

const wards=['w264210368','w264210362','w264210361'];
export const ids=[...wards,'w42737216','w42733258','w1037383969',
  'w250004870','w236634927','w420089761','w250004872','r16220757'];

export default function north(T,data,buildings){
  const group=new T.Group(), byId=new Map(data.buildings.map(b=>[b.id,b]));
  const random=rng(902), steel=0x555b60,tin=0xa4b1b8,slate=0x41484f, dark=0x222a31;
  const chalk=0xe8e2d6,cream=0xd7cbb6,terra=0xb85438,brick=0x844332,clay=0x6b4236;
  const blue=0x1e3c62, pi=Math.PI;
  const basis=new T.Matrix4(),local=new T.Matrix4(),point=new T.Vector3(),normal=new T.Vector3();
  const color=new T.Color(),unit=new T.BoxGeometry(),flat=new T.PlaneGeometry();
  const scale=new T.Vector3(),rot=new T.Quaternion(),euler=new T.Euler(),normalMatrix=new T.Matrix3();
  let W,H,ring,entry,record,pad,cache={};
  const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const texture=(canvas,repeat=false)=>{
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    if(repeat)map.wrapS=map.wrapT=T.RepeatWrapping;
    return map;
  };

  // One running bond texture and a shared set of painted sash and
  // curtain-wall lights, with slight variations in blind positions.
  const bond=canvas(512,256),bctx=bond.getContext('2d');
  bctx.fillStyle='#bfafa2';bctx.fillRect(0,0,512,256);
  for(let y=0;y<16;y++)for(let x=-1;x<16;x++){
    const v=Math.round(184+random()*71);
    bctx.fillStyle='rgb('+[v,v-5,v-9]+')';
    const left=32*x+16*(y%2);
    bctx.fillRect(left,y*16,30.6,14.7);
    bctx.fillStyle='#38271b44';bctx.fillRect(left,y*16+13,31,1.3);
    for(let j=0;j<19;j++)bctx.fillRect(left+random()*30,y*16+random()*15,1.3,1.3);
  }
  const glass=canvas(1024,1024),c=glass.getContext('2d');
  for(let i=0;i<16;i++){
    c.save();c.translate(i%4*256,(i>>2)*256);
    const fill=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
    const grad=c.createLinearGradient(0,0,i%2?32:-16,256);
    const mirror=i>=8;
    grad.addColorStop(0,mirror?'#a4ced8':'#85949c');
    grad.addColorStop(.5,mirror?'#6592af':'#42525c');
    grad.addColorStop(.53,mirror?'#506d81':'#36444e');
    grad.addColorStop(1,mirror?'#2f424d':'#19202a');
    fill(grad,0,0,256,256);
    for(let j=0;j<9;j++){
      const y=121+random()*49;
      fill('#16252e38',j*31,y,32,148);
      for(let k=0;k<3;k++)fill('#fedcae33',j*31+k*10,y+10,5,11);
    }
    if(i%4===1||i%4===3)for(let k=0;k<5+(i%4)*3;k++)fill('#e5dbbb63',0,k*6,256,4);
    for(let k=0;k<3;k++)if(random()<.42)fill('#fff1c676',12+random()*174,16+random()*50,48,3);
    const mull=i<4?'#ddd4bd':i<8?'#878582':'#263849';
    if(i<4){
      fill(mull,124,0,8,256);fill(mull,0,97,256,8);
      if(i<2)for(let j=1;j<6;j++)fill(mull,0,42*j,256,3);
    }else if(i<8||i>=12){
      for(let j=1;j<3;j++)fill(mull,j*85,0,4,256);
      fill(mull,0,59,256,6);
    }
    c.strokeStyle=mull;c.lineWidth=14;c.strokeRect(4,4,248,248);
    fill('#00000027',10,10,236,13);
    c.restore();
  }
  const labels=canvas(1024,4096),pen=labels.getContext('2d');
  let row=0;
  const mats={
    color:new T.MeshLambertMaterial({vertexColors:true}),
    masonry:new T.MeshLambertMaterial({vertexColors:true,map:texture(bond,true)}),
    window:new T.MeshLambertMaterial({vertexColors:true,map:texture(glass)}),
    glass:new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0x6599ab,opacity:.28}),
    signs:new T.MeshBasicMaterial({map:texture(labels),alphaTest:.38})
  };
  // Batch by building and material for frustum culling. Transform reusable
  // unit shapes directly into the batch to avoid allocating one mesh per pane.
  function add(geo,x,y,z,w,h,d,tint,kind='color',rx=0,ry=0,rz=0,uvIndex=0){
    const q=cache[kind]??={p:[],n:[],rgb:[],uv:[],idx:[]};
    const offset=q.p.length/3;
    local.compose(point.set(x,y,z),rot.setFromEuler(euler.set(rx,ry,rz)),scale.set(w,h,d)).premultiply(basis);
    normalMatrix.getNormalMatrix(local);
    color.set(tint);
    const {position:p,normal:n,uv}=geo.attributes;
    for(let i=0;i<p.count;i++){
      point.fromBufferAttribute(p,i).applyMatrix4(local);
      normal.fromBufferAttribute(n,i).applyNormalMatrix(normalMatrix);
      q.p.push(point.x,point.y,point.z);
      q.n.push(normal.x,normal.y,normal.z);
      q.rgb.push(color.r,color.g,color.b);
      if(kind==='masonry')q.uv.push((point.x+point.z)/4,point.y/2);
      if(kind==='window')q.uv.push((uvIndex%4+.018+uv.getX(i)*.964)/4,1-((uvIndex>>2)+.982-uv.getY(i)*.964)/4);
      if(kind==='signs')q.uv.push(uv.getX(i),1-(uvIndex+1-uv.getY(i))/64);
    }
    for(let i=0;i<(geo.index?.count??p.count);i++)q.idx.push(offset+(geo.index?geo.index.getX(i):i));
  }
  function finish(id){
    for(const [k,q] of Object.entries(cache)){
      const g=new T.BufferGeometry();
      for(const [a,v,n] of [['position',q.p,3],['normal',q.n,3],['color',q.rgb,3],['uv',q.uv,2]])
        if(v.length)g.setAttribute(a,new T.Float32BufferAttribute(v,n));
      g.setIndex(q.idx);
      seatFoundation(g,record,pad);
      const mesh=new T.Mesh(g,mats[k]);mesh.name=id+' / '+k;group.add(mesh);
    }
    cache={};
  }
  const box=(x,y,z,w,h,d,t,kind='color',rx=0,rz=0)=>add(unit,x,y,z,w,h,d,t,kind,rx,0,rz);
  const wall=(x,y,z,w,h,d,t)=>box(x,y,z,w,h,d,t,'masonry');
  const pane=(x,y,z,w,h)=>add(flat,x,y,z,w,h,1,0xffffff,'glass');
  const light=(x,y,z,w,h,t=0,tint=0xffffff)=>add(flat,x,y,z,w,h,1,tint,'window',0,0,0,t+Math.floor(random()*4));
  const band=(y,h,d,t)=>box(W/2,y,0,W+.08,h,d*2,t);
  const line=(x,y,z,w,h,t)=>add(flat,x,y,z,w,h,1,t);
  function sign(str,x,y,z,w,h,fg='#faf6e9',bg=null,font='bold 48px Arial'){
    if(row>=64)throw new Error('Northern building sign atlas is full');
    pen.save();pen.translate(512,64*row+49);
    if(bg){pen.fillStyle=bg;pen.fillRect(-512,-49,1024,64)}
    pen.font=font;pen.fillStyle=fg;pen.textAlign='center';
    pen.scale(954/Math.max(1,pen.measureText(str).width),1);
    pen.fillText(str,0,0);pen.restore();
    add(flat,x,y,z,w,h,1,0xffffff,'signs',0,0,0,row++);
  }
  function blocker(x,z,w,d,top=3){
    const r=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
      point.set(x+i*w/2,0,z+j*d/2).applyMatrix4(basis);return [point.x,point.z];
    });
    const X=r.map(p=>p[0]),Z=r.map(p=>p[1]);
    buildings.grid.add({rings:[r],base:pad,top:pad+top},Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z));
  }
  function orient(a,b){
    const dx=b[0]-a[0],dz=b[1]-a[1];W=Math.hypot(dx,dz);
    basis.makeRotationY(-Math.atan2(dz,dx)).setPosition(a[0],0,a[1]);
  }
  function edge(i){orient(ring[(i+1)%ring.length],ring[i])}
  function main(id,height,t,masonry,door){
    const b=byId.get(id);ring=toPts(b.rings[0]);H=height;entry=door;
    record=buildings.records.find(r=>r.id===id);
    pad=record.pad;
    const s=new T.Shape();
    ring.forEach(([x,z],i)=>{
      s[i?'lineTo':'moveTo'](x,-z);
      if(door&&i===door.i){
        edge(i);
        door.x=door.x??W/2;
        point.set(door.x,0,.5).applyMatrix4(basis);
        pad=buildings.heightAt(point.x,point.z);
        record.top=pad+Math.max(record.h,height);
        const {x:cx,w,k}=door;
        for(const [u,v] of [[w/2,0],[w/2,-3.3],[-w/2,-3.3],[-w/2,0]]){
          point.set(cx+u,0,v).applyMatrix4(basis);s.lineTo(point.x,-point.z);
        }
        box(cx,(height+k)/2,-1.65,w+.04,height-k,3.297,t,masonry?'masonry':'color');
      }
    });
    for(const r of b.rings.slice(1))s.holes.push(new T.Path(toPts(r).map(([x,z])=>new T.Vector2(x,-z))));
    basis.identity();
    const g=new T.ExtrudeGeometry(s,{depth:H,bevelEnabled:false}).rotateX(-pi/2);
    add(g,0,0,0,1,1,1,t,masonry?'masonry':'color');
  }
  function sides(f){
    for(let i=0;i<ring.length;i++){
      edge(i);
      if(W>1.95)f(i);
    }
  }
  const avoids=(i,x,w)=>entry?.i===i && Math.abs(x-entry.x)<(w+entry.w)/2+.14;
  function groundBand(i,y,h,d,c){
    if(entry?.i!==i)return band(y,h,d,c);
    const {x,w}=entry;
    for(const [a,b] of [[0,x-w/2],[x+w/2,W]])box((a+b)/2,y,0,b-a,h,d*2,c);
  }
  function entrance(name,trim,fascia=blue,steps=1){
    const {x,i,w,k}=entry;
    edge(i);
    const base=steps*.12;
    lobby(box,pane,x,base,-.37,w-.1,k-base-.01,trim);
    box(x,k-.12,.72,w+1.2,.24,2.56,trim);
    box(x,k-.39,1.83,w+1.04,.56,.29,fascia);
    sign(name,x,k-.39,1.99,w+.68,.42);
    for(const s of [-1,1]){
      const at=x+s*(w/2+.15);
      box(at,k/2,.28,.34,k,1.36,trim);
      box(at,.22,.34,.44,.44,1.38,fascia);
      box(at,base+1.31,1,.16,.31,.13,dark);
      box(at,base+1.36,1.07,.096,.034,.023,0x77d59b);
      box(x+s*w*.28,k-.27,.8,.78,.05,.18,0xffe5ba);
    }
    for(let j=0;j<steps;j++)box(x,.06+j*.12,.38+(steps-j)*.16,w+.99,.12,1.7+(steps-j)*.32,j%2?0xaba69a:cream);
    blocker(x,.5,w+.89,1.09);
    if(steps>1)blocker(x,1.1+steps*.16,w+.98,steps*.32,.49);
  }
  const halfDisc=new T.CircleGeometry(1,12,0,pi),rim=new T.RingGeometry(1,1.145,12,1,0,pi);
  const arch=(x,y,r,z,t)=>add(rim,x,y,z,r,r,1,t);
  function gable(x,y,z,w,h,d,t){
    const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.closePath();
    add(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),x,y,z-d,1,1,1,t,'masonry');
    for(const a of [-1,1])box(x+a*w/4,y+h/2,z-d/2,Math.hypot(w/2,h)+.22,.18,d+.41,slate,'color',0,-a*Math.atan2(h,w/2));
  }
  function hip(x,y,z,w,d,h){
    add(new T.CylinderGeometry(.22,.7071,1,4).rotateY(pi/4),x,y+h/2,z,w,h,d,slate);
    add(new T.CylinderGeometry(.035,.3,1.49,8),x,y+h+.66,z,1,1,1,tin);
    box(x,y+h+1.42,z,.048,.88,.048,steel);
    box(x,y,z,w+.13,.21,d+.13,0x4c3633);
  }
  function shaft(x,y,z,r,h,t,n=8){
    add(new T.CylinderGeometry(1,1,1,n),x,y,z,r,h,r,t);
  }
  function frame(x,y,z,w,h,arched=true,t=terra){
    line(x,y,z,w+.29,h+.29,t);
    light(x,y,z+.02,w,h);
    if(arched){
      add(halfDisc,x,y+h/2,z+.026,w/2,w/2,1,0x495f67);
      arch(x,y+h/2,w/2,z+.047,t);
      line(x,y+h/2,z+.035,w,.082,chalk);
    }
    box(x,y-h/2-.12,z,w+.43,.145,.32,t);
  }

  // The former Royal Infirmary's three open loggias on Dover Street.
  function arcade(x,base,w,h,count,central){
    const r=central?w*.257:w/count*.5;
    const sizes=central?[(w-2*r)/4,r,(w-2*r)/4]:Array(count).fill(r);
    let start=x-w/2;
    for(const radius of sizes){
      const cx=start+radius, spring=base+h-radius-.37;
      const s=new T.Shape();s.moveTo(-radius,0);
      for(let n=1;n<=14;n++){
        const a=pi*(1-n/14);s.lineTo(radius*Math.cos(a),radius*Math.sin(a));
      }
      s.lineTo(radius,radius+.41);s.lineTo(-radius,radius+.41);s.closePath();
      add(new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false}),cx,spring,-.97,1,1,1,clay,'masonry');
      for(const u of [-1,1]){
        const px=cx+u*(radius-.09);
        shaft(px,(spring+base)/2,-.21,.126,spring-base,0x813e31);
        box(px,spring,-.18,.32,.21,.61,terra);
        box(px,base+.23,-.18,.29,.52,.51,terra);
      }
      add(new T.TorusGeometry(radius,.1,5,15,pi),cx,spring,.024,1,1,1,terra);
      arch(cx,spring,radius,.053,terra);
      start+=2*radius;
    }
    for(const y of [base,base+.84])box(x,y,-.16,w,.14,.49,terra);
    for(let j=1;j<w/.263;j++)box(start-j*.263,base+.43,-.16,.105,.78,.18,0x9a472e);
  }
  for(let n=0;n<3;n++){
    const id=wards[n],front=[1,23,30][n],back=[4,2,2][n];
    main(id,13.75,clay,true,{i:front,w:10.66,k:13.72});
    sides(i=>{
      if(i===front||W<2.95)return;
      const count=Math.max(1,Math.round(W/2.93)),step=W/count;
      for(const y of [.51,3.34,8.37,13.48])band(y,.25,.21,y===.51?.0+0x4a3b38:terra);
      for(let j=0;j<count;j++){
        const x=(j+.5)*step,w=Math.min(1.31,step*.54);
        frame(x,1.79,.074,w,1.42,true);
        frame(x,5.57,.074,w+.18,2.97,true);
        frame(x,10.78,.074,w+.19,3.36,false);
        if(j%4===0)box(x-step*.45,6.74,.178,.11,13.48,.11,0x393534);
      }
      if(W>20)for(let j=.3;j<W;j+=.51)box(j,13.16,.1,.19,.37,.31,terra);
    });
    edge(back);
    for(const s of [-1,1]){
      box(W/2,15.51,-5.85+s*3,W+1,.25,7.35,slate,'color',s*.55);
    }
    box(W/2,17.39,-5.85,W+.9,.27,.27,terra);
    // The return towers and round-ended ward blocks behind the loggias.
    basis.identity();
    const [tx,tz]=[[-78,-144],[-40,-140],[0,-144]][n];
    wall(tx,15.15,tz,7.8,4.2,7.8,brick);
    hip(tx,17.18,tz,8.13,8.13,5.6);
    for(let j=-1;j<=1;j++)frame(tx+j*1.99,15.18,tz+3.94,1.24,2.05,true);
    if(n!==1){
      const [x,z]=n===0?[-84.8,-179.35]:[2.83,-171.3];
      add(new T.ConeGeometry(10.43,5.8,14),x,16.55,z,1,1,1,slate);
      shaft(x,19.7,z,1.14,1.84,brick);
      add(new T.ConeGeometry(1.4,2,8),x,21.6,z,1,1,1,slate);
    }else{
      box(-45,15.24,-168,16.7,3.1,40,slate);
      hip(-45,16.79,-184,13,13,4.36);
    }
    edge(front);
    const cx=W/2,wing=cx-5.33;
    // A dark backplane, the lower doors and the upper storey's windows
    // remain visible through foreground arches as the camera moves.
    box(cx,6.89,-3.12,10.7,13.67,.22,0x57362a);
    for(const y of [3.95,10.18])for(let j=-2;j<=2;j++)frame(cx+j*2,y,-2.98,1.41,3.42,true);
    for(const y of [2.28,7.78,13.57]){
      box(cx,y,-1.53,10.76,.26,3.46,0x714131);
      box(cx,y+.16,.054,10.92,.1,.34,terra);
    }
    wall(cx,1.1,-1.5,10.75,2.24,3.04,clay);
    box(cx,.36,-.06,10.89,.72,.44,0x5c4c46);
    arcade(cx,2.39,10.68,5.31,5,false);
    arcade(cx,7.98,10.68,5.54,3,true);
    gable(cx,13.71,.12,11.8,4.3,7.4,clay);
    for(const s of [-1,1]){
      box(cx+s*2.92,15.53,.16,7.3,.24,.23,terra,'color',0,-s*.63);
      const x=cx+s*(5.33+wing/2);
      wall(x,7.19,-2.6,wing,14.38,5.58,clay);
      hip(x,14.49,-2.6,wing+.24,5.95,4.69);
      for(const y of [2.15,2.44,7.79,8.25,13.2,13.82,14.39])box(x,y,.17,wing+.17,.18,.4,terra);
      for(const j of [-1,1]){
        frame(x+j*.77,4.61,.24,.76,1.91);
        frame(x+j*.86,10.79,.24,1.16,3.33,false);
        box(x+j*wing*.46,7.41,.15,.19,13.21,.22,0x924634);
      }
      for(let j=0;j<9;j++)box(x+(j-4)*wing/9,13.55,.26,.19,.54,.33,terra);
    }
    sign('BLOCK '+['C','B','A'][n],wing/2,6.8,.214,2.71,.63,'#efe7cf',null,'bold 49px Georgia');
    box(cx,17.99,.05,.17,1.62,.2,terra);
    finish(id);
  }

  // Pembroke Place, the two buildings of the Foresight Centre.
  main('w42737216',14.3,0x744036,true,{i:2,w:3.44,k:4.92});
  sides(i=>{
    const count=Math.max(1,Math.round(W/3.62)),step=W/count;
    for(const y of [.61,4.91,9.62,14.19])groundBand(i,y,.24,.19,terra);
    for(let j=0;j<count;j++){
      const x=(j+.5)*step;
      for(let floor=0;floor<3;floor++){
        if(!floor&&avoids(i,x,2.15))continue;
        frame(x,2.72+floor*4.58,.074,Math.min(step*.62,1.91),2.83,floor===2);
      }
      if(j%2===0)box(j*step+.17,7.05,.12,.106,14.1,.13,0x373133);
    }
  });
  edge(0);
  box(W/2,14.1,-10,W,1,20,slate);
  for(const x of [1.72,W-1.72]){
    shaft(x,11.1,-.12,1.86,9.57,brick);
    for(const y of [6.34,6.89,10.91,15.12,15.81])shaft(x,y,-.12,2.02,.24,terra);
    for(const y of [8.92,12.92])frame(x,y,1.8,.9,1.99,true);
    add(new T.ConeGeometry(2.1,4.96,8),x,18.28,-.12,1,1,1,slate);
    shaft(x,20.94,-.12,.055,1.15,dark);
  }
  gable(W/2,14.3,.13,10.51,5.37,10,clay);
  for(let j=-1;j<=1;j++)frame(W/2+2.13*j,14.95,.2,1.45,j===0?3.86:2.18,true);
  sign('THE UNIVERSITY OF LIVERPOOL',W/2,4.98,.22,12.3,.49);
  edge(2);
  for(let j=0;j<6;j++){
    const x=W*(j+.5)/6;
    gable(x,14.3,.16,7,3.86,11,clay);
    for(const s of [-1,1])frame(x+s*.86,15.22,.23,.79,1.47,false);
    wall(x+2.31,16.02,-4.74,1.1,5.14,1.3,brick);
    box(x+2.31,18.63,-4.74,1.37,.2,1.58,terra);
  }
  entrance('FORESIGHT CENTRE',terra,0x573627,3);
  gable(entry.x,4.91,2.11,5.56,2.33,3,clay);
  for(const s of [-1,1]){
    shaft(entry.x+2.21*s,2.62,1.82,.34,5.22,brick);
    add(new T.ConeGeometry(.44,1.59,8),entry.x+2.21*s,5.89,1.82,1,1,1,terra);
    blocker(entry.x+2.21*s,1.82,.69,.69);
  }
  finish('w42737216');

  // Brodie Tower. The long cross wing and the taller block form a T
  // above a low teaching podium. The lettering faces east into the court.
  const centre=22.48,span=10.12,depth=22.77;
  main('w42733258',5.24,0x63443d,true,{i:7,w:5.32,k:3.69,x:centre});
  sides(i=>{
    band(5.14,.29,.37,chalk);
    groundBand(i,1.03,.18,.17,tin);
    const n=Math.max(1,Math.round(W/3.83));
    for(let j=0;j<n;j++){
      const x=W*(j+.5)/n;
      if(avoids(i,x,W/n))continue;
      light(x,2.94,.11,W/n-.19,3.17,4);
      box(x-W/(2*n),2.94,.15,.17,3.69,.31,chalk);
    }
  });
  edge(7);
  box(9.21,5.05,.413,18.55,.59,.21,blue);
  sign('BRODIE TOWER',8.91,5.05,.537,7.14,.51);
  lobby(box,pane,centre,.033,-.39,5.16,3.48,steel);
  box(centre,3.68,1.23,14.73,.31,3.89,chalk);
  box(centre,3.49,1.23,14.69,.09,3.81,dark);
  for(const s of [-1,1])box(centre+s*2.8,1.84,.14,.36,3.69,.61,steel);
  const grid=(length,n,storeys,spacing)=>{
    const bay=length/n,h=spacing*storeys;
    for(let i=0;i<storeys;i++){
      const y=5.32+spacing*i;
      box(length/2,y+spacing/2,0,length,spacing,.21,steel);
      box(length/2,y+.16,.14,length,.25,.29,slate);
      for(let j=0;j<n;j++){
        const x=(j+.5)*bay;
        light(x,y+.6*spacing,.124,bay-.14,spacing*.721,4,0xe8edf0);
        box(x,y+.233*spacing,.169,bay-.04,.069,.13,tin);
      }
    }
    for(let j=0;j<=n;j++)box(j*bay,5.31+h/2,.174,.167,h,.402,0x42484b);
    box(length/2,5.32+h,.094,length+.34,.185,.56,tin);
  };
  const tower=basis.clone();
  function elevation(x,z,a,len,n,levels,pitch){
    basis.copy(tower).multiply(new T.Matrix4().makeTranslation(x,0,z)).multiply(new T.Matrix4().makeRotationY(a));
    grid(len,n,levels,pitch);basis.copy(tower);
  }
  wall(centre,15.17,-depth/2,span,19.97,depth,0x784634);
  for(const s of [-1,1]){
    box(centre+s*5.01,15.19,-.094,.34,20.04,.72,0x685f54);
    elevation(centre+s*span/2,s>0?0:-depth,s*pi/2,depth,10,6,3.3);
  }
  box(centre,25.21,-depth/2,span+.45,.25,depth+.56,tin);
  // The join in RENNIE is part of the inscription.
  const names=['ARCHIMEDES','LEONARDO DA','VINCI   VAUBAN','JAMES WATT','TELFORD   REN','NIE    SMEATON','MᶜADAM','G STEPHENSON','BESSEMER','COULOMB','I K BRUNEL','W M RANKINE','PARSONS'];
  names.forEach((name,i)=>{
    const y=22.95-i*1.174,w=8.62-Math.max(0,10-name.length)*.51;
    sign(name,centre+.058,y-.127,.039,w,1.37,'#382624');
    sign(name,centre,y,.132,w,1.37,'#cabea2');
  });
  for(const dx of [-2.7,-.9,.9,2.7])shaft(centre+dx,26.47,-2.06,.046,3.61,steel);
  for(const y of [26.1,27.28])box(centre,y,-2.06,5.58,.11,.11,steel);
  wall(25.41,13.44,-25.27,30.48,16.43,11.8,clay);
  elevation(10.17,-19.37,0,30.48,15,5,3.26);
  elevation(40.65,-31.17,pi,30.48,15,5,3.26);
  box(25.41,21.69,-25.27,30.81,.23,12.22,tin);
  box(14.71,14.69,-19.81,2.83,18.96,4.32,chalk);
  for(let i=0;i<6;i++)light(14.71,6.76+i*2.99,-17.612,2.52,2.6,4);
  box(38.47,11.08,-26.19,4.61,22.41,4.94,steel);
  finish('w42733258');

  // Digital Innovation Facility. Screened plant is set behind the roof.
  // Deep brick piers alternate with narrow, projecting copper mullions.
  main('w1037383969',16.45,0x493333,true,{i:5,x:34.65,w:4.74,k:3.61});
  const copper=0x995f48;
  sides(i=>{
    const n=Math.max(1,Math.round(W/3.47)),step=W/n;
    for(let j=0;j<n;j++){
      const x=(j+.5)*step,entryBay=avoids(i,x,step);
      const sill=entryBay?3.692:.02;
      for(const [y,h,tint] of [[1.829,3.64,0xb1b5ac],[6.56,5.71,0xd1d3d3],[11.99,4.06,0xe4ecf3]]){
        if(y<2&&entryBay)continue;
        light(x,y,.08,step-.55,h,8,tint);
      }
      for(const [y,h] of [[9.685,.55],[15.194,2.36]]){
        box(x,y,.084,step-.31,h,.043,0x40444a);
        for(const s of [-1,1])line(x,y+s*h*.48,.109,step-.35,.065,dark);
      }
      box(x,(16.42+sill)/2,.232,.128,16.42-sill,.397,copper);
      if(!avoids(i,j*step,.9))wall(j*step,8.23,.22,1.067,16.48,.93,0x774f40);
      else wall(j*step,10.07,.22,.93,12.77,.93,0x774f40);
    }
    band(3.67,.22,.74,copper);band(16.46,.23,.72,copper);
  });
  entrance('DIGITAL INNOVATION FACILITY',0x745346,0x263b52);
  box(34.65,17.32,-5.76,8.21,1.88,4.18,0x704236);
  for(let j=0;j<30;j++)box(30.66+j*.274,17.32,-3.623,.089,1.87,.119,copper);
  finish('w1037383969');

  // Modern research buildings. Their pale curtain walls use alternating
  // widths of glass, aluminium and shadowed vertical reveals.
  function research(id,title,height,i,entranceX,theme){
    main(id,height,0xc0c4c1,false,{i,x:entranceX,w:5.4,k:4.12});
    const bio=theme==='bio',life=theme==='life',levels=Math.round(height/4.29),pitch=height/levels;
    sides(j=>{
      const count=Math.max(1,Math.round(W/(life?4.25:bio?3.55:2.58))),step=W/count;
      for(let r=0;r<levels;r++){
        const y=(r+.5)*pitch;
        if(r)band(r*pitch,.079,.28,steel);
        for(let k=0;k<count;k++){
          const x=step*(k+.5);
          if(!r&&avoids(j,x,step))continue;
          if(life){
            light(x,y+.22,.098,step-.13,2.1,4,0xd4e3e4);
            line(x,y-1.28,.096,step-.13,.86,0x66767b);
            if(r===0)box(x-step/2,pitch*.5,.19,.24,pitch,.47,cream);
          }else if(bio){
            const street=j>=5&&j<=18;
            if(street&&(k===0||k===count-1)){
              line(x,y,.13,step-.04,pitch-.04,k===0?0xad5336:0xabb6bf);
              continue;
            }
            light(x,y+.24,.12,step-.07,street?pitch-.16:2.41,street?8:12);
            if(street)line(x,y-pitch*.28,.17,step,.94,0xccd9e0);
          }else{
            const glazed=(r+k+j)%5!==0;
            line(x,y,.068,step-.029,pitch-.05,[0xb1b7b7,0xdddcd6,0xe2e6e5,0xc0c5cb][(k+j)%4]);
            if(glazed)light(x+.12,y,.107,step*.61,pitch-.14,8,0xddeff6);
            if(k%3===0)box(x-step*.48,y,.14,.09,pitch,.21,0xe4e4df);
          }
        }
      }
      if(bio){
        for(let n=.4;n<height;n+=1.29)groundBand(j,n,.046,.23,steel);
        if(W>10){
          for(let n=0;n<4;n++)box(W*.5,H+.5+n*.61,-1.34,W-.6,.18,.29,0x687782);
          for(let n=1.3;n<W;n+=2.8)box(n,H+1.33,-1.34,.11,2.77,.15,steel);
        }
      }else if(!life&&W>11){
        box(W/2,H+1.29,-1.36,W-.2,2.55,1.59,0x999d9c);
        for(let n=0;n<8;n++)box(W/2,H+.14+n*.29,-.51,W-.2,.129,.14,0x686f74);
      }
      band(height,.21,.29,steel);
      groundBand(j,.23,.46,.25,0x555c60);
    });
    entrance(title,bio?0x9b4e32:0xbabbb4,bio?0x87432e:blue,1);
    if(bio){
      edge(17);
      box(W/2,9.76,.31,10.16,15.31,.69,0xcdd5d8);
      for(let n=0;n<11;n++)line(W/2,2.89+n*1.38,.668,10.13,.067,steel);
      sign('UNIVERSITY OF',W/2,15.14,.708,7,.79,'#273647');
      sign('LIVERPOOL',W/2,13.85,.708,7.92,1.64,'#273647',null,'48px Georgia');
      sign('BIOSCIENCES',W/2,5.12,.708,7.28,1.14,'#273647',null,'48px Georgia');
      sign('BUILDING',W/2,3.78,.708,5.14,1.14,'#273647',null,'48px Georgia');
    }
    if(theme==='duncan'){
      // The twin blades at the pedestrian approach from West Derby Street.
      basis.identity();
      for(const s of [-1,1]){
        box(232+s*.27,6.4,-124,.28,13.27,.61,s>0?steel:tin,'color',0,.23*s);
      }
    }
    finish(id);
  }
  research('w420089761','William Henry Duncan Building',21,0,10,'duncan');
  research('w250004872','Ronald Ross Building',21,1,12,'ross');
  research('w250004870','BIOSCIENCES BUILDING',21.4,3,9,'bio');
  research('w236634927','LIFE SCIENCES BUILDING',21.7,6,15,'life');

  // Royal Liverpool University Hospital, West Derby Street. Pale stone at
  // pedestrian level and two banks of silver fins over the street front.
  const hospital='r16220757';
  main(hospital,39.7,0xc4bdac,false,{i:5,x:15.63,w:7.83,k:4.8});
  sides(i=>{
    const curtain=[0,1,3,6,7,8,9].includes(i);
    const count=Math.max(1,Math.round(W/(curtain?3.74:5.35))),step=W/count;
    groundBand(i,2.15,4.3,.14,0x928d85);
    for(const y of [4.43,13.1,39.72])groundBand(i,y,.47,.32,0x373d42);
    for(let j=0;j<count;j++){
      const x=(j+.5)*step;
      if(!avoids(i,x,2.4))light(x,2.33,.166,Math.min(1.57,step*.74),2.38,8);
      if(i===5&&Math.abs(x-entry.x)<6.67)continue;
      light(x,8.72,.1,Math.min(1.56,step*.62),6.71,8);
      line(x,9.18,.13,Math.min(1.57,step*.64),.64,steel);
    }
    if(curtain){
      box(W/2,26.47,.46,W,26.18,1.34,dark);
      for(let j=0;j<count;j++){
        const x=(j+.5)*step;
        for(let r=0;r<7;r++)light(x,15.27+r*3.72,1.19,step-.044,3.69,8,0xd6e7f1);
        const w=step*[.41,.27,.51,.32,.59][j%5];
        box(x+step/2-w*.5,26.42,1.34,w,26.09,.84,j%2?0xdedfd8:0xc8d1d2);
        if(j%2===0)box(x-step/2,26.4,1.27,.17,26.09,.29,tin);
      }
      box(W/2,13.37,.87,W,.36,1.93,steel);
      box(W/2,39.66,.55,W,.25,2.5,tin);
    }else if(i!==5){
      for(let r=0;r<6;r++){
        const y=15.46+r*4.37;
        if(r%2===0)band(y-2.12,.32,.27,dark);
        for(let j=0;j<count;j++){
          const x=(j+.5)*step;
          light(x,y,.1,step*(j%2?.35:.46),3.95,8);
          if(j%3===0)line(x-.29*step,y,.14,.15,4.21,steel);
        }
      }
    }
  });
  edge(5);
  // Tall glazed atrium and coloured fins flanking the doors.
  for(let j=0;j<8;j++){
    const x=W*(j+.5)/8;
    for(let r=0;r<8;r++){
      if(!r&&avoids(5,x,W/8))continue;
      light(x,2.495+r*4.97,.24,W/8-.085,4.91,8);
      line(x,2.495+r*4.97,.26,.076,4.86,steel);
    }
  }
  for(let j=0;j<23;j++){
    const x=entry.x+(j%2?-1:1)*(2+random()*2.6);
    box(x,5.16+j*.33,.36,1.2+random(),.26,.15,[0x897853,0xb25549,0xcc9134,0x3e9181,0x234e87][j%5],'color',0,(random()-.5)*.36);
  }
  entrance('Royal Liverpool University Hospital',0x6a767c,0x125997);
  box(entry.x-6.23,1.71,1.34,3.08,3.44,.48,blue);
  sign('NHS',entry.x-6.23,2.91,1.598,2.1,.91,'#ffffff','#0069b2','italic bold 51px Arial');
  sign('Main Entrance',entry.x-6.23,1.87,1.598,2.78,.4);
  blocker(entry.x-6.23,1.34,3.08,.48);
  for(let i=0;i<6;i++){
    const x=entry.x+(i-2.5)*1.58;
    shaft(x,.48,2.99,.131,.96,tin);
    shaft(x,.78,2.99,.134,.067,dark);
    blocker(x,2.99,.25,.25,.96);
  }
  basis.identity();
  for(const [x,z,w,d] of [[245,-242,36,15],[275,-227,16,18],[323,-216,36,11],[343,-181,15,32]]){
    box(x,41.9,z,w,4.4,d,0x484e55);
    for(let j=0;j<6;j++)box(x,40.13+j*.66,z,w+.11,.16,d+.11,steel);
  }
  finish(hospital);
  mats.signs.map.needsUpdate=true;
  return group;
}
