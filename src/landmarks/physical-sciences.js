import {support as s,supportLevel} from './chatham-plan.js';
import {rng} from '../geom.js';

const navy=0x192957,frame=0x657187,pale=0xc1c6cb,ink=0x283341,stone=0xd6cfbd;
const brick=0x805547,pi=Math.PI;

// Use spare space on the Chatham Street sign sheet. The two university
// photos show the same lettering on the transom and the small brick plaque.
export function officeSigns({a,art,tile,rect,word},mat){
  const [u,v,w,h]=mat.art.brand;
  function crest(x,y,width){
    a.drawImage(mat.decals.map.image,u*2048,(1-v-h)*2048,w*2048,h*2048,x,y,width,width*h/w);
  }
  art.officeBoard=tile(1389,0,656,226,(W,H)=>{
    rect(0,0,W,H,'#131f4a');rect(0,0,W,64,'#c4b99c');crest(19,9,151);
    word('Student Support Office',W/2,90,39,619,'#fff8dd','@px Arial','center');
    for(const [j,str] of ['For all School of Physical Sciences students','Chemistry Maths & Physics.','Welcome! Please call in.'].entries())
      word(str,W/2,133+j*34,26,605,'#faf7ec','@px Arial','center');
  });
  for(const [i,key] of ['officeGlass','officePlaque'].entries()){
    art[key]=tile(1390+i*326,232,322,304,(W,H)=>{
      crest(14,13,142);
      a.globalCompositeOperation='source-in';rect(0,0,W,H,'#fffce6');
      a.globalCompositeOperation='destination-over';rect(0,0,W,H,i?'#142450':'#213639');
      a.globalCompositeOperation='source-over';
      for(const [j,str] of ['SCIENCE AND','ENGINEERING FACULTY TEAMS','SCHOOL OF PHYSICAL SCIENCES',
        '(CHEMISTRY, MATHEMATICAL','SCIENCES, PHYSICS)','STUDENT EXPERIENCE RECEPTION'].entries())
        word(str,W/2,[81,108,152,180,208,257][j],19,301,'#faf7ed','@px Georgia','center');
    });
  }
  art.keepClear=tile(6,1831,110,162,()=>{
    rect(0,0,110,162,'#f2f2ed');rect(5,109,100,47,'#18488b');
    a.fillStyle='#164c95';a.beginPath();a.arc(55,55,44,0,7);a.fill();
    word('!',43,56,70,35);word('Keep',29,122,21,66);word('clear',29,142,21,67);
  });
  art.schoolOffice=tile(122,1831,536,153,()=>{
    rect(0,0,536,153,'#e3decd');
    word('SCHOOL OF PHYSICAL SCIENCES',268,50,31,505,'#352d29','bold @px Arial','center');
    word('School Office',268,107,26,474,'#352d29','bold @px Arial','center');
  });
  art.officeExit=tile(136,1991,248,51,()=>{
    rect(0,0,248,51,'#fdfcf0');rect(3,3,242,45,'#275541');
    word('↑',9,24,40,36);word('Fire exit',55,14,20,179);word('Keep clear',55,36,19,174);
  });
  art.chemistry=tile(662,1831,131,210,()=>{
    rect(0,0,131,210,'#e8e5d8');crest(8,9,95);
    word('Donnan & Robert',9,54,13,113,'#1d2855');word('Robinson Building',9,70,13,113,'#1d2855');
    word('213',9,91,14,65,'#9d8969');
    rect(0,104,131,106,'#162c71');word('Chemistry',9,129,16,110);word('→',9,181,31,66);
  });
  art.blinds=Array.from({length:5},(_,j)=>tile(800+249*j,1831,244,212,()=>{
    const W=199,H=375;a.scale(244/W,212/H);
    const g=a.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#22303b');g.addColorStop(.4,'#4c6060');g.addColorStop(1,'#2d3639');
    rect(0,0,W,H,g);
    for(let i=0;i<14;i++){
      const x=i*14+1;
      if(j!==4&&!(j===1&&i>6))rect(x,5,j===0?13:9,370,i%3?'#8c9386ba':'#717c73e0');
      if(j<4)rect(x,2,1.4,370,'#27323890');
    }
    if(j===4||j===1)rect(79,26,98,6,'#ffedcfa3');
  }));
}

