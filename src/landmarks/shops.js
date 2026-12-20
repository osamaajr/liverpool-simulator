// Foundation Building, OSM w193390738. Local X runs along Brownlow Hill from
// the west end. Shop divisions are approximate, based on the mapped tenants.
import {reflectPanes} from './glazing.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {foundation} from './mount-pleasant.js';
import {exterior} from './exterior.js';
import {campusArt} from './campus-art.js';
import {pleasantArt} from './pleasant-art.js';

// The kerb diverges from the office grid east of Victoria Arch.
const bedZ=x=>-4.62-.028*Math.max(0,x-38.36);
export const shopTrees=[13.4,23.08,32.7,42.83,53.39,61.87,71.29].map((x,i)=>
  [...foundation.xy(x,bedZ(x)+.22),[.8,.74,.86,.77,.84,.73,.68][i],true,true,0x99b9a4]);

export default function shops(T, buildings) {
  const group = new T.Group();
  const [x0,z0]=foundation.xy(0,0);
  group.position.set(x0,0,z0);
  group.rotation.y=foundation.angle;
  group.updateMatrix();
  const campus=campusArt(T),front=exterior(T,buildings,campus);
  const {mirror}=pleasantArt(T);
  const sheetPlane=new T.PlaneGeometry();
  // Local normals for exterior() point towards +z. Reverse them for the north face.
  const north=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI);
  const reflection=(x,y,z,w,h)=>front.solid(sheetPlane,x,y,z,w,h,1,0xaccac6,mirror,null,north);
  let seed=1997;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const stone=0xe3d7bf, cap=0xb0aaa1, silver=0xadb7bb, dark=0x2a333a, ink=0x152237, base=0x495458;
  const batches=[[],[],[]];
  const tile=document.createElement('canvas'); tile.width=tile.height=512;
  const g=tile.getContext('2d');
  g.fillStyle='#ccc6bf';g.fillRect(0,0,512,512);
  for(let i=0;i<32;i++){
    const k=246-random()*13;
    g.fillStyle='rgb('+[k,k,k-2].join(',')+')';g.fillRect(i%4*128,Math.floor(i/4)*64,127,63);
  }
  for(let i=0;i<20000;i++){
    g.fillStyle=random()<.5?'#ffffff41':'#4e34230d';g.fillRect(random()*512,random()*512,2,1);
  }
  // Small texture atlas for all signage, glazing and window dressing.
  const sheet=document.createElement('canvas');sheet.width=sheet.height=2048;
  const c=sheet.getContext('2d');
  const rect=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
  const text=(s,x,y,size,fill,w=1000,font='Arial')=>{
    c.font='bold '+size+'px '+font;c.fillStyle=fill;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,w)
  };
  rect(0,0,1024,128,'#f8f8f8');
  text('TESCO',275,59,120,'#dc1c29',530,'Georgia');
  text('express',761,67,111,'#2456a4',468);
  for(let i=0;i<5;i++)rect(57+i*93,105,74,9,'#2456a4');
  rect(0,128,1024,128,'#06649e');
  text('GREGGS',560,200,111,'#ffffff');
  for(let i=0;i<4;i++)rect(242+48*(i%2),147+48*Math.floor(i/2),42,42,'#ffbf2b');
  rect(0,256,1024,128,'#097335');
  text('SUB',394,327,122,'#ffcf13');text('WAY',649,327,122,'#fff');
  rect(0,384,1024,128,'#292226');
  text('C O S T A',512,453,112,'#fff6ed',490);
  rect(0,512,1024,128,'#b71e29');
  text('Ryman',512,554,98,'#fff',420,'Georgia');
  text('S T A T I O N E R Y',512,623,22,'#fff');
  rect(0,640,1024,256,'#233850');
  text('Hello',512,721,117,'#fff');text('Welcome to Tesco',512,832,64,'#fff');
  rect(0,896,512,128,'#164281');text('Cash machine',256,963,60,'white');
  rect(512,896,128,128,'#bf1725');
  text('Ryman',576,924,28,'white',114,'Georgia');
  text('Print & Copy',576,960,17,'white',116);
  for(let i=0;i<5;i++)rect(534+18*i,988-4*i,15,25+4*i,['#00b3cd','#fcab15','#e4eac3','#438c79','#eb7eab'][i]);
  // Shop windows use darker foreground counters and shelves behind a sky reflection.
  for(let i=0;i<8;i++){
    c.save();c.translate(i%4*512,1024+Math.floor(i/4)*512);
    const glow=c.createLinearGradient(0,0,60,512);
    glow.addColorStop(0,'#52707b');glow.addColorStop(.41,'#334750');glow.addColorStop(1,'#15222a');
    rect(0,0,512,512,glow);
    for(let j=0;j<4;j++)rect(24+j*131,60+random()*14,66,5,'#fff0c6');
    if(i===3){
      // Folders and stacks of paper in the stationer’s window.
      for(let j=0;j<3;j++){
        for(let k=0;k<21;k++){
          const y=136+88*j+Math.round(random()*15);
          rect(24*k,y,21,211+88*j-y,['#c5d4bc','#cb5755','#edbe5b','#5088a4','#e5ece6'][k%5]);
          rect(24*k+3,y+11,15,26,'#eee9db');
        }
        rect(0,211+j*88,512,10,'#ccc6bb');
      }
    }else if(i<3){
      for(let j=0;j<4;j++){
        for(let k=0;k<29;k++)rect(k*17,210+j*41-random()*13,14,26,['#d5b499','#924237','#94784e','#60735d','#e6d298'][Math.floor(random()*5)]);
        rect(0,228+j*41,512,9,'#222a2b');
      }
    }else{
      for(let j=0;j<3;j++){
        rect(81+166*j,0,3,146,'#162228');rect(60+166*j,134,46,20,'#27211c');rect(71+166*j,154,26,8,'#ffca75');
        rect(9+166*j,328,123,14,'#ad7344');rect(64+166*j,343,16,125,'#202323');
        rect(106+166*j,289,32,106,'#73503c');rect(118+166*j,395,10,85,'#34302a');
      }
    }
    rect(0,0,512,512,'#6aaacf22');rect(0,253,512,4,'#d7f1ed8a');
    if(i===1){
      rect(68,116,145,158,'#efeadb');rect(73,121,135,148,'#153f84');
      text('Lunch',140,149,30,'white',130);
      text('meal deal',140,182,32,'#ffd449',127);
      for(const [x,y,rx,ry,tint] of [[139,231,53,15,'#eab068'],[139,224,49,8,'#965122'],[139,219,57,6,'#87ad38'],[139,213,48,9,'#ffca72']]){
        c.fillStyle=tint;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill();
      }
    }
    for(let j=0;j<16;j++)rect(16+32*j,265,7,7,'#d9f8ecbf');
    c.restore();
  }
  for(let i=0;i<4;i++){
    const x=1024+(i%2)*512,y=512*Math.floor(i/2);
    const blue=c.createLinearGradient(0,y,0,y+512);
    blue.addColorStop(0,['#78afcd','#6fa1b4','#6593af','#759bad'][i]);
    blue.addColorStop(.53,'#425c6d');blue.addColorStop(1,'#263648');
    rect(x,y,512,512,blue);
    for(let j=0;j<3;j++)rect(x+42+160*j,y+74,90,4,'#fff5d369');
    rect(x,y+369,512,143,'#232e3978');
    rect(x,y+379,512,6,'#8b939855');
    if(i===2)for(let j=0;j<36;j++)rect(x,y+j*9,512,7,'#b9cdcf92');
    if(i===3)rect(x,y,243,320,'#a4bcc17d');
  }
  // Small window cards for the three food outlets.
  for(const [i,title,subtitle,bg] of [[1,'Hot bakes','Fresh from the oven','#10537b'],[2,'SUB OF','THE DAY','#11652e'],[3,'COSTA','COFFEE','#6e1d2d']]){
    c.save();c.translate(512+128*i,896);
    rect(0,0,128,128,'#e4d9bc');rect(3,3,122,122,bg);
    text(title,64,23,23,'#fff',109);text(subtitle,64,46,i===1?11:21,'#ffca49',112);
    if(i===3){
      rect(44,70,40,43,'#a52c3a');rect(41,66,46,6,'white');text('COSTA',64,89,9,'white');
    }else{
      for(let k=0;k<4;k++){
        c.fillStyle=['#d9984b','#487931','#933915','#ffc16b'][k];
        c.beginPath();c.ellipse(64,98-7*k,43,11,-.2,0,7);c.fill();
      }
    }
    c.restore();
  }
  const transform=new T.Matrix4();
  const face=(x,z,a=0)=>transform.makeRotationY(a).setPosition(x,0,z);
  function add(geo,col,batch=0,uv) {
    const p=geo.attributes.position,tex=geo.attributes.uv,colors=new Float32Array(p.count*3);
    const rgb=new T.Color(col);
    for(let i=0;i<p.count;i++){
      rgb.toArray(colors,i*3);
      if(uv)tex.setXY(i,(uv[0]+1+tex.getX(i)*(uv[2]-2))/2048,1-(uv[1]+1+(1-tex.getY(i))*(uv[3]-2))/2048);
      if(batch===1)tex.setXY(i,(p.getX(i)+p.getZ(i))/5,p.getY(i)/5);
    }
    geo.setAttribute('color',new T.BufferAttribute(colors,3));geo.applyMatrix4(transform);
    batches[batch].push(geo.index?geo.toNonIndexed():geo);
  }
  function box(x,y,z,w,h,d,col=stone,masonry=false){
    add(new T.BoxGeometry(w,h,d).translate(x,y,z),col,masonry?1:0);
  }
  function decal(x,y,z,w,h,uv,col=0xffffff){
    add(new T.PlaneGeometry(w,h).rotateY(Math.PI).translate(x,y,z),col,2,uv);
  }
  function pane(x,y,z,w,h,k=Math.floor(random()*4)){
    if(k===3)k=1; // reserve bottom-right square of the glazing atlas for the planting
    decal(x,y,z,w,h,[1024+k%2*512,Math.floor(k/2)*512,512,512]);
  }
  // The curved corner and its recessed entrance are built in foundation.js.
  const outline=[[0,0],[78.76,0],[78.76,14.97],[63.76,14.97],[.24,15.42]];
  const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)));
  add(new T.ExtrudeGeometry(shape,{depth:18.75,bevelEnabled:false}).rotateX(-Math.PI/2),stone,1);
  box(39.4,18.82,7.5,78.9,.24,15.1,cap);
  box(68,19.62,13,16,1.4,19,stone,true);
  for(const u of [18,31,44,58]){
    box(u,19.45,8,8,1.24,4,base);
    for(let j=0;j<7;j++)box(u,18.99+.16*j,5.96,8,.07,.08,silver)
  }
  function offices(width,bays,levels=4){
    const w=width/bays;
    for(let row=0;row<levels;row++){
      const y=16.42-row*3.45;
      box(width*.5,y,-.052,width,2.46,.12,dark);
      for(let j=0;j<bays;j++){
        const x=w*(j+.5);
        pane(x,y,-.12,w-.08,2.28);
        box(x-w/2,y,-.16,.095,2.39,.16,silver);
        if(w>1.65)box(x+.26*w,y,-.15,.065,2.36,.09,dark);
      }
      box(width*.5,y-1.22,-.16,width,.12,.36,silver);
      box(width*.5,y+1.29,-.18,width,.24,.39,stone);
    }
  }
  // Three storeys of inset curtain wall behind the projecting stone piers.
  const piers=[12,15.06,30.81,45.48,60.87];
  for(let i=1;i<piers.length;i++){
    const a=piers[i-1],b=piers[i],width=b-a,mid=(a+b)/2;
    for(let row=0;row<3;row++){
      const y=6.59+row*4.38,n=width<7?2:12,w=width/n;
      box(mid,y,-.06,width,3.68,.15,0x304142);
      for(let j=0;j<n;j++){
        const x=a+w*(j+.5);
        pane(x,y,-.146,w-.034,3.48,(j+row*3+i)%7===2?2:j%2);
        box(x-w/2,y,-.21,.049,3.61,.128,silver);
      }
      box(mid,y+1,-.21,width,.064,.095,silver);
      box(mid,y-2.12,-.48,width,.88,1,0xb3b4af);
      for(let j=1;j<n;j+=2)box(a+j*w,y-2.12,-.986,.018,.88,.02,0x747c81);
      box(mid,y-1.67,-.49,width,.06,1.02,dark);
      if(width>7)front.post(mid,y,-.72,.185,3.58,0xd0d2cc);
    }
  }
  box(36.4,17.99,-.52,49.5,1.58,1.12,stone,true);
  box(36.4,18.8,-.52,49.61,.12,1.27,base);
  for(const x of piers){
    box(x,9.4,-.54,.69,18.8,1.18,stone,true);
    block(x,-.565,.69,1.13,18.8);
  }
  // The stair core has narrow side lights, a grey delivery door and a
  // strip of buff brick around the cash machine.
  box(4.15,9.97,.98,8.3,19.94,2.16,stone,true);
  box(4.15,19.96,1,8.39,.12,2.29,base);
  for(let j=0;j<4;j++){
    const y=5.69+3.69*j;
    pane(1.24,y,-.135,1.72,3.26,1);
    pane(7.38,y,-.135,.78,1.05,0);
    box(1.24,y-1.74,-.19,1.78,.27,.27,silver);
    box(7.38,y-.56,-.21,.88,.085,.28,cap);
  }
  box(1.24,1.59,-.17,1.82,3.18,.16,0x858986);
  for(const x of [.8,1.68]){
    box(x,1.37,-.26,.853,2.68,.065,0xabb3b1);
    box(x,1.55,-.304,.31,.13,.035,0x146b59);
  }
  for(const x of [1.24,4.9,8.78])box(x,3.57,-.34,.44,.124,.53,dark);
  box(10.13,9.36,-.07,3.68,18.72,.21,0x726350);
  for(let j=0;j<138;j++)box(10.13,.098+.135*j,-.189,3.65,.114,.06,j%4?0xa2907e:0x9e8b77);
  for(let j=0;j<7;j++)box(8.51+.49*j,9.36,-.22,.017,18.72,.015,0x584f49);
  for(const y of [4.46,8.85,13.23,17.62])box(10.15,y,-.28,3.77,.78,.34,silver);
  // Solid return and glazed link with louvres and a suspended canopy.
  box(63.31,9.36,-.38,4.69,18.72,.84,stone,true);
  for(const y of [8,16.8])pane(63.43,y,-.824,2.29,.59,1);
  box(68.91,9.32,-.057,6.49,18.64,.14,dark);
  for(let j=0;j<4;j++){
    const x=66.48+j*1.62;
    pane(x,10.83,-.14,1.587,14.11,1);
    box(x-.8,10.91,-.195,.073,14.9,.126,base);
  }
  for(let i=0;i<8;i++)box(68.91,4.05+i*1.87,-.18,6.47,.083,.094,base);
  for(let i=0;i<13;i++)box(68.91,14.51+i*.265,-.44,6.47,.109,.563,base);
  // Bronze drum at the foot of the atrium, with a flat side door.
  for(const s of [-1,1]){
    const x=68.91+s*2.38;
    pane(x,1.82,-.173,1.61,3.58);
    for(const edge of [-.79,.79])box(x+edge,1.82,-.23,.066,3.63,.14,base);
    box(x,2.46,-.225,1.61,.08,.135,silver);
    if(s<0)box(x+.59,1.11,-.321,.047,.62,.168,silver);
    front.rod(68.91+s*2.91,3.66,-2.3,68.91+s*2.91,5,-.18,.029,silver);
  }
  pane(68.91,1.67,-.18,3.15,3.19);
  const drum=1.46,bronze=0x675d51;
  for(const [y,h] of [[.081,.095],[2.65,.54],[2.951,.068]])
    add(new T.CylinderGeometry(drum,drum,h,48).translate(68.91,y,-.134),bronze);
  for(let i=-8;i<=8;i++){
    const a=Math.PI*i/16,x=68.91+drum*Math.sin(a),z=-.134-drum*Math.cos(a);
    if(!i||Math.abs(i)===3||Math.abs(i)===8)front.post(x,1.25,z,.033,2.32,bronze);
    if(i===8)continue;
    const yaw=-a-Math.PI/32,midX=68.91-drum*Math.sin(yaw),midZ=-.134-drum*Math.cos(yaw);
    front.local(midX,midZ,yaw,()=>{
      reflection(0,1.25,0,.288,2.31);
      for(const y of [1.02,1.49])front.box(0,y,0,.183,.043,.02,0xcededd);
    });
  }
  block(68.91,-.84,2.38,1.54,2.95);
  block(68.91,-.48,2.94,.89,2.95);
  for(let i=0;i<11;i++)box(68.91,3.64,-.2-.21*i,6.53,.097,.158,silver);
  box(68.91,3.68,-2.36,6.57,.174,.148,base);
  block(63.31,-.42,4.69,.84,18.7);
  for(let i=1;i<outline.length;i++){
    const [x,z]=outline[i],[x2,z2]=outline[(i+1)%outline.length],w=Math.hypot(x2-x,z2-z);
    face(x,z,-Math.atan2(z2-z,x2-x));
    if(i<=2)continue;
    if(i===3){
      offices(w,Math.ceil(w/2));
      for(let j=0;j<w/2-1;j++)pane(1.3+2*j,2,-.04,1.74,2.97);
      for(let j=0;j<w/7;j++)box(.37+7*j,9.4,-.19,.54,18.8,.4,stone,true)
    }else{
      front.matrix.copy(transform);
      front.local(11.87,-.065,Math.PI,()=>{
        front.face(0,14.49,0,5.62,1.47,campus.art.brand);
        for(const [i,str] of ['F O U N D A T I O N','B U I L D I N G'].entries())
          front.label(str,-.77-i*.4,6.54-i*.52,0,3.37-i*.8,.34,0x14234c);
      });
      for(const u of [3.69,8.03])for(let j=0;j<4;j++){
        pane(u,5.73+j*3.82,-.051,.87,1.06);
        box(u,5.16+j*3.82,-.104,1,.083,.24,cap);
      }
      front.matrix.identity();
    }
  }
  face(0,0);
  // Unit lines follow the shop sequence and do not split at every column.
  const stores=[
    [12,30.81,0x103b91,18.27,4.98],
    [30.81,38.44,0x05649e,35.39,6.84],
    [38.44,45.48,0x097335,41.26,6.21],
    [45.48,53.14,0x292226,50.08,6.88],
    [53.14,60.87,0xb71e29,56.23,6.64]
  ];
  stores.forEach(([a,b,color,entry,label],idx)=>{
    const width=b-a,mid=(a+b)/2;
    box(mid,1.67,-.09,width,3.34,.19,dark);
    box(mid,3.68,-.3,width,.77,.62,color);
    box(mid,3.299,-.32,width,.071,.67,idx===0?0xcfbc87:silver);
    decal(idx===0?entry:mid,3.68,-.618,label,.744,[0,idx*128,1024,128]);
    const n=idx===0?12:5,w=width/n;
    const door=Math.round((entry-a)/w)-1;
    for(let j=0;j<n;j++){
      const x=a+w*(j+.5),pass=j===door||j===door+1;
      const k=idx===4?3:idx===0?j%3:4+j%4;
      const z=pass?-.217:-.52;
      // Set the opening back from the display glass. Side jambs close
      // the returns, and a narrow sill reveals the depth from the street.
      decal(x,pass?1.66:1.844,-.203,w-.041,pass?3.15:2.85,[k%4*512,1024+Math.floor(k/4)*512,512,512]);
      reflection(x,1.67,z,w-.044,3.19);
      box(x-w/2,1.65,-.344,.07,3.3,.425,silver);
      box(x,2.67,z-.02,w,.087,.092,base);
      if(pass){
        box(x,1.3,z-.023,w,.065,.047,color);
        box(x,.117,z-.04,w,.15,.12,base);
        for(const y of [1.08,1.67])for(let i=-4;i<=4;i++)box(x+i*w*.093,y,z-.044,.036,.036,.014,0xe3e3d2);
        if(!idx&&j===door)decal(x+.13,1.92,z-.058,.68,.187,[0,640,1024,256]);
        const hx=x+(j===door?1:-1)*(w/2-.18);
        box(hx,1.29,-.414,.048,.76,.051,silver);
        for(const y of [.96,1.62])box(hx,y,-.323,.042,.04,.19,silver);
      }else{
        box(x,.23,-.27,w,.46,.55,base);
        box(x,.467,-.348,w,.06,.48,silver);
        if(j%3===1)box(x,.71,-.26,w,.34,.082,color);
        block(x,-.275,w,.55,3.3);
      }
    }
    const dx=a+(door+1)*w;
    block(dx,-.13,w*2,.26,3.3);
    box(dx,2.81,-.37,2*w+.09,.25,.28,base);
    box(dx,2.71,-.51,2*w-.11,.045,.04,silver);
    if(!idx)decal(dx,2.84,-.519,1.2,.26,[0,640,1024,256]);
    else{
      const x=a+w*(door===1?3.5:1.5);
      decal(x,1.79,-.412,.883,1.207,[512+128*(idx%4),896,128,128]);
    }
  });
  // Recessed ATM and the wall poster at the west end of Tesco.
  box(9.07,1.52,-.31,1.11,3.04,.21,0x27313b);
  box(9.07,2.19,-.431,1,.76,.044,0x133571);
  decal(9.07,1.99,-.461,.92,.223,[0,896,512,128]);
  box(9.07,1.24,-.46,.94,.95,.17,silver);
  box(9.07,1.32,-.56,.83,.65,.05,ink);
  box(9.07,1.39,-.593,.5,.32,.04,0x3d91ae);
  box(9.07,.99,-.58,.82,.22,.23,base);
  box(9.07,1.06,-.71,.54,.052,.03,dark);
  decal(10.78,1.42,-.265,1.37,1.67,[568,1127,176,188]);
  block(9.07,-.41,1.12,.61,3.04);
  function block(x,z,w,d,h){
    if(!buildings)return;
    const ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
      const p=new T.Vector3(x+u*w/2,0,z+v*d/2).applyMatrix4(group.matrix);
      return [p.x,p.z];
    });
    const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
    buildings.grid.add({base:0,top:h,rings:[ring]},Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs));
  }

  // Short flight beside the scooter stand. Each tread has matching
  // height data for the player, including the short upper landing.
  const steps=[],cos=Math.cos(foundation.angle),sin=Math.sin(foundation.angle);
  for(let i=0;i<6;i++){
    const z=7.87+i*.344,d=i===5?1.87:.344,h=.139*(i+1);
    box(-2,h/2,z+d/2,4.28,h,d,0x807e76);
    box(-2,h-.014,z+.037,4.29,.029,.08,0xddd4bf);
    steps.push({z,d,h});
  }
  buildings.foundationSteps=(x,z)=>{
    if(x< -54||x> -44||z<79||z>86)return 0;
    const dx=x-x0,dz=z-z0;
    const u=dx*cos-dz*sin,v=dx*sin+dz*cos;
    if(u< -4.14||u>.14)return 0;
    return steps.find(t=>v>=t.z&&v<t.z+t.d)?.h??0;
  };
  box(-2,1.89,11.59,4.31,3.78,.29,stone,true);
  box(-1.97,1.995,11.41,2.48,2.42,.125,base);
  for(const u of [-2.55,-1.39]){
    pane(u,2.36,11.335,1.02,1.432,1);
    box(u,1.95,11.284,.056,.382,.116,silver);
  }
  block(-2,11.57,4.31,.27,3.8);
  // Metal balustrade along the open side of the raised landing.
  for(const z of [7.99,8.85,9.76,10.62,11.34])
    front.post(-4.08,.5+Math.min(.834,(z-7.86)*.402),z,.033,1.018,silver);
  for(const y of [.58,1.09]){
    front.rod(-4.08,y,7.91,-4.08,y+.747,9.76,.035,silver);
    front.rod(-4.08,y+.747,9.76,-4.08,y+.747,11.41,.035,silver);
  }
  block(-4.08,9.65,.11,3.6,1.89);
  // The rounded, standing-seam service wall closes the west side.
  const bend=new T.CylinderGeometry(3.59,3.59,4.03,48);
  add(bend.translate(-7.73,2.02,6.47),0x656e72);
  for(let i=0;i<48;i++){
    const a=i*Math.PI/24;
    box(-7.73+3.59*Math.sin(a),2.08,6.47+3.59*Math.cos(a),.044,3.94,.044,0x49555c);
  }
  for(const y of [.17,2.57,4.06])add(new T.CylinderGeometry(3.65,3.65,.09,48)
    .translate(-7.73,y,6.47),base);
  for(let i=-5;i<=5;i++)block(-7.73+i*.649,6.47,.659,2*Math.sqrt(3.59**2-(i*.649)**2),4.09);
  // Leaf texture for the roadside hedge.
  rect(1536,512,512,512,'#284322');
  for(let i=0;i<6400;i++){
    const x=1544+496*random(),y=520+496*random(),a=random()*6.28,l=4+random()*7;
    c.fillStyle='hsl('+(76+38*random())+',48%,'+(18+21*random()+i*.002)+'%)';
    c.beginPath();c.ellipse(x,y,l*.54,l,a,0,7);c.fill();
  }
  const sprigs=[],shades=[];
  function sprig(x,y,z,r,h,tint){
    const color=new T.Color(tint).multiplyScalar(.7+.58*random()),a=random()*6.28;
    const u=Math.cos(a)*r,v=Math.sin(a)*r;
    sprigs.push(x-u,y,z-v,x+v*1.4,y+h,z-u*1.4,x+u,y+.012,z+v);
    shades.push(color.r*.4,color.g*.4,color.b*.4,color.r,color.g,color.b,color.r*.62,color.g*.62,color.b*.62);
  }
  // Two courses of pink granite follow the shallow bend of the kerb.
  // The lower clipped bank faces the road. Taller planting is set inside it.
  for(const [a,b] of [[8.67,38.36],[38.36,72.06]]){
    const angle=Math.atan2(bedZ(a)-bedZ(b),b-a),w=Math.hypot(b-a,bedZ(a)-bedZ(b));
    face(a,bedZ(a),angle);
    front.matrix.multiplyMatrices(group.matrix,transform);
    front.obstacle(w/2,0,w,1.85,1.47);
    box(w/2,.34,0,w,.68,1.74,0x756761);
    const count=Math.round(w/.92),step=w/count;
    for(let j=0;j<2;j++)for(let i=0;i<count;i++)
      box((i+.5)*step,.188+.301*j,0,step-.013,.289,1.78,[0xc2a795,0xbda599,0xb4998c][(i+2*j)%3]);
    box(w/2,.671,0,w,.096,1.85,0x9d9282);
    box(w/2,.719,0,w,.019,1.56,0x383a22);
    for(const side of [-1,1])for(let j=.36;j<w;j+=.57){
      const high=side>0&&Math.sin((a+j)*.58+.7)>.12;
      const h=(high?.61:.366)+.08*random(),z=side*.36,y=high?1.13:.957;
      const bush=new T.SphereGeometry(1,9,6),pos=bush.attributes.position;
      for(let k=0;k<pos.count;k++){
        const f=.94+.11*random();
        pos.setXYZ(k,pos.getX(k)*f,Math.sign(pos.getY(k))*Math.abs(pos.getY(k))**.63*f,pos.getZ(k)*f);
      }
      bush.scale(.544,h,.544).translate(j,y,z);
      add(bush,high?0x789883:0x9ab589,2,[1545,521,494,494]);
      for(let k=0;k<58;k++){
        const u=random()*6.28,v=random(),r=Math.sqrt(1-v*v);
        const p=new T.Vector3(j+.54*Math.cos(u)*r,y+v**.63*h,z+.54*Math.sin(u)*r).applyMatrix4(transform);
        sprig(p.x,p.y,p.z,.039,.078,k%2?0x60813b:0x477030);
      }
    }
  }
  front.finish('Foundation Building · glass, lettering and columns');
  group.add(front.root);
  const detail=new T.BufferGeometry();
  detail.setAttribute('position',new T.Float32BufferAttribute(sprigs,3));
  detail.setAttribute('color',new T.Float32BufferAttribute(shades,3));
  group.add(new T.Mesh(detail,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
  for(let i=0;i<3;i++){
    const mat=new T.MeshLambertMaterial({vertexColors:true});
    if(i){
      const map=new T.CanvasTexture(i===1?tile:sheet);
      map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
      map.wrapS=map.wrapT=T.RepeatWrapping;
      mat.map=map;
    }
    // Upper offices and stair lights only. The displays have their own
    // transparent street reflection and the fourth tile is a hedge.
    if(i===2)reflectPanes(mat,[[1024,0,1024,512],[1024,512,512,512,.55]],.43,1.25);
    const mesh=new T.Mesh(mergeGeometries(batches[i]),mat);
    mesh.name='Foundation Building';group.add(mesh);
    batches[i].forEach(p=>p.dispose());
  }
  return group;
}
