// 360 is the former nurses' home. The single OSM outline opposite contains
// three separate teaching blocks, including the wing behind Harold Cohen.
import {rng,walkableSurface} from '../geom.js';
import {exterior,line} from './exterior.js';
import {atlas,surfaces} from './surfaces.js';
import {campusArt} from './campus-art.js';

export const ids=['w42737371','w68096446'];
const ivory=0xe8e2d7,stone=0xd2c7b5,lead=0x515b61,iron=0x212c33,navy=0x1c305f;
const pi=Math.PI,red=0x9f5441,terra=0xce7352,bronze=0x664839,steel=0xbbbdb9;

// One sheet for the white sash windows, laboratory casements, curtain wall,
// doors and signs. Keep all the glazing opaque for sorting across the court.
function artwork(T){
  const base=campusArt(T),{art,a,tile,word,rect,decals}=atlas(T),random=rng(311);
  const logo=(x,y,w)=>a.drawImage(base.decals.map.image,0,0,1160,303,x,y,w,w*.261);
  const pick=(n,draw)=>Array.from({length:n},(_,i)=>draw(i));
  function window(w,h,i,green=false){
    const g=a.createLinearGradient(0,0,0,h);
    const tones=green?['#294956','#477780','#275457','#163538']:['#4b5a68','#9badb4','#4b616d','#272d34'];
    for(const [k,c] of tones.entries())g.addColorStop([0,.42,.57,1][k],c);
    rect(0,0,w,h,g);
    for(let j=0;j<5;j++){
      const y=h*(.38+random()*.28);
      rect(w*j/5,y,w/5,h-y,green?'#0c26325a':'#3a29265c');
      rect(w*(j+.15)/5,y+15,w*.077,h/4,'#d4ddda27');
    }
    if(i%4){
      const b=(i%4)*h*.218;
      rect(0,0,w,b,green?'#a9ded231':'#eae2c380');
      for(let y=4;y<b;y+=7)rect(0,y,w,1.8,'#fffff93b');
      rect(0,b,w,4,'#182c4180');
    }
    for(let j=0;j<3;j++)if(random()>.42)
      rect(w*(.04+.32*j),h*(.13+random()*.1),w*.182,4,'#fff6c99a');
    rect(0,0,w,13,'#0e15283d');rect(0,0,10,h,'#10212f2c');
  }
  art.sash=pick(8,i=>tile(i*256,0,252,410,(w,h)=>{
    window(w,h,i);
    const frame='#f3f1ea';
    for(const x of [10,84,168,242])rect(x-4,5,8,h-10,frame);
    for(let j=0;j<=6;j++)rect(6,8+j*65,240,j%3?6:11,frame);
    rect(14,214,222,7,'#15253559');
  }));
  art.casement=pick(8,i=>tile(i*256,416,252,312,(w,h)=>{
    window(w,h,i);
    for(const x of [5,126,247])rect(x-4,0,8,h,'#d5d6cc');
    for(const y of [4,78,307])rect(0,y-4,w,8,'#d5d6cc');
    rect(0,82,w,7,'#27353962');rect(18,13,96,52,'#b4c5d04a');
  }));
  art.pane=pick(8,i=>tile(i*256,736,252,348,(w,h)=>{
    window(w,h,i,i<4);
    rect(0,0,w,h*.24,'#1c252d4b');
    if(i<4){
      rect(0,0,w,24,'#133840');rect(0,h-46,w,46,'#4d868249');
      for(let j=1;j<4;j++)rect(0,j*h/4,w,6,'#121e26');
    }else{
      rect(0,0,w,102,'#594c432c');rect(0,102,w,6,'#413833');
    }
    rect(1,0,4,h,'#23323b');
  }));
  art.entrance=tile(0,1092,842,401,(w,h)=>{
    a.drawImage(base.decals.map.image,0,1730,984,315,0,0,w,h);
    rect(0,0,w,h,'#0e283857');
    for(let j=0;j<24;j++)rect(10+j*35,187,10,10,'#efeee1');
  });
  art.plaque=tile(849,1092,291,401,(w,h)=>{
    rect(0,0,w,h,'#172e5d');rect(0,0,w,106,'#f9f7f2');
    logo(16,19,260);word('Cedar House',16,159,42,259);
    word('School of',16,259,36,259);word('Medicine',16,304,36,259);
    word('360',16,372,24,95);
  });
  art.banners=pick(2,i=>tile(1150+i*144,1092,137,401,(w,h)=>{
    rect(0,0,w,h,i?'#b52968':'#192956');
    if(!i){
      // Recolour the mark only, keeping its transparent outlines.
      const brand=surfaces(T).canvas(390,106);
      brand.drawImage(base.decals.map.image,0,0,1160,303,0,0,390,106);
      brand.globalCompositeOperation='source-in';brand.fillStyle='white';brand.fillRect(0,0,390,106);
      a.translate(w,0);a.rotate(pi/2);a.drawImage(brand.canvas,12,19,378,99);
    }else{
      a.strokeStyle='#f4c0cf';a.lineWidth=2;
      for(let k=0;k<12;k++){
        a.beginPath();a.arc(50+k*6,102+k*11,50+k*6,0,2*pi);a.stroke();
      }
      rect(0,260,137,94,'#eeeeea');logo(8,292,122);
    }
  }));
  art.arch=tile(1446,1092,164,405,(w,h)=>{
    const arch=(x,y,r,c)=>{
      a.fillStyle=c;a.beginPath();a.arc(x,y,r,pi,2*pi);
      a.lineTo(x+r,h);a.lineTo(x-r,h);a.fill();
    };
    arch(w/2,85,81,'#bd6f51');arch(w/2,85,61,'#29212a');
    rect(38,136,88,252,'#43515c');
    for(const x of [39,81,125])rect(x,138,4,252,'#c6bbb2');
    for(let y=139;y<h;y+=55)rect(39,y,88,5,'#d5c7bd');
  });
  art.fence=tile(1620,1092,423,399,(w,h)=>{
    for(let i=0;i<16;i++)rect(i*w/16+11,0,5,h,'#192229');
    for(const y of [41,363])rect(0,y,w,8,'#212328');
  });
  return {...surfaces(T),decals,art};
}

