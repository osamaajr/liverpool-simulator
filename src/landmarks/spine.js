import {line} from './exterior.js';

const ink=0x20282e,steel=0x697781,white=0xfffdfa;
const lobby=9.45,transom=5.22,officeFloors=12;

// The square slopes below the building datum. Keep the doors on the
// paving, taking up the difference in the clear glass over their heads.
export function fitSpine(geometry,heightAt){
  const p=geometry.attributes.position,datum=.68;
  for(let i=0;i<p.count;i++){
    const y=p.getY(i),weight=Math.min(1,Math.max(0,(transom-y)/(transom-3.1)));
    const ground=weight?heightAt(p.getX(i),p.getZ(i)):datum;
    p.setY(i,y+datum+weight*(ground-datum));
  }
}

export function spineTower(T,m,materials,spine,cap,entrance,around){
  const {orient,slab,solid,finish,box,glass}=m;
  const world=line([0,0],[1,0]),sheet=new T.PlaneGeometry(),skin=materials.spine;
  const tile=(x,y,w,h)=>[x/2752,1-(y+h)/1344,w/2752,h/1344];
  const panel=(x,y,z,w,h,uv,tint=0xffffff)=>solid(sheet,x,y,z,w,h,1,tint,skin,uv);
  const logo=tile(2,1124,568,216),rcp=tile(584,1124,800,216),fins=tile(1410,1125,540,213);
  const top=cap-3.08,floor=(top-lobby)/officeFloors,roof=top+.32;
  orient(world);slab(spine,roof,.38,0x586067);slab(spine,lobby,.35,0x836e54);
  // The two revolving doors straddle the column on the 15th grid line.
  // Counted from the south-west corner in the exterior photo in ATJ 149.
  function revolving(u,pitch){
    const radius=pitch-.08;
    m.post(u,2.94,0,radius+.035,.195,0x374046);
    m.post(u,2.826,0,radius,.043,0xc3c8c6);
    m.post(u,.013,0,radius+.045,.086,steel);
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
        for(const y of [.97,1.46])for(let k=-1;k<=1;k++)solid(sheet,k*.113,y,.023,.037,.079,1,white);
      });
    }
    m.obstacle(u,radius/2,2*radius,radius,3.05);
  }

  // Smooth curved oak fascia and contrasting vertical battens around
  // the stair. Each tread remains horizontal behind the balustrade.
  function helix(x){
    const sides=[],idx=[],count=37,da=.136;
    for(let j=0;j<=count;j++){
      const a=(j-.5)*da-2.9,y=.13+(j-.5)*(transom-.12)/(count-1);
      for(const [radius,dy] of [[3.4,-.27],[3.4,1.09],[3.24,1.09],[3.24,-.27]]){
        sides.push(radius*Math.sin(a),y+dy,radius*Math.cos(a));
      }
      if(!j)continue;
      for(let k=0;k<4;k++){
        const p=(j-1)*4+k,q=(j-1)*4+(k+1)%4;
        idx.push(p,p+4,q+4,p,q+4,q);
      }
      m.local(x,-4.14,a+da/2,()=>box(0,y-.024,2.1,.502,.187,2.61,0x845133));
      for(const d of [0,.5])m.local(x,-4.14,a+d*da,()=>{
        box(0,y+.411+d*.142,3.397,.052,1.33,.025,0x80502c);
      });
    }
    const wall=new T.BufferGeometry();
    wall.setAttribute('position',new T.Float32BufferAttribute(sides,3));
    wall.setIndex(idx);wall.computeVertexNormals();
    solid(wall,x,0,-4.14,1,1,1,0xd39a5b);
    box(x+2.75,transom-.174,-6.5,5.58,.33,2.26,0x92643f);
  }

  // A timber spiral, the reception desk, planting and the café
  // sit in a continuous room visible from the square and both corners.
  function reception(w,pitch){
    const depth=7.7;
    for(let j=0;j<7;j++)box((j+.5)*w/7,-.025,-depth/2,w/7,.14,depth,0xa8a599);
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
    helix(12.7*pitch);
    // Plant silhouettes in the window bays on the east of reception.
    const leaf=new T.SphereGeometry(.5,5,3);
    const forward=new T.Vector3(0,0,1),tilt=new T.Quaternion();
    for(const [x,z] of [[15,-2],[23.9,-3.4],[35.6,-3.1],[39,-4.3],[40.6,-1.35]]){
      m.post(x,.49,z,.71,.9,0x605c53);
      for(let j=0;j<12;j++)m.local(x,z,j*2.4,()=>{
        const h=1.12+.94*Math.sin(2.66*j)**2,angle=.15+j*.083;
        solid(leaf,Math.sin(angle)*h/2,.8+Math.cos(angle)*h/2,0,.386,h,.22,
          [0x68973b,0x41672f,0x73973a][j%3],materials.paint,null,tilt.setFromAxisAngle(forward,-angle));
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
    const levels=[0,transom,...Array.from({length:officeFloors+1},(_,j)=>lobby+j*floor)];
    glass(x,(top+cap)/2,1.46,2*r,cap-top,0x7b9aae);
    for(let j=1;j<levels.length;j++){
      const y=levels[j-1],rise=(levels[j]-y)/2;
      glass(x,y+rise,1.46,2*r,2*rise,0x7b9aae);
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
      // The printed panels are opaque. A second wall behind them leaked
      // narrow dark lines through the corners at shallow viewing angles.
      // markRooms assigns one light per rectangle. Split the continuous
      // print at mullions and slab edges, keeping the UVs of the full sheet.
      const rooms=Math.round((b-a)/3),rowHeight=863/officeFloors;
      for(let k=0;k<rooms;k++){
        const left=Math.round(k*(b-a)/rooms),right=Math.round((k+1)*(b-a)/rooms);
        const x=(a+(left+right)/2)*q,width=(right-left)*q;
        for(let row=0;row<officeFloors;row++){
          const uv=tile((start+left)*32,.5+row*rowHeight,(right-left)*32,rowHeight);
          panel(x,top-(row+.5)*floor,.012,width,floor,uv);
        }
      }
      for(let j=a;j<=b;j++)box(j*q,(top+lobby)/2,.059,j===0||j===n?.136:.052,top-lobby,.086,ink);
      for(let j=1;j<officeFloors;j++)box(u,lobby+floor*j,.046,span,.06,.082,ink);
    };
    if(i===0){upper(0,11,75);upper(17,n,0);stairwell(w,q)}
    else upper(0,n,[0,57,29,11][i]);
    // Recessed dark ribbed plant screen and projecting coping.
    band(lobby,.39,.35,ink);band(top,.33,.44,ink);
    box(w/2,(cap+top)/2,-.4,w-.56,cap-top,.3,0x282e34);
    panel(w/2,(cap+top)/2,-.223,w-.59,cap-top,fins,0x999fa6);
    box(w/2,cap-.052,-.21,w,.16,.86,0x151f26);
    if(i!==0){
      // The two signs flank the south-west corner, switching order
      // between the Grove Street elevation and the square.
      const west=i===3;
      panel(west?w-4.96:6.46,cap-1.58,-.15,5.47,2.05,logo);
      panel(west?6.8:w-6.98,cap-1.58,-.145,6.33,1.77,rcp);
    }
    if(i===2)reception(w,q);
    for(let j=0;j<n;j++){
      const u=(j+.5)*q;
      if(i===0&&j>=11&&j<17)continue;
      const grille=(i===3&&j<8)||(i===0&&(j<7||j>=21))||(i===1&&j>=15);
      const room=i===2||(i===3&&j>=13)||(i===1&&j<5);
      const drum=i===2&&(j===12||j===13||j===16||j===17);
      const door=i===2&&(j===7||j===18);
      if(!room)box(u,lobby/2,-.15,q,lobby,.24,ink);
      if(grille){
        const h=i===3?transom:lobby;
        if(i===3)panel(u,(lobby+h)/2,.018,q,lobby-h,tile(j*45+1,867,44,118));
        for(let k=0;k<2;k++)panel(u,(k+.5)*h/2,.058,q,h/2-.008,fins,0x76848b);
        for(let k=0;k<4;k++)box(u+q*(k/4-.5),h/2,.122,.055,h,.192,ink);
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
            solid(sheet,u+((k+.5)/12-.5)*q,y,.106,.041,.084,1,white);
        }
      }else panel(u,lobby/2,.018,q,lobby,tile(j*45+1,867,44,249));
      const lower=i===2&&(j===13||j===17)?3.06:0;
      box(j*q,(lobby+lower)/2,.064,j===0?.16:.08,lobby-lower,.16,ink);
    }
    band(transom,.118,.24,ink);
    for(let j=0;j<n;j++){
      if(i===2&&[7,12,13,16,17,18].includes(j))continue;
      box((j+.5)*q,.014,0,q,.18,.24,ink);
    }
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
      panel(u,3.62,.136,3.45,.82,tile(1978,1165,620,156));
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
