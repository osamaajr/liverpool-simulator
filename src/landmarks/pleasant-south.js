import {pleasantSite} from './pleasant-site.js';
import {exterior,line} from './exterior.js';
import {surface} from '../garden.js';
import {surfaces} from './surfaces.js';
import {toPts} from '../geom.js';

// OSM building parts within w1509755888. The lower north annex and
// rounded corner must not inherit the tall Mount Pleasant parapet.
const parts={
  42731751:[-57.13,330.26,-56.84,326.1,-59.4,325.93,-59.8,330.74,-74.69,329.34,
    -76.62,326.05,-80.57,319.72,-82.42,316.73,-81.43,305.14,-71.24,293.36,
    -56.95,294.57,-56.77,291.88,-59.91,291.58,-58.99,280.35,-47.52,281.33,
    -46.87,281.4,-47.17,284.71,-49.89,315.74,-50.95,315.69,-51.12,318.18,
    -50.11,318.24,-50.33,320.81,-50.66,325.04,-51.18,330.72],
  264339715:[4.02,320.92,3.1,331.64,-46.34,327.5,-46.17,325.5,-45.8,321.1,
    -45.43,316.76,-42.89,316.98,-42.81,315.97,-35.36,316.6,-35.44,317.59,
    -30.76,317.98,-30.67,317.0,-23.06,317.65,-23.14,318.57,-18.5,318.97,
    -18.43,318.02,-10.52,318.7,-10.61,319.67,-6.14,320.05,-6.06,319.11,
    1.52,319.75,1.44,320.7],
  264339734:[-46.17,325.5,-50.66,325.04,-50.33,320.81,-45.8,321.1],
  1509755887:[-3.88,304.28,3.99,304.99,3.05,315.35,-0.03,315.07,-5.46,314.59,
    -4.54,304.22],
  1509755889:[-51.1,270.98,-46.75,271.17,-47.52,281.33,-58.99,280.35],
  1509755890:[-47.17,284.71,-40.58,285.26,-40.01,285.31,-41.92,308.39,-40.95,308.44,
    -39.46,310.19,-39.5,311.2,-18.76,312.86,-18.51,309.46,-9.06,301.41,
    -6.5,301.65,-6.61,304.05,-4.54,304.22,-5.46,314.59,-0.03,315.07,
    -0.2,317.09,4.18,317.56,4.02,320.92,1.44,320.7,1.52,319.75,
    -6.06,319.11,-6.14,320.05,-10.61,319.67,-10.52,318.7,-18.43,318.02,
    -18.5,318.97,-23.14,318.57,-23.06,317.65,-30.67,317.0,-30.76,317.98,
    -35.44,317.59,-35.36,316.6,-42.81,315.97,-42.89,316.98,-45.43,316.76,
    -45.8,321.1,-50.33,320.81,-50.11,318.24,-51.12,318.18,-50.95,315.69,
    -49.89,315.74],
  1509755891:[-76.62,326.05,-77.85,326.15,-79.04,325.86,-80.09,325.23,-80.89,324.3,
    -81.37,323.17,-81.48,321.97,-81.2,320.78,-80.57,319.72],
};
const black=0x283239,white=0xe8e6db,buff=0xcebaa0,silver=0xa1aaaa,navy=0x1e3355;
const pi=Math.PI;

