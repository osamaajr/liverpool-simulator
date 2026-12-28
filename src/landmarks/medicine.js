import {sherringtonGable} from './sherrington-curve.js';
import {reflectPanes} from './glazing.js';
// 360 is the former nurses' home. The single OSM outline opposite contains
// three separate teaching blocks, including the wing behind Harold Cohen.
import {rng,walkableSurface} from '../geom.js';
import {exterior,line} from './exterior.js';
import {atlas,surfaces} from './surfaces.js';
import {campusArt} from './campus-art.js';
import {cedarEntrance} from './cedar-entrance.js';
import {railDepth} from './pembroke-plan.js';
import {cedarArt} from './cedar-art.js';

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
    word('School of',16,226,32,259);word('Medical',16,260,32,259);word('Education',16,294,32,259);
    word('360',16,372,24,95);
  });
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
  reflectPanes(decals, [[0,0,2048,1084]]);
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
  function apron(frame,base,a,b,c,d,y0,y1=y0,far0=y0,far1=y1,col=0xb3aba0,material){
    patch(frame,base,[[a,c,y0],[a,d,far0],[b,d,far1],[b,c,y1]],col,material);
  }
  function patch(frame,base,corners,col,material){
    walk.band(steps,...corners.map(([x,z,y])=>{
      const [X,Z]=frame.xy(x,z);
      return [X,y+base,Z];
    }));
    const p=corners.flatMap(([x,z,y])=>[x,y,z]);
    for(const [x,z,y] of corners)p.push(x,y-1.35,z);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    const uv=corners.flatMap(([x,z])=>[x/1.6,z/1.6]);
    g.setAttribute('uv',new T.Float32BufferAttribute([...uv,...uv],2));
    const idx=[0,1,2,0,2,3];
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      idx.push(j,j+4,k,k,j+4,k+4);
    }
    g.setIndex(idx);
    const flat=g.toNonIndexed();flat.computeVertexNormals();
    solid(flat,0,0,0,1,1,1,col,material);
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
  const district={buildings,m,mat,tile,wall,at,ground,apron,patch,doorway};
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

