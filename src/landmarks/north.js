import {brodieTower} from './brodie.js';
import {lifeSciences} from './life-sciences.js';
import {clearGlass,reflectPanes} from './glazing.js';
import {wardBody} from './boiler-plan.js';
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
  // Slate courses on the infirmary roof follow the ridge on each pitch.
  const tiles=canvas(512,512),slates=tiles.getContext('2d'),weather=rng(1890);
  slates.fillStyle='#747b83';slates.fillRect(0,0,512,512);
  for(let j=0;j<32;j++)for(let i=-1;i<16;i++){
    const v=Math.round(181+74*weather());
    slates.fillStyle='rgb('+[v-6,v,v+2]+')';
    slates.fillRect(32*i+16*(j%2),16*j,31,15);
  }
  const glass=canvas(1024,1024),c=glass.getContext('2d');
  for(let i=0;i<16;i++){
    c.save();c.translate(i%4*256,(i>>2)*256);
    const fill=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
    const grad=c.createLinearGradient(0,0,i%2?32:-16,256);
    const mirror=i>=8;
    grad.addColorStop(0,mirror?'#a4ced8':'#85949c');
    grad.addColorStop(.5,mirror?'#54798b':'#42525c');
    grad.addColorStop(1,mirror?'#2f424d':'#19202a');
    fill(grad,0,0,256,256);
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
    roof:new T.MeshLambertMaterial({vertexColors:true,map:texture(tiles,true)}),
    masonry:new T.MeshLambertMaterial({vertexColors:true,map:texture(bond,true)}),
    // The top two rows are the older sash and office lights. The bottom
    // two are the uninterrupted mirror glass on the newer wings.
    window:reflectPanes(new T.MeshLambertMaterial({vertexColors:true,map:texture(glass)}),
      [[0,0,1024,512,.54],[0,512,1024,512]],.43,1.08),
    glass:clearGlass(T,.28),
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
      if(kind==='roof')q.uv.push((point.x+point.z)/5.8,point.y/3.26);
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
      if(id===wards[0]){
        // The circular ward is on the lower hospital terrace. Step down
        // only across its short neck, leaving Dover and Block C level.
        const p=g.attributes.position;
        for(let i=0;i<p.count;i++){
          const u=Math.min(1,Math.max(0,(-167.62-p.getZ(i))/2.22));
          p.setY(i,p.getY(i)-2.84*u);
        }
      }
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
  function blocker(x,z,w,d,top=3,base=0){
    const r=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
      point.set(x+i*w/2,0,z+j*d/2).applyMatrix4(basis);return [point.x,point.z];
    });
    const X=r.map(p=>p[0]),Z=r.map(p=>p[1]);
    buildings.grid.add({rings:[r],base:pad+base,top:pad+top},Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z));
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
    // Keep the OSM edge numbers used for the pavilion and the door.
    // The low corridor has its own mesh and collision height.
    const body=id===wards[2]?wardBody(ring):ring;
    if(body!==ring)record.rings[0]=body;
    ring.forEach(([x,z],i)=>{
      if(body!==ring&&!body.includes(ring[i]))return;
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
    return ring;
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

  // The Dover ends of the old infirmary have two open loggias. On the
  // lower one only the middle three arches share stone columns.
  const soot=0x64514a, moulding=0xb7583c, redClay=0x98462f,lead=0x9ba2a2;
  const hood=new T.RingGeometry(.84,1,10,1,0,pi);
  function arcade(x,base,w,top,upper){
    const widths=upper?[.22,.56,.22]:[.22,.186,.188,.186,.22];
    let start=x-w/2;
    for(const [i,frac] of widths.entries()){
      const middle=upper&&i===1;
      const span=w*frac,cx=start+span/2,r=span/2-(middle?.26:.175);
      const spring=top-(middle?.34:upper?1.76:.39)-r;
      const sh=new T.Shape();
      for(let n=0;n<=18;n++){
        const a=pi*(1-n/18);
        sh[n?'lineTo':'moveTo'](r*Math.cos(a),r*Math.sin(a));
      }
      sh.lineTo(span/2,0);sh.lineTo(span/2,top-spring+.04);
      sh.lineTo(-span/2,top-spring+.04);sh.lineTo(-span/2,0);sh.closePath();
      add(new T.ExtrudeGeometry(sh,{depth:.62,bevelEnabled:false}),cx,spring,-.59,1,1,1,soot,'masonry');
      for(const u of [-1,1]){
        const px=cx+u*(r+.102),y=(spring+base)/2;
        if(!upper&&(i===2||i===1&&u>0||i===3&&u<0)){
          if(i===2){
            const X=cx+u*(r+.175);
            shaft(X,y,-.18,.139,spring-base,0xbcae98,12);
            for(const [dy,rad] of [[-.1,.225],[-.25,.176],[base-spring+.86,.19]])
              shaft(X,spring+dy,-.18,rad,.14,redClay);
          }
        }else{
          wall(px,y,-.28,.233,spring-base,.62,soot);
          box(px,spring,-.19,.31,.14,.61,moulding);
          box(px,y,.049,.161,spring-base,.068,redClay);
        }
      }
      const lip=middle?.215:.138;
      add(new T.TorusGeometry(r+lip/2,lip*.54,6,20,pi),cx,spring,.046,1,1,1,moulding);
      add(new T.TorusGeometry(r-.01,.048,5,20,pi),cx,spring,-.13,1,1,1,redClay);
      start+=span;
    }
    for(const y of [base,base+.79])box(x,y,-.14,w+.08,.14,.53,moulding);
    const n=Math.round(w/.27);
    for(let j=1;j<n;j++)box(start-j*w/n,base+.405,-.11,.09,.75,.124,redClay);
  }
  // Two pitches, lead flashings, a louvred lantern and a needle finial.
  const taper=new T.CylinderGeometry(.36,.7071,1,4).rotateY(pi/4);
  function pavilion(x,w){
    add(taper,x,16.03,-2.75,w,3.22,6.04,0x686c70,'roof');
    add(taper,x,18.29,-2.75,w*.525,1.35,3.16,0x5c6269,'roof');
    for(const [y,s,t] of [[14.44,1,moulding],[17.63,.54,lead],[18.98,.296,lead]])
      box(x,y,-2.75,s*w+.11,.133,s*6.04+.12,t);
    for(const s of [-1,1])shaft(x+s*.146*w,19.16,-2.75,.035,.48,lead);
    box(x,19.4,-2.75,.68,.93,.67,0x343236);
    for(let j=0;j<5;j++)box(x,19.03+.17*j,-2.75,.744,.043,.74,lead);
    add(new T.ConeGeometry(.555,1.66,4).rotateY(pi/4),x,20.64,-2.75,1,1,1,lead);
    shaft(x,21.49,-2.75,.028,.46,dark);
  }
  function plinth(x,w,h){
    const rows=Math.round(h/.41),pitch=h/rows;
    for(let j=0;j<rows;j++){
      const n=Math.ceil(w/1.16),step=w/n;
      for(let k=0;k<n+j%2;k++){
        const a=Math.max(0,k-.5*(j%2)),b=Math.min(n,k+1-.5*(j%2));
        box(x-w/2+(a+b)*step/2,(j+.5)*pitch,.164,(b-a)*step-.01,pitch-.012,.29,
          [0x89796c,0xa39280,0x978a7c,0x9a8976,0x928375][(j*13+k*3+Math.floor(k/3))%5]);
      }
    }
    box(x,h,.126,w+.07,.174,.52,redClay);
    if(h>1.65)for(let j=0;j<w/2.41;j++)line(x-w/2+1.24+j*2.41,h-.66,.319,.118,.84,0x342b27);
  }
  function pavilionWall(x,w,h,a=false,flank=false){
    if(a){
      // Block A sits almost at street level. Each return has two pierced
      // panels below the string course, the Dover faces just one.
      plinth(x,w,h);
      for(const [y,k,d] of [[1.18,.19,.217],[1.41,.142,.181],[6.92,.159,.148],[7.86,.284,.242],
        [8.09,.106,.193],[11.76,.169,.181],[13.41,.184,.21],[14.32,.193,.219]])
        box(x,y,.12,w+.08,k,d*2,moulding);
      for(const s of [-1,1]){
        const u=x+s*w*.176;
        for(const [y,height] of [[3.02,2.634],[9.94,3.121]]){
          const spring=y+height/2;
          box(u,y,.103,1.174,height+.128,.209,redClay);
          if(y<5){
            add(halfDisc,u,spring,.211,.587,.587,1,moulding);
            add(halfDisc,u,spring,.218,.336,.336,1,0x303b41);
            arch(u,spring,.372,.238,moulding);
          }
          light(u,y,.229,.667,height,0,0xe5e3db);
          for(const j of [-1,1]){
            box(u+j*.472,y,.218,.197,height+.092,.164,moulding);
            box(u+j*.324,y,.25,.049,height,.061,chalk);
          }
          for(const v of [y-height/2,y+.17,spring])box(u,v,.251,.689,.047,.066,chalk);
          box(u,y-height/2-.081,.243,1.11,.105,.235,moulding);
        }
      }
      for(const u of flank?[x-w*.176,x+w*.176]:[x]){
        box(u,6.337,.122,.946,.91,.21,redClay);
        box(u,6.337,.238,.667,.672,.042,dark);
        for(const j of [-1,1])for(const k of [-1,1])
          add(new T.RingGeometry(.072,.15,8),u+j*.158,6.337+k*.155,.274,1,1,1,moulding);
      }
      const count=Math.round(w/.908),unit=w/count;
      box(x,12.562,.089,w+.057,1.484,.207,redClay);
      for(let j=0;j<count;j++){
        const u=x-w/2+(j+.5)*unit;
        add(halfDisc,u,12.641,.197,.343,.343,1,0x763725);
        add(hood,u,12.641,.26,.427,.441,1,moulding);
        box(u-unit/2,12.439,.231,.159,.554,.178,moulding);
        box(u-unit/2,12.121,.252,.257,.123,.224,moulding);
      }
      for(let j=0;j<Math.floor(w/.298);j++)
        box(x-w/2+.18+j*.298,13.988,.108,.126,.555,.18,redClay);
      return;
    }
    plinth(x,w,h);
    for(const [y,d] of [[h+.39,.23],[8.01,.15],[8.43,.21],[12.1,.17],[13.62,.23],[14.36,.16]])
      box(x,y,.165,w+.04,d,.36,moulding);
    for(const s of [-1,1]){
      const u=x+s*w*.124;
      for(const [y,height] of [[5.14,2.06],[10.24,2.99]]){
        const head=y+height/2,round=y<6;
        line(u,y,.243,1.02,height+.23,redClay);
        if(round){
          add(halfDisc,u,head,.25,.512,.512,1,moulding);
          add(halfDisc,u,head,.256,.303,.303,1,0x303b41);
        }
        light(u,y,.264,.552,height,0,0xe5e3db);
        for(const j of [-1,1])box(u+j*.355,y,.247,.13,height+.17,.147,moulding);
      }
      box(u,7.185,.216,.603,.61,.14,redClay);
      for(const j of [-1,1])for(const k of [-1,1])line(u+j*.115,7.185+k*.115,.291,.136,.146,dark);
      for(const v of [.279,.431])box(x+s*w*v,10.21,.243,.236,3.66,.18,moulding);
    }
    const teeth=Math.round(w/.625);
    for(let j=0;j<teeth;j++){
      const u=x-w/2+(j+.5)*w/teeth;
      add(hood,u,13.046,.29,.318,.327,1,moulding);
      box(u-w/teeth/2,12.894,.219,.128,.34,.209,redClay);
    }
    box(x,12.68,.17,w+.025,.94,.18,redClay);
    box(x-w*.42,7.28,.379,.105,14.6,.108,0x342c2e);
    for(const y of [2.87,7.32,11.98])box(x-w*.42,y,.381,.157,.088,.16,dark);
  }
  function chimney(x,y,z){
    shaft(x,y+.7,z,.77,1.9,redClay,12);
    for(let j=0;j<12;j++){
      const a=j*pi/6;
      add(unit,x+.754*Math.sin(a),y+1.02,z+.754*Math.cos(a),.194,.752,.048,dark,'color',0,a);
    }
    for(const h of [.45,1.55])shaft(x,y+h,z,.88,.154,moulding,12);
    add(new T.CylinderGeometry(.48,.84,1.12,12),x,y+2.15,z,1,1,1,moulding);
    for(const s of [-1,1])shaft(x+s*.24,y+2.78,z,.203,.38,redClay);
  }
  for(let n=0;n<3;n++){
    const id=wards[n],front=[1,23,30][n],back=[4,2,2][n];
    const base=[3.36,2.12,.386][n];
    main(id,14.4,soot,true,{i:front,w:10.66,k:14.38});
    sides(i=>{
      if(i===front)return;
      if(n===0&&i>=11&&i<=25){
        // Narrow white sashes, paired on the long facets, with round
        // heads on the middle storey only. Keep the north stair square.
        const count=W>5.95?3:W>3.78?2:1,d=W/count;
        for(const [h,w] of [[.16,.22],[3.38,.31],[3.73,.11],[7.96,.14],[8.41,.29],[13.34,.15],[14.22,.31]])
          band(h,w,.173,h===.16?clay:moulding);
        for(let j=0;j<count;j++){
          const x=d*(j+.5),w=Math.min(1.35,d*.597);
          for(const [y,h] of [[1.84,2.04],[5.57,2.93],[10.87,3.84]]){
            frame(x,y,.103,w,h,y===5.57,redClay);
            for(const side of [-1,1]){
              box(x+side*(w/2+.091),y,.179,.117,h+.18,.184,moulding);
              box(x+side*(w/2-.027),y,.167,.054,h,.041,chalk);
            }
            box(x,y,.171,.052,h,.043,chalk);
            for(const v of [-.25,0,.25])box(x,y+h*v,.173,w,.041,.044,chalk);
          }
        }
        box(.043,7.22,.121,.232,14.29,.245,redClay);
        if(i%3===0)box(.072,7.13,.271,.092,14.24,.105,0x312e2b);
        for(let x=.23;x<W;x+=.408)box(x,13.795,.071,.173,.51,.475,terra);
        return;
      }
      if(W<2.95)return;
      if(n===0&&(i===7||i===8||i===6)){
        for(const y of [.33,3.38,3.79,8.21,8.55,13.57,14.3])band(y,.198,.175,moulding);
        const count=i===8?6:4,d=W/count;
        for(let j=0;j<count;j++){
          const x=d*(j+.5),w=Math.min(1.47,d*.61);
          for(const [y,h] of [[1.83,2.26],[5.68,2.93],[10.98,3.91]]){
            if(i===7&&y<4&&j>0&&j<3)continue;
            frame(x,y,.125,w,h,y===5.68,moulding);
            for(const side of [-1,1])box(x+side*(w/2+.088),y,.17,.159,h+.31,.181,redClay);
            box(x,y,.186,.054,h,.057,chalk);box(x,y,.184,w,.069,.06,chalk);
          }
          if(j===0||j===count-1)box(x+(j===0?-1:1)*d*.434,7.1,.083,.33,14.15,.32,redClay);
        }
        if(i!==6){
          for(const x of i===8?[d*1.13,W-d*1.13]:[W/2]){
            gable(x,14.24,.311,5.98,3.24,6.25,soot);
            frame(x,15.03,.359,1.13,1.04,true);
            for(const k of [-1,1])box(x+k*1.5,15.896,.463,4.58,.22,.26,terra,'color',0,-k*.826);
            shaft(x,17.62,.33,.109,.74,terra);
          }
        }
        for(let x=.25;x<W;x+=.426)box(x,13.99,.155,.156,.415,.262,terra);
        return;
      }
      if(n===2&&i>=22&&i<=24){
        if(i!==22)return;
        orient(ring[25],ring[22]);
        for(const y of [4.25,8.37,13.52,14.36])band(y,.22,.18,terra);
        frame(W/2,6.46,.074,1.31,1.87);
        frame(W/2,10.78,.074,1.48,3.36,false);
        return;
      }
      if(i===(front+1)%ring.length||i===(front+ring.length-1)%ring.length){
        pavilionWall(W/2,W,base,n===2,true);
        if(n===2&&i===29){
          box(W/2,2.547,.093,.781,.459,.146,0x873743);
          sign('NO PARKING',W/2,2.56,.179,.667,.132);
          box(W-.479,1.951,.091,.814,.65,.17,blue);
          sign('Waterhouse',W-.479,1.989,.189,.679,.134);
        }
        return;
      }
      if(n===2&&i===27){
        // Arched and square-headed lights along the Energy Centre drive.
        const count=12,step=W/count;
        for(const y of [.48,1.25,6.96,7.86,12.99,14.32])band(y,.182,.165,moulding);
        for(let j=0;j<count;j++){
          const x=(j+.5)*step;
          for(const [y,h] of [[3.43,3.74],[10.651,4.619]]){
            frame(x,y,.098,1.822,h,y<6,moulding);
            for(const s of [-1,1]){
              box(x+s*1.063,y,.148,.192,h+.27,.187,redClay);
              box(x+s*.879,y,.147,.053,h,.056,chalk);
            }
            for(const v of [-.25,0,.25])box(x,y+v*h,.158,1.795,.045,.063,chalk);
            box(x,y,.156,.05,h,.064,chalk);
          }
          if(j%4===0)box(x-step*.45,7.14,.224,.118,14.28,.122,0x312f33);
        }
        for(let u=.27;u<W;u+=.438)box(u,13.681,.129,.199,.857,.272,terra);
        return;
      }
      const count=Math.max(1,Math.round(W/2.93)),step=W/count;
      for(const y of [.51,3.34,8.37,13.48,14.36])band(y,.21,.19,y===.51?0x4a3b38:terra);
      for(let j=0;j<count;j++){
        const x=(j+.5)*step,w=Math.min(1.31,step*.54);
        frame(x,1.79,.074,w,1.42,false);
        frame(x,5.57,.074,w+.18,2.97,true);
        frame(x,10.78,.074,w+.19,3.36,false);
        for(const s of [-1,1])box(x+s*(w/2+.245),10.88,.124,.24,4.92,.191,redClay);
        if(j%4===0)box(x-step*.45,7.14,.214,.11,14.28,.11,0x393534);
      }
      if(W>20)for(let j=.3;j<W;j+=.51)box(j,13.16,.1,.19,.37,.31,terra);
    });
    edge(back);
    for(const s of [-1,1])
      box(W/2,16.16,-5.85+s*3,W+1,.25,7.35,0x535960,'roof',s*.55);
    box(W/2,18.04,-5.85,W+.9,.27,.27,terra);
    chimney(8.15,17.73,-5.86);
    chimney(W-6.7,17.73,-5.86);
    // The return towers and round-ended ward blocks behind the loggias.
    basis.identity();
    if(n===0){
      // Pitched returns above the west wing and the short transverse
      // corridor, without bridging across the garden between wards.
      for(const [a,b,half,rise] of [[[-86.45,-102.19],[-83.65,-139.8],5.81,3.21],
          [[-95.4,-150.9],[-94.3,-168],7.95,3.31],[[-87.81,-139.21],[-86.92,-150.26],7.97,3.12],
          [[-79.39,-155.34],[-55.24,-153.31],2.64,1.61]]){
        orient(a,b);
        const angle=Math.atan2(rise,half);
        for(const k of [-1,1]){
          const z=half*(1+k*.5);
          box(W/2,14.34+rise/2,z,W+.29,.185,Math.hypot(half,rise)+.18,0x53585c,'roof',k*angle);
          box(W/2,14.43,half*(1+k),W+.34,.18,.28,dark);
        }
        box(W/2,14.34+rise,half,W+.38,.214,.281,terra);
        const end=new T.Shape([[.06,14.31],[-2*half-.079,14.31],[-half,14.33+rise]].map(p=>new T.Vector2(...p)));
        const cheek=new T.ExtrudeGeometry(end,{depth:.179,bevelEnabled:false});
        for(const u of [0,W-.15])add(cheek,u,0,0,1,1,1,soot,'masonry',0,pi/2);
        if(half>4)chimney(W*.63,14.19+rise,half);
      }
      basis.identity();
    }
    if(n===2){
      // Return wing between the Dover pavilion and the round ward.
      orient([-6.26,-162.38],[-8.88,-131.17]);
      const slope=Math.atan2(3.14,8.39);
      for(const side of [-1,1]){
        const z=-8.16+side*4.195;
        box(W/2,15.92,z,W+.42,.18,8.98,0x53565f,'roof',side*slope);
        box(W/2,14.42,-8.16+side*8.39,W+.46,.17,.27,dark);
      }
      box(W/2,17.55,-8.16,W+.55,.18,.28,terra);
      chimney(4.8,17.24,-8.16);
      // Gable closes the exposed shoulder above the narrower ward.
      const end=new T.Shape([[-16.55,14.32],[.2,14.32],[-8.16,17.49]].map(([z,y])=>new T.Vector2(-z,y)));
      add(new T.ExtrudeGeometry(end,{depth:.22,bevelEnabled:false}),W-.14,0,0,1,1,1,soot,'masonry',0,pi/2);
      basis.identity();
    }
    const [tx,tz]=[[-78,-144],[-40,-140],[0,-144]][n];
    wall(tx,15.15,tz,7.8,4.2,7.8,brick);
    hip(tx,17.18,tz,8.13,8.13,5.6);
    for(let side=0;side<4;side++){
      basis.makeRotationY(side*pi/2).setPosition(tx,0,tz);
      box(0,17.08,3.94,7.94,.25,.295,moulding);
      for(let j=-1;j<=1;j++){
        line(j*1.89,15.55,3.956,1.36,1.69,moulding);
        line(j*1.89,15.55,3.986,1.07,1.56,dark);
        for(let k=0;k<6;k++)box(j*1.89,14.91+k*.23,4.014,1.05,.073,.089,slate);
      }
    }
    basis.identity();
    if(n!==1){
      const [x,z]=n===0?[-84.8,-179.35]:[2.83,-171.3];
      add(new T.ConeGeometry(10.43,5.8,14),x,16.55,z,1,1,1,slate,'roof');
      {
        shaft(x,14.39,z,10.16,.18,redClay,14);
        shaft(x,14.58,z,10.08,.2,dark,14);
        for(let i=0;i<14;i++){
          const a=i*pi/7;
          basis.makeRotationY(a).setPosition(x,0,z);
          box(0,16.49,5.43,.075,.106,10.19,steel,'color',.507);
          box(0,19.87,1.136,.296,.847,.064,dark);
        }
        basis.identity();
        for(const y of [19.12,20.48])shaft(x,y,z,1.28,.17,terra,14);
      }
      shaft(x,19.7,z,1.14,1.84,brick);
      add(new T.ConeGeometry(1.4,2,8),x,21.6,z,1,1,1,slate,'roof');
      if(n===0){
        shaft(x,22.65,z,.064,.78,tin);
        shaft(x,20.69,z,1.346,.16,dark,14);
      }
    }else{
      box(-45,15.24,-168,16.7,3.1,40,slate);
      hip(-45,16.79,-184,13,13,4.36);
    }
    edge(front);
    const cx=W/2,wing=cx-5.33;
    wall(cx,7.2,-3.17,10.7,14.4,.24,soot);
    for(const y of [5.45,10.99])for(let j=-2;j<=2;j++)frame(cx+j*2,y,-3,1.41,2.77,true);
    wall(cx,base/2+.23,-1.5,10.68,base+.46,3.04,soot);
    plinth(cx,10.68,base);
    for(const y of [base+.42,8.04,14.31]){
      box(cx,y,-1.53,10.74,.241,3.39,0x623a2b);
      box(cx,y+.12,.054,10.92,.12,.37,terra);
    }
    arcade(cx,base+.54,10.66,7.97,false);
    arcade(cx,8.19,10.66,14.32,true);
    gable(cx,14.37,.09,11.44,4.01,7.25,soot);
    for(const s of [-1,1]){
      box(cx+s*2.86,16.35,.16,7.21,.25,.24,terra,'color',0,-s*.611);
      line(cx+s*.236,16.95,.117,.278,.822,redClay);
      line(cx+s*.236,16.94,.125,.147,.699,dark);
      const x=cx+s*(5.33+wing/2);
      pavilionWall(x,wing,base,n===2);
      pavilion(x,wing);
    }
    if(n===2){
      const x=W-wing/2;
      sign('BLOCK',x,5.403,.34,2.691,.729,'#f6efdf',null,'48px Georgia');
      sign('A',x,4.729,.34,.485,.74,'#f6efdf',null,'48px Georgia');
      box(W-.58,1.957,.117,.812,.632,.162,blue);
      sign('Block A',W-.58,1.963,.211,.645,.156);
      for(const u of [wing-.009,W-wing+.009]){
        box(u,4.243,.389,.108,8.478,.107,0x313038);
        for(const v of [.9,3.5,6.4])box(u,v,.396,.169,.083,.179,dark);
      }
    }else sign('BLOCK '+['C','B'][n],wing/2,base+.844,.348,wing*.66,.57,'#f6efdf',null,'47px Georgia');
    box(cx,18.45,.051,.174,1.32,.22,terra);
    shaft(cx,19.04,.051,.165,.22,redClay);
    if(n===0)sign('DOVER STREET',.85,base-.32,.35,1.38,.29,'#262524','#eeeae1');
    finish(id);
  }

  // Pembroke Place, the two buildings of the Foresight Centre.
  // The two street elevations, turrets and pitched roofs share the
  // Pembroke Place materials. Keep the rear court seated on this footprint.
  main('w42737216',10.61,0x695149,true);
  sides(i=>{
    if(i===0||i===2||i===9)return;
    const high=i>=3&&i<=6,count=Math.max(1,Math.round(W/3.62)),step=W/count;
    if(high)wall(W/2,13.01,-.232,W,5.23,.482,0x695149);
    for(const y of high?[.61,4.91,9.62,14.19]:[.61,4.91,9.89])groundBand(i,y,.24,.19,terra);
    for(let j=0;j<count;j++){
      for(let floor=0;floor<(high?3:2);floor++)
        frame((j+.5)*step,2.72+floor*4.58,.074,Math.min(step*.62,1.91),2.83,floor===2);
      if(j%2===0)box(j*step+.17,high?7.05:5.14,.12,.106,high?14.1:10.28,.13,0x373133);
    }
  });
  finish('w42737216');

  brodieTower(T,{main,sides,edge,groundBand,avoids,box,wall,add,light,pane,sign,
    blocker,finish,basis,width:()=>W,building:()=>record});

  // Dover frontage runs east to west. A full-height glazed slot separates
  // the two brick screens. The deep return facing the crossing is blind.
  const claret=0x754639,copper=0xa06950,portal=25.47,opening=4.82;
  main('w1037383969',16.45,0x74483d,true,{i:5,x:portal,w:opening,k:16.42});
  function screen(a,b,count,projection){
    const step=(b-a)/count;
    for(let j=0;j<count;j++){
      const x=a+(j+.5)*step;
      for(const [y,h,tint] of [[1.84,3.56,0x878b8c],[6.53,5.28,0xbac2ca],[12.95,6.53,0xdfdee3]]){
        light(x,y,.074,step-.73,h,8,tint);
        box(x,y,.177,.092,h,.24,copper);
      }
      for(const y of [3.72,7.81,9.49,14.98])box(x,y,.107,step-.72,.094,.109,0x292a32);
      line(x,9.99,.092,step-.75,.88,0x464954);
    }
    for(let j=0;j<=count;j++){
      const x=a+j*step;
      wall(x,8.246,projection/2-.044,.996,16.48,projection,claret);
      box(x,16.471,projection/2-.026,1.03,.14,projection+.06,copper);
    }
    for(const y of [3.78,16.476])box((a+b)/2,y,projection-.027,b-a+1.02,.185,.16,copper);
  }
  sides(i=>{
    if(i===0){
      for(let j=0;j<6;j++){
        const x=(j+.5)*W/6;
        wall(x,8.24,.147,W/6-.143,16.51,.437,claret);
        box(x-W/12,8.22,.029,.162,16.41,.072,0x372b2b);
        box(x-W/12+.064,8.22,.19,.041,16.41,.346,copper);
        box(x,16.49,.071,W/6,.149,.74,copper);
      }
      band(3.78,.186,.391,copper);
    }else if(i===5){
      screen(0,portal-opening/2-.5,6,.71);
      screen(portal+opening/2+.5,W,7,.88);
    }else screen(0,W,Math.max(1,Math.round(W/3.65)),.47);
  });
  edge(5);
  const x=portal;
  box(x,8.26,-2.38,opening,16.55,.18,0x29292d);
  for(let j=-1;j<=1;j++){
    const u=x+j*1.57;
    for(const [y,h] of [[2,3.89],[6.77,5.5],[12.96,6.78]])light(u,y,-2.26,1.54,h,8,0xb8c4ca);
    box(u-.781,8.25,-2.19,.094,16.5,.2,copper);
  }
  for(const s of [-1,1]){
    wall(x+s*2.33,8.22,-.92,.24,16.43,3.12,claret);
    box(x+s*1.394,1.676,-.829,.14,3.37,2.86,dark);
    light(x+s*.68,1.55,.409,1.313,3,8,0x808891);
    box(x+s*.127,1.22,.526,.044,.79,.08,0xc6c6c1);
    for(let j=0;j<8;j++)line(x+s*(.116+j*.154),1.44,.467,.061,.047,chalk);
  }
  box(x,3.166,.33,3.02,.169,.49,dark);
  box(x,3.474,-.385,3.37,.175,3.886,0x37363a);
  box(x,3.322,-.318,2.87,.121,3.52,0x67594d);
  sign('Digital Innovation',x+2.869,1.91,.929,.925,.138,'#ffffff','#233e70');
  sign('Facility',x+2.869,1.795,.929,.925,.104,'#ffffff','#233e70');
  blocker(x,-.29,opening,1.45);
  // Parapet returns and the long recessed louvred plant enclosure.
  for(const v of [-.42,-8.01])box(W/2,16.7,v,W,.49,.219,0x633d33);
  box(W/2,16.47,-4.189,W-.19,.052,7.63,0x575452);
  box(34.65,17.42,-5.76,17.68,1.88,4.18,0x615854);
  for(let j=0;j<54;j++)box(26+j*.328,17.42,-3.62,.094,1.87,.145,copper);
  for(let j=0;j<4;j++){
    box(28.32+j*3.92,18.48,-5.64,2.86,.248,2.2,0x8c8982);
    shaft(28.32+j*3.92,18.621,-5.64,.853,.067,dark,16);
  }
  finish('w1037383969');


  // Modern research buildings. Their pale curtain walls use alternating
  // widths of glass, aluminium and shadowed vertical reveals.
  function research(id,title,height,i,entranceX,theme){
    main(id,height,0xc0c4c1,false,{i,x:entranceX,w:5.4,k:4.12});
    const levels=Math.round(height/4.29),pitch=height/levels;
    sides(j=>{
      const count=Math.max(1,Math.round(W/2.58)),step=W/count;
      for(let r=0;r<levels;r++){
        const y=(r+.5)*pitch;
        if(r)band(r*pitch,.079,.28,steel);
        for(let k=0;k<count;k++){
          const x=step*(k+.5);
          if(!r&&avoids(j,x,step))continue;
          const glazed=(r+k+j)%5!==0;
          line(x,y,.068,step-.029,pitch-.05,[0xb1b7b7,0xdddcd6,0xe2e6e5,0xc0c5cb][(k+j)%4]);
          if(glazed)light(x+.12,y,.107,step*.61,pitch-.14,8,0xddeff6);
          if(k%3===0)box(x-step*.48,y,.14,.09,pitch,.21,0xe4e4df);
        }
      }
      if(W>11){
        box(W/2,H+1.29,-1.36,W-.2,2.55,1.59,0x999d9c);
        for(let n=0;n<8;n++)box(W/2,H+.14+n*.29,-.51,W-.2,.129,.14,0x686f74);
      }
      band(height,.21,.29,steel);
      groundBand(j,.23,.46,.25,0x555c60);
    });
    entrance(title,0xbabbb4,blue,1);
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
  group.add(lifeSciences(T,buildings));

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