export default function medicine(T,data,buildings,heightAt){
  const mat=artwork(T),m=exterior(T,buildings,mat),random=rng(360);
  const {root,box,face,matrix,orient,solid,finish}=m;
  const {art}=mat,walk=walkableSurface(),steps=[];
  const wall=(x,y,z,w,h,d,c=red)=>box(x,y,z,w,h,d,c,mat.brick);
  const tile=bank=>bank[Math.floor(random()*bank.length)];
  const ground=(frame,x,z)=>heightAt(...frame.xy(x,z));
  function at(frame,y){
    orient(frame);
    matrix.elements[13]=y;
  }
  // Each tread and ramp shares its top triangles with the walking surface.
  // Corners are in facade coordinates, measured up from the entrance datum.
  function apron(frame,base,a,b,c,d,y0,y1=y0,far0=y0,far1=y1,col=0xb3aba0){
    const corners=[[a,c,y0],[a,d,far0],[b,d,far1],[b,c,y1]];
    walk.band(steps,...corners.map(([x,z,y])=>{
      const [X,Z]=frame.xy(x,z);
      return [X,y+base,Z];
    }));
    const p=corners.flatMap(([x,z,y])=>[x,y,z]);
    for(const [x,z,y] of corners)p.push(x,y-1.35,z);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(16),2));
    const idx=[0,1,2,0,2,3];
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      idx.push(j,j+4,k,k,j+4,k+4);
    }
    g.setIndex(idx);
    const flat=g.toNonIndexed();flat.computeVertexNormals();
    solid(flat,0,0,0,1,1,1,col);
  }
  buildings.medicineFloor=(x,z)=>walk.heightAt(x,z,steps)??undefined;
  function doorway(x,y,z,w,h,gap,metal){
    face(x,y+h/2,z,w,h,art.entrance);
    for(const i of [-w/2,-gap/2,0,gap/2,w/2])box(x+i,y+h/2,z+.04,.065,h,.082,metal);
    for(const t of [.07,2.2,h])box(x,y+t,z+.042,w,.105,.083,metal);
    for(const s of [-1,1]){
      box(x+s*gap*.256,y+.16,z+.053,gap*.474,.22,.05,metal);
      box(x+s*.108,y+1.23,z+.115,.031,.53,.047,ivory);
    }
    box(x+w/2+.095,y+1.16,z+.065,.14,.215,.113,iron);
    box(x+w/2+.095,y+1.19,z+.127,.086,.029,.009,0x8cd8a3);
  }
  const district={m,mat,tile,wall,at,ground,apron,doorway};
  for(const rec of buildings.records){
    if(rec.id===ids[0]){
      cedarHouse(T,district,rec);
      finish('Cedar House · School of Medicine');
    }else if(rec.id===ids[1]){
      medicalSchool(T,district,rec);
      finish('Sherrington · Medical School');
      nuffield(T,district,rec);
      finish('Nuffield Wing and Physiology');
    }
  }
  return root;
}

