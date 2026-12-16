// Chatham Street, Bedford Street South and Melville Grove. Each building uses
// one batch. Its entrance positions follow mapped door nodes where available.
import {rng} from '../geom.js';
export const ids=['r1282618','r20449001','w162847091','w47122781','w85621318','w193386910','w193386912'];
function finishAtlas(T,rand){
  const sheet=document.createElement('canvas');sheet.width=sheet.height=1024;
  const c=sheet.getContext('2d'),fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const rect=(x,y,w,h,p=2)=>[(x+p)/1024,1-(y+h-p)/1024,(x+w-p)/1024,1-(y+p)/1024];
  const brick=rect(0,0,512,512,.3),slate=rect(512,0,512,256,.25),white=rect(512,256,64,64);
  fill(0,0,512,512,'#d7c3b7');
  for(let j=0;j<44;j++)for(let i=-1;i<18;i++){
    const x=(i+j%2*.5)*512/18,y=j*512/44,t=180+rand()*75;
    fill(x,y,27.3,10.6,'rgb('+[t,t-rand()*20,t-rand()*23]+')');
    fill(x,y,27,1.25,'#4d311f50');
    for(let k=0;k<7;k++)fill(x+rand()*24,y+rand()*8,2.2,1.4,'#5728182e');
  }
  fill(512,0,512,256,'#29333f');
  for(let j=0;j<16;j++)for(let i=-1;i<16;i++){
    const x=512+(i+j%2*.5)*32,y=j*16,t=69+rand()*24;
    fill(Math.max(512,x),y,x<512?15:31,14.7,'rgb('+[t-9,t,t+8]+')');
    fill(Math.max(512,x),y+14,x<512?15:31,1,'#a1a2ad7e');
  }
  fill(512,256,64,64,'white');
  const sash=[];
  for(let j=0;j<8;j++){
    const x=j*128;
    sash.push(rect(x,512,128,256));
    c.save();c.translate(x,512);
    const g=c.createLinearGradient(0,0,25,255);
    g.addColorStop(0,'#2c4053');g.addColorStop(.52,j%2?'#7e929b':'#6688a0');g.addColorStop(1,'#374853');
    fill(0,0,128,256,g);
    for(let k=0;k<5;k++){
      const y=132+rand()*30;
      fill(k*26,y,26,256-y,'#19263644');
      for(let i=0;i<3;i++)fill(k*26+7,y+8+i*25,12,13,'#171d2834');
    }
    if(j===2||j===5||j===7){
      for(let k=0;k<(j===5?27:8);k++)fill(2,k*8,122,7,'#e0d8c595');
    }
    if(j===1)fill(8,12,110,233,'#ffc36e30');
    c.fillStyle='#cbdfec36';c.beginPath();c.lineTo(0,0);c.lineTo(126,0);c.lineTo(0,166);c.fill();
    const trim=j<2?'#c6a055':j<4?'#1c282f':j<6?'#dbdfdb':'#504438';
    c.strokeStyle=trim;c.lineWidth=j<2?12:9;c.strokeRect(0,0,128,256);
    if(j===0||j===1)fill(1,48,127,6,trim);
    else if(j===4||j===5){fill(1,128,127,5,trim);fill(61,128,6,124,trim)}
    else if(j>=6)fill(61,0,6,255,trim);
    fill(4,5,120,13,'#13212c44');
    c.restore();
  }
  const names=['ELEANOR RATHBONE BUILDING','RENDALL BUILDING','GORDON STEPHENSON','SOUTH CAMPUS TEACHING HUB','CHATHAM BUILDING','MELVILLE GROVE'];
  const plaques=names.map((name,j)=>{
    const x=(j%2)*512,y=768+Math.floor(j/2)*80;
    fill(x,y,512,80,['#315e5d','#a16b56','#19374d','#153154','#5c493b','#1b3241'][j]);
    c.fillStyle='#f5efe1';c.textAlign='center';c.font='bold 36px Arial';c.fillText(name,x+256,y+54,482);
    return rect(x,y,512,80);
  });
  const tex=new T.CanvasTexture(sheet);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return {brick,slate,white,sash,plaques,material:new T.MeshLambertMaterial({map:tex,vertexColors:true})};
}