function rail(m,a,b,z,top){
  // Bent steel tubes with returned ends, following the pitch of the deck.
  const {rod}=m;
  const y=x=>supportLevel(s.door-x)+.026,span=b-a,r=.116;
  const tube=(x,h,X,H,rad=.023)=>rod(x,y(x)+h,z,X,y(X)+H,z,rad,navy);
  for(const h of [.225,.48,.73,top])tube(a+r,h,b-r,h);
  for(const sign of [-1,1]){
    const end=sign<0?a:b;
    tube(end,.225+r,end,top-r);
    for(const dir of [-1,1])for(let j=0;j<5;j++){
      const point=i=>[end-sign*r*(1-Math.cos(i*pi/10)),(dir<0?.225+r:top-r)+dir*r*Math.sin(i*pi/10)];
      tube(...point(j),...point(j+1));
    }
  }
  const count=Math.ceil(span/1.57);
  for(let i=0;i<=count;i++){
    const x=a+.23+(span-.46)*i/count;
    tube(x,.01,x,top,.028);
  }
  m.obstacle((a+b)/2,z,span,.068,top+Math.max(y(a),y(b)));
}

export function supportRamp(T,m,mat,art){
  const {box,face,rod,solid,local,obstacle,profile}=m;
  const start=s.door-s.foot,head=s.door-s.head,end=s.door-s.end;
  const depth=s.edge-s.wall;
  const deck=mat.canvas(256,256),r=rng(510);
  deck.fillStyle='#a69988';deck.fillRect(0,0,256,256);
  for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
    deck.fillStyle=['#c7b5a4','#c8ac99','#dbc3aa','#c7b2a3'][Math.floor(r()*4)];
    deck.fillRect(i*32+j%2*16,j*16,30.8,15);
  }
  const blocks=new T.MeshLambertMaterial({map:mat.texture(deck),vertexColors:true});
  blocks.userData.uv=true;
  local(s.wall,s.door,pi/2,()=>{
    for(const [a,b] of [[start,head],[head,end]]){
      const y=supportLevel(s.door-a),Y=supportLevel(s.door-b);
      profile([[a,-.012],[b,-.012],[b,Y+.013],[a,y+.013]],0,depth,0x6a5646);
      const g=new T.PlaneGeometry(b-a,depth).rotateX(-pi/2);
      const {position:p,uv}=g.attributes;
      for(let i=0;i<4;i++){
        const x=p.getX(i)+(a+b)/2,z=p.getZ(i)+depth/2;
        p.setXYZ(i,x,.026+(x<=(a+b)/2?y:Y),z);
        uv.setXY(i,x/1.6,z/1.6);
      }
      g.computeVertexNormals();solid(g,0,0,0,1,1,1,0xffffff,blocks);
      for(let j=0,n=Math.ceil((b-a)/.111);j<n;j++){
        const k=(j+.5)/n,x=a+k*(b-a),h=.026+y+(Y-y)*k;
        box(x,h/2-.002,depth-.046,(b-a)/n-.004,h-.004,.111,j%3?0x6b5543:0x79604e);
      }
    }
    for(const z of [depth-.089,.91]){
      rail(m,start+.09,head-.036,z,1.031);
      if(z>1)rail(m,head+.027,end-.05,z,1.031);
    }
    for(const h of [.24,.51,.78,1.031])rod(end-.05,s.rise+.026+h,.08,end-.05,s.rise+.026+h,depth-.09,.024,navy);
    for(const z of [.23,1.29,depth-.21])m.post(end-.05,.916,z,.027,1.04,navy);
    obstacle(end-.05,depth/2,.083,depth,1.45);
    box(-1.18,1.072,depth-.026,2.21,.764,.058,navy);
    face(-1.18,1.072,depth+.007,2.202,.759,art.officeBoard);
    for(const x of [-2.04,-.32])for(const y of [.738,1.414])box(x,y,depth+.016,.026,.026,.014,pale);
    box(0,.411,.113,.919,.032,.222,frame);
  });
}