function cedarHouse(T,{m,mat,tile,wall,at,ground,apron,doorway},rec){
  const {box,face,post,solid,obstacle,slab,matrix,label}=m;
  const {art}=mat,r=rec.rings[0];
  // Two short returns face Pembroke Place. A lower, saw-toothed infill
  // occupies the courtyard behind them. The new glass stair faces Ashton.
  const east=[35.92,-196.92],west=[20.98,-198.55];
  const outer=[...r.slice(0,7),east,west,r[9],r[10],r[11]];
  const doors=line(r[7],east),base=ground(doors,4.35,0)+.144,H=20.74;
  rec.top=base+H;
  matrix.identity();
  slab(outer,base+H,H+3.6,0x765046);
  slab(outer,base+H+.017,.045,lead);
  function sash(x,y,w,h,trim=false){
    face(x,y,.146,w,h,tile(art.sash));
    if(trim){
      for(const s of [-1,1])box(x+s*(w/2+.078),y,.15,.162,h+.12,.12,ivory);
      box(x,y+h/2+.071,.152,w+.372,.19,.16,ivory);
      box(x,y+h/2+.036,.235,.22,.33,.075,stone);
    }
    box(x,y-h/2-.055,.135,w+.18,.124,.238,trim?ivory:terra);
  }
  for(let i=0;i<outer.length;i++){
    const frame=line(outer[(i+1)%outer.length],outer[i]),w=frame.len,x=w/2;
    at(frame,base);
    wall(x,(H-3.5)/2,.049,w+.035,H+3.5,.105);
    if(w<5)continue;
    const front=i===3,side=i===6||i===0,corner=i===1||i===5;
    const n=front?8:corner?2:Math.max(2,Math.round(w/3.21));
    const sill=4.24;
    for(const y of [-.17,sill,7.48,10.72,13.96,17.19,17.42,20.61]){
      const stoneBand=y<=sill||y>=17.19;
      box(x,y,.143,w+.27,y===17.42?.267:.153,stoneBand?.31:.077,stoneBand?stone:0x985341);
    }
    box(x,17.24,.233,w+.26,.106,.298,ivory);
    if(i<=6)for(let j=.33;j<w;j+=.84)box(j,16.997,.187,.248,.441,.29,stone);
    if(corner||side)for(const u of [.38,w-.38]){
      for(let j=0;j<6;j++)box(u,.23+j*.716,.18,j%2?.91:.72,.345,.166,ivory);
      box(u,10.71,.12,.188,12.73,.103,terra);
    }
    for(let j=0;j<n;j++){
      const x=corner?w/2+(j-.5)*2.35:(j+.5)*w/n;
      if(side&&Math.abs(x-(i===6?6.61:21))<2.52)continue;
      if(!front||j<2||j>5)sash(x,1.981,Math.min(1.438,w/n*.63),2.89,corner||side||front);
      for(let k=0;k<5;k++)sash(x,k===4?18.925:5.934+3.24*k,corner?1.487:1.224,k===4?1.767:2.19);
    }
    if(corner){
      for(const s of [-1,1])box(x+2.21*s,10.72,.12,.238,12.88,.133,terra);
      box(x,10.73,.121,.409,12.88,.14,terra);
    }
    if(!front)continue;
    // The old arched portico and iron front railings are still visible
    // from the dental hospital across Pembroke Place.
    wall(x,1.48,1.654,w,6.64,3.222);
    for(const [y,h] of [[-.09,.26],[3.96,.188],[4.72,.22]])box(x,y,3.274,w+.2,h,.438,stone);
    const street=ground(frame,x,6.58)-base;
    for(const s of [-1,1]){
      for(let j=0;j<2;j++){
        const u=x+s*(3.69+2*j);
        face(u,1.931,3.293,1.29,2.89,tile(art.sash));
        for(const k of [-1,1])box(u+k*.717,1.93,3.34,.111,3.044,.242,stone);
        box(u,3.424,3.36,1.67,.207,.237,ivory);
      }
      post(x+1.344*s,1.931,3.658,.252,3.984,ivory);
      for(const y of [.1,3.63,3.85])box(x+1.344*s,y,3.625,.686,.185,.683,stone);
    }
    box(x,1.33,3.307,2.238,2.661,.077,navy);
    solid(new T.CircleGeometry(1,12,0,pi),x,2.554,3.354,1.115,1.169,1,iron);
    box(x,2.518,3.433,2.46,.129,.188,ivory);
    box(x,4.296,3.645,3.886,.768,1.25,stone);
    box(x,4.755,3.65,4.112,.181,1.444,ivory);
    label('CEDAR HOUSE',x,4.322,4.298,2.968,.379,0x665548);
    const count=Math.max(2,Math.round(-street/.16));
    const lip=4.318+count*.31;
    apron(frame,base,x-1.5,x+1.5,3.204,4.318,.013);
    for(let j=0;j<count;j++){
      const z=4.318+.31*j;
      apron(frame,base,x-1.5,x+1.5,z,z+.31,street*j/count+.008);
    }
    for(const s of [-1,1]){
      const len=21.36;
      for(let j=0;j<10;j++){
        const u=x+s*(1.54+(j+.5)*len/10),l=ground(frame,u,lip)-base;
        face(u,l+.933,lip,len/10+.01,1.34,art.fence);
        box(u,l-.123,lip-.02,len/10+.025,.812,.33,0x888279);
        box(u+len/20,l+.918,lip,.055,1.488,.055,iron);
      }
      obstacle(x+s*(1.54+len/2),lip,len,.33,base+street+1.71,base-3.6);
    }
    obstacle(x,1.73,w,3.44,base+4.85,base-3.6);
    box(x,H+1.43,-5.342,7.317,2.86,5.74,0x795e50);
    box(x,H+2.879,-5.342,7.49,.145,5.913,0x989593);
  }
  // Faceted red-brick stairs on the old nurses’ home have uninterrupted
  // narrow arched openings, contrasting with the pale, square sashes.
  for(const [x,z] of [[38.1,-204.6],[-9.81,-209.64]]){
    const pts=Array.from({length:8},(_,j)=>[x+2.961*Math.sin((j-.5)*pi/4+.11),z+2.961*Math.cos((j-.5)*pi/4+.11)]);
    matrix.identity();slab(pts,base+H-.15,H+3.5,0x673e33);
    for(let j=0;j<8;j++){
      const side=line(pts[j],pts[(j+1)%8]),w=side.len;
      at(side,base);
      wall(w/2,8.746,.053,w,23.65,.117,0x854333);
      for(let f=0;f<6;f++){
        const y=f===0?2.045:5.901+(f-1)*3.21;
        face(w/2,y,.135,f===0?1.042:.925,f===0?3.12:2.39,art.arch);
        box(w/2,f===0?4.24:y+1.52,.147,w+.129,.147,.182,f===0||f===5?stone:0xa35c47);
      }
      box(w/2,H-.17,.124,w+.14,.233,.193,stone);
    }
    matrix.identity();obstacle(x,z,5.433,5.455,base+H,base-3.3);
  }
  const infill=[r[10],r[9],west,r[8],[17.76,-192.39],[17.8,-193.62],[14.1,-193.99],
    [14.13,-195.07],[10.2,-195.46],[10.2,-196.51],[6.42,-196.87],[6.39,-197.76],[3.03,-198.06]];
  matrix.identity();slab(infill,base+4.315,7.9,0x796359);
  for(let i=3;i<infill.length-1;i+=2){
    const front=line(infill[i+1],infill[i]);
    at(front,base);
    face(front.len/2,1.821,.041,front.len-.21,3.57,tile(art.pane.slice(0,4)));
    box(front.len/2,3.769,.094,front.len+.041,.362,.38,lead);
    obstacle(front.len/2,-2.89,front.len,5.9,base+4.32,base-3.4);
  }
  // The 2006 glazed lift tower sits behind a projecting flat canopy.
  // Model both returns, visible end-on from the long descent down Ashton.
  const corner=[34.87,-186.21];
  const lantern=[west,east,corner,[25.04,-189.12]];
  matrix.identity();slab([west,east,r[7],r[8]],base+4.375,7.2,0x935a4a);
  slab(lantern,base+20.763,16.393,0xa26b59);
  for(let i=1;i<4;i++){
    const side=line(lantern[(i+1)%4],lantern[i]);
    at(side,base);
    const width=i===1?side.len-2.266:side.len;
    if(i===1)box(side.len-1.124,12.576,.103,2.274,16.49,.278,0xd5967a);
    const n=Math.max(3,Math.round(width/1.91));
    for(let j=0;j<5;j++){
      const y=4.31+3.292*j;
      for(let k=0;k<n;k++){
        face((k+.5)*width/n,y+1.643,.116,width/n+.004,3.298,art.pane[(k+j)%4],0x9bc9c4);
      }
      box(width/2,y+.094,.201,width+.23,.2,.272,0x172c35);
      for(let t=1;t<4;t++)box(width/2,y+.823*t,.159,width+.19,.044,.076,0x243038);
    }
    box(width/2,20.74,.208,width+.388,.195,.371,iron);
    for(let k=0;k<=n;k++)box(k*width/n,12.53,.169,.055,16.41,.082,iron);
  }
  const south=line(r[8],r[7]);
  at(south,base);
  for(let i=0;i<7;i++)face(1.15+i*2.3,2.07,.073,2.301,4.2,art.pane[i%4],0x7eabab);
  box(8.01,4.345,.43,16.62,.224,2.64,iron);
  box(8.01,4.169,.442,16.55,.152,2.577,stone);
  at(doors,base);
  doorway(4.36,0,.081,5.924,4.038,1.8,iron);
  box(4.66,4.298,.73,10.21,.218,3.25,iron);
  box(4.66,4.135,.726,10.15,.155,3.195,ivory);
  box(7.976,2.022,.818,1.196,4.133,2.322,ivory);
  face(7.981,1.778,1.994,.685,.941,art.plaque);
  obstacle(7.976,.811,1.194,2.305,base+4.25,base-.49);
  for(const x of [.55,9.39]){
    post(x,1.95,1.85,.127,4.26,ivory);
    obstacle(x,1.85,.25,.25,base+4.25,base-.49);
  }
  for(let j=0;j<5;j++)box(1.61+j*1.204,4.044,1.598,.255,.032,.235,0xffedba);
  const low=x=>ground(doors,x,3.348)-base+.034;
  apron(doors,base,.08,9.29,.042,3.348,.019,.019,low(.08),low(9.29),0xa56748);
  for(const x of [.25,2.15,6.63,8.55]){
    const y=low(x);
    post(x,y+.412,3.284,.093,.859,iron);
    obstacle(x,3.284,.175,.175,base+y+.853,base+y-.25);
  }
}