export function pleasantSouth(T,buildings,data){
  const mat=surfaces(T),ctx=mat.canvas(1024,256);
  const names=['126 Mount Pleasant','128 Mount Pleasant','Liverpool Student Homes','Oxford Street','Telephone'];
  ctx.fillStyle='#fff';ctx.font='bold 44px Arial';ctx.textBaseline='middle';ctx.textAlign='center';
  names.forEach((s,i)=>ctx.fillText(s,256+i%2*512,32+Math.floor(i/2)*64,484));
  const decals=new T.MeshLambertMaterial({map:mat.texture(ctx),vertexColors:true,alphaTest:.45});
  const m=exterior(T,buildings,{...mat,decals});
  const {matrix,root,box,orient,slab,post,local,obstacle,face,finish,glass,solid,overhang}=m;
  function sign(i,x,y,z,w,h,c=navy){
    box(x,y,z,w,h,.072,c);
    face(x,y,z+.041,w*.94,Math.min(h*.86,w*.142),[i%2*.5,.75-Math.floor(i/2)*.25,.5,.25]);
  }
  // Continue the flags from the footway into the entrance recesses.
  const flags=surface(false);
  flags.vertexColors=flags.userData.uv=true;
  function pave(points,y=.039){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    solid(new T.ShapeGeometry(shape).rotateX(-pi/2),0,y,0,1,1,1,0xedeae3,flags);
  }
  pave([[-56.26,274.32],[-66.51,286.98],[-85.61,308.17],[-89.61,319.3],[-91.47,332.5],
    [-63,334.4],[-53,335.2],[9,340.9],[9,326],[-47,324],[-76,322],[-76,303],[-52,289]]);
  pave([[-103.41,301.44],[-102.72,311.4],[-103.91,328.86],[-152.19,324.97],
    [-143.67,300.97],[-134.84,307.21],[-116.25,300.81]],.035);
  // Heights are visual estimates. Use a separate roof for each setback.
  function shell(r,h,c,decorate){
    matrix.identity();
    slab(r,h-.18,h,c);
    slab(r,h,.19,0x636566);
    r.forEach((a,i)=>{
      const side=line(r[(i+1)%r.length],a),w=side.len;
      orient(side);
      box(w/2,h/2-.06,0,w+.009,h+.12,.13,c,mat.brick);
      box(w/2,h+.06,0,w+.105,.135,.25,0x9b998f);
      if(w>1)decorate(w,i);
    });
  }
  const half=new T.CircleGeometry(1,16,0,pi);
  function windowBay(x,y,w,h,arch=false,trim=white){
    box(x,y,.085,w+.18,h+.19,.107,black);
    glass(x,y,.147,w,h,0xa8c7d8);
    for(const s of [-1,1])box(x+s*w/2,y,.156,.078,h+.08,.112,trim);
    box(x,y,.161,.061,h,.073,trim);
    box(x,y+h*.144,.163,w,.07,.069,trim);
    box(x,y-h/2-.09,.158,w+.39,.124,.338,buff);
    if(arch){
      const spring=y+h/2;
      solid(half,x,spring,.16,w/2,w/2,1,0x536471);
      for(let i=0;i<11;i++){
        const a=pi*(i+.5)/11,r=w/2+.142;
        m.piece(x+r*Math.cos(a),spring+r*Math.sin(a),.184,.302,.273*r,.159,buff,a);
      }
      box(x,spring,.19,w,.087,.085,trim);
    }
  }
  shell(toPts(parts[42731751]),17.62,0xc67555,(w,i)=>{
    if(i===12||i===13||i===16){
      box(w/2,8.81,.09,w,17.62,.1,0x855858,mat.brick);
      for(let j=0;j<5;j++)for(let k=0;k<Math.floor(w/3);k++)
        windowBay((k+.5)*w/Math.floor(w/3),2.21+3.33*j,1.13,1.68,false,black);
      return;
    }
    if(w<3.8||i===5)return;
    const portal=i===8,n=portal?5:Math.max(1,Math.round(w/3.32)),d=w/n;
    box(w/2,2.3,.08,w,4.61,.199,buff);
    for(let k=0;k<10;k++)box(w/2,.22+k*.44,.182,w,.018,.014,0x94897b);
    for(const [y,t] of [[.36,.65],[4.63,.33],[8.48,.21],[16.57,.33],[16.95,.26]]){
      box(w/2,y,.136,w+.17,t,.434,buff);
      overhang(w/2,y-t/2,.194,w,.43);
    }
    for(let j=0;j<n;j++){
      const x=(j+.5)*d;
      if(portal&&j===2){
        box(x,2.07,.195,2.29,4.14,.21,0x705644);
        box(x,1.96,.316,1.93,3.92,.09,0x342b2c);
        for(let k=0;k<3;k++)box(x,.075+.15*k,.81-k*.133,2.37,.15,1.12-.266*k,buff);
        obstacle(x,.81,2.37,1.12,.45);
        sign(0,x,3.57,.391,1.95,.325,black);
      }else local(x,.109,0,()=>windowBay(0,2.05,Math.min(d*.62,1.79),2.026,true));
      for(const y of [6.54,10.47,14.34])windowBay(x,y,Math.min(d*.57,1.73),y===14.34?1.82:2.19);
      if(j===0||j===n-1||portal){
        const u=x+(j===0?-.45:.45)*d;
        box(u,12.49,.12,.59,7.77,.398,buff);
        for(const y of [8.81,16.19])box(u,y,.215,.82,.28,.49,buff);
      }
    }
    if(portal){
      for(const s of [-1,1])for(const u of [1.63,4.55]){
        const x=w/2+s*u;
        post(x,2.37,.454,.229,4.14,buff);
        post(x,.466,.454,.327,.923,buff);
        post(x,4.328,.454,.334,.278,buff);
      }
      box(w/2,4.67,.451,10.21,.49,.932,buff);
    }
    if(i===7||i===3){
      m.profile([[w*.14,16.98],[w*.86,16.98],[w/2,19.01]],.098,.22,buff);
      m.profile([[w*.21,17.22],[w*.79,17.22],[w/2,18.69]],.32,.023,0x914e3d);
    }
  });
  // Rounded former bank return overlooking Oxford Street.
  shell(toPts(parts[1509755891]),8.57,buff,(w,i)=>{
    if(i===8)return;
    box(w/2,4.53,.113,w+.041,.29,.295,buff);
    if(i%2===1)for(const y of [2.18,6.45])windowBay(w/2,y,1.14,2.08,y<3);
  });
  shell(toPts(parts[1509755889]),3.74,0x93655c,(w,i)=>{
    if(i!==3)return;
    for(let k=0;k<7;k++)windowBay(w*(k+.5)/7,1.305,w/7-.155,2.403,false,black);
    sign(1,w/2,3.01,.184,4.71,.571,0x654d46);
  });
  finish('Mount Pleasant · 126 and 128');
  // Georgian terraces and the five-storey blocks in the court behind.
  function bays(w,n,floors,h,old=false){
    const d=w/n;
    for(let j=0;j<n;j++){
      const x=(j+.5)*d;
      for(let level=0;level<floors;level++){
        const y=h*(level+.53)/floors;
        if(old&&!level&&j%2===0){
          box(x,1.349,.171,1.471,2.698,.284,black);
          solid(half,x,2.69,.226,.74,.74,1,0x425467);
          for(const s of [-1,1])post(x+s*.818,1.36,.259,.087,2.73,white);
          box(x,2.73,.29,1.88,.103,.269,white);
          if(j===2)sign(2,x,3.11,.35,2.96,.346);
        }else{
          windowBay(x,y,Math.min(1.22,d*.51),1.688,false,old?white:0x7a604f);
          if(old)box(x,y+.92,.151,1.59,.19,.18,white);
        }
      }
      if(old&&j%2===1)box(x,h+.657,-1.82,.812,1.301,1.323,0x974f3b,mat.brick);
    }
  }
  for(const [id,h] of [[264339715,13.98],[264339734,13.45],[1509755887,10.34],[1509755890,3.69]]){
    shell(toPts(parts[id]),h,0xaa5e45,(w,i)=>{
      if(w>5.8)bays(w,Math.round(w/2.95),Math.round(h/3.47),h,id===264339715&&i===1);
    });
  }
  for(const id of ['w1509755885','w1509755886']){
    const block=data.buildings.find(b=>b.id===id);
    shell(toPts(block.rings[0]),16.64,0xa77760,(w,i)=>{
      if(w<3.6)return;
      bays(w,Math.max(1,Math.round(w/3.08)),5,16.64);
      box(w/2,.265,.069,w,.52,.169,0x655c53);
    });
  }
  finish('Oxford Street · student homes and Mulberry Court');
  pleasantSite(T,m,mat);

  matrix.identity();
  local(-33.38,336.53,-.094,()=>{
    for(const s of [-1,1]){
      for(const z of [-.748,.748]){
        post(s*2.102,1.231,z,.049,2.46,black);
        obstacle(s*2.102,z,.106,.106,2.46);
      }
      local(s*2.102,0,s*pi/2,()=>glass(0,1.227,0,1.464,2.282));
      obstacle(s*2.102,0,.089,1.474,2.374);
    }
    glass(0,1.271,-.746,4.155,2.274);
    obstacle(0,-.748,4.2,.094,2.39);
    box(0,2.45,0,4.5,.14,1.828,0xf7c130);
    box(0,2.358,0,4.25,.061,1.651,black);
    sign(3,0,2.421,.927,1.6,.227,black);
    for(const x of [-1,1])box(x,.244,-.381,.13,.488,.341,black);
    box(0,.491,-.381,2.748,.094,.474,0xe3ac32);
    obstacle(0,-.38,2.756,.477,.536);
    m.sit(0,.538,-.381,2.71,pi);
  });
  local(-15.46,338.88,-.094,()=>{
    box(0,1.106,-.368,.918,2.211,.097,silver);
    for(const s of [-1,1])local(s*.436,0,s*pi/2,()=>{
      glass(0,1.18,0,.804,1.984);
      for(const z of [-.386,.386])box(z,1.11,0,.061,2.22,.074,silver);
    });
    box(0,2.254,0,1.008,.189,.94,silver);
    box(0,1.239,-.189,.407,.677,.234,black);
    sign(4,0,2.241,.472,.967,.182);
    obstacle(0,0,.93,.857,2.33);
  });
  finish('Oxford Street · bus shelter and phone kiosk',137);
  return root;
}
