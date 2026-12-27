import {rng} from '../geom.js';
import {surface} from '../garden.js';
import {setts} from './myrtle-street.js';
import {section,paradeZ,paradeBays,bayPoint,islands,southDoor,approach} from './myrtle-plan.js';

// Looking west from 24 Myrtle Street. Cars stand parallel to the street,
// then at right angles to the separate, lower-speed block-paved aisle.
export function avenue(T,m,mat,api){
  const {box,post,rod,obstacle,local,solid,face,contact,finish}=m;
  const {edge,patch,run,tiles,signs,bin,racks}=api;
  const silver=0x9b9c94,dark=0x22292c,pi=Math.PI;
  const pavers=setts(T,mat,true),plane=new T.PlaneGeometry().rotateX(-pi/2);
  const lane=(x,v)=>[x,paradeZ(x)+v];
  const base=(a,b,d,D)=>[bayPoint(a,d),bayPoint(b,d),bayPoint(b,D),bayPoint(a,D)];
  // The west access turns into Bedford Street South at 59.3,632.3.
  // Keep the head of the row behind KFC, where the building steps forward.
  patch([lane(61.8,-2.9),lane(170.92,-2.48),lane(174.91,-4.16),lane(176.3,3.87),
    lane(171,2.72),lane(102.5,2.72),lane(100.28,3.27),lane(63.23,3.27),lane(61.5,4.2)],.056,pavers,0xb8bac0);
  patch([[63.53,635.34],[102.09,637.61],[102.85,650.39],[63.2,647.44]],.049,pavers,0xe2ded3);
  patch([[102.15,637.86],[171.3,641.11],[170.56,649.43],[102.93,644.44]],.05,pavers,0xe2ded3);
  for(const [a,n,v,w] of paradeBays){
    const accessible=w>3,paint=accessible?0xddbd65:0xdad7c8;
    const b=a+w*n;
    patch(base(a,b,v-2.47,v+2.47),.061,pavers,0xc7c5c1);
    for(let i=0;i<=n;i++){
      const x=a+i*w;
      for(let j=0;j<5;j++)edge(bayPoint(x,v-2.45+j),bayPoint(x,v-2.02+j),.094,paint,.063);
      if(accessible&&i<n){
        const u=x+w*.5;
        local(...bayPoint(u,v),-.058,()=>{
          solid(plane,0,.082,0,1.11,1,1.244,0xffffff,signs,tiles.access);
          for(const d of [-1,1]){
            box(d*1.23,.069,0,.053,.004,4.88,paint);
            for(let k=0;k<8;k++)edge([d*1.23,k*.57-2.36],[d*1.76,k*.57-1.92],.057,paint,.061);
          }
        });
      }
    }
    const end=v+Math.sign(v)*2.47;
    edge(bayPoint(a,end),bayPoint(b,end),.156,0xa5a297,.067);
  }
  for(const [a,b] of [[102.2,117.6],[121.05,135.54],[138.37,170.93]])
    edge(lane(a,2.798),lane(b,2.798),.165,0xb1afa5,.069);
  for(const [x,offset] of [[95.41,-3.32],[146.28,-2.23]]){
    // Roadside pay equipment and the higher rate board face the aisle.
    local(...lane(x,offset),-.058,()=>{
      box(0,.874,0,.469,1.63,.375,0x26333c);
      box(0,1.724,0,.518,.09,.429,0x424f54);
      box(0,1.333,.207,.347,.231,.056,0x14191e);
      box(0,1.352,.239,.263,.133,.013,0x9fc0b7);
      for(let j=0;j<4;j++)for(let k=0;k<3;k++)box(-.105+.05*k,1.15-.049*j,.204,.036,.029,.03,silver);
      box(.1,1.061,.21,.073,.137,.04,0x83a575);
      box(0,.826,.204,.293,.072,.06,dark);
      post(-.39,1.399,0,.036,2.71,silver);
      box(-.39,2.328,0,.653,.82,.071,dark);
      face(-.39,2.328,.043,.63,.796,tiles.ticket);
      obstacle(-.193,0,.88,.47,2.76);
    });
  }
  // Green and pale grey street cabinets form a staggered run beside the hedge.
  for(const [x,w,h] of [[142.48,1.15,1.38],[143.9,1.35,1.42],[145.24,.89,1.09],[146.47,.97,1.14]]){
    local(x,section(x)[1]+6.06,pi-.073,()=>{
      box(0,.543*h,0,w,h,.442,0xb3b7ac);
      box(0,.114,0,w+.076,.109,.515,0x76756b);
      box(0,1.046*h,0,w+.054,.052,.487,0xc5c9bd);
      for(const s of [-1,1]){
        box(.244*w*s,.56*h,.223,w*.46,h*.887,.026,0xbec1b8);
        box(.047*s,.633*h,.24,.021,.112,.028,dark);
        for(let i=0;i<5;i++)box(.244*w*s,.869*h-.033*i,.24,.29*w,.012,.015,0x676d68);
      }
      obstacle(0,0,w,.5,h+.1);
    });
  }
  racks(172.44,636.77,1,-.08);
  bin(123.63,628.19);
  for(const x of [87.33,105.2,143.26,165.38]){
    const z=section(x)[1]+4.04;
    post(x,1.331,z,.035,2.596,silver);
    local(x,z,pi-.072,()=>{
      box(0,2.392,0,.375,.514,.049,silver);
      face(0,2.392,.032,.349,.487,tiles.kerb);
      obstacle(0,0,.123,.134,2.7);
    });
  }
  finish('Myrtle Parade · herringbone drive, parking and street furniture',188);

  // A short central path from the lawn to the gold transom. The pairs
  // of backless benches have splayed end frames and face across the walk.
  const turf=surface(true);
  turf.vertexColors=turf.userData.uv=true;
  patch([[1.27,595.38],[108.94,600.51],[107.9,614.08],[68,611.37],[60.01,610.99],
    [51.13,607.84],[19,605.41],[1.68,604.24]],.019,turf,0xd8ecbc);
  patch(approach,.046,pavers,0x8b8986);
  local(...southDoor,-.07774,()=>{
    for(const d of [-1,1])for(const t of [5.66,11.44]){
      local(d*2.68,t,d*pi/2,()=>{
        for(let j=-2;j<=2;j++)box(0,.503,j*.095,3.57,.058,.087,0xa58255,mat.timber);
        for(const x of [-1.672,0,1.672]){
          box(x,.085,0,.081,.057,.657,0x998669);
          box(x,.464,0,.081,.042,.489,0xb89e72);
          for(const j of [-1,1])rod(x,.082,j*.309,x,.462,j*.212,.033,0xb6a17a);
        }
        contact(0,.054,-.39,3.74,.83);
        obstacle(0,0,3.61,.56,.54);
        m.sit(0,.534,0,3.36,0);
      });
    }
  });
  // Service covers set into the uninterrupted dark footway. The modules
  // follow the kerb through the shallow bend west of the entrance.
  for(const x of [38.84,56.1,69.04,77.44,94.5,115.6,123,148.1,161.23]){
    const [,z,n]=section(x);
    local(x,z-n-1.14,-.072,()=>{
      box(0,.048,0,1.42,.012,.73,0x454649);
      for(const u of [-.345,.345]){
        box(u,.054,0,.676,.012,.697,0x91918b);
        for(const t of [-1,1])box(u,.062,.27*t,.109,.008,.023,0x4b4b49);
      }
    });
  }
  // The open asphalt path runs beside the clipped edge of the lawn.
  // Blue construction screens seen during the tower works were temporary.
  for(const x of [109.08,112.72]){
    post(x,.61,604.73,.065,1.17,silver);
    post(x,1.079,604.73,.071,.092,0xe3e2da);
    obstacle(x,604.73,.138,.138,1.19);
  }
  finish('Eleanor Rathbone · Myrtle entrance and study benches',190);
  plantedVerge(T,m,mat,api);
}