export default function chatham(T,data,buildings){
  const rand=rng(1821),atlas=finishAtlas(T,rand),group=new T.Group();
  const stone=0xe8ddc4,trim=0xfff8e7,black=0x21292f,brass=0xc8a561,plinth=0x595957;
  const flat=new T.PlaneGeometry(),unit=new T.BoxGeometry(),bush=new T.DodecahedronGeometry(.5);
  const p=[],n=[],uv=[],col=[],idx=[];
  const basis=new T.Matrix4(),mat=new T.Matrix4(),normalMatrix=new T.Matrix3(),
    v=new T.Vector3(),q=new T.Quaternion(),rot=new T.Euler(),size=new T.Vector3(),color=new T.Color();
  let L,rec;
  function face(i,ring=rec.rings[0]){
    const [x,z]=ring[i],[X,Z]=ring[(i+1)%ring.length];
    L=Math.hypot(x-X,z-Z);basis.makeRotationY(Math.atan2(Z-z,x-X)).setPosition(X,rec.base,Z);
  }
  function piece(geo,x,y,z,w,h,d,tint,region=atlas.white,ax=0,ay=0,az=0){
    const offset=p.length/3;
    mat.compose(v.set(x,y,z),q.setFromEuler(rot.set(ax,ay,az)),size.set(w,h,d)).premultiply(basis);
    normalMatrix.getNormalMatrix(mat);color.set(tint);
    const {position:P,normal:N,uv:U}=geo.attributes;
    for(let j=0;j<P.count;j++){
      v.fromBufferAttribute(P,j).applyMatrix4(mat);p.push(v.x,v.y,v.z);
      v.fromBufferAttribute(N,j).applyNormalMatrix(normalMatrix);n.push(v.x,v.y,v.z);
      col.push(color.r,color.g,color.b);
      uv.push(region[0]+(region[2]-region[0])*U.getX(j),region[1]+(region[3]-region[1])*U.getY(j));
    }
    for(let j=0;j<(geo.index?.count??P.count);j++)idx.push(offset+(geo.index?geo.index.getX(j):j));
  }
  const box=(...args)=>piece(unit,...args);
  const plane=(x,y,z,w,h,c,t,ay=0,ax=0)=>piece(flat,x,y,z,w,h,1,c,t,ax,ay);
  function collide(x,z,w,d,top){
    const r=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{
      v.set(x+a*w*.5,0,z+b*d*.5).applyMatrix4(basis);return [v.x,v.z];
    });
    const X=r.map(a=>a[0]),Z=r.map(a=>a[1]);
    buildings.grid.add({rings:[r],base:0,top},Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z));
  }
  function masonry(left,right,bottom,top,tint,z=0){
    const a=Math.max(1,Math.round((right-left)/4)),b=Math.max(1,Math.round((top-bottom)/3.45));
    const w=(right-left)/a,h=(top-bottom)/b;
    for(let j=0;j<a;j++)for(let k=0;k<b;k++)plane(left+w*(j+.5),bottom+h*(k+.5),z,w,h,tint,atlas.brick);
  }
  const glass=(x,y,w,h,j,z=.065)=>plane(x,y,z,w,h,0xffffff,atlas.sash[j+(rand()>.6?1:0)]);
  const half=new T.CircleGeometry(1,16,0,Math.PI);
  const halo=new T.RingGeometry(.83,1,16,1,0,Math.PI);
  function band(y,h,d,c){box(L*.5,y,.02,L,h,d,c)}
  function entry(x,k){
    const shade=[0x38625c,0x9b6957,0xc0c1ba,0x86573a][k],width=k===0?7.4:k===2?4.1:5.1;
    box(x,1.76,.056,width,3.52,.16,black);
    for(const s of [-1,1]){
      box(x+(width/2-.17)*s,1.68,.32,.36,3.36,.65,shade);
      for(let j=0;j<2;j++){
        const w=j?(width-2.97)/2:1.08,u=x+s*(j?1.11+w/2:.56);
        glass(u,1.41,w,2.74,2,.172);
        box(u,.72,.194,w,.088,.038,0xb8bdb6);
        if(!j)box(x+s*.135,1.27,.256,.06,.72,.124,trim);
      }
    }
    box(x,3.24,.34,width+.1,.87,.87,shade);
    plane(x,3.24,.782,width-.36,.679,0xffffff,atlas.plaques[k]);
    box(x,3.74,.83,width+.47,.167,1.91,shade);
    box(x,3.595,1.28,width,.096,.52,stone);
    box(x,.056,.72,width,.115,1.52,plinth);
    for(const side of [-1,1]){
      const X=x+side*(width*.5+2.26);
      box(X,.25,.84,3.94,.5,1.3,0x929086);
      collide(X,.84,3.94,1.3,.94);
      for(let a=-3;a<=3;a++){
        piece(bush,X+a*.54,.682+rand()*.14,.84,1.21,1.02,1.59,a%2?0x597935:0x455f2d);
        piece(bush,X+a*.54+.13,.846+rand()*.165,1.16,.73,.681,.82,a%2?0x658639:0x557534);
      }
    }
  }
  function academic(k,i,H,front){
    const tint=[0x5c5656,0x9d9a8f,0xb3674c,0x8c614e][k],frames=[0xccac65,black,0xcfd5d1,0x343f42][k];
    const at=L*(k===2 ? .47 : k===3 ? .59 : .5);
    if(k===1){
      plane(L/2,H/2,0,L,H,0x323d42);
      const bays=Math.ceil(L/2.78),span=L/bays;
      for(let j=0;j<bays;j++){
        for(let f=0;f<4;f++){
          const y=1.87+f*3.75;
          glass((j+.5)*span,y,span-.07,3.61,2);
          if(f===0&&front||i===0)box((j+.5)*span,y+.53,.136,span,.11,.17,black);
        }
        const rib=i!==0&&(j%3===0||j%3===1);
        box(j*span+.065,H/2,.18,rib ? .62 : .123,H,rib ? .39 : .24,rib?0xa69e90:black);
        if(rib)for(const s of [-1,1])box(j*span+.065+s*.143,H/2,.393,.067,H,.051,0x76726a);
      }
      for(let f=0;f<=4;f++)band(f*3.75,.22,.45,black);
    }else{
      masonry(0,L,-.05,H,tint);
      if(L<1.85)return;
      const levels=3,step=H/levels,bays=Math.max(1,Math.round(L/(k===2?2.35:1.63)));
      const span=L/bays;
      for(let f=0;f<levels;f++){
        const h=k===0?(f===0?2.93:1.67):k===2?(f===0?1.05:1.94):2.23;
        const y=f*step+step/2+(k===2&&f===0 ? .34 : 0);
        for(let j=0;j<bays;j++){
          const x=(j+.5)*span;
          if(front&&f===0&&Math.abs(x-at)<(k===0?4.36:2.69))continue;
          if(k===3&&j%4===3)continue;
          glass(x,y,span-(k===3 ? .31 : k===0&&f===0 ? .23 : .037),h,k===0?0:k===2?4:2);
          if(k===3)box(x,y-h/2-.1,.084,span-.145,.18,.27,0x8f9193);
        }
        if(k!==3){
          for(const side of [-1,1]){
            if(!front||f!==0)band(y+side*h*.5,.116,.32,frames);
          }
        }else band((f+1)*step-.06,.21,.45,frames);
      }
      if(k===0||k===3)for(let j=0;j<bays;j+=4){
        const x=j*span+.03;
        if(front&&Math.abs(x-at)<4.62)continue;
        box(x,H/2,.227,.185,H,.39,k===0?0x383a3d:frames);
      }
      if(k===2&&front){
        box(L*.6,H+.215,.98,L*.77,.196,2.45,0xc1bfba);
        box(L*.6,H-3.42,1.06,L*.77,.19,2.36,0x9a948b);
        for(let j=0;j<=8;j++)box(L*(.218+j*.095),H-1.53,2.12,.062,3.69,.062,trim);
        box(L*.6,H-2.46,2.12,L*.77,.081,.075,trim);
      }
    }
    if(front)entry(at,k);
    band(H,.32,.48,k===1?black:plinth);band(.15,.31,.22,plinth);
  }
  function arch(x,y,r,h,tint){
    box(x,y+h*.5,.15,2*r,h,.29,tint);
    piece(half,x,y+h,.296,r,r,1,tint);
    piece(halo,x,y+h,.367,r+.2,r+.2,1,stone);
    for(const s of [-1,1])box(x+s*(r+.087),y+h*.5,.24,.196,h,.36,stone);
    box(x,y+h,.341,r*2,.115,.14,stone);
    if(tint===0x651e22||tint===0x76212b){
      for(const side of [-1,1]){
        box(x+side*r*.5,y+h*.5,.346,r-.055,h-.152,.138,tint);
        for(const j of [.25,.74]){
          box(x+side*r*.5,y+h*j,.428,r-.147,h*.415,.041,0x8e2833);
          box(x+side*r*.5,y+h*j,.454,r-.227,h*.415-.13,.021,tint);
        }
        box(x+side*.086,y+1.21,.495,.058,.32,.091,brass);
      }
    }else{
      box(x,y+(h+r)*.5,.361,.059,h+r,.095,stone);
      for(let j=1;j<4;j++)box(x,y+h*j/4,.35,2*r,.045,.068,stone);
    }
    box(x,y-.057,.21,2*r+.62,.185,.5,stone);
  }
  function chapel(i,H){
    masonry(0,L,-.1,H,0x995746);
    if(L<2)return;
    band(.766,1.54,.57,0xc9b796);
    band(H-.19,.58,.71,stone);band(H+.16,.16,1.13,trim);
    if(i!==1){
      const count=Math.round(L/4);
      for(let j=0;j<count;j++)arch((j+.5)*L/count,3.5,.98,5.49,0x374655);
      return;
    }
    const x=L*.5;
    for(const y of [4.28,6.2,10.49])band(y,.22,.52,stone);
    for(const s of [-1,1]){
      for(const u of [1.93,4.51,8.02]){
        const X=x+s*u;
        box(X,6.66,.45,.726,10.28,.97,stone);
        for(const [y,w,h,d] of [[1.69,1,.39,1.4],[11.49,1.02,.59,1.14],[11.99,1.18,.36,1.41]]){
          box(X,y,.412,w,h,d,trim);
        }
      }
      arch(x+s*6.35,1.96,.76,2.2,0x354454);
      arch(x+s*6.35,7.48,.812,2.53,0x354454);
      arch(x+s*3.18,6.98,.75,3.2,0x354454);
      arch(x+s*3.18,1.62,.72,2.67,0x651e22);
      box(x+s*2.46,H+1.18,.69,5.66,.38,1.41,trim,atlas.white,0,0,-s*.354);
      box(x+s*4.92,H+.64,.21,.52,1.16,.76,stone);
      piece(bush,x+s*4.92,H+1.31,.21,.349,.51,.36,trim);
    }
    arch(x,1.62,1.08,2.82,0x76212b);
    arch(x,6.42,1.2,4.13,0x344657);
    for(let j=0;j<8;j++)box(x,H+j*.231,.18,9-j*1.076,.243,.421,0xa76654);
    for(const s of [-.596,.596])box(x+s,H+3,.23,.27,1.87,.73,stone);
    box(x,H+3.95,.23,1.8,.34,.89,trim);
    piece(new T.ConeGeometry(1,1,4),x,H+4.51,.23,1.4,.975,.87,stone,atlas.white,0,Math.PI*.25);
    for(let j=0;j<9;j++){
      const h=1.61-.176*j;
      box(x,h/2,.85+j*.361,9.17,h,.37,0xc4b497);
      box(x,h-.042,.85+j*.361,9.19,.084,.41,trim);
      collide(x,.85+j*.361,9.17,.36,h);
    }
    for(const s of [-1,1])for(let j=0;j<9;j++)box(x+s*4.5,2.01-j*.176,.85+j*.361,.062,.97,.064,black);
    for(const side of [-1,1])box(x+side*4.5,1.81,2.288,.072,.097,3.37,black,atlas.white,.456);
    plane(x,5.97,.651,3.07,.433,0xffffff,atlas.plaques[4]);
  }
  function halls(H,i){
    const mid=L/2,door=L>3.65&&L<4.96,feature=L>6.82&&L<8.24;
    masonry(0,L,-.05,H,0xb46b50);
    band(H-.14,.2,.28,0x464648);
    band(5.32,.145,.16,stone);
    if(L<2.42)return;
    const count=Math.max(1,Math.round(L/3.265));
    for(let f=0;f<3;f++)for(let j=0;j<count;j++){
      const x=(j+.5)*L/count,y=1.62+f*2.94;
      if(door&&f===0)continue;
      glass(x,y,1.34,1.62,6);
      box(x,y+.89,.086,1.58,.155,.204,stone);
      box(x,y-.84,.114,1.59,.12,.26,plinth);
      if(f===1&&feature)piece(halo,x,y+.873,.083,.76,.76,1,stone);
    }
    if(door){
      box(mid,1.224,.082,1.34,2.46,.24,0x443530);
      glass(mid,1.65,.93,.92,6,.21);
      box(mid,.645,.213,.93,.812,.069,0x51433a);
      box(mid+.512,1.05,.267,.057,.294,.119,brass);
      box(mid,2.831,.64,3.65,.195,1.53,0xffffff,atlas.slate,.238);
      box(mid,2.562,1.39,3.66,.17,.157,0x393438);
      for(const s of [-1,1]){
        box(mid+1.51*s,1.31,1.34,.163,2.62,.16,0x5d4032);
        collide(mid+1.51*s,1.34,.16,.16,2.64);
      }
      plane(mid,2.612,.248,1.77,.27,0xffffff,atlas.plaques[5]);
    }
    if(feature){
      for(let k=0;k<11;k++)box(mid,H+k*.15,-.13,L*(1-k/11),.16,.265,0x9c553c);
      for(const s of [-1,1]){
        box(mid+s*L*.243,H+.828,-2,L*.575,.132,4.7,0xffffff,atlas.slate,0,0,-s*.408);
        box(mid+s*L*.243,H+.828,.351,L*.575,.19,.137,stone,atlas.white,0,0,-s*.408);
      }
      piece(newCircle,mid,H+.43,.055,.37,.37,1,stone);
    }
  }
  const newCircle=new T.CircleGeometry(1,16);
  for(let k=0;k<ids.length;k++){
    rec=buildings.records.find(b=>b.id===ids[k]);
    const H=[11.59,15.18,10.75,12.7,12.81,9.01,9.01][k];
    const front=[1,0,13,1,1][k];
    const rings=rec.rings.map(r=>r.map(([x,z])=>new T.Vector2(x,z)));
    const flatRing=rec.rings.flat();
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(rings[0],rings.slice(1))){
      for(const j of [a,c,b]){
        idx.push(p.length/3);p.push(flatRing[j][0],rec.base+H,flatRing[j][1]);
        n.push(0,1,0);uv.push(atlas.white[0],atlas.white[1]);col.push(.075,.081,.087);
      }
    }
    for(const [r,ring] of rec.rings.entries())for(let i=0;i<ring.length;i++){
      face(i,ring);
      if(k===4)chapel(i,H);
      else if(k>4)halls(H,i);
      else academic(k,i,H,r===0&&i===front);
    }
    const g=new T.BufferGeometry();
    for(const [name,array,count] of [['position',p,3],['normal',n,3],['uv',uv,2],['color',col,3]])
      g.setAttribute(name,new T.Float32BufferAttribute(array,count));
    g.setIndex(idx.slice());
    const mesh=new T.Mesh(g,atlas.material);
    mesh.name=rec.name;
    group.add(mesh);p.length=n.length=col.length=uv.length=idx.length=0;
  }
  return group;
}
