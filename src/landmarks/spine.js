import {line} from './exterior.js';
import {spineSkin} from './paddington-art.js';

const ink=0x20282e,steel=0x697781,white=0xfffdfa;
const lobby=9.45,transom=5.22;

export function spineTower(T,m,{art},spine,cap,entrance,around){
  const {orient,slab,solid,finish,box,glass,face,label}=m;
  const world=line([0,0],[1,0]),sheet=new T.PlaneGeometry(),skin=spineSkin(T);
  const tile=(x,y,w,h)=>[x/2560,1-(y+h)/1344,w/2560,h/1344];
  const panel=(x,y,z,w,h,uv,tint=0xffffff)=>solid(sheet,x,y,z,w,h,1,tint,skin,uv);
  const logo=tile(2,1124,568,216),shield=tile(584,1124,209,216);
  const top=cap-3.08,floor=(top-lobby)/12,roof=top+.32;
  orient(world);slab(spine,roof,.38,0x586067);slab(spine,lobby,.35,0x836e54);
  // The two revolving doors straddle the column on the 15th grid line.
  // Counted from the south-west corner in the exterior photo in ATJ 149.
  function revolving(u,pitch){
    const radius=pitch-.08;
    m.post(u,2.94,0,radius+.035,.195,0x374046);
    m.post(u,2.826,0,radius,.043,0xc3c8c6);
    m.post(u,.073,0,radius+.045,.08,steel);
    m.post(u,1.45,0,.059,2.75,steel);
    for(let j=0;j<4;j++)m.local(u,0,(j+.22)*Math.PI/2,()=>{
      glass(radius/2,1.46,0,radius,2.71,0x809b9e);
      box(radius/2,1.04,0,radius,.049,.05,steel);
      box(radius,1.46,0,.037,2.74,.037,steel);
    });
    for(let j=0;j<24;j++){
      if(Math.abs(j%12-5.5)>3.5)continue;
      const a=(j+.5)*Math.PI/12;
      m.local(u+radius*Math.sin(a),radius*Math.cos(a),a,()=>{
        glass(0,1.46,0,.264*radius,2.71,0x78999b);
        if(j%4===0||j%12===2)box(-radius*.131,1.46,0,.041,2.73,.05,steel);
        for(const y of [.97,1.46])for(let k=-1;k<=1;k++)box(k*.113,y,.023,.037,.079,.013,white);
      });
    }
    m.obstacle(u,radius/2,2*radius,radius,3.05);
    m.contact(u,.074,.06,pitch*2.12,radius*1.2);
  }

  // A tapering timber spiral, the reception desk, planting and the café
  // sit in a continuous room visible from the square and both corners.
  function reception(w,pitch){
    const depth=7.7;
    box(w/2,-.008,-depth/2,w,.14,depth,0xa8a599);
    box(w/2,lobby/2,-depth-.13,w,lobby,.24,0x34393a);
    panel(w/2,lobby/2,-depth,w,lobby,tile(1,867,1536,249));
    box(w/2,transom-.18,-depth+.12,w,.36,.41,0x564736);
    for(let j=0;j<3;j++){
      const x=(j+.5)*w/3;
      box(x,8.99,-3.9,w/3-.24,.16,7.58,0xc19b74);
      for(let k=0;k<5;k++)box(x+(k-2)*2.6,8.87,-3.9,.09,.08,6.5,0xffefd0);
    }
    for(const i of [4,10,15,21,26]){
      const x=i*pitch;
      box(x,4.56,-1.61,.64,9.12,.65,0xb8b6ad);
      box(x,8.7,-4.62,.72,.53,6.41,0xc8c6ba);
    }
    box(5*pitch,transom-.24,-3.85,10*pitch,.47,7.5,0x9b958a);
    for(let i=0;i<6;i++){
      const x=(i+1)*2.21;
      box(x,4.71,-3.48,.095,.1,6.47,0xfff6d7);
      box(x,.88,-2.45,1.41,.094,.8,0xb58854);
      box(x,.474,-2.45,.09,.81,.09,ink);
      for(const s of [-1,1]){
        box(x+s*.83,.5,-2.45,.48,.095,.48,0x927154);
        box(x+s*1.05,.74,-2.45,.063,.52,.48,0x544134);
      }
    }
    const desk=19*pitch;
    box(desk,.62,-5.64,7.08,1.13,1.1,0xbab8ab);
    box(desk,1.19,-5.64,7.18,.067,1.18,0xe7e4d6);
    box(desk,.135,-5.64,7.05,.15,1.175,0x42392e);
    panel(desk,2.95,-depth+.04,2.65,1,logo);
    for(const s of [-1,1]){
      box(desk+s*4.75,1.26,-5.16,.82,2.4,.23,ink);
      box(desk+s*4.75,1.38,-5,.72,1.79,.1,0x86b6af);
      box(desk+s*1.78,1.4,-5.99,.64,.4,.079,ink);
    }
    const stair=12.7*pitch;
    for(let j=0;j<37;j++){
      const a=j*.136-2.9,y=.13+j*(transom-.12)/36;
      m.local(stair,-4.14,a,()=>{
        box(0,y-.095,2.1,.502,.187,2.61,0x845133);
        box(0,y+.436,3.32,.479,1.28,.139,0xba8352);
        box(-.183,y+.439,3.4,.065,1.28,.054,0x754526);
        box(0,y+1.09,3.33,.47,.074,.19,0xe1b985);
      });
    }
    // Plant silhouettes in the window bays on the east of reception.
    for(const [x,z] of [[15,-2],[23.9,-3.4],[35.6,-3.1],[39,-4.3],[40.6,-1.35]]){
      m.post(x,.49,z,.71,.9,0x605c53);
      for(let j=0;j<8;j++)m.local(x,z,j*2.4,()=>{
        const h=1.12+.87*Math.sin(2.66*j)**2;
        m.piece(.35,.87+h/2,0,.28,h,.19,[0x4f7334,0x324f30,0x637e3b][j%3],-.35-j*.054);
      });
    }
  }
  function stairwell(w,q){
    const x=w/2,r=3*q,run=r-.98;
    box(x,cap/2,.12,2*r,cap,.24,0x586364);
    box(x,cap/2,.292,.77,cap,.18,0x24313a);
    for(const side of [-1,1]){
      box(x+side*r,cap/2,.69,.69,cap,1.67,0x474b4d);
      box(x+side*r,cap/2,1.53,.65,cap,.07,0x767e82);
    }
    const levels=[0,transom,...Array.from({length:13},(_,j)=>lobby+j*floor)];
    for(let j=1;j<levels.length;j++){
      const y=levels[j-1],rise=(levels[j]-y)/2;
      for(const side of [-1,1]){
        const mid=y+rise/2,z=side===1?1.02:.85;
        for(const k of [0,1]){
          const centre=x+side*run/2;
          const angle=(1-2*k)*side*Math.atan2(rise,run);
          m.piece(centre,mid+k*rise,z,Math.hypot(run,rise),.63,.61,0x303d47,angle);
          m.piece(centre,mid+k*rise+.8,z,Math.hypot(run,rise),.065,.084,0xc0c5bf,angle);
        }
        box(x+side*(run+.39),y+rise,z,.87,.59,.7,0x394651);
      }
      box(x,y,.92,1.07,.5,.74,0x283741);
      box(x,levels[j],1.496,2*r,.075,.108,ink);
    }
    for(let j=-3;j<=3;j++)box(x+q*j,cap/2,1.55,.078,cap,.124,ink);
    glass(x,cap/2,1.46,2*r,cap,0x7b9aae);
    box(x,cap-.07,.8,2*r+.73,.19,1.66,ink);
    box(x,.16,.82,2*r+.7,.32,1.64,steel);
    m.obstacle(x,.8,2*r+.7,1.6,cap);
  }

  around(spine,(w,i)=>{
    const n=i%2?18:28,q=w/n;
    const band=(y,h,d,col)=>box(w/2,y,0,w+.06,h,d,col);
    // Full-height glazed offices above the clear lobby, with the narrow
    // stair tower between the two wings on the Novotel side.
    const upper=(a,b,start)=>{
      const u=(a+b)*q/2,span=(b-a)*q;
      box(u,(top+lobby)/2,-.21,span,top-lobby,.38,ink);
      panel(u,(top+lobby)/2,.012,span,top-lobby,tile(start*32,.5,(b-a)*32,863));
      for(let j=a;j<=b;j++)box(j*q,(top+lobby)/2,.059,j===0||j===n?.136:.052,top-lobby,.086,ink);
      for(let j=1;j<12;j++)box(u,lobby+floor*j,.046,span,.06,.082,ink);
    };
    if(i===0){upper(0,11,72);upper(17,n,-3);stairwell(w,q)}
    else upper(0,n,[0,54,26,8][i]);
    // Recessed dark ribbed plant screen and projecting coping.
    band(lobby,.39,.35,ink);band(top,.33,.44,ink);
    box(w/2,(cap+top)/2,-.4,w-.56,cap-top,.3,0x282e34);
    for(let j=0;j<28;j++)box(w/2,top+.15+j*.103,-.228,w-.59,.029,.04,0x44505a);
    box(w/2,cap-.052,-.21,w,.16,.86,0x151f26);
    if(i!==0){
      const x=w-5.05;
      panel(x,cap-1.54,-.15,6.33,2.39,logo);
      if(i!==2){
        panel(3.25,cap-1.54,-.145,1.84,1.94,shield);
        label('Royal College',7.38,cap-1.08,-.143,6.13,1.07,white,false);
        label('of Physicians',7.38,cap-1.97,-.143,6.13,1.07,white,false);
      }
    }
    if(i===2)reception(w,q);
    for(let j=0;j<n;j++){
      const u=(j+.5)*q;
      if(i===0&&j>=11&&j<17)continue;
      const grille=(i===3&&j<4)||(i===0&&(j<7||j>=21))||(i===1&&j>=15);
      const room=i===2||(i===3&&j>=13)||(i===1&&j<5);
      const drum=i===2&&(j===12||j===13||j===16||j===17);
      const door=i===2&&(j===7||j===18);
      if(!room)box(u,lobby/2,-.15,q,lobby,.24,ink);
      if(grille){
        for(let k=0;k<5;k++)face(u,(k+.5)*lobby/5,.058,q,lobby/5-.008,art.fins,0x76848b);
        for(let k=0;k<4;k++)box(u+q*(k/4-.5),lobby/2,.122,.055,lobby,.192,ink);
      }else if(room){
        const h=drum||door?3.06:0;
        glass(u,(h+lobby)/2,.014,q,lobby-h,0x9ab2bf);
        if(door){
          glass(u,1.55,.07,q,2.96);
          box(u,3.04,.1,q,.16,.24,ink);
          box(u+.43,1.27,.19,.04,1.37,.082,steel);
          for(const y of [.66,1.87])box(u+.43,y,.126,.045,.053,.174,steel);
        }
        if(drum)box(u,3.055,.02,q,.115,.21,ink);
        if(!drum&&i===2&&j>=8&&j<=21){
          for(const y of [.98,1.46])for(let k=0;k<12;k++)
            panel(u+((k+.5)/12-.5)*q,y,.106,.041,.084,tile(288,1141,1,1),0xffffff);
        }
      }else panel(u,lobby/2,.018,q,lobby,tile(j*45+1,867,44,249));
      const lower=i===2&&(j===13||j===17)?3.06:0;
      box(j*q,(lobby+lower)/2,.064,j===0?.16:.08,lobby-lower,.16,ink);
    }
    for(const y of [.121,transom])band(y,.118,.24,ink);
    if(i===0||i===1){
      const x=i===0?4.6:w-2.5;
      box(x,1.68,.24,2.95,3.36,.17,ink);
      for(const side of [-1,1]){
        box(x+side*.695,1.65,.346,1.35,3.12,.084,0x414c51);
        box(x+side*.136,1.23,.439,.046,.64,.079,steel);
      }
      box(x,3.48,.303,1.19,.095,.264,white);
    }
    if(i===2)for(const j of [13,17])revolving(j*q,q);
    if(i===3){
      // The Base café is behind the glass at the Grove Street corner.
      const u=15.5*q;
      label('The Base',u,3.62,.136,3.45,.82,white,false);
      for(const x of [u-.91,u+.91])box(x,1.55,.095,.061,3.1,.14,ink);
      box(u,3.08,.095,1.87,.11,.14,ink);
      for(const s of [-1,1])box(u+.14*s,1.35,.19,.045,1.08,.068,steel);
    }
  });
  // Roof plant arrangement traced from the aerial. The plant room sits
  // against the stair core, with two fan banks and a lower southern duct run.
  orient(line(spine[3],spine[2]));
  const metal=0xb2b9b9;
  box(21.55,roof+1.221,-19.55,16.87,2.442,13.17,steel);
  box(21.55,roof+2.48,-19.55,17.07,.18,13.36,0xd3cbb9);
  box(22.05,roof+2.72,-20.66,1.36,.29,3.49,metal);
  for(const x of [13.18,29.94])box(x,roof+2.68,-19.55,.224,.26,13.26,ink);
  for(const x of [9.78,35.68]){
    box(x,roof+1.14,-19.94,2.86,2.28,10.78,steel);
    for(let j=0;j<5;j++){
      const z=-24.12+j*2.08;
      m.post(x,roof+2.31,z,.94,.072,ink);
      m.post(x,roof+2.38,z,.19,.106,metal);
      for(let k=0;k<3;k++)m.local(x,z,k*Math.PI/3,()=>box(0,roof+2.36,0,1.82,.034,.056,steel));
    }
  }
  for(const x of [5.88,32.21]){
    box(x,roof+1.01,-19.92,3.11,2.02,9.8,metal);
    for(let j=0;j<10;j++)box(x,roof+2.04,-24.44+j,3.208,.064,.058,steel);
    box(x,roof+.86,-12.91,1.98,1.72,4.34,0xbfc9ca);
  }
  for(const z of [-10,-5.26]){
    box(21.8,roof+.71,z,32,1.42,1.65,metal);
    for(const x of [6.96,16.32,26.06,35.61]){
      box(x,roof+1.13,z,4.93,2.26,3.16,0xcbd1d1);
      for(let j=-2;j<=2;j++)box(x+j*.95,roof+2.28,z,.052,.057,3.16,0x9ea9ac);
    }
  }
  finish('The Spine · fourteen floors, glass stair and café');
}