// Leaf litter, arching grasses and mixed broadleaf plants share a batch.
// Their roots and the darker soil meet the inside of the kerb, with clear
// breaks at the crossing points and open grass in front of the lecture rooms.
function plantedVerge(T,m,mat,{patch,edge,run}){
  const r=rng(2765),bush=new T.IcosahedronGeometry(1,0);
  const pos=[],col=[],colour=new T.Color(),pi=Math.PI;
  function blade(x,z,h,reach,y,t){
    const a=r()*pi*2,s=Math.sin(a),c=Math.cos(a),w=.023+.038*r();
    const u=x+s*reach*.38,v=z+c*reach*.38;
    colour.set(t);
    const pt=(x,y,z,k)=>{pos.push(x,y,z);col.push(colour.r*k,colour.g*k,colour.b*k)};
    pt(x-w*c,y,z+w*s,.3);pt(x+w*c,y,z-w*s,.51);pt(u+w*c*.69,y+h*.86,v-w*s*.69,1);
    pt(u+w*c*.69,y+h*.86,v-w*s*.69,1);pt(u-w*c*.69,y+h*.86,v+w*s*.69,.86);pt(x-w*c,y,z+w*s,.3);
    pt(u-w*c*.69,y+h*.86,v+w*s*.69,.86);pt(u+w*c*.69,y+h*.86,v-w*s*.69,1);
    pt(x+s*reach,y+h*(.55+.69*r()),z+c*reach,1.4);
  }
  function tuft(x,z,h,y){
    for(let j=0;j<13;j++)blade(x,z,h*(.57+r()*.69),.17+r()*.244,y,
      [0x96a952,0x839853,0x6f914e,0x9a9d54,0x60743d][j%5]);
  }
  function mass(x,z,h,d,y){
    const tint=[0x86a74c,0x6e9546,0x547d3c,0x93ab57,0x798d40][Math.floor(5*r())];
    m.solid(bush,x,y+h*.41,z,d,h*.65,d*.88,tint,mat.shrub);
    for(let i=0;i<4;i++){
      const a=r()*6.28;
      m.solid(bush,x+d*.58*Math.cos(a),y+h*(.38+r()*.39),z+d*.51*Math.sin(a),
        d*.57,h*.42,d*.52,tint,mat.shrub);
    }
  }
  for(const [a,b] of islands){
    const near=x=>[x,section(x)[1]+5.81],far=x=>[x,paradeZ(x)-2.47];
    const ends=[near(a),near(b),far(b),far(a)];
    patch(ends,.077,mat.asphalt,0x9d6d42);
    for(let i=0;i<4;i++)edge(ends[i],ends[(i+1)%4],.134,0x999182,.085);
    run(near(a),near(b),L=>m.obstacle(0,1.095,L,2.24,.69));
    for(let x=a+.38;x<b-.24;x+=.29){
      const z=near(x)[1],depth=far(x)[1]-z;
      tuft(x,z+.23+r()*.24,.22+r()*.343,.08);
      tuft(x,z+depth-.46+r()*.15,.3+r()*.187,.08);
      const h=.65+.31*Math.sin(x*1.592)+.33*Math.sin(x*.735);
      for(let j=0;j<2;j++)mass(x,z+.71+r()*(depth-1.42),h*(.52+r()*.56),.347+.189*r(),.081);
    }
  }
  for(const [a,b,d] of [[52,65.12,7.36],[73.5,83.62,7.24],[112.88,134.14,9.21],[139.19,173.69,9.14]]){
    for(let x=a;x<b;x+=.38){
      const z=section(x)[1]-d;
      if(x>112){
        mass(x,z-.16-r()*.4,.35+r()*.57,.297+.27*r(),.017);
        if(x>164)for(let j=1;j<4;j++)mass(x,z-.72*j-r()*.29,.53+r()*.54,.43+r()*.18,.021);
      }
      if(x>112||x>61&&x<77)tuft(x,z-.97+r()*.369,.234+r()*.346,.024);
    }
  }
  for(const s of [-1,1])for(let i=0;i<26;i++){
    const z=599.25+r()*10.14;
    tuft(70.08-.078*(z-596.5)+s*(3.46+r()*.6),z,.469+.39*r(),.031);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
  geo.computeVertexNormals();
  const tips=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  tips.name='Myrtle Street · border grass';tips.userData.limit=75;m.root.add(tips);
  m.finish('Myrtle Street · planted islands and verge',168);
}