function cedarHouse(T,district,rec){
  const {m,mat,tile,wall,at,ground,apron}=district;
  const signs=cedarArt(T);
  const {box,face,post,solid,obstacle,slab,matrix,rod,overhang}=m;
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
    box(x,y,.114,w+.114,h+.121,.041,0x4a3531);
    face(x,y,.146,w,h,tile(art.sash));
    overhang(x,y+h/2,.151,w,.23);
    if(!trim)box(x,y+h/2+.128,.143,w+.291,.227,.107,0x985744);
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
    wall(x,(H-3.5)/2,.049,w+.035,H+3.5,.105,0x945c4b);
    if(w<5)continue;
    const front=i===3,side=i===6||i===0,corner=i===1||i===5;
    const n=front?9:corner?2:Math.max(2,Math.round(w/3.21));
    const sill=4.24;
    for(const y of [-.17,sill,7.48,10.72,13.96,17.19,17.42,20.61]){
      const stoneBand=y<=sill||y>=17.19;
      box(x,y,.143,w+.27,y===17.42?.267:.153,stoneBand?.31:.077,stoneBand?stone:0x985341);
    }
    box(x,17.24,.233,w+.26,.106,.298,ivory);
    if(i<=6)for(let j=.33;j<w;j+=.84)box(j,16.997,.187,.248,.441,.29,stone);
    if(front||corner||side){
      for(const u of (front?[.36,w*.329,w*.66,w-.34]:side?[.51,Math.min(w-1.1,11.68),w-.59]:[.22,w-.22])){
        rod(u,-1.2,.298,u,17.041,.298,.058,iron);
        for(let j=0;j<6;j++)box(u,1.04+j*3.1,.293,.152,.079,.152,0x323232);
        box(u,16.746,.309,.272,.393,.292,iron);
      }
      box(x,17.568,.157,w+.34,.087,.363,0x61594d);
      overhang(x,16.96,.202,w,.59);
      box(x,-.62,.11,w,.174,.21,stone);
    }
    if(corner||side)for(const u of [.38,w-.38]){
      for(let j=0;j<6;j++)box(u,.23+j*.716,.18,j%2?.91:.72,.345,.166,ivory);
      box(u,10.71,.12,.188,12.73,.103,terra);
    }
    for(let j=0;j<n;j++){
      const x=corner?w/2+(j-.5)*2.35:(j+.5)*w/n;
      if(side&&Math.abs(x-(i===6?6.61:21))<2.52)continue;
      if(!front)sash(x,1.981,Math.min(1.438,w/n*.63),2.89,corner||side||front);
      if(corner||side){
        face(x,-1.114,.12,1.2,.761,tile(art.sash),0x968d81);
        box(x,-.707,.144,1.397,.13,.174,ivory);
      }
      for(let k=0;k<5;k++)sash(x,k===4?18.925:5.934+3.24*k,corner?1.487:1.224,k===4?1.767:2.19);
    }
    if(corner){
      for(const s of [-1,1])box(x+2.21*s,10.72,.12,.238,12.88,.133,terra);
      for(let j=0;j<4;j++){
        for(const k of [-1,0,1]){
          const u=x+k*2.151;
          for(let q=0;q<7;q++)box(u,4.64+j*3.24+q*.424,.155,q%2?.28:.398,.389,.132,0xae6950);
        }
      }
      for(const k of [-1,1]){
        const u=x+k*1.175;
        box(u,3.74,.237,1.89,.24,.19,stone);
        for(const d of [-1,1]){
          m.piece(u+d*.457,3.838,.262,.972,.141,.186,ivory,-d*.217);
          for(let j=0;j<4;j++)box(u+.836*d,1.05+j*.71,.168,.32,.36,.231,stone);
        }
        box(u,3.74,.323,.284,.41,.216,ivory);
      }
    }
    if(!front)continue;
    // Former nurses' entrance. The porch is only one storey high and
    // the doorway sits below the datum of the modern Ashton Street lobby.
    const street=ground(frame,x,railDepth)-base,level=street+7*.166;
    wall(x,1.48,1.624,w,6.64,3.221,0x8d5748);
    for(const [y,h] of [[-.18,.235],[3.84,.187],[4.62,.206]]){
      const gap=y<0?2.49:0;
      for(const s of [-1,1]){
        const u=x+s*(w+gap)/4;
        box(u,y,3.237,(w-gap)/2+.027,h,.421,stone);
        overhang(u,y-h*.5,3.239,(w-gap)/2,.264);
      }
    }
    for(const s of [-1,1]){
      for(let j=0;j<2;j++){
        const u=x+s*(3.95+2.781*j);
        face(u,1.653,3.252,1.5,2.824,tile(art.sash));
        for(const k of [-1,1])box(u+k*.826,1.62,3.29,.172,3.066,.216,stone);
        box(u,3.115,3.29,1.939,.186,.269,ivory);
        box(u,3.164,3.391,.274,.326,.177,ivory);
        box(u,.189,3.318,1.921,.182,.32,stone);
        face(u,-1.04,3.249,1.275,.815,tile(art.sash),0x786a65);
      }
      for(let j=0;j<6;j++)box(x+s*(w/2-.28),-.045+j*.703,3.27,.643,.341,.205,stone);
      const u=x+1.589*s;
      post(u,level+2.215,3.623,.204,4.43,ivory);
      for(let j=0;j<14;j++){
        const a=j*pi/7;
        rod(u+.195*Math.sin(a),level+.219,3.623+.195*Math.cos(a),
          u+.195*Math.sin(a),level+4.14,3.623+.195*Math.cos(a),.013,stone);
      }
      for(const y of [.108,4.154,4.318])box(u,y+level,3.612,.587,.154,.61,stone);
      box(x+s*.574,level+1.42,3.267,1.121,2.842,.085,0x1e2027);
      box(x+s*1.161,level+1.415,3.328,.143,2.841,.131,ivory);
      for(const y of [.741,1.956])for(const q of [-1,1]){
        box(x+s*.564+q*.249,level+y,3.318,.45,1.081,.038,0x303030);
        box(x+s*.564+q*.249,level+y,3.348,.359,.987,.024,0x222529);
      }
      post(x+s*.124,level+1.197,3.418,.024,.3,0xc29a59);
      box(x+s*.876,level+2.108,3.369,.268,.401,.015,navy);
    }
    const spring=level+2.938;
    solid(new T.CircleGeometry(1,24,0,pi),x,spring,3.283,1.131,1.134,1,0x213136);
    solid(new T.TorusGeometry(1.146,.085,7,32,pi),x,spring,3.316,1,1,1,ivory);
    for(let j=1;j<10;j++)rod(x,spring,3.31,x+1.091*Math.cos(j*pi/10),spring+1.091*Math.sin(j*pi/10),3.31,.018,0x625e51);
    box(x,spring-.058,3.372,2.423,.209,.146,ivory);
    box(x,spring+1.111,3.406,.312,.325,.166,stone);
    box(x,level+4.74,3.487,4.252,.659,1.043,stone);
    box(x,level+5.118,3.473,4.415,.164,1.271,ivory);
    box(x,level+5.338,3.465,4.342,.268,1.162,0x888175);
    overhang(x,level+4.411,3.422,3.989,.531);
    const tread=.29,first=railDepth-7*tread;
    apron(frame,base,x-1.463,x+1.463,3.201,first,level,level,level,level,0x958c7d);
    for(let j=0;j<7;j++){
      const z=first+tread*j,y=level-.166*j;
      apron(frame,base,x-1.463,x+1.463,z,z+tread,y,y,y,y,0x938977);
      box(x,y-.018,z+tread-.023,2.967,.042,.062,0xb1aa9c);
    }
    // Directions on the front railings and around the curved return.
    function direction(){
      box(0,1.15,.072,2.24,1.134,.045,navy);
      solid(new T.PlaneGeometry(),0,1.15,.1,2.218,1.122,1,0xffffff,signs.print,signs.art.direction);
    }
    m.local(x-6.87,railDepth,0,()=>{
      matrix.elements[13]=ground(frame,x-6.87,railDepth);
      direction();
    });
    m.local(x-24.19,railDepth-2.89,-pi/2,()=>{
      matrix.elements[13]=ground(frame,x-24.19,railDepth-2.89);
      direction();
    });
    obstacle(x,1.58,w,3.229,base+4.84,base-3.6);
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
  cedarEntrance(T,district,signs,{west,east,doors,base,r});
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

// The long west face has paired lights within deep concrete frames.
// Shadows under the projecting floor edges stay visible from the street.
function sherringtonFront({m,mat,wall,tile},a,b,H){
  const {box,face,overhang,rod}=m;
  const n=18,pitch=(b-a)/n,mid=(a+b)/2,sill=3.51,top=H-.97,dy=(top-sill)/4;
  wall(mid,(H-1.7)/2,.025,b-a,H+1.7,.081,0x995341);
  box(mid,H,.128,b-a+.2,.195,.36,ivory);
  for(let i=0;i<=4;i++){
    const level=sill+i*dy;
    box(mid,level,.174,b-a+.08,.353,.392,ivory);
    box(mid,level-.173,.214,b-a,.037,.293,0x948e82);
    if(i)overhang(mid,level-.165,.133,b-a,.41);
  }
  for(let j=0;j<=n;j++){
    const x=a+j*pitch;
    box(x,(top+sill)/2,.183,j%2?.24:.347,top-sill,.331,j%2?stone:ivory);
    if(j===n)break;
    const u=x+pitch/2;
    box(u,H-.475,.071,pitch-.47,.437,.034,0x69493d);
    box(u,H-.475,.101,pitch-.68,.312,.034,lead);
    for(let k=1;k<=3;k++)box(x+k*pitch/4,H-.475,.148,.056,.333,.083,stone);
    for(let i=0;i<4;i++){
      const lintel=sill+(i+1)*dy-.184,h=2.25,y=lintel-h/2;
      box(u,y,.078,pitch-.32,h+.081,.054,0x373936);
      for(const s of [-1,1])face(u+s*(pitch-.377)/4,y,.115,(pitch-.514)/2,h-.056,tile(mat.art.casement));
      box(u,y,.176,.112,h,.163,steel);
      box(u,lintel-h,.183,pitch-.33,.098,.258,0xc6bdb0);
      box(u,lintel-h-.076,.114,pitch-.42,.055,.114,0x613d36);
    }
  }
  for(const j of [2,8,14]){
    const x=a+j*pitch-.272;
    rod(x,.35,.369,x,top,.369,.058,0x686762);
    for(let k=0;k<5;k++)box(x,sill+k*dy-.39,.366,.152,.089,.147,lead);
  }
}

function medicalSchool(T,d,rec){
  const {m,mat,ground,at}=d;
  const {box,face,matrix,slab,overhang}=m;
  const {art}=mat,r=rec.rings[0],front=line(r[26],r[25]),base=ground(front,0,0);
  const H=19.47,L=front.len;
  const shell=[...r.slice(0,5),...r.slice(23)];
  matrix.identity();slab(shell,base+H,H-3.04,0x875646);
  // Cut the lower storey back behind the shared entrance glazing.
  slab([...shell.slice(0,-2),front.xy(12.92,0),front.xy(12.92,-2.16),
    front.xy(0,-2.16),r[27]],base+3.05,4.3,0x875646);
  slab(shell,base+H+.015,.049,lead);
  sherringtonGable(T,d,r,base,H);
  for(const i of [2,3,23,24]){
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
  box(tower/2,11.43,.063,tower,16.74,.164,stone);
  stairGlass(.26,tower-.52,7,19.211,5);
  const end=line(r[27],r[26]);
  at(end,base);
  box(end.len-7.452,11.88,.054,14.9,16.03,.172,0xbeb9ad);
  stairGlass(end.len-11.52,6.01,4,18.83,5);
  // Landings visible through the tall return, behind the bronze uprights.
  for(let j=0;j<4;j++){
    const x=end.len-8.515,y=4.06+j*2.954;
    box(x,y+.65,.166,6.01,.12,.012,0x404247);
    for(let k=0;k<2;k++){
      const s=k?-1:1;
      m.piece(x,y+1.46+k*1.48,.168,4.53,.135,.012,0x495257,s*.33);
      m.piece(x,y+2.07+k*1.48,.166,4.53,.036,.01,0x394c55,s*.33);
    }
  }
  at(front,base);
  const breakAt=81.92;
  sherringtonFront(d,tower,breakAt,H);
  laboratory(d,breakAt,L,H-.41,4,false,3.51,0x964f3c);
  box(breakAt,11.326,.246,.462,15.93,.358,0x864639);
  for(let i=0;i<19;i++){
    const x=tower+1.747+3.547*i;
    if(ground(front,x,0)-base<2.11)face(x,2.835,.119,1.07,.486,art.casement[i%8],0x82909b);
  }
  overhang(6.46,4.045,.20,12.92,.56);
  // Long skylights on the Ashton spine are interrupted by the roof plant.
  for(const [a,b] of [[20,59],[65,80]]){
    box((a+b)/2,H+.195,-6.527,b-a+.26,.367,9.448,0x414649);
    for(let j=a;j<b;j+=3){
      for(const s of [-1,1])box(j+1.5,H+.44,-6.527+s*2.29,3,.146,4.58,
        (j+s)%4===0?0x789296:0x8ba0a4);
    }
    for(let j=a;j<=b;j+=3)box(j,H+.551,-6.527,.169,.205,9.267,steel);
    for(const z of [-11.12,-6.527,-1.94])box((a+b)/2,H+.594,z,b-a,.141,.139,steel);
  }
  for(const z of [-1.33,-11.71])box(49.72,H+.13,z,62.68,.235,.153,0xa8a8a1);
  for(const z of [-4.25,-8.81]){
    box(62,H+.31,z,4.3,.596,2.51,lead);
    box(62,H+.965,z,3.67,.971,2.12,0x8c9089);
    box(62,H+1.483,z,3.89,.097,2.31,steel);
    for(let k=0;k<5;k++)box(62,H+.669+k*.152,z+1.06,3.45,.072,.084,lead);
    box(62,H+.43,z+1.74,1.17,.64,1.39,steel);
  }
  // The narrower southern end sits beside the Harold Cohen car-park steps.
  at(line(r[25],r[24]),base);
  laboratory(d,0,15.58,H-.41,4,false,3.51);
}

// The high block seen down Elizabeth Street changes from brick north
// windows to a grey metal grid beside a projecting stair enclosure.
function northCourt(d,w,h,base){
  const {m,mat,wall}=d,{box,face,obstacle}=m;
  const gap=w*3/14,span=w-gap,step=span/22,rise=(h-.97)/5;
  laboratory(d,0,gap,h,5,true,.018);
  wall(gap+.046,h/2,.29,1.137,h+1.87,1.04,0x865342);
  box(gap+span/2,h/2,.079,span,h,.226,0x494e4d);
  for(let j=0;j<22;j++){
    const x=gap+(j+.5)*step;
    for(let k=0;k<5;k++){
      const y=rise*k;
      face(x,y+2.436,.203,step-.064,2.531,mat.art.casement[(j+k*3)%8],0xabb8bd);
      box(x,y+2.975,.281,step,.072,.151,steel);
      box(x,y+.583,.183,step,.988,.144,k===0?0x646460:0x837f77);
    }
    box(x-step/2,h/2,.283,.101,h,.158,0xb5b7b5);
  }
  for(let k=0;k<6;k++)box(gap+span/2,k*rise,.24,span,.163,.241,0xd3d0bf);
  const core=gap+13*step;
  box(core,9.278,1.053,4.998,21.83,1.931,0x969592);
  for(let k=0;k<5;k++){
    const y=rise*k;
    for(let i=0;i<8;i++){
      const x=core+(i-3.5)*.616;
      box(x,y+1.951,2.039,.584,3.71,.132,[0xb3b0a5,0xc8c5ba,0xbebcae][i%3]);
      face(x,y+.73,2.119,.581,.524,mat.art.pane[5],0x596169);
    }
    box(core,y+1.034,2.129,5.021,.111,.148,steel);
  }
  box(core,h+.742,1.036,5.131,.19,2.342,lead);
  obstacle(core,1.12,5,2.112,base+h+.821,base-1.686);
  for(let j=0;j<4;j++){
    const x=gap+3+j*1.87;
    m.post(x,h+1.038,-2.82,.126,2.265,steel);
    m.post(x,h+2.197,-2.82,.197,.137,lead);
  }
}

function nuffield(T,d,rec){
  const {m,mat,ground,at,wall,doorway,apron}=d;
  const {box,face,rod,slab,matrix,obstacle,label}=m;
  const {art}=mat,r=rec.rings[0],H=19.91;
  const apronFront=line([122.86,-77.136],[127.093,-77.455]);
  const base=ground(apronFront,2.223,.312)+.058;
  rec.top=base+H;
  // Two hipped roofs, separated by a short link, are visible behind
  // the Crown Street stop. Their eaves sit well below the laboratory.
  const seam=[144.99,-75.39],wing=[...r.slice(4,8),seam,...r.slice(16,24)];
  const annexe=[...r.slice(7,16),seam];
  const low=ground(line(r[14],r[13]),12,0),eaves=low+6.97;
  rec.rings[0]=[...r.slice(0,8),seam,...r.slice(16)];
  d.buildings.grid.add({rings:[annexe],base:low-2,top:eaves+3.38},142,-124,173,-68);
  matrix.identity();slab(annexe,eaves,9.8,0x85463b);
  for(const i of [8,9,10,11,12,13,14]){
    const f=line(r[i+1],r[i]),w=f.len;
    at(f,low);
    wall(w/2,2.39,-.072,w+.091,9.16,.193,0x99584a);
    wall(w/2,.14,.037,w,.94,.126,0x67483e);
    for(const y of [2.67,3.31])box(w/2,y,.045,w,.068,.119,0x784739);
    box(w/2,6.895,.219,w+.264,.19,.493,0x2c6074);
    if(w<6)continue;
    const count=Math.round(w/2.62);
    for(let j=0;j<count;j++){
      const x=(j+.5)*w/count;
      box(x,1.761,.082,.995,1.61,.142,0x437a6b);
      face(x,1.769,.162,.826,1.405,art.pane[j%4]);
      box(x,2.095,.185,.949,.062,.068,0x569884);
      box(x,.928,.161,1.024,.069,.235,0x848784);
      if(j%3===0)face(x,5.264,.071,.765,1.03,art.pane[(j+2)%4]);
    }
    for(const x of [1.29,w*.52,w-1.14])rod(x,-.21,.195,x,6.92,.195,.058,0x2e5c6f);
    if(i===9||i===13){
      const x=i===9?3.06:w-3.4;
      box(x,1.47,.139,2.16,2.87,.216,0x31474a);
      for(const side of [-1,1])face(x+side*.493,1.435,.258,.95,2.69,art.pane[0]);
      box(x,5.01,.51,5.53,3.49,1.121,0x457e75);
      for(let j=-2;j<=2;j++){
        face(x+j*1.048,5.684,1.093,.944,1.85,art.pane[1]);
        box(x+j*1.048,4.171,1.096,1.014,.419,.081,0x728b9b);
      }
      box(x,6.881,.841,6.82,.209,2.11,0x376074);
    }
  }
  for(const i of [9,13]){
    const f=line(r[i+1],r[i]),L=f.len;
    at(f,eaves);
    const corners=[[-.48,0,.46],[L+.48,0,.46],[L+.48,0,-24.76],[-.48,0,-24.76]];
    const ridge=[L/2,3.39,-12.27];
    for(let j=0;j<4;j++){
      const a=corners[j],b=corners[(j+1)%4],geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...ridge],3));
      geo.computeVertexNormals();m.solid(geo,0,0,0,1,1,1,[0x626368,0x636670,0x555962,0x60636a][j]);
      rod(...a,...b,.092,0x36586a);rod(...a,...ridge,.071,0x50545a);
      for(let k=1;k<20;k++){
        const p=k/20,u=a.map((v,l)=>v+(ridge[l]-v)*p),v=b.map((n,l)=>n+(ridge[l]-n)*p);
        rod(...u,...v,.016,0x494d53);
      }
    }
    m.profile([[L/2-1.49,3.13],[L/2,3.991],[L/2+1.49,3.13]],-13.36,2.46,0x387767);
  }
  at(line(r[7],seam),base);
  for(let j=0;j<42;j++)box((j+.5)*.87,12.66,.019,.849,14.41,.104,0x959591);
  for(const y of [10.51,13.67,16.83,19.88])box(18.39,y,.091,36.83,.144,.27,0xd3d1c9);
  matrix.identity();slab(wing,base+H,H+4.589,0x915643);
  slab(wing,base+H+.018,.048,lead);
  for(let i=4;i<23;i++){
    if(i>=7&&i<=15)continue;
    const side=line(r[i+1],r[i]),w=side.len;
    if(w<2.85)continue;
    at(side,base);
    if(i===18){
      laboratory(d,0,w,H,4,false,3.688);
      wall(w/2,1.223,.113,w,4.687,.092,0xf0d9ad);
      for(let j=0;j<6;j++)face(2.19+j*3.18,1.606,.196,2.715,1.294,art.casement[j]);
    }else{
      if(i===4)northCourt(d,w,H,base);
      else laboratory(d,0,w,H,5,i<8,.018,i===17||i===16?0xebd49e:0xac6049);
      if(i===17)wall(w/2,1.857,.163,w,3.75,.175,0xf6deb8);
    }
    if(i===4||i===18){
      box(w/2,H+1.314,-3.14,w*.673,2.594,4.532,0xa5a69f);
      for(let j=0;j<7;j++)box(w/2,H+.291+j*.348,-.867,w*.669,.118,.131,0x656e70);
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
