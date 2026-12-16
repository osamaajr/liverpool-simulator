// Foundation Building, OSM w193390738. Local X runs along Brownlow Hill from
// the west end. Shop divisions are approximate, based on the mapped tenants.
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export default function shops(T, buildings) {
  const group = new T.Group();
  group.position.set(-46.7,0,72.5);
  group.rotation.y=Math.atan2(8.5,78.3);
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
  rect(0,384,1024,128,'#72132f');
  text('C O S T A   C O F F E E',512,453,79,'#fff6e7');
  rect(0,512,1024,128,'#1c324b');text('F O U N D A T I O N    B U I L D I N G',512,580,52,'#f7efdd');
  rect(0,640,1024,256,'#ddceba');
  text('U N I V E R S I T Y    O F',512,712,48,'#173059');
  text('LIVERPOOL',512,810,130,'#173059',985,'Georgia');
  rect(0,896,512,128,'#164281');text('Cash machine',256,963,60,'white');
  // Double-sided blade signs and shop posters use an unused strip of the atlas.
  for(const [i,name,fill] of [[0,'TESCO','#194e91'],[1,'GREGGS','#045a93'],[2,'SUBWAY','#137434'],[3,'COSTA','#75172a']]){
    const x=512+128*i;
    rect(x,896,128,128,fill);
    text(name,x+64,968,30,'white',114);
    if(i===1)for(let j=0;j<4;j++) rect(x+50+j%2*15,912+15*Math.floor(j/2),13,13,'#ffc227');
    else text(['express','','EAT FRESH','COFFEE'][i],x+64,989,12,'#fff4c2');
  }
  // Shop windows use darker foreground counters and shelves behind a sky reflection.
  for(let i=0;i<8;i++){
    c.save();c.translate(i%4*512,1024+Math.floor(i/4)*512);
    const glow=c.createLinearGradient(0,0,60,512);
    glow.addColorStop(0,'#52707b');glow.addColorStop(.41,'#334750');glow.addColorStop(1,'#15222a');
    rect(0,0,512,512,glow);
    for(let j=0;j<4;j++)rect(24+j*131,60+random()*14,66,5,'#fff0c6');
    if(i<4){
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
    if(i===1||i===6){
      rect(68,116,145,158,'#efeadb');rect(73,121,135,148,i===1?'#153f84':'#a45030');
      text(i===1?'Lunch':'Freshly',140,149,30,'white',130);
      text(i===1?'meal deal':'baked',140,182,32,'#ffd449',127);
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
  // Eighteen metre office block with limestone returns and a curved curtain wall.
  const outline=[[0,0],[78.76,0],[83.54,2.33],[87.17,9.66],[88.03,16.5],[86.58,25.29],[81.38,33.28],[64.12,33.82],[63.76,14.97],[.24,15.42]];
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
  face(3.1,0);offices(58,32);
  for(let j=0;j<=8;j++){
    const x=j*7.25;
    box(x,11.55,-.24,.54,14.2,.58,stone,true);
    box(x,11.55,-.54,.53,14.2,.035,0xe7ddca,true);
  }
  face(62,0);offices(16.7,9);
  for(const u of [0,16.5])box(u,9.4,-.23,.8,18.8,.53,stone,true);
  for(let i=1;i<outline.length;i++){
    const [x,z]=outline[i],[x2,z2]=outline[(i+1)%outline.length],w=Math.hypot(x2-x,z2-z);
    face(x,z,-Math.atan2(z2-z,x2-x));
    if(i<=5){
      for(let level=0;level<5;level++){
        const y=level===0?2.08:5.98+(level-1)*3.45,h=level===0?4.08:3.05;
        const n=Math.ceil(w/1.84);
        box(w/2,y,-.1,w,h,.2,dark);
        for(let j=0;j<n;j++){
          pane((j+.5)*w/n,y,-.209,w/n-.04,h);
          box(j*w/n,y,-.22,.064,h,.08,base)
        }
        box(w/2,y+h/2+.2,-.17,w+.22,.39,.45,0xc2c5c3);
      }
      box(w/2,18.48,-.12,w+.05,.067,.06,base);
      box(0,18.27,-.13,.055,.52,.05,base);
    }else if(i<9){
      offices(w,Math.ceil(w/2));
      for(let j=0;j<w/2-1;j++)pane(1.3+2*j,2,-.04,1.74,2.97);
      for(let j=0;j<w/7;j++)box(.37+7*j,9.4,-.19,.54,18.8,.4,stone,true)
    }else{
      decal(11.8,13.96,-.04,6.6,1.65,[0,640,1024,256]);
      decal(11.8,5.6,-.04,6.1,.76,[0,512,1024,128]);
      for(let j=0;j<4;j++)pane(6,6.1+j*3.45,-.04,1,1.3);
      box(w/2,1.88,-.03,w,3.76,.13,base);
      for(let j=0;j<40;j++)box(.19+.38*j,1.88,-.14,.045,3.76,.11,0x60707a)
    }
  }
  face(0,0);
  box(39.4,4.47,-.39,78.8,.3,1.09,silver);
  box(39.4,4.27,-.33,78.8,.1,.88,dark);
  const stores=[
    [1.25,30.11,0x143c79,11,7.75],
    [30.11,38.28,0x05649e,35,7.55],
    [38.28,45.23,0x097335,41,6.46],
    [45.23,55.48,0x72132f,50,7.8],
    [55.48,78.14,0x1c324b,67,8.2]
  ];
  stores.forEach(([a,b,color,entry,label],idx)=>{
    const width=b-a,mid=(a+b)/2;
    box(mid,1.67,-.09,width,3.34,.19,dark);
    box(mid,3.79,-.245,width,.98,.52,color);
    decal(idx===0?entry:mid,3.79,-.513,label,.95,[0,idx*128,1024,128]);
    box(mid,.23,-.23,width,.46,.48,base);
    const n=Math.round(width/1.62),w=width/n;
    const door=Math.max(0,Math.min(n-2,Math.round((entry-a)/w)-1));
    for(let j=0;j<n;j++){
      const x=a+w*(j+.5),pass=j===door||j===door+1;
      const k=idx===0?j%4:4+j%4;
      decal(x,pass?1.67:1.85,-.204,w-.085,pass?3.14:2.86,[k%4*512,1024+Math.floor(k/4)*512,512,512]);
      box(x-w/2,1.65,-.29,.078,3.3,.17,silver);
      box(x,2.67,-.292,w,.094,.14,base);
      if(pass){
        box(x,.24,-.306,w,.48,.16,dark);
        box(x,1.33,-.241,w,2.59,.064,0x36474d);
        pane(x,1.36,-.285,w-.18,2.44,1);
        box(x+(j===door?1:-1)*(w/2-.18),1.29,-.42,.053,.76,.07,silver);
        box(x,1.3,-.32,w,.065,.047,color);
      }else if(j%3===1){
        box(x,.71,-.26,w,.34,.082,color);
      }
    }
    box(a,2.12,-.33,.35,4.23,.72,stone,true);
    // Steel and glass entrance canopy, individual fascia returns and hanging signs.
    const dx=a+(door+1)*w,span=2*w+.58;
    box(dx,3.12,-1,span,.095,1.63,0x6c8087);
    box(dx,3.08,-1.83,span+.05,.16,.097,color);
    for(const side of [-1,1]){
      const u=dx+side*(span/2-.13);
      box(u,3.04,-1,.082,.12,1.7,base);
      box(u,2.88,-.45,.105,.48,.2,base);
      box(u,2.12,-.42,.095,2.15,.18,color);
      box(dx+side*.79,3.05,-1.28,.53,.032,.13,0xffecbd);
    }
    if(idx<4){
      const bx=idx===0?entry+3:a+.65;
      box(bx,3.71,-1.23,.095,.072,1.58,dark);
      box(bx,3.24,-1.54,.15,.82,.82,dark);
      for(const side of [-1,1])add(new T.PlaneGeometry(.76,.76).rotateY(side*Math.PI/2)
        .translate(bx+side*.08,3.24,-1.54),0xffffff,2,[512+128*idx,896,128,128]);
    }
  });
  // Cashpoint set into Tesco Express near the western entrance.
  box(7.1,1.35,-.34,1.93,2.69,.56,0x133571);
  decal(7.1,2.35,-.627,1.83,.45,[0,896,512,128]);
  box(7.1,1.28,-.67,1.14,1.42,.15,silver);
  box(7.1,1.52,-.76,.88,.56,.05,ink);
  box(7.1,1.52,-.792,.68,.39,.04,0x3d91ae);
  box(7.1,.94,-.78,.91,.35,.23,base);
  box(7.1,1.03,-.91,.72,.064,.03,dark);
  function block(x,z,w,d,h){
    if(!buildings)return;
    group.updateMatrix();
    const ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
      const p=new T.Vector3(x+u*w/2,0,z+v*d/2).applyMatrix4(group.matrix);
      return [p.x,p.z];
    });
    const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
    buildings.grid.add({base:0,top:h,rings:[ring]},Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs));
  }
  block(7.1,-.55,1.95,.68,2.69);
  // Raised beds follow the kerb, interrupted at the shop entrances and street furniture.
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
  function bed(a,b,z,bench=false){
    const x=(a+b)/2,w=b-a;
    block(x,z,w,1.18,1.14);
    box(x,.22,z,w,.4,1.13,0x343f43);
    for(let i=0;i<4;i++)box(x,.133+.094*i,z,w+.02,.082,1.17,i%2?0x906345:0x9e7352);
    box(x,.49,z,w+.045,.093,1.24,0x565c58);
    box(x,.545,z,w-.15,.032,1.045,0x4d3726);
    for(let j=a+.09;j<b;j+=1.53)box(j,.29,z,.07,.38,1.2,base);
    const count=Math.ceil(w/.74),step=(w-.47)/count;
    for(let i=0;i<count;i++){
      const X=a+.23+(i+.5)*step,Y=.728+.073*random(),h=.34+.097*random();
      const geo=new T.SphereGeometry(.5,9,6),p=geo.attributes.position;
      for(let j=0;j<p.count;j++){
        const u=p.getX(j),v=p.getY(j),q=p.getZ(j),k=1+.08*Math.cos(u*23+v*61+q*12);
        p.setXYZ(j,X+u*(step+.4)*k,Y+v*2*h*k,z+q*.88*k);
      }
      add(geo,i%4?0xdfefc1:0xaae0b8,2,[1545,521,494,494]);
      for(let j=0;j<67;j++){
        const u=random()*6.28,v=random();
        sprig(X+.47*Math.cos(u)*Math.sqrt(1-v*v),Y+v*h-.02,z+.421*Math.sin(u)*Math.sqrt(1-v*v),.036,.112,j%2?0x8fae45:0x638b31);
      }
    }
    for(let i=0;i<20*w;i++){
      const u=a+.18+random()*(w-.36),v=z+(i%2?1:-1)*(.4+random()*.135),height=.11+random()*.18;
      sprig(u,.54,v,.032,height,0x8caa45);
      if(i%3===0)for(let k=0;k<3;k++)sprig(u,.54+height*.87,v,.043,.05,i%4?0xd797d5:0xffd15d);
    }
    if(bench){
      block(x,z+.9,2.31,.6,.52);
      for(let i=0;i<6;i++)box(x,.486,z+.65+.097*i,2.32,.077,.088,0xab7851);
      for(const side of [-1,1])box(x+side*.88,.23,z+.9,.104,.46,.47,base);
    }
  }
  bed(.9,5.5,-4.74);bed(14.7,21.5,-4.67,true);bed(24.6,31.3,-4.65);
  bed(37.4,39.46,-4.51);bed(45.55,47.79,-4.62);bed(56.48,60.43,-4.84,true);bed(69.6,75.1,-4.9);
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
    const mesh=new T.Mesh(mergeGeometries(batches[i]),mat);
    mesh.name='Foundation Building';group.add(mesh);
    batches[i].forEach(p=>p.dispose());
  }
  return group;
}