// The concrete grid is proud of the brickwork. In each bay two lights
// share a spandrel. The exposed basement tapers away towards Dover Street.
function laboratory({m,mat,wall,tile},a,b,H,rows,wide,sill=0,colour=0xb36951){
  const {box,face}=m,L=b-a,n=Math.max(1,Math.round(L/(wide?3.96:3.24))),pitch=L/n;
  const top=H-.97,dy=(top-sill)/rows;
  wall((a+b)/2,(H-1.7)/2,.044,L,H+1.7,.101,colour);
  box((a+b)/2,H,.102,L+.211,.172,.344,ivory);
  for(let k=0;k<=rows;k++){
    box((a+b)/2,sill+k*dy,.144,L+.08,.306,.308,ivory);
    if(!k)continue;
    for(let j=0;j<n;j++){
      const y=sill+k*dy-.163,x=a+(j+.5)*pitch;
      const h=Math.min(dy-.42,wide?2.41:2.184);
      for(const s of [-1,1])face(x+s*(pitch-.38)/4,y-h/2,.147,(pitch-.418)/2,h,tile(mat.art.casement));
    }
  }
  for(let j=0;j<=n;j++){
    box(a+j*pitch,(H+sill)/2,.161,.255,H-sill,.266,ivory);
    if(wide&&j)box(a+(j-.5)*pitch,(top+sill)/2,.116,.08,top-sill,.123,stone);
  }
}