// Track-facing office wing. Each concrete fin separates four window lights.
// Keep an actual shallow lobby behind the single glazed leaf.
export function physicalSciences(T,m,mat,art){
  const {local,box,face,glass,obstacle,overhang,contact}=m;
  const pitch=1.07,span=4*pitch,base=-8.375*span,n=13,width=span*n;
  const random=rng(209);
  const sign=(x,y,z,w,h,tile)=>{box(x,y,z,w,h,.038,navy);face(x,y,z+.023,w,h,tile)};
  local(s.wall,s.door,pi/2,()=>{
    const centre=base+width/2;
    box(centre,2.36,-1.88,width,4.79,.31,brick,mat.brick);
    for(const x of [base,base+width])box(x,2.39,-.893,.22,4.82,1.87,brick,mat.brick);
    box(centre,4.39,-.22,width,.955,.43,brick,mat.brick);
    box(centre,4.897,-.174,width+.04,.083,.466,0x524b48);
    box(centre,3.792,-.006,width,.305,.137,frame);
    box(centre,3.95,.043,width,.054,.144,ink);
    box(centre,3.621,.022,width,.076,.13,ink);
    overhang(centre,3.604,.112,width,.41);
    contact(centre,.032,0,width,.62);
    for(let i=0;i<=n;i++){
      const x=base+i*span;
      box(x,2.564,.327,.235,5.17,.813,stone);
      for(const y of [1.21,3.76])box(x,y,.733,.237,.02,.009,0x948e82);
      for(const y of [1.11,3.89,4.86])for(const d of [-1,1])
        box(x+d*.064,y,.74,.015,.017,.006,0x958b7c);
      obstacle(x,.348,.227,.776,5.12);
    }
    for(let i=0;i<n*4;i++){
      const x=base+(i+.5)*pitch;
      const support=i===33,office=i===50;
      box(x-pitch/2,2.45,.015,.062,2.41,.127,frame);
      box(x,3.464,.008,pitch-.05,.27,.083,ink);
      const open=i%8===3||i%11===0;
      box(x,3.469,.059,pitch-.1,.182,.06,0x627079);
      if(open){
        for(const side of [-1,1])m.rod(x+.467*side,3.565,.064,x+.467*side,3.396,.182,.018,frame);
        box(x,3.396,.181,pitch-.1,.037,.041,pale);
      }
      else box(x,3.387,.095,pitch-.1,.04,.06,pale);
      box(x,3.279,.038,pitch,.089,.133,frame);
      if(support||office){
        const y=support?.4:.029;
        box(x,y+1.1,-1.52,pitch,2.23,.089,0x707b75);
        box(x,y+1.85,-1.455,.55,.129,.058,0xe7e5d9);
        box(x-.297,y+.86,-1.44,.18,1.69,.08,0x414e54);
        for(const side of [-1,1]){
          box(x+side*.479,y+1.08,-.73,.111,2.26,1.62,frame);
          box(x+side*.413,y+1.04,.03,.056,2.08,.083,frame);
        }
        box(x,y+.009,-.71,.861,.025,1.469,0x413f42);
        glass(x,y+1.055,.034,.79,2.045,0x677c74);
        for(const h of [.081,.857,2.06])box(x,y+h,.043,.868,.126,.082,frame);
        box(x,y+2.137,.063,.855,.07,.182,ink);
        box(x+.32,y+1.194,.121,.038,.481,.058,ink);
        face(x+.271,y+1.327,.089,.122,.182,art.keepClear);
        box(x+.247,y+1.501,.087,.164,.135,.021,0xe4e2d6);
        box(x-.596,y+1.234,.148,.123,.205,.092,ink);
        box(x-.596,y+1.267,.201,.067,.027,.016,0x7fb08b);
        box(x+.743,1.202,.14,.393,.115,.103,0xeae8d6);
        if(support){
          sign(x,2.904,.005,pitch-.08,.697,art.officeGlass);
          sign(x-.98,.909,.106,.616,.591,art.officePlaque);
        }else{
          face(x,.883,.091,.421,.088,art.officeExit);
          box(x+.312,.95,.136,.149,.307,.044,pale);
          face(x,2.713,.033,pitch-.071,1.06,art.blinds[4]);
          sign(x-1.517,.842,.11,1.91,.592,art.schoolOffice);
          box(x+1.051,1.208,.61,.794,2.401,.2,navy);
          face(x+1.051,1.21,.715,.783,2.391,art.school);
          m.solid(new T.PlaneGeometry(),x+1.051,2.172,.721,.633,.165,1,0xffffff,mat.decals,mat.art.brand);
          obstacle(x+1.051,.61,.801,.219,2.41);
        }
        continue;
      }
      box(x,.635,-.149,pitch,1.33,.394,brick,mat.brick);
      box(x,1.318,.032,pitch,.073,.24,0x92959c);
      face(x,2.301,-.027,pitch-.046,1.926,art.blinds[Math.floor(random()*5)]);
      box(x,1.373,.036,pitch,.076,.157,frame);
      box(x,1.699,.043,pitch,.082,.117,frame);
      box(x,1.532,.021,pitch-.08,.241,.084,i%3?0x495868:0x62747c);
      box(x,1.632,.081,pitch-.109,.026,.048,pale);
      box(x,1.429,.086,.139,.023,.026,ink);
    }
  });
  supportRamp(T,m,mat,art);
  m.finish('Chadwick · Student Experience Reception and School Office');
}
