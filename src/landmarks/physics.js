// Modernist campus blocks. Each completed building is one indexed mesh.
import {rng} from '../geom.js';
export const ids=['w42729055','w86127525','w42729264','w218755384','w42729397'];

export default function physics(T,data,buildings) {
  const root=new T.Group(),rand=rng(1968);
  const cream=0xe4e2d6,carbon=0x263039,black=0x1c242e,ash=0xa9adb1,
    bronze=0x816f53,silver=0xd5d1c6,grey=0x827f78,rust=0x934438,white=0xffffff;
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=1024;
  const g=sheet.getContext('2d');
  function tile(x,y,w,h,bg){
    g.fillStyle=bg;g.fillRect(x,y,w,h);
    return [(x+2)/1024,1-(y+h-2)/1024,(x+w-2)/1024,1-(y+2)/1024];
  }
  const blank=tile(0,0,64,64,'white'),glass=[];
  for(let j=0;j<12;j++){
    const x=j%4*128,y=Math.floor(j/4)*128+128;
    glass.push(tile(x,y,128,128,'#202932'));
    const shade=g.createLinearGradient(0,y,0,y+128);
    shade.addColorStop(0,j%3?'#456473':'#2b4054');shade.addColorStop(.64,j%3?'#8aafbf':'#607e97');
    shade.addColorStop(1,'#405065');g.fillStyle=shade;g.fillRect(x+4,y+4,120,120);
    for(let k=0;k<9;k++){
      g.fillStyle='#1c2b35a0';const h=22+rand()*34;
      g.fillRect(x+4+k*13.3,y+124-h,13.5,h);
    }
    if(j%4===2||j===4){
      g.fillStyle=j===4?'#d8ccb5b2':'#ebf0ee9d';
      for(let k=0;k<16;k++)g.fillRect(x+5+k*7.45,y+5,6,118);
    }
    if(j>7){g.strokeStyle='#c2bdb5';g.lineWidth=3;g.strokeRect(x+11,y+25,106,80);g.strokeRect(x+11,y+25,106,9)}
    if(j===7){g.fillStyle='#f9dc8880';g.fillRect(x+4,y+4,120,120);g.fillStyle='white';g.fillRect(x+18,y+22,88,5)}
    g.fillStyle='#caebff30';g.beginPath();g.moveTo(x+4,y+4);g.lineTo(x+124,y+4);g.lineTo(x+4,y+78);g.fill();
  }
  const brick=tile(512,0,512,256,'#c3aca0');
  g.save();g.beginPath();g.rect(512,0,512,256);g.clip();
  for(let j=0;j<22;j++)for(let k=-1;k<21;k++){
    g.fillStyle=['#9c5946','#944e3a','#a95e46','#904d3c','#ae6352'][Math.floor(rand()*5)];
    g.fillRect(512+(k+.5*(j%2))*25,j*12,24,11);
  }
  g.restore();
  const pattern=tile(512,256,512,256,'#d6cbb0');
  for(let y=256;y<510;y+=18)for(let x=512;x<1024;x+=18){
    g.fillStyle='#a39883';g.beginPath();g.moveTo(x,y);g.lineTo(x+16,y+8);g.lineTo(x,y+16);g.fill();
    g.fillStyle='#f5f0de';g.fillRect(x+16,y,2,16);
  }
  let labels=0;
  function text(s,bg,fg){
    const y=512+64*labels++;
    const u=tile(0,y,1024,64,bg);g.fillStyle=fg;g.font='bold 44px Arial';g.textBaseline='middle';g.textAlign='center';
    g.fillText(s,512,y+34,984);return u;
  }
  const map=new T.CanvasTexture(sheet);map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;
  const material=new T.MeshLambertMaterial({map,vertexColors:true});
  let p=[],c=[],uv=[],idx=[],X,Z,dx,dz,W,ring,rec;
  const colors=new Map();
  function face(v,color,tile=blank){
    const i=p.length/3;
    if(!colors.has(color))colors.set(color,new T.Color(color).toArray());
    for(let j=0;j<v.length;j++){
      p.push(...v[j]);c.push(...colors.get(color));
      uv.push(tile[j===1||j===2?2:0],tile[j>=2?3:1]);
    }
    idx.push(i,i+1,i+2);if(v.length===4)idx.push(i,i+2,i+3);
  }
  function finish(){
    const mesh=new T.BufferGeometry();
    for(const [key,attr,size] of [['position',p,3],['color',c,3],['uv',uv,2]])
      mesh.setAttribute(key,new T.Float32BufferAttribute(attr,size));
    mesh.setIndex(idx);mesh.computeVertexNormals();
    const item=new T.Mesh(mesh,material);item.name=rec.name;root.add(item);
    p=[];c=[];uv=[];idx=[];
  }
  function edge(j){
    [X,Z]=ring[(j+1)%ring.length];
    W=Math.hypot(ring[j][0]-X,ring[j][1]-Z);
    dx=(ring[j][0]-X)/W;dz=(ring[j][1]-Z)/W;
  }
  function q(x,y,z){return [X+dx*x-dz*z,y,Z+dz*x+dx*z]}
  function rect(x,y,z,w,h,color,tile=blank){
    const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2;
    face([q(l,b,z),q(r,b,z),q(r,t,z),q(l,t,z)],color,tile);
  }
  function box(x,y,z,w,h,d,color,closed=false,shift=0){
    const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+d/2,a=z-d/2;
    const A=q(l,b,f),B=q(r,b,f),C=q(r+shift,t,f),D=q(l+shift,t,f),
      E=q(l,b,a),F=q(r,b,a),G=q(r+shift,t,a),H=q(l+shift,t,a);
    face([A,B,C,D],color);face([E,A,D,H],color);face([B,F,G,C],color);
    face([D,C,G,H],color);face([E,F,B,A],color);if(closed)face([F,E,H,G],color);
  }
  function obstacle(x,z,w,d,h){
    const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const v=q(x+i*w/2,0,z+j*d/2);return [v[0],v[2]]});
    const xs=pts.map(v=>v[0]),zs=pts.map(v=>v[1]);
    buildings.grid.add({rings:[pts],base:0,top:h},Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs));
  }
  function band(y,h,d,color,z=.07){box(W/2,y,z,W+.02,h,d,color)}
  function start(id){
    rec=buildings.records.find(b=>b.id===ids[id]);ring=rec.rings[0];
  }
  function mass(bottom,top,wall,red=false){
    const contour=ring.map(([x,z])=>new T.Vector2(x,z));
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(contour,[]))
      face([a,c,b].map(i=>[ring[i][0],top,ring[i][1]]),grey);
    for(let i=0;i<ring.length;i++){
      edge(i);
      const n=red?Math.ceil(W/5):1,k=red?Math.ceil((top-bottom)/2.3):1;
      for(let j=0;j<n;j++)for(let m=0;m<k;m++)
        rect((j+.5)*W/n,bottom+(m+.5)*(top-bottom)/k,0,W/n+.001,(top-bottom)/k+.001,wall,red?brick:blank);
      band(top,.19,.38,carbon);
    }
  }
  function ribbon(x,y,w,h,n,z=.07,opening=false){
    const s=w/n;
    for(let j=0;j<n;j++){
      const t=opening&&j%2===0?8+Math.floor(rand()*4):Math.floor(rand()*8);
      rect(x-w/2+(j+.5)*s,y,z,s+.003,h,white,glass[t]);
      if(j%3===0)box(x-w/2+j*s,y,z+.035,.08,h,.14,carbon);
    }
    for(const side of [-1,1])box(x,y+side*h/2,z,w,.09,.13,carbon);
  }
  function sign(name,x,y,z,w,h,bg='#133256',fg='#fffffc'){
    box(x,y,z-.063,w+.066,h+.084,.111,carbon,true);
    rect(x,y,z,w,h,white,text(name,bg,fg));
  }
  function lobby(name,x,w,d=1.5,col=carbon){
    box(x,1.69,.073,w,3.38,.172,black);
    ribbon(x,1.54,w-.33,2.91,4,.17);
    for(const side of [-1,1]){
      box(x+side*.13,1.4,.31,.06,.8,.06,silver,true);
      box(x+side*w*.245,1.43,.245,.09,2.74,.12,carbon);
      box(x+side*w*.51,1.66,d*.23,.28,3.32,d*.52,col,true);
      obstacle(x+side*w*.51,d*.23,.28,d*.52,3.32);
    }
    box(x,2.47,.23,w,.11,.09,carbon);
    box(x,3.36,d*.5,w+.8,.25,d+.2,col,true);
    if(name)sign(name,x,3.38,d+.25,w+.38,.45);
  }

  // Oliver Lodge. Low teaching wing and tall, silver-clad laboratory block
  // with red steel columns, alternating vent panes and a roof louvre screen.
  start(0);mass(-.1,8.6,0x886553);
  for(let i=0;i<ring.length;i++){
    edge(i);if(W<3)continue;
    if(i===6){lobby('OLIVER LODGE BUILDING',W/2,5.27,1.3,ash);continue}
    for(let j=0;j<2;j++)ribbon(W/2,2.15+j*4,W-.8,2.48,Math.ceil(W/1.75),.08,true);
    for(let k=0;k<=Math.round(W/5);k++)box(.21+(W-.42)*k/Math.round(W/5),4.45,.16,.34,8.9,.41,rust);
    band(4,.24,.38,rust);band(8.5,.3,.49,rust);
  }
  edge(6);
  box(3.83,.09,1.44,6.8,.18,2.89,ash,true);
  ribbon(3.94,5.85,6.76,2.95,5,.064,true);
  band(4.18,.29,.53,rust);band(8.52,.31,.5,rust);
  box(6.97,1.65,.18,.91,1.21,.14,cream,true);
  for(let j=0;j<6;j++)box(6.97,2.06-j*.15,.26,.76,.05,.022,carbon);
  for(const s of [-1,1]){
    for(let k=0;k<4;k++)box(3.9+3.22*s,.59,.4+k*.8,.065,1.12,.065,carbon,true);
    for(let k=0;k<2;k++)box(3.9+3.22*s,.64+k*.47,1.61,.075,.07,2.47,carbon,true);
  }
  ring=[[219,314.6],[243.7,316.6],[240.4,358.92],[215.6,356.29]];
  mass(8.6,33.5,0xa3aab1);
  for(let i=0;i<4;i++){
    edge(i);const n=Math.round(W/5.2);
    band(8.74,.28,.58,carbon);
    for(let j=1;j<8;j++)ribbon(W/2,6.3+3.53*j,W,1.87,Math.floor(W/1.81),.059,true);
    for(let j=1;j<n*2;j++)box(W*j/(n*2),21.06,.078,.038,24.78,.06,grey);
    if(i%2===0){
      box(W*.79,21.06,.22,4.5,24.88,.43,0x8d959b);
      for(const s of [-1,1])ribbon(W*.79+3*s,21.06,1.49,24.82,1,.28);
      for(let j=1;j<8;j++)box(W*.79,5.41+3.53*j,.46,7.7,.11,.1,grey);
    }
    for(let j=0;j<8;j++)box(W/2,33.72+j*.237,-.94,W-1.83,.146,.25,bronze,true);
    for(let j=0;j<=n;j++)box(1.16+(W-2.32)*j/n,34.45,-.92,.16,1.94,.16,black,true);
  }
  finish();

  // The narrow ends of Roxby have deep concrete spandrels and a dark
  // ground-floor lobby. Two five-point cast benches sit in the north court.
  start(1);mass(-.06,47,0x86847f);
  for(let i=0;i<4;i++){
    edge(i);const wide=i%2===1;
    for(let j=0;j<11;j++){
      const y=5.96+j*3.78;
      ribbon(W/2,y,W-.39,2.15,wide?20:9,.055);
      band(y+1.83,1.47,.44,wide?0xababa9:0x918b80);
      band(y+1.17,.19,.5,grey);
    }
    if(wide){
      for(const x of [W*.16,W*.8])box(x,23.8,.21,2.81,47.63,.82,0xc8c7bf,true);
      for(let j=0;j<15;j++)box(.5+j*.34,24.04,.39,.083,46.4,.41,cream);
    }
    ribbon(W/2,2.04,W-.28,3.85,Math.ceil(W/1.68));
    for(const s of [0,W-.25])box(s+.12,23.65,.09,.33,47.3,.43,silver);
    band(4.11,1.37,.59,grey);
  }
  edge(0);lobby('',W*.52,4.55,.91,grey);
  sign('R O X B Y   B U I L D I N G',W/2,4.02,.47,5.72,.51,'#726d64');
  for(const [x,z] of [[2.85,6.4],[10.24,9.72]]){
    const at=(i,h,r)=>q(x+Math.sin(i*Math.PI/5)*r,h,z+Math.cos(i*Math.PI/5)*r);
    for(let j=0;j<10;j++){
      const a=j%2?.73:1.5,b=j%2?1.5:.73;
      face([at(j,.52,a),at(j+1,.52,b),q(x,.52,z)],0xf1e0bf);
      face([at(j,0,a*.6),at(j+1,0,b*.6),at(j+1,.52,b),at(j,.52,a)],0xd5b68b);
    }
    obstacle(x,z,1.76,1.76,.52);
  }
  for(const s of [1,12.6])for(const z of [3.8,8.4]){
    box(s,.46,z,.24,.92,.23,black,true);
    box(s,.79,z,.251,.12,.241,cream,true);
  }
  finish();

  // Mathematics. A real opening through the low wing with a patterned
  // spandrel, dark piers and a folded metal screen beside the passage.
  start(2);
  const original=ring;
  edge(1);
  function plan(x,z){const p=q(x,0,z);return [p[0],p[2]]}
  const frontA=plan(32,0),frontB=plan(38,0),backA=plan(32,-11.98),backB=plan(38,-11.98);
  const south=[ring[0],ring[1],frontB,backB],north=[frontA,...ring.slice(2),backA];
  rec.rings=[north,south];
  for(const part of [south,north]){
    ring=part;mass(-.06,4.13,0xb4aa9c);
    for(let i=0;i<ring.length;i++){
      edge(i);if(W<5)continue;
      const n=Math.round(W/3.3);
      for(let j=0;j<n;j++)ribbon((j+.5)*W/n,2.45,W/n-.35,2.1,2,.05);
      for(let j=0;j<=n;j++)box(.17+(W-.34)*j/n,2,.12,.31,4,.35,carbon);
      band(.54,.93,.29,0x9f9482);
    }
  }
  ring=original;mass(4.13,8.32,cream);
  for(let i=0;i<ring.length;i++){
    edge(i);
    const n=Math.round(W/2.45);
    for(let j=0;j<n;j++){
      const x=(j+.5)*W/n;
      rect(x,4.97,.12,W/n-.06,1.18,white,pattern);
      ribbon(x,6.81,W/n-.14,2.43,1,.07);
      box(x,6.21,.114,W/n,.072,.1,cream);
    }
    for(let j=0;j<=n;j++)box(W*j/n,6.19,.18,.16,3.95,.32,carbon);
    band(4.16,.43,.52,silver);band(8.22,.61,.57,cream);
  }
  edge(1);
  box(35,4.03,-6,6.35,.23,12.55,grey,true);
  for(let k=0;k<4;k++)box(35,3.885,-1.3-k*3,1.36,.06,.26,cream,true);
  box(35,3.84,1.18,6.25,.32,2.94,cream,true);
  sign('Mathematical Sciences Building',35,3.52,2.09,5.81,.58,'#f6f1df','#1d3959');
  for(const s of [31.87,38.15])box(s,2,.5,.28,4,.69,carbon,true);
  for(let k=0;k<8;k++)box(25+k*.7,1.85,.56,.13,3.7,.33,black,true,k%2===0?.81:-.72);
  for(let k=0;k<4;k++)box(27.45,.61+k*.84,.61,5.84,.14,.32,carbon,true);
  ring=[original[6],original[7],original[8],original[9],[145.4,109.9]];
  mass(8.32,19.76,0xb5ac9e);
  for(let i=0;i<ring.length;i++){
    edge(i);if(W<4)continue;
    for(let j=0;j<3;j++){
      ribbon(W/2,10.38+j*3.7,W-.44,2.19,Math.round(W/1.94),.074);
      band(11.98+j*3.7,.19,.49,cream);
    }
    const n=Math.round(W/2.01);
    for(let k=0;k<=n;k++)box(W*k/n,14,.19,.17,11.51,.34,carbon);
  }
  finish();

  // Chadwick lecture theatres. A projecting glazed stair bay, textured
  // lower plinth and a deep canopy face the footway to Crown Place.
  start(3);mass(-.03,13.65,0xb4b0a8);
  for(let i=0;i<ring.length;i++){
    edge(i);
    const n=Math.round(W/3.16);
    band(2.09,4.21,.16,0x814c40);
    if(i===4){
      ribbon(W/2,8.73,W-.3,9.54,6,.19);
      for(let j=0;j<8;j++)band(4.54+j*1.22,.094,.41,cream);
      lobby('CHADWICK LECTURE THEATRES',W*.58,6.23,1.81,carbon);
      continue;
    }
    ribbon(W/2,2.72,W-.55,1.68,n*2,.17);
    ribbon(W/2,11.47,W-.24,2.41,n*2,.1,true);
    band(4.24,.57,.81,grey);
    band(9.73,.17,.59,cream);
    for(let j=0;j<=n;j++){
      const x=.14+(W-.28)*j/n;
      box(x,6.84,.18,.27,13.7,.68,cream,true);
      for(let k=1;k<8&&j<n;k++)box(x+(W-.28)/n*k/8,6.99,.15,.102,4.78,.28,0x928979);
    }
    if(i===0)sign('CHADWICK LECTURE THEATRES',W/2,7.04,.42,11.4,.85);
  }
  finish();

  // Alsop's two western entrances are positioned at the mapped door nodes.
  start(4);mass(-.04,15.9,white,true);
  for(let i=0;i<ring.length;i++){
    edge(i);if(W<4)continue;
    const n=Math.round(W/3.15);
    band(.34,.66,.3,grey);
    band(4.04,.44,.48,silver);band(15.51,.58,.53,cream);
    for(let j=0;j<n;j++){
      const x=(j+.5)*W/n;
      if(i!==1||Math.abs(x-29.25)>3.8&&Math.abs(x-43.95)>2.5)
        ribbon(x,2.27,W/n-.45,2.83,2,.08);
      for(let k=0;k<3;k++){
        const y=6.24+k*3.72;
        ribbon(x,y,W/n-.73,2.46,2,.08);
        box(x,y+.58,.195,W/n-.73,.084,.08,cream);
        box(x,y-1.33,.12,W/n-.45,.18,.38,cream);
        for(const s of [-1,1])box(x+s*(W/n-.73)/2,y,.153,.094,2.58,.22,silver);
      }
      if(j%3===0)box(x-W/n/2,9.94,.12,.32,11.04,.32,0x914c3a);
    }
    if(i===1){
      lobby('A L S O P   B U I L D I N G',29.25,6.12,2.2,silver);
      lobby('Student Support',43.95,3.39,1.13,carbon);
      for(const j of [25.93,32.57]){
        box(j,1.65,1.89,.31,3.31,.36,carbon,true);obstacle(j,1.89,.31,.36,3.31);
      }
      for(let k=0;k<4;k++)box(29.25,3.68+k*.12,1.04,6.84,.058,2.18,bronze,true);
    }
    if(i===2)sign('ALSOP BUILDING',W/2,4.14,.49,6.55,.64);
  }
  finish();
  return root;
}