function medicalSchool(T,d,rec){
  const {m,mat,ground,at,wall,doorway,apron}=d;
  const {box,face,post,rod,matrix,slab,obstacle,local}=m;
  const {art}=mat,r=rec.rings[0],front=line(r[26],r[25]),base=ground(front,0,0);
  const H=19.47,L=front.len,landing=.98;
  const shell=[...r.slice(0,5),...r.slice(23)];
  matrix.identity();slab(shell,base+H,H+1.25,0x875646);
  slab(shell,base+H+.015,.049,lead);
  for(const i of [2,3,23,24,26,27]){
    const side=line(r[(i+1)%r.length],r[i]);
    at(side,base);
    laboratory(d,0,side.len,H,4,i===3,3.51);
  }
  at(front,base);
  // North end of the spine. The tall stair glazing wraps the stone
  // corner, above a continuous rounded soffit shared with the theatres.
  const tower=12.92,cap=H+.343;
  box(tower/2,cap-.075,-6.31,tower,.85,12.62,stone);
  box(tower*.54,cap+1.37,-6.49,9.49,2.085,5.3,0xaba99b);
  box(tower*.54,cap+2.455,-6.49,9.71,.136,5.52,lead);
  function stairGlass(x,w,n,h,divisions){
    const dx=w/n,dy=(h-4.06)/divisions;
    for(let i=0;i<n;i++)for(let j=0;j<divisions;j++){
      face(x+(i+.5)*dx,4.06+dy*(j+.5),.156,dx+.005,dy+.005,art.pane[4+(i+j)%4]);
    }
    for(let j=0;j<=divisions;j++)box(x+w/2,4.06+j*dy,.189,w,.114,.115,bronze);
    for(let i=0;i<=n;i++)box(x+dx*i,(h+4.06)/2,.188,.094,h-4.06,.124,bronze);
  }
  box(tower/2,11.83,.063,tower,15.94,.164,stone);
  stairGlass(.456,tower-.93,7,19.211,5);
  const end=line(r[27],r[26]);
  at(end,base);
  box(end.len-7.452,11.88,.054,14.9,16.03,.172,0xbeb9ad);
  stairGlass(end.len-11.52,6.01,4,18.83,5);
  at(front,base);
  const breakAt=81.92;
  laboratory(d,tower,breakAt,H,4,true,3.51);
  laboratory(d,breakAt,L,H-.41,4,false,3.51,0x964f3c);
  box(breakAt,11.326,.246,.462,15.93,.358,0x864639);
  for(let i=0;i<19;i++){
    const x=tower+1.747+3.547*i;
    if(ground(front,x,0)-base<2.11)face(x,2.835,.119,1.07,.486,art.casement[i%8],0x82909b);
  }
  box(10.06,3.783,1.197,20.164,.584,2.792,stone);
  rod(-.063,3.78,2.6,20.179,3.78,2.6,.299,0xbfc3c1);
  for(let j=0;j<12;j++)box(10.047,3.477,.129+j*.217,20.094,.057,.085,0xd7d6d1);
  for(const x of [2.98,7.91,12.52,17.62]){
    box(x,3.419,1.442,.36,.041,.354,0xffefb3);
  }
  // Banner pair seen from the approach past Cedar House.
  for(const [j,x] of [1.28,4.18].entries()){
    rod(x,4.04,2.234,x,9.776,2.234,.048,lead);
    local(x,2.234,-.32,()=>face(.647,7.757,.01,1.287,3.907,art.banners[j]));
  }
  box(6.504,1.684,.04,12.95,3.51,.113,0xc7c5bb);
  doorway(8.773,landing,.149,6.253,2.422,1.3,steel);
  box(12.44,2.26,.152,.671,.463,.036,navy);
  face(12.44,2.311,.178,.565,.091,art.text('Sherrington'));
  face(12.44,2.175,.178,.58,.082,art.text('Medical School'));
  for(let j=0;j<2;j++)face(3.411+j*1.399,2.209,.134,1.318,2.395,art.pane[4+j]);
  for(let j=0;j<7;j++){
    const x=.35*j;
    apron(front,base,x,x+.35,0,2.69,.14*(j+1));
    box(x+.023,.14*(j+1)+.011,1.35,.044,.019,2.54,0xaba18f);
  }
  const rampEnd=20.22;
  apron(front,base,2.45,11.843,0,2.69,landing);
  apron(front,base,11.843,rampEnd,0,2.69,landing,ground(front,rampEnd,0)-base+.034);
  rod(.11,1.065,.209,2.422,1.979,.209,.041,navy);
  for(const x of [.2,1.938])rod(x,1.029+x*.4,.091,x,1.029+x*.4,.246,.032,navy);
  wall(5.977,.487,2.606,11.947,1.211,.239);
  box(5.977,1.116,2.606,12.002,.074,.302,0x9d715e);
  for(const y of [1.465,1.924])rod(0,y,2.67,11.927,y,2.67,.039,navy);
  for(let j=0;j<=6;j++)box(j*1.982,1.492,2.67,.061,.92,.061,navy);
  obstacle(5.973,2.627,11.948,.261,base+1.972,base-.2);
  for(const x of [2.91,5.98,9.12,12.28,16.02,19.81]){
    post(x,1.871,2.59,.085,3.623,navy);
    obstacle(x,2.59,.174,.174,base+3.38,base-.117);
  }
  for(let j=0;j<8;j++){
    const x=21.05+j*1.164,y=ground(front,x,1.369)-base;
    rod(x,y+.132,.388,x,y+.773,.388,.039,steel);
    rod(x,y+.773,.388,x,y+.773,2.06,.039,steel);
    rod(x,y+.773,2.06,x,y-.08,2.06,.039,steel);
    obstacle(x,1.155,.079,1.697,base+y+.823,base+y-.201);
  }
  // Long skylights on the Ashton spine are interrupted by the roof plant.
  for(const [a,b] of [[20,59],[65,80]]){
    box((a+b)/2,H+.257,-6.527,b-a,.5,9.165,0x7b9195);
    for(let j=a;j<b;j+=3)box(j,H+.551,-6.527,.169,.205,9.267,steel);
    for(const z of [-11.12,-6.527,-1.94])box((a+b)/2,H+.594,z,b-a,.141,.139,steel);
  }
  // The narrower southern end sits beside the Harold Cohen car-park steps.
  at(line(r[25],r[24]),base);
  laboratory(d,0,15.58,H-.41,4,false,3.51);
}

