// Victoria Building, from the north elevation and Brownlow Hill photographs.
// Local metres run east along the front wall from the southwest corner of w264213447.
import {reflectPanes} from './glazing.js';
import {fixture} from '../fixtures.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Local axis of the bridge from the Brownlow Hill wall to its courtyard return.
// Only the bridge recedes. Hold the courtyard portal at its existing datum.
export const bridgeInset=2.36;
const cx=4.55,depth=11.45-bridgeInset,radius=2.67,spring=3.12,rise=3.68;
export function passagePiers(front){
  return [-1,1].map(side=>[[radius,0],[cx,0],[cx,-depth],[radius,-depth]]
    .flatMap(([x,z])=>front.xy(cx+side*x,z-bridgeInset)));
}

export default function victoria(T) {
  const root = new T.Group();
  root.position.set(-12.9, 0, 49);
  root.rotation.y = Math.atan2(7.7, 67);
  const batches = new Map(), pi = Math.PI;
  let seed = 1892;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function texture(w,h,draw) {
    const c = document.createElement('canvas');
    c.width=w; c.height=h;
    draw(c.getContext('2d'));
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.anisotropy=4;
    return tex;
  }
  const brick = texture(512,512,c=>{
    c.fillStyle='#a78471'; c.fillRect(0,0,512,512);
    for(let i=0;i<40;i++) for(let j=-1;j<16;j++) {
      const a=126+random()*69,b=random()*13;
      const x=(j+i%2*.5)*32, y=i*12.8;
      c.fillStyle='rgb('+a+','+(a*.405+b)+','+(a*.276+b)+')';
      c.fillRect(x,y,31,11.9);
      c.fillStyle='rgba(31,15,7,.34)';c.fillRect(x,y,31,1.7);
      c.fillStyle='rgba(253,218,187,.25)';c.fillRect(x,y+11,31,.85);
    }
    const image=c.getImageData(0,0,512,512);
    for(let i=0;i<image.data.length;i+=4) {
      const grit=(random()-.52)*46;
      for(let j=0;j<3;j++) image.data[i+j]+=grit;
    }
    c.putImageData(image,0,0);
  });
  const slate = texture(512,512,c=>{
    c.fillStyle='#30303b'; c.fillRect(0,0,512,512);
    for(let i=0;i<20;i++) for(let j=-1;j<12;j++) {
      const a=83+random()*32;
      c.fillStyle='rgb('+a+','+(a+3)+','+(a+10)+')';
      c.fillRect((j+i%2*.5)*512/12,i*25.6,42,23);
    }
  });
  const clockFace = texture(512,512,c=>{
    c.translate(256,256);
    function circle(r,fill,edge,l) {
      c.beginPath();c.arc(0,0,r,0,2*pi);c.fillStyle=fill;c.fill();
      c.strokeStyle=edge;c.lineWidth=l;c.stroke();
    }
    const ink='#282831';
    circle(251,ink,'#96532f',9);
    circle(240,'#beb8a0',ink,4);
    circle(223,'#dfd5ae',ink,5);
    circle(153,'#e1ca89',ink,9);
    c.save();
    c.beginPath();c.arc(0,0,240,0,2*pi);c.clip();
    for(let i=-240;i<=240;i+=6) {
      c.fillStyle='#49463f44';
      c.fillRect(i,-240,.9,480);c.fillRect(-240,i,480,.9);
    }
    c.restore();
    c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';
    c.font='bold 60px Georgia,serif';
    for (let i=0;i<60;i++) {
      c.fillRect(-2,-240,4,18);
      if(i%5===0) c.fillText(['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'][i/5],0,-188,90);
      c.rotate(pi/30);
    }
    for(let i=0;i<24;i++){
      c.fillStyle='#8e733e';c.fillRect(-1,-150,2,148);
      c.fillStyle='#fff0b8';c.fillRect(-3,-124,6,7);c.rotate(pi/12);
    }
    circle(76,'#dbb874','#8b7448',4);
  });
  // All four faces share this texture. Repaint only when the displayed
  // minute changes and keep the original gilded hands and enamel dial.
  const dial=texture(512,512,c=>c.translate(256,256));
  let displayed=-1;
  root.userData.setTime=time=>{
    const minutes=Math.floor(time)%720;
    if(minutes===displayed)return;
    displayed=minutes;
    const c=dial.image.getContext('2d'),ink='#282831';
    c.drawImage(clockFace.image,-256,-256);
    for(const [angle,len] of [[minutes*pi/360,140],[minutes*pi/30,211]]) {
      c.save(); c.rotate(angle);
      c.beginPath(); c.moveTo(-14,35);c.lineTo(-12,-len*.76);c.lineTo(-20,-len*.8);
      c.lineTo(0,-len);c.lineTo(20,-len*.8);c.lineTo(12,-len*.76);c.lineTo(14,35);c.closePath();
      c.strokeStyle=ink;c.lineWidth=19;c.lineJoin='round';c.stroke();
      c.fillStyle='#ffdc64';c.fill();c.restore();
    }
    c.beginPath();c.arc(0,0,21,0,2*pi);c.fillStyle='#ffdf83';c.fill();
    c.strokeStyle=ink;c.lineWidth=10;c.stroke();
    dial.needsUpdate=true;
  };
  const windowMaps=new Set();
  function windows(n,light) {
    const map=texture(512,512,c=>{
      c.fillStyle='#8d3e2b';c.fillRect(0,0,512,512);
      const w=512/n;
      for(let i=0;i<n;i++) {
        c.save(); c.translate((i+.5)*w,0);
        function arch(r,y,color,bottom=505) {
          c.fillStyle=color;c.beginPath();c.moveTo(-r,bottom);c.lineTo(-r,y+76);
          c.quadraticCurveTo(-r,y+30,0,y); c.quadraticCurveTo(r,y+30,r,y+76);
          c.lineTo(r,bottom);c.fill();
        }
        arch(w*.5,0,'#653126');arch(w*.47,7,'#bd633d');arch(w*.417,25,'#813420');
        arch(w*.36,44,'#231d21');
        const glass=c.createLinearGradient(0,52,0,490);
        glass.addColorStop(0,light?'#9da9ac':'#3d5164');
        glass.addColorStop(.45,light?'#c5c2ad':'#718695');
        glass.addColorStop(1,light?'#68645d':'#24303c');
        arch(w*.318,57,glass,484);
        // Store the glass silhouette in the unused alpha of this opaque
        // texture. The sash bars painted afterwards restore full alpha.
        c.globalCompositeOperation='destination-out';
        arch(w*.318,57,'rgba(0,0,0,.5)',484);
        c.globalCompositeOperation='source-over';
        c.fillStyle='#302326';c.fillRect(-.33*w,181,w*.66,13);
        c.fillStyle='#8b422d';c.fillRect(-.33*w,184,w*.66,5);
        c.fillStyle='#261c204f';c.fillRect(-1.5,61,3,423);
        c.fillRect(-w*.32,332,w*.64,4);
        c.fillStyle='#2920246b'; c.fillRect(-.318*w,125,5,359);
        c.fillStyle='#ffffff44';c.fillRect(.29*w,125,3,359);
        c.fillStyle='#fffff724';
        c.beginPath();c.moveTo(-.31*w,192);c.lineTo(.3*w,192);c.lineTo(-.31*w,320);c.fill();
        c.restore();
      }
    });
    windowMaps.add(map);
    return map;
  }
  const two=windows(2,true), three=windows(3,false), high=windows(3,true);
  const lancet=windows(1,false),five=windows(5,true);
  const red=0xb85738, dark=0x653528, edge=0xcc6a45, iron=0x352d30, stone=0x85716a;
  // Facade reference frame. Positive local z points out from a wall.
  let frame = new T.Matrix4();
  function face(x,z,angle=0) { frame = new T.Matrix4().makeRotationY(angle).setPosition(x,0,z); }
  function add(g,x,y,z,col,map,rz=0,ry=0,rx=0) {
    g.rotateZ(rz).rotateX(rx).rotateY(ry).translate(x,y,z).applyMatrix4(frame);
    const color=new T.Color(col), attr=new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3);
    for(let i=0;i<attr.count;i++) attr.setXYZ(i,color.r,color.g,color.b);
    g.setAttribute('color',attr);
    if(!batches.has(map)) batches.set(map,[]);
    batches.get(map).push(g.index ? g.toNonIndexed() : g);
  }
  function box(x,y,z,w,h,d,col=0xffffff,map=null,rz=0,rx=0) {
    const g=new T.BoxGeometry(w,h,d);
    if(map) {
      const u=g.attributes.uv;
      for(let i=0;i<u.count;i++) {
        const side=i<8, top=i>=8&&i<16;
        u.setXY(i,u.getX(i)*(side?d:w)/3.6,u.getY(i)*(top?d:h)/3.2);
      }
    }
    add(g,x,y,z,col,map,rz,0,rx);
  }
  function pillar(x,y,z,r,h,col,top=r,sides=8) {
    add(new T.CylinderGeometry(top,r,h,sides),x,y,z,col,null,0,pi/sides);
  }
  function finial(x,y,z,h=1) {
    pillar(x,y+h*.39,z,.07,h*.78,iron,.05);
    pillar(x,y+h*.84,z,.13,h*.32,iron,0);
    box(x,y+h*.56,z,.37,.07,.07,iron);
  }
  function pane(x,y,z,w,h,map) {
    add(new T.PlaneGeometry(w,h),x,y,z,0xffffff,map);
    box(x,y-h/2-.045,z,w+.23,.15,.32,dark);
    box(x,y-h/2+.04,z,w+.17,.07,.29,edge);
    for(const side of [-1,1])box(x+side*w*.5,y-.15,z,.11,h-.3,.15,red);
    const count=map===lancet?1:map===two?2:map===five?5:3;
    for(let i=1;i<count;i++)box(x+w*(i/count-.5),y-.13,z+.035,.105,h-.24,.125,red);
    box(x,y+h*.5+.03,z,w+.12,.07,.17,dark);
  }
  function gable(x,y,z,w,h,d) {
    const shape=new T.Shape();
    shape.moveTo(-w/2,0);shape.lineTo(w/2,0);shape.lineTo(0,h);shape.closePath();
    const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false});
    const uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)/3.6,uv.getY(i)/3.2);
    add(g,x,y,z-d,0xffffff,brick);
    const slope=Math.atan2(h,w/2), l=Math.hypot(h,w/2);
    for(const s of [-1,1]) {
      box(x+s*w/4,y+h/2,z-d/2,l+.15,.16,d,0xffffff,slate,-s*slope);
      box(x+s*w/4,y+h/2,z+.055,l+.15,.2,.24,dark,null,-s*slope);
      box(x+s*w/4,y+h/2+.09,z+.12,l+.15,.08,.16,edge,null,-s*slope);
    }
    finial(x,y+h,z);
  }
  function quatrefoil(x,y,z) {
    for(const [dx,dy] of [[.23,0],[-.23,0],[0,.23],[0,-.23]]) {
      add(new T.CircleGeometry(.26,10),x+dx,y+dy,z,0x282533,null);
      add(new T.RingGeometry(.26,.35,10),x+dx,y+dy,z+.01,red,null);
    }
  }
  function wall(start,end,depth,colour=0xffffff) {
    const w=end-start,x=(start+end)/2;
    box(x,9, -depth/2,w,18,depth,colour,brick);
    box(x,.57,-depth/2,w+.13,1.14,depth+.17,stone);
    for(const y of [1.12,5.9,11.47,14.8,17.89]) {
      box(x,y,-depth/2,w+.17,.24,depth+.25,dark);
      box(x,y+.16,-depth/2,w+.19,.095,depth+.27,edge);
    }
    const a=Math.atan2(6.4,depth/2);
    for(const s of [-1,1])box(x,21.1,-depth/2+s*depth/4,w+.3,.29,Math.hypot(depth/2,6.4)+.5,0xffffff,slate,0,s*a);
    box(x,24.36,-depth/2,w+.18,.26,.28,iron);
  }
  const west=cx*2;
  wall(west,49.3,16.48,0xd4c2b9);
  wall(49.3,70,22.52);
  function bay(x,w,dormer=false,full=false) {
    const z=.09;
    for(const s of [-1,1]) {
      box(x+s*(w*.5-.23),8.9,z,.36,17.8,.29,dark);
      box(x+s*(w*.5-.23),9,z+.08,.24,17.8,.29,red);
      for(const y of [1.19,5.95,11.44,14.9,17.84])box(x+s*(w*.5-.23),y,.21,.46,.22,.31,edge);
    }
    pane(x,3.42,.21,w*.64,3.49,high);
    pane(x,8.55,.21,w*.53,4.12,two);
    pane(x,13.26,.21,w*.62,2.28,three);
    if(dormer || full) {
      const bw=full?w*.93:w*.72;
      box(x,17.7,0,bw,5.7,.72,0xffffff,brick);
      gable(x,20.55,.36,bw,full?4.6:2.38,6);
      pane(x,16.45,.43,bw*.75,2.1,three);
      pane(x,19.15,.43,bw*.75,2.69,three);
      quatrefoil(x,21.02,.42);
      for(const s of [-1,1])box(x+s*(bw/2-.11),17.7,.42,.21,5.8,.24,red);
    } else {
      for(let i=-4;i<=4;i++)for(let j=0;j<5;j++)if((i+j)%2===0)
        box(x+i*w/10,15.37+j*.53,.05,.37,.37,.08,edge,null,pi/4);
    }
  }
  face(49.3,-16.48,pi);
  bay(4.1,8.2,true,true);
  const bayWidth=(49.3-west-8.2)/7;
  for(let i=0;i<7;i++)bay(8.2+(i+.5)*bayWidth,bayWidth,i%2===0);
  face(70,-22.52,pi);
  for(let i=0;i<3;i++) bay((i+.5)*6.9,6.9,true,i===2);
  // Courses of brighter terracotta run through the soot-darkened brick on
  // the eastern side of the Quadrangle, including the steep broad gable.
  for(const y of [2.9,4.61,7.43,9.86,12.39,14.27,16.56]){
    box(10.35,y,.021,20.68,.236,.085,edge);
  }
  for(const y of [21.53,22.44,23.35]){
    box(17.25,y,.368,(25.12-y)*1.35,.171,.051,edge);
  }
  face(70,0,pi/2);
  // The Ashton Street gallery elevation meets this roof in gallery.js.
  gable(11.26,18,.17,22.52,6.4,.67);
  face(west,-16.48,-pi/2);
  gable(8.24,18,.17,16.48,6.4,.67);
  bay(2.48,4.96);
  face(49.3,-16.48,-pi/2);
  bay(-3,6,false);
  face(0,-bridgeInset);
  // Two circular arcs meet at a cusp. All orders use the same centres so
  // each moulding stays concentric through the crown and into the jamb.
  const offset=(rise*rise-radius*radius)/(2*radius);
  const crown=spring+rise, eaves=17.71, inner=radius+.185;
  function arcPoint(side,r,t){
    const R=r+offset,a=t*Math.acos(offset/R);
    return [side*(R*Math.cos(a)-offset),R*Math.sin(a)];
  }
  function order(side,r,w,d,start=0,end=1,n=24){
    const path=new T.Shape();
    for(let j=0;j<=n;j++)path[j?'lineTo':'moveTo'](...arcPoint(side,r,start+(end-start)*j/n));
    for(let j=n;j>=0;j--)path.lineTo(...arcPoint(side,r+w,start+(end-start)*j/n));
    path.closePath();
    return new T.ExtrudeGeometry(path,{depth:d,bevelEnabled:false});
  }
  const tunnel = new T.Shape();
  tunnel.moveTo(0,0);tunnel.lineTo(cx-inner,0);
  tunnel.lineTo(cx-inner,spring);
  for(const side of [-1,1])for(let k=1;k<=24;k++){
    const [x,y]=arcPoint(side,inner,side<0?k/24:1-k/24);
    tunnel.lineTo(cx+x,spring+y);
  }
  tunnel.lineTo(cx+inner,0);tunnel.lineTo(west,0);
  tunnel.lineTo(west,eaves);tunnel.lineTo(0,eaves);tunnel.closePath();
  const vault=new T.ExtrudeGeometry(tunnel,{depth,bevelEnabled:false});
  const vp=vault.attributes.position, vn=vault.attributes.normal;
  for(let i=0;i<vp.count;i++){
    const x=vp.getX(i),y=vp.getY(i),z=vp.getZ(i);
    const distance=y<spring?y:spring+(inner+offset)*Math.atan2(y-spring,Math.abs(cx-x)+offset);
    vault.attributes.uv.setXY(i,Math.abs(vn.getZ(i))>.9?x/3.6:z/3.6,
      (Math.abs(vn.getZ(i))>.9?y:distance)/3.2);
  }
  add(vault,0,0,-depth,0xcac2bc,brick);
  // Hipped slate cap over the three storeys spanning the passage.
  const hip = new T.CylinderGeometry(.08,6.6,4.75,4).rotateY(pi/4).scale(1,1,1.26);
  const roofUV=hip.attributes.uv;
  for(let i=0;i<roofUV.count;i++)roofUV.setXY(i,roofUV.getX(i)*11,roofUV.getY(i)*2);
  add(hip,cx,eaves+2.37,-depth/2,0xffffff,slate);
  finial(cx,eaves+4.75,-depth/2,1.15);
  const sashGlass=texture(32,128,c=>{
    const shade=c.createLinearGradient(0,0,0,128);
    shade.addColorStop(0,'#748894');shade.addColorStop(1,'#283b49');
    c.fillStyle=shade;c.fillRect(0,0,32,128);
  });
  function sash(x,y,z,w,h,n=2) {
    box(x,y,z,w,h,.11,dark);
    for(let j=0;j<n;j++){
      const px=x+((j+.5)/n-.5)*w;
      box(px,y,z+.073,w/n-.105,h-.16,.05,0xd6c6ac);
      add(new T.PlaneGeometry(w/n-.19,h-.26),px,y,z+.118,0xffffff,sashGlass);
      box(px,y+h*.24,z+.127,w/n-.17,.055,.043,0xd1c6bb);
    }
    for(const s of [-1,1]) {
      box(x+s*w*.5,y,z+.05,.105,h,.15,red);
      box(x,y+s*h*.5,z+.075,w+.2,.107,.19,edge);
    }
  }
  function archivolt(x,y,z,r,thickness,segments) {
    for(let k=0;k<segments;k++){
      const a=(k+.5)*pi/segments,ko=k===(segments-1)*.5;
      const radius=r+thickness*.5;
      box(x+radius*Math.cos(a),y+radius*Math.sin(a),z,
        thickness+(ko?.09:0),2*radius*Math.tan(pi/(segments*2)),ko?.33:.26,
        ko?edge:k%3===1?0x9e462d:red,null,a);
    }
    add(new T.RingGeometry(r+thickness,r+thickness+.075,segments,1,0,pi),x,y,z+.096,dark,null);
  }
  for(const side of [0,1]){
    face(cx,-bridgeInset-(side?depth:0),side*pi);
    for(const s of [-1,1]){
      // Deep stepped reveals, jointed outer arch stones and hood mould.
      for(const [dr,w,projection,c] of [[0,.21,.04,0x84412e],[.09,.073,.09,edge],
        [.21,.27,.115,dark],[.48,.14,.208,red],[.62,.09,.255,edge],[.71,.055,.18,dark]]){
        add(order(s,radius+dr,w,projection+.24),0,spring,-.24,c,null);
        box(s*(radius+dr+w/2),spring/2,(projection-.24)/2,w,spring,projection+.24,c);
      }
      for(let j=0;j<23;j++){
        add(order(s,radius+.21,.27,.19,(j+.025)/23,(j+.975)/23,2),0,spring,-.025,
          [0xab5339,0xa64a32,0x9e462d][j%3],null);
      }
      for(const u of [.105,.49,.683])pillar(s*(radius+u),spring/2,u*.3,.058,spring,edge);
      const pier=s*(radius+.38);
      for(const y of [.19,.53,spring-.13,spring])box(pier,y,.065,.81,.115,.45,dark);
      box(pier,.238,.071,.809,.47,.4,stone);
      const px=s*(cx-.23);
      box(px,10.44,.015,.35,14.14,.2,0xbca998,brick);
      box(px,10.47,.138,.087,14.09,.098,iron);
      // Gothic blind panels in the spandrels.
      const x=s*3.09;
      box(x,7.14,.039,1.24,1.37,.093,dark);
      box(x,7.14,.103,1.13,1.23,.08,red);
      quatrefoil(x,7.14,.155);
    }
    for(const y of [1.06,2.82,4.54,5.93,8.41]){
      for(const s of [-1,1])box(s*3.97,y,.018,.86,.144,.1,dark);
    }
    for(const y of [8.42,11.22,14.37,17.56]){
      box(0,y,.008,west,.17,.22,dark);box(0,y+.12,.02,west,.06,.27,edge);
    }
    if(!side){
      // The street has a single triple lancet and a five-light window above.
      for(const [y,n,w,h] of [[10.06,3,4.78,4.22],[14.92,5,5.25,2.89]]){
        pane(0,y,.091,w,h,n===3?three:five);
        for(const sign of [-1,1])box(0,y+sign*(h/2+.12),.085,w+.47,.19,.36,edge);
      }
      for(let i=-7;i<=7;i++){
        const x=i*.579;
        box(x,17.057,.067,.369,.438,.115,0x362522);
        add(new T.CircleGeometry(.185,10,0,pi),x,17.276,.126,0x362522);
        add(new T.RingGeometry(.185,.269,10,1,0,pi),x,17.276,.139,edge);
        box(x+.257,17.17,.107,.115,.93,.28,red);
      }
      for(const y of [8.68,9.93,11.18,12.43,13.68,14.93,16.18]){
        for(const sign of [-1,1])box(sign*3.572,y,.041,1.762,.218,.087,0x69463d);
      }
      box(0,17.69,.086,9.17,.18,.34,edge);
      continue;
    }
    for(const y of [9.73,12.86,15.98]){
      for(const s of [-1,1]){
        sash(1.978*s,y,.036,2.97,1.928,3);
        box(1.978*s,y+1.12,.086,3.3,.13,.25,dark);
        box(1.978*s,y-1.07,.086,3.25,.12,.32,edge);
      }
    }
    for(let j=-9;j<=9;j++)box(j*.455,17.31,.095,.24,.23,.265,red);
    for(const y of [9.73,12.86,15.98])box(0,y,.045,.192,2.87,.148,red);
  }
  face(0,-bridgeInset);
  // Recessed side walls and moulded spring courses. No free-standing meshes
  // in the walking lane, even where the entrance widens into the Quadrangle.
  for(const s of [-1,1]){
    const x=cx+s*(radius+.125);
    box(x,.267,-depth/2,.196,.534,depth,0x65564f);
    box(x,.55,-depth/2,.233,.081,depth,0x49372e);
    box(x,3.06,-depth/2,.202,.116,depth,dark);
    box(x,3.18,-depth/2,.228,.074,depth,edge);
    for(let i=0;i<=3;i++){
      const z=-.148-i*(depth-.296)/3;
      box(x,spring*.5,z,.236,spring,.281,0x883a28);
      box(x,.31,z,.246,.61,.438,stone);
      for(const y of [.64,3.09,3.27])box(x,y,z,.248,.121,.461,red);
    }
  }
  for(let i=0;i<=3;i++){
    const z=-.148-i*(depth-.296)/3;
    for(const side of [-1,1]){
      add(order(side,radius,.22,.282),cx,spring,z-.141,0x8e402c,null);
      for(const s of [-1,1])add(order(side,radius+.073,.139,.062),cx,spring,z+s*.143-.031,edge,null);
    }
  }
  for(let i=0;i<3;i++){
    const z=-.148-(i+.5)*(depth-.296)/3;
    pillar(cx,(crown+6.25)/2,z,.032,crown-5.75,iron);
    pillar(cx,5.89,z,.378,.26,iron,.13,6);
    pillar(cx,5.51,z,.224,.55,0xffe2ab,.303,6);
    fixture(root,frame,cx,5.51,z,'lantern');
    pillar(cx,5.19,z,.1,.144,iron,.262,6);
    for(let k=0;k<6;k++) {
      const a=pi/6+k*pi/3;
      pillar(cx+.261*Math.cos(a),5.49,z+.261*Math.sin(a),.021,.58,iron);
    }
  }
  face(0,0);
  // Small corbelled turret beside the entrance.
  const bx=west+1.58;
  for(const [y,r,h,c] of [[7.72,1.06,.24,dark],[8,1.32,.36,red],[8.30,1.49,.21,dark],[8.57,1.6,.29,red],
    [12.3,1.53,7.18,0x91462f],[15.85,1.64,.31,dark],[16.3,1.61,.73,red],[16.74,1.73,.22,dark]])pillar(bx,y,0,r,h,c);
  for(let i=-1;i<=1;i++){
    const a=i*pi/4;
    face(bx+1.416*Math.sin(a),1.416*Math.cos(a),a);
    sash(0,10.7,.04,.96,1.77,1);
    pane(0,14.5,.053,1.02,1.94,lancet);
    box(0,16.3,.1,.87,.45,.08,dark);
    box(0,16.3,.16,.32,.32,.07,edge,null,pi/4);
  }
  face(0,0);
  pillar(bx,19.52,0,1.77,5.4,0x46454e,.032);
  finial(bx,22.21,0,1.12);
  box(bx,3.84,.08,2.05,7.68,.4,0xc5cdd6,brick);
  for(const x of [bx-1.24,bx+1.24])box(x,4.08,.19,.23,8.16,.42,red);
  for(const y of [1.83,5.88,7.23])box(bx,y,.298,2.16,.203,.056,0x69463d);
  // End the two intermediate courses at the jambs, clear of the glass.
  for(const y of [3.18,4.53])for(const s of [-1,1])
    box(bx+s*.827,y,.298,.506,.203,.056,0x69463d);
  pane(bx,3.629,.331,1.073,2.33,lancet);
  const bayStart=bx+1.62, pitch=(37.87-bayStart)/5;
  for(let i=0;i<5;i++){
    const x=bayStart+(i+.5)*pitch;
    bay(x,pitch,i%2===1);
    if(i%2===0){
      pane(x,16.42,.19,3.28,2.11,three);
      gable(x,18.64,-.48,2.04,1.44,2.63);
      box(x,18.19,-.48,1.77,1.02,.2,edge);
      sash(x,18.31,-.29,1.39,1.21);
    }
  }
  // The east wing has an openwork parapet and tall lancets on a staggered sill.
  box(56.8,18.78,-.06,22.1,2.03,1.03,0xddd2cb,brick);
  for(const y of [18.21,19.68]) {
    box(56.8,y,.51,22.36,.21,.46,dark);
    box(56.8,y+.17,.51,22.4,.14,.51,edge);
  }
  for(let j=0;j<36;j++){
    const x=46.18+j*.605;
    box(x,19,.52,.336,.74,.067,0x532720);
    box(x,19.36,.52,.24,.24,.073,0x532720,null,pi/4);
  }
  for(let j=0;j<6;j++) {
    const x=46.1+j*1.88;
    const bottom=5.4-j*.35;
    pane(x,bottom+(16.97-bottom)/2,.23,1.62,16.97-bottom,lancet);
    pane(x,bottom/2+.38,.225,1.51,bottom-1.19,lancet);
    box(x,12.52,.34,1.58,.19,.24,dark);
    box(x,12.78,.34,1.58,.27,.21,red);
  }
  box(50.79,19.4,-.26,6.43,2.54,.91,0xffffff,brick);
  gable(50.79,20.67,.18,6.43,4.74,7.33);
  for(let i=-1;i<=1;i++)pane(50.79+i*1.63,21.31-Math.abs(i)*.72,.258,1.52,3.75-Math.abs(i)*1.44,lancet);
  for(let j=0;j<3;j++) {
    const x=58.02+j*3.44;
    pane(x,3.33,.22,3.05,3.58,high);
    pane(x,8.5,.22,2.1,5.17,lancet);
    sash(x,13.11,.215,2.51,2.05,3);
    pane(x,16.59,.22,2.42,2.74,two);
  }
  for(const x of [47.21,54.39,56.29,59.74,63.18,66.62]) {
    box(x,9.8,.29,.64,19.6,.64,dark);
    box(x,10.35,.54,.56,19.03,.43,red);
    for(const y of [1.13,5.84,14.88,18.22,19.76])box(x,y,.57,.79,.21,.57,edge);
  }
  for(let j=0;j<=5;j++) {
    const x=bayStart+j*pitch;
    box(x,9,.33,.094,18,.092,iron);
    for(let y=1;y<18;y+=3.65)box(x,y,.335,.17,.066,.12,0x544942);
  }
  for(const x of [11.14,35.7,53,65]) {
    box(x,23,-8.22,1.1,5.55,1.35,0xffffff,brick);
    box(x,25.75,-8.22,1.3,.35,1.5,dark);
    for(const s of [-1,1])pillar(x+s*.27,26.22,-8.22,.24,.64,red);
  }
  // Tate Hall lantern.
  function turret(x,z,r,y,h) {
    pillar(x,y/2,z,r,y,red);
    pillar(x,y,z,r*1.08,.3,dark);
    pillar(x,y+.67,z,r*.94,1.2,iron);
    for(let i=0;i<8;i++)pillar(x+r*.9*Math.cos(i*pi/4),y+.67,z+r*.9*Math.sin(i*pi/4),r*.083,1.2,red);
    pillar(x,y+1.3,z,r*1.08,.23,dark);
    pillar(x,y+1.37+h/2,z,r*1.13,h,0x4d525c,.05);
    finial(x,y+1.37+h,z,1.52);
  }
  turret(22.55,-8.24,1.08,25.17,2.6);
  face(0,0);
  // Jubilee clock tower. Each side of the spire is clipped at the corners.
  const tx=41.85, tz=-3.52;
  const chevron=texture(512,1024,c=>{
    c.fillStyle='#666b73';c.fillRect(0,0,512,1024);
    for(let i=-5;i<19;i++){
      c.beginPath(); c.moveTo(0,i*64);c.lineTo(256,i*64+177);c.lineTo(512,i*64);
      c.lineTo(512,i*64+64);c.lineTo(256,i*64+241);c.lineTo(0,i*64+64);
      c.fillStyle=i%2===0?'#a4a6aa':'#888c94';c.fill();
      c.strokeStyle='#434552';c.lineWidth=6;c.stroke();
    }
    for(let i=0;i<7000;i++){
      c.fillStyle='rgba(32,37,51,.15)';c.fillRect(random()*512,random()*1024,6,3);
    }
  });
  const points=[[-2.42,3.48],[2.42,3.48],[3.48,2.42],[3.48,-2.42],[2.42,-3.48],[-2.42,-3.48],[-3.48,-2.42],[-3.48,2.42]];
  const taper=y=>1-(y-38)/12.8;
  for(let i=0;i<8;i++){
    const [ax,az]=points[i], [bx,bz]=points[(i+1)%8];
    const g=new T.BufferGeometry(),v=[],uv=[],index=[];
    for(let j=0;j<=24;j++) {
      const y=38+j*.5,t=taper(y), k=j*2;
      v.push(ax*t,y,az*t,bx*t,y,bz*t);
      uv.push(.5-.5*t,j/24,.5+.5*t,j/24);
      if(j)index.push(k-2,k-1,k,k-1,k+1,k);
    }
    g.setAttribute('position',new T.Float32BufferAttribute(v,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(index); g.computeVertexNormals();
    add(g,tx,0,tz,i%2?0x555960:0xffffff,i%2?null:chevron);
  }
  box(tx,19,tz,7.54,38,7.54,0xffffff,brick);
  for(const [y,h,w,c] of [[22,.24,7.98,dark],[26.8,.17,7.88,red],[29.2,.36,8.19,dark],[29.44,.12,8.34,edge],[30.4,.23,8.03,red],[31.2,.2,7.89,dark],[35.87,.24,7.96,dark],[37.95,.31,8.09,dark]]){
    box(tx,y,tz,w,h,w,c);
  }
  for(const sx of [-1,1]) for(const sz of [-1,1]){
    const x=tx+sx*3.6,z=tz+sz*3.6;
    pillar(x,19.06,z,.71,38.12,red);
    const shaft=new T.CylinderGeometry(.731,.731,13.63,8);
    const wrap=shaft.attributes.uv;
    for(let i=0;i<wrap.count;i++)wrap.setXY(i,wrap.getX(i)*1.25,wrap.getY(i)*4.26);
    add(shaft,x,31.24,z,0xffe9d7,brick,0,pi/8);
    for(let k=0;k<8;k++){
      const a=k*pi/4;
      pillar(x+.726*Math.cos(a),34.07,z+.726*Math.sin(a),.065,7.67,red,.065,5);
    }
    for(const y of [6,14.52,21.98,26.8,29.44,30.38,35.87,38.1])pillar(x,y,z,.85,.21,dark);
    pillar(x,40.27,z,.79,4.24,0x525561,.035);
    pillar(x,42.49,z,.093,.4,iron,.035);
    pillar(x,42.75,z,.117,.13,0xd4aa60);
  }
  pillar(tx,50.45,tz,.59,1.67,0x56515a,.025);
  pillar(tx,52,tz,.065,1.99,iron,.018);
  pillar(tx,51.24,tz,.23,.29,0xbe944b);
  function arch(x,y,z,w,h) {
    box(x,y,z,w*.85,h*.71,.13,0x302328);
    box(x,y+h*.36,z,w*.58,w*.58,.13,0x302328,null,pi/4);
    for(const s of [-1,1])box(x+s*w*.51,y,z,.092,h*.79,.22,red);
  }
  const inscription=texture(1024,128,c=>{
    c.fillStyle='#453a3a'; c.fillRect(0,0,1024,128);
    c.fillStyle='#ffe1a1';c.font='bold 93px Georgia, serif';
    c.textAlign='center';c.fillText('VICTORIÆ REGINÆ',512,98,985);
    c.fillRect(0,0,1024,6);c.fillRect(0,122,1024,6);
  });
  // A simplified relief, drawn as terracotta with a raised shield and scrollwork.
  const relief=texture(512,512,c=>{
    c.fillStyle='#a34e35';c.fillRect(0,0,512,512);
    c.textAlign='center';c.textBaseline='middle';
    function emboss(text,x,y,size){
      c.font='bold '+size+'px Georgia,serif';
      c.fillStyle='#592619';c.fillText(text,x+4,y+5);
      c.fillStyle='#e29566';c.fillText(text,x-3,y-4);
      c.fillStyle='#b76141';c.fillText(text,x,y);
    }
    for(const s of [-1,1]){
      c.save();c.translate(256,0);c.scale(s,1);
      emboss('❦',166,168,125);
      emboss('❧',154,308,161);
      emboss('❧',128,405,111);
      c.restore();
    }
    emboss('♛',256,85,149);
    c.beginPath();c.moveTo(145,147);c.lineTo(367,147);c.lineTo(367,290);
    c.quadraticCurveTo(363,348,256,398);c.quadraticCurveTo(149,348,145,290);c.closePath();
    c.fillStyle='#78361f';c.fill();c.strokeStyle='#de8a60';c.lineWidth=10;c.stroke();
    for(const s of [-1,1])for(const t of [-1,1])emboss('✦',256+s*55,249+t*47,84);
    emboss('VICTORIA',256,468,62);
  });
  for(let i=0;i<4;i++){
    face(tx,tz,i*pi/2);
    box(0,33.56,3.81,4.8,4.43,.15,0xe6c7bb,brick);
    for(const s of [-1,1]){
      box(s*2.61,34.18,3.86,.31,7.08,.33,dark);
      box(s*2.61,34.18,4.03,.13,7.08,.09,red);
    }
    add(new T.CircleGeometry(2.07,64),0,33.56,4.02,0xffffff,dial);
    add(new T.TorusGeometry(2.09,.103,6,48),0,33.56,4.01,dark,null);
    for(const sx of [-1,1])for(const sy of [-1,1]) {
      const x=sx*1.87,y=33.56+sy*1.77;
      add(new T.RingGeometry(.228,.29,12),x,y,3.94,edge,null);
      for(let k=0;k<4;k++) {
        const a=k*pi/2;
        add(new T.CircleGeometry(.104,7),x+.096*Math.cos(a),y+.096*Math.sin(a),3.93,dark,null);
      }
    }
    for(const s of [-1,1]){
      box(s*4.34,29.42,3.94,.92,.155,.18,red,null,s*.327);
      box(s*4.34,29.52,3.94,.94,.068,.206,dark,null,s*.327);
    }
    for(let j=-2;j<=2;j++)arch(j*.814,36.8,3.84,.65,1.08);
    for(let j=-6;j<=6;j++)arch(j*.429,29.91,3.84,.3,.79);
    for(let j=-3;j<=3;j++)arch(j*.754,28.23,3.84,.48,1.01);
    add(new T.PlaneGeometry(5.66,.77),0,27.18,3.84,0xffffff,inscription);
    // Louvered vent cut into the chevron roof.
    box(0,40.17,2.92,.83,1.62,.69,iron);
    for(let j=0;j<5;j++)box(0,39.59+j*.29,3.29,.69,.094,.14,0xbbafa0);
    pillar(0,41.55,2.92,.91,1.45,0x505660,0,4);
    box(0,41,2.92,1.3,.15,1.31,0x545660);
    if(i===0){
      for(let j=-1;j<=1;j++){
        pane(j*1.05,18.03,3.89,.98,5.26,lancet);
        pane(j*1.05,13.84,3.89,.96,j===0?2.08:1.67,lancet);
        box(j*1.05,16.37,3.98,.79,1.63,.075,red);
        box(j*1.05,15.56,4.02,.89,.43,.12,edge);
      }
      for(let j=-2;j<=2;j++){
        arch(j*1.03,25.94,3.824,.95,1.2);
        box(j*1.03,24.41,3.88,.88,3.58,.095,0xb4593c);
        box(j*1.03,21.53,3.86,.96,.77,.1,dark);
        box(j*1.03,21.53,3.94,.43,.43,.09,red,null,pi/4);
        box(j*1.03,21.53,4.01,.23,.23,.085,edge,null,pi/4);
      }
      box(0,24.37,3.96,2.89,3.63,.155,dark);
      add(new T.PlaneGeometry(2.72,3.49),0,24.37,4.064,0xffffff,relief);
      box(0,8.75,4.05,2.59,2.57,.92,red);
      sash(0,8.89,4.54,2.2,1.97,3);
      for(let j=0;j<7;j++){
        const w=2.81-j*.331;
        box(0,10.2+j*.356,4.19,w,.37,w*.391,red);
        box(0,10.33+j*.356,4.19,w+.065,.077,w*.391+.063,dark);
      }
      gable(0,4.89,4.1,5.58,3.14,.58);
      add(new T.PlaneGeometry(1.1,1.23),0,6.96,4.15,0xffffff,relief);
      box(0,1.87,3.86,4.24,3.74,.21,0x291f1d);
      add(new T.CircleGeometry(2.12,32,0,pi),0,3.73,4.13,0x291f1d,null);
      archivolt(0,3.73,4.26,2.13,.53,29);
      for(let j=0;j<4;j++) {
        add(new T.TorusGeometry(1.9+j*.097,.058,5,32,pi),0,3.73,4.19+j*.047,j%2?dark:red,null);
      }
      for(let j=-4;j<=4;j++){
        const a=j*.315;
        box(.91*Math.sin(a),3.78+.91*Math.cos(a),4.16,.034,1.79,.035,0x785544,null,-a);
      }
      for(const s of [-1,1]) {
        box(2.4*s,1.85,4.04,.65,3.7,.48,red);
        for(let j=0;j<3;j++)pillar(s*(1.9+j*.179),1.85,4.24+j*.055,.095,3.7,j===1?dark:red);
        for(const y of [.34,.54,3.38,3.57])box(s*2.28,y,4.28,.83,.134,.49,y<1?stone:edge);
        box(s*1.03,1.85,3.99,2.03,3.7,.12,0x583129);
        for(let j=0;j<3;j++) {
          box(s*1.03,.64+j*1.23,4.055,1.63,1.01,.089,0x321c19);
          box(s*1.03,.64+j*1.23,4.11,1.51,.89,.042,0x482620);
        }
        pillar(s*.149,1.53,4.18,.041,.53,0xbf925b);
        box(s*2.54,6,4.07,.061,.069,.79,iron);
        pillar(s*2.54,5.87,4.45,.17,.29,0xffdfab,.11,6);
        fixture(root,frame,s*2.54,5.87,4.45,'lantern');
        pillar(s*2.54,6.09,4.45,.23,.17,iron,.053,6);
      }
    }
  }
  for(const [map,parts] of batches) {
    const merged=mergeGeometries(parts);
    const material=map===dial?new T.MeshBasicMaterial({map}):new T.MeshLambertMaterial({map:map??null,vertexColors:true});
    material.userData.night=map===dial?'clock':'victoria';
    if(windowMaps.has(map))reflectPanes(material,[],.21,1.85,true);
    if(map===sashGlass)reflectPanes(material,[],.21,1.85);
    const mesh = new T.Mesh(merged,material);
    mesh.name=map===dial?'Jubilee clock faces':'Victoria Building';
    root.add(mesh);
    for(const part of parts)part.dispose();
  }
  return root;
}
