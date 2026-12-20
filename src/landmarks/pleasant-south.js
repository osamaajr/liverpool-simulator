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
  const names=['126 Mount Pleasant','128 Mount Pleasant','Liverpool Student Homes','Visitor parking','Cycle parking','Oxford Street','Cathedral car park','Telephone'];
  ctx.fillStyle='#fff';ctx.font='bold 44px Arial';ctx.textBaseline='middle';ctx.textAlign='center';
  names.forEach((s,i)=>ctx.fillText(s,256+i%2*512,32+Math.floor(i/2)*64,484));
  const decals=new T.MeshLambertMaterial({map:mat.texture(ctx),vertexColors:true,alphaTest:.45});
  const m=exterior(T,buildings,{...mat,decals});
  const {matrix,root,box,orient,slab,post,local,rod,obstacle,face,finish,glass,solid,overhang}=m;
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
  pave([[-3.23,206.96],[6.24,207.65],[5.91,212.12],[-3.54,211.42]]);
  pave([[-.36,197.87],[1.41,198.76],[2.17,207.61],[.42,207.48]],.041);
  pave([[.52,211.71],[2.28,211.94],[1.86,216.96],[.11,216.85]],.041);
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

  // Campus and visitor parking entrances. Keep both iron leaves open.
  for(const [a,b] of [[[-9.9,191.3],[1.89,196.34]],[[-30.6,221.5],[-20,226.84]]]){
    const frame=line(a,b);
    orient(frame);
    const x=frame.len;
    for(const side of [-1,1]){
      const z=side*2.625;
      box(x,.84,z,.51,1.68,.55,0x8d5843,mat.brick);
      box(x,1.71,z,.63,.108,.67,buff);
      box(x+1.32,.717,z,2.29,1.43,.076,black);
      for(let k=0;k<12;k++)box(x+.32+k*.18,.84,z,.029,1.624,.093,black);
      for(const y of [.18,1.32])box(x+1.4,y,z,2.33,.088,.14,0x414d50);
      obstacle(x+1.12,z,2.83,.525,1.75);
    }
    local(x-1.07,3.24,-pi/2,()=>{
      post(0,1.05,0,.066,2.1,black);
      sign(3,0,1.834,.101,1.422,.515);
      obstacle(0,0,.21,.21,2.1);
    });
  }
  // Low walls along the car park keep the pedestrian cut-through clear.
  function wall(a,b,h,c=0x965e48){
    const frame=line(a,b),w=frame.len;
    orient(frame);
    box(w/2,h/2,0,w+.085,h,.354,c,mat.brick);
    box(w/2,h,0,w+.096,.098,.401,0x958d7c);
    obstacle(w/2,0,w,.364,h+.047);
  }
  wall([-14.54,216.88],[-15.21,221.96],.65);
  wall([-16.01,231.96],[-16.82,242.41],.65);
  wall([-16.82,242.41],[19.29,245.26],.65);
  // OSM n919280764. Keep an aisle through the middle of the shelter at
  // the head of the short spur leading off the cross-campus footpath.
  matrix.identity();
  local(1.32,209.49,-.079,()=>{
    box(0,.022,0,8.515,.044,3.24,0x8b8c87);
    for(const x of [-4,-.96,.96,4]){
      for(const z of [-1.353,1.353]){
        post(x,1.125,z,.056,2.25,silver);
        obstacle(x,z,.12,.12,2.25);
      }
      rod(x,2.232,-1.428,x,2.452,0,.044,silver);
      rod(x,2.452,0,x,2.232,1.428,.044,silver);
    }
    for(const s of [-1,1]){
      local(0,.735*s,pi/2,()=>m.piece(0,2.349,0,1.508,.058,8.535,0x91a6a7,.15*s));
      box(0,2.24,1.485*s,8.496,.125,.08,black);
      for(let i=0;i<4;i++)local((1.35+i*.729)*s,0,pi/2,()=>{
        const bend=new T.TorusGeometry(.14,.027,6,8,pi/2);
        for(const end of [-1,1]){
          rod(.46*end,.043,0,.46*end,.671,0,.027,silver);
          local(.32*end,0,end<0?pi:0,()=>solid(bend,0,.671,0,1,1,1,silver));
        }
        rod(-.32,.811,0,.32,.811,0,.027,silver);
        obstacle(0,0,.961,.076,.84);
      });
      // Parked bicycles face out towards the service approach.
      local(2.224*s,0,pi/2,()=>{
        const tyre=new T.TorusGeometry(.326,.026,6,20),colour=s===1?0x176f86:0xa8462b;
        for(const side of [-1,1]){
          const x=.556*side;
          solid(tyre,x,.393,0,1,1,1,black);
          for(let i=0;i<8;i++)m.piece(x,.393,0,.61,.008,.008,silver,i*pi/8);
        }
        for(const [x,y,u,v] of [[-.556,.39,-.19,.864],[-.556,.39,0,.339],[0,.339,-.211,.944],[0,.339,.331,.812],[-.19,.827,.331,.812],[.556,.39,.258,1.07]])
          rod(x,y,0,u,v,0,.026,colour);
        box(-.207,.966,0,.258,.066,.14,black);
        rod(.258,1.07,-.278,.258,1.07,.278,.021,black);
        obstacle(0,0,1.773,.37,1.1);
      });
    }
    sign(4,0,2.22,1.548,1.4,.31);
  });
  finish('Mount Pleasant · car park approaches and sheltered cycle stands',145);

  // The light coping follows the curve of the cathedral terrace, with
  // an open driveway on its north side and room for the bus stop below.
  const coping=[[-60.16,256.82],[-63.35,262.69],[-68.41,270.59],[-73.39,276.96],
    [-79.16,282.93],[-85.41,288.02],[-93.18,293.27],[-100.38,297.16]];
  for(let i=1;i<coping.length;i++)wall(coping[i-1],coping[i],1.23,0x777778);
  orient(line([-51.7,257],[-69.5,246.2]));
  for(const s of [-1,1]){
    box(10.94,.564,s*3.044,.711,1.128,.564,0x615c54);
    box(10.9,1.26,s*3.044,.485,.56,.402,0x454643);
    obstacle(10.94,s*3.044,.742,.596,1.54);
    rod(10.9,1.047,s*2.925,10.9,3.395,s*2.806,.065,white);
    for(let j=0;j<4;j++)box(10.9,1.27+j*.568,s*(2.911-j*.029),.145,.199,.141,0xc83b2f);
  }
  local(9.431,-3.834,-pi/2,()=>{
    for(const s of [-1,1])post(s*.8,.819,0,.053,1.63,black);
    sign(6,0,1.496,.072,2.09,.66,0x414346);
    obstacle(0,0,1.744,.137,1.85);
  });
  finish('Mount Pleasant · cathedral wall and car park',180);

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
    sign(5,0,2.421,.927,1.6,.227,black);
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
    sign(7,0,2.241,.472,.967,.182);
    obstacle(0,0,.93,.857,2.33);
  });
  finish('Oxford Street · bus shelter and phone kiosk',137);
  return root;
}