function nuffield(T,d,rec){
  const {m,mat,ground,at,wall,doorway,apron}=d;
  const {box,face,rod,slab,matrix,obstacle,label}=m;
  const {art}=mat,r=rec.rings[0],H=19.91;
  const apronFront=line([122.86,-77.136],[127.093,-77.455]);
  const base=ground(apronFront,2.223,.312)+.058;
  rec.top=base+H;
  const wing=[r[4],...r.slice(5,23),r[23]];
  matrix.identity();slab(wing,base+H,H+4.589,0x915643);
  slab(wing,base+H+.018,.048,lead);
  for(let i=4;i<23;i++){
    const side=line(r[i+1],r[i]),w=side.len;
    if(w<2.85)continue;
    at(side,base);
    if(i===18){
      laboratory(d,0,w,H,4,false,3.688);
      wall(w/2,1.223,.113,w,4.687,.092,0xf0d9ad);
      for(let j=0;j<6;j++)face(2.19+j*3.18,1.606,.196,2.715,1.294,art.casement[j]);
    }else{
      laboratory(d,0,w,H,5,i===4||i<8,.018,i===17||i===16?0xebd49e:0xac6049);
      if(i===17)wall(w/2,1.857,.163,w,3.75,.175,0xf6deb8);
    }
    if(i===4||i===18||i===14){
      box(w/2,H+1.314,-3.14,w*.673,2.594,4.532,0xa5a69f);
      for(let j=0;j<7;j++)box(w/2,H+.291+j*.348,-.867,w*.669,.118,.131,0x656e70);
    }
    if(i===14){
      doorway(6.283,.036,.359,4.923,2.776,1.763,steel);
      box(6.281,3.193,1.142,6.123,.563,2.387,stone);
      label('PHYSIOLOGY',6.285,3.208,2.39,3.615,.284,navy,false);
    }
  }
  // The low entrance porch occupies the corner of a recess. Three
  // 160 mm steps lead DOWN from the car park, with ramps either side.
  const f=apronFront;
  at(f,base);
  box(2.066,1.876,-4.927,4.109,3.828,10.08,0xafa795);
  doorway(2.227,0,.175,1.876,2.583,1.42,ivory);
  box(2.115,3.172,1.371,4.188,.178,2.946,steel);
  for(const x of [.134,4.076]){
    box(x,1.548,2.727,.117,3.154,.133,steel);
    obstacle(x,2.727,.116,.133,base+3.235,base-.161);
    rod(x,.412,.152,x,3.062,2.583,.051,steel);
  }
  box(2.115,3.154,2.869,4.283,.334,.117,lead);
  label('Nuffield Wing',2.112,3.166,2.944,2.233,.229,ivory,false);
  obstacle(2.086,-4.913,4.162,10.146,base+4.11,base-1.01);
  apron(f,base,-4.942,4.157,.109,4.357,.008);
  const stepX=2.213;
  for(let j=0;j<3;j++){
    const z=4.357+j*.35;
    apron(f,base,stepX-1.82,stepX+1.82,z,z+.35,.16*(j+1));
  }
  // Landings blend back into the path to the east and west.
  apron(f,base,-4.942,8.815,5.407,6.883,.48);
  apron(f,base,-4.942,8.815,6.883,12.224,.48,.48,.016,.016);
  for(const s of [-1,1]){
    const x=s<0?-4.942:8.815;
    apron(f,base,Math.min(x,x+s*5.89),Math.max(x,x+s*5.89),5.407,6.883,
      s<0?.016:.48,s<0?.48:.016);
    const a=stepX+s*1.896;
    box(a,.181,4.229,.155,.757,2.357,0x968e78);
    obstacle(a,4.229,.15,2.327,base+.548,base-.163);
  }
  for(const z of [4.268,5.559]){
    const y=z<5?.008:.48;
    rod(stepX,y,z,stepX,y+.964,z,.031,ivory);
  }
  rod(stepX,.974,4.18,stepX,1.448,5.591,.033,ivory);
  obstacle(stepX,4.937,.085,1.419,base+1.498,base-.151);
}
