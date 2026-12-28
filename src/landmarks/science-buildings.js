import {physicalSciences} from './physical-sciences.js';
import {chadwickLabs,researchWings} from './chadwick-labs.js';
import {bicycle} from './bicycle.js';
import {rng} from '../geom.js';

const chalk=0xe0dcd1,stone=0xb9b6ac,metal=0x989f9e,ink=0x253139,navy=0x142f61,
  silver=0xd4d8d8,orange=0xf07719,brick=0x98604a,pi=Math.PI;

export function scienceBuildings(T,m,mat,art){
  const {local,box,face,rod,post,obstacle,finish,glass,label,solid,profile,contact,overhang}=m;
  const {brick:masonry}=mat,r=rng(207),cycle=bicycle(T,m),plane=new T.PlaneGeometry();
  // The campus atlas holds the crest and lobby. New signs have their own sheet.
  function panel(x,y,z,w,h,tile,tint){
    solid(plane,x,y,z,w,h,1,tint??0xffffff,mat.decals,tile);
  }
  function lights(x,y,z,w,h,n,frame=ink){
    const step=w/n;
    for(let j=0;j<n;j++){
      const u=x-w/2+(j+.5)*step;
      face(u,y,z,step-.03,h,art.windows[Math.floor(r()*art.windows.length)]);
      box(u-step/2,y,z+.021,.047,h,.082,frame);
    }
    for(const side of [-1,1])box(x,y+side*h/2,z+.017,w,.075,.12,frame);
  }
  function entry(w,y,z){
    box(0,y+1.33,z,w,2.66,.13,ink);
    panel(0,y+1.32,z+.08,w-.16,2.52,mat.art.lobby);
    for(const side of [-1,1]){
      glass(side*.65,y+1.26,z+.1,1.25,2.41);
      box(side*1.3,y+1.31,z+.13,.062,2.6,.09,metal);
      box(side*.044,y+1.31,z+.12,.046,2.62,.06,ink);
      for(let j=0;j<7;j++)box(side*(.14+j*.17),y+1.44,z+.142,.053,.053,.008,chalk);
    }
    box(0,y+2.33,z+.119,w,.104,.11,ink);
  }
  function canopy(width,y){
    for(const s of [-1,1]){
      box(s*(width/2-.14),y*.5,1.24,.089,y,.09,navy);
      rod(s*(width/2-.14),y-.2,.12,s*(width/2-.14),y,1.33,.046,navy);
    }
    for(let j=0;j<6;j++)box(0,y-.18+j*.04,.24+j*.2,width,.052,.213,0x316491);
    box(0,y+.023,1.41,width+.072,.127,.111,navy);
  }
  function pylon(x,z,tile){
    box(x,1.27,z,1.14,2.52,.155,0x555e6e);
    face(x,1.3,z+.084,1.115,2.435,tile);
    panel(x,2.263,z+.099,.924,.24,mat.art.brand);
    obstacle(x,z,1.16,.18,2.57);
  }
  // Timber repair hut. Recess the shutter and counter into the footprint.
  local(-1.55,-15.2,pi/2,()=>{
    box(0,1.35,-2.75,9.57,2.69,3.98,ink);
    for(const side of [-1,1]){
      local(side*4.795,-2.37,side*pi/2,()=>{
        box(0,1.4,-.066,4.73,2.8,.125,0x4f392b);
        for(let i=0;i<37;i++)box(-2.28+i*.127,1.47,.017,.111,2.53,.069,i%3?0xac7b50:0xc19163);
        box(0,.147,.03,4.75,.28,.12,ink);
        label('bikiosk',0,1.86,.115,2.74,.62,0xf7f5e9,false);
        label('by Peloton',.52,1.36,.126,1.44,.234,chalk,false);
      });
    }
    box(0,2.816,-2.176,10.01,.246,5.56,0x2b3838);
    box(0,2.968,-2.19,10.11,.067,5.62,0x545e5c);
    box(0,.076,-2.33,9.7,.146,4.82,ink);
    for(const [x,w] of [[-3.83,1.91],[1.15,1.07],[4.05,1.45]]){
      box(x,1.39,-.41,w,2.61,.827,0x514032);
      for(let i=0;i<Math.floor(w/.125);i++)box(x-w/2+.067+.125*i,1.42,.047,.107,2.53,.083,i%4?0xa8784d:0xc18e5e);
    }
    box(-1.12,1.19,-.717,3.48,2.06,.09,0x665144);
    face(-1.12,1.58,-.651,3.38,1.31,art.tools);
    box(-1.12,.54,-.37,3.47,.92,.75,0x48615b);
    box(-1.12,1.02,-.23,3.65,.114,1.08,0xc6935d);
    for(let i=0;i<6;i++)box(-1.12,2.13+.073*i,-.013,3.54,.065,.087,metal);
    box(2.48,1.25,-.31,1.57,2.4,.18,ink);
    panel(2.48,1.31,-.2,1.37,2.08,mat.art.glass);
    box(1.97,1.13,-.145,.05,.45,.081,silver);
    label('bikiosk',-1.06,2.52,.147,2.93,.477,0xffffff,false);
    box(-1.06,2.49,.07,3.55,.57,.108,0x175550);
    face(1.13,1.51,.098,.76,.983,art.repair);
    contact(0,.036,0,9.76,1.64);
    local(-2.31,.56,.09,()=>{cycle();obstacle(0,0,1.74,.52,1.13)});
    local(3.31,.57,-.11,()=>{cycle();obstacle(0,0,1.74,.54,1.13)});
  });
  finish('Chatham Street · Bikiosk',160);

  // The raked auditorium overhangs the parking bays facing Peach Street.
  box(-27.57,4.88,-21.23,36.06,10.24,20.86,stone);
  profile([[-50.71,4.04],[-45.58,2.46],[-45.58,10],[-50.71,10]],-31.66,20.86,0xc4c3bc);
  obstacle(-48.145,-21.23,5.13,20.86,10,2.46);
  box(-45.65,1.12,-21.23,.19,2.78,20.86,0x584a43,masonry);
  box(-50.71,9.98,-21.23,.27,.26,21.03,ink);
  for(let i=0;i<9;i++)m.piece(-48.13,3.17,-31.56+i*2.578,5.32,.135,.115,0x484544,-.299);
  // The end over the service aisle has no ground-floor ribbon windows.
  box(-38,9.96,-31.72,25.64,.28,.22,ink);
  box(-40.52,2.22,-31.691,10.21,4.56,.076,0x494645);
  profile([[-50.71,4.04],[-37.38,-.05],[-35.38,-.05],[-35.38,10],[-50.71,10]],-31.81,.155,0xbdbdb7);
  for(const [x,z,a,w] of [[-27.57,-10.8,0,36.06],[-9.54,-21.23,pi/2,20.86]]){
    local(x,z,a,()=>{
      box(0,1.37,.055,w,3.06,.121,brick,masonry);
      box(0,6.36,.153,w,7.06,.33,0xc6c1b6);
      for(let j=0;j<w/.31;j++)box(-w/2+.086+j*.31,6.37,.33,.036,7,.034,j%4?0xb3ad9f:0xaaa698);
      box(0,9.98,.18,w+.16,.236,.473,ink);
      for(let j=0;j<Math.floor(w/5);j++)lights(-w/2+2.52+5*j,1.99,.154,3.94,1.19,4);
    });
  }
  // The court below the footbridge exposes the lower storey of the theatres.
  box(-31.64,2.759,-2.77,10.11,9.11,15.69,0xc4bfb1);
  box(-31.65,7.33,-2.76,10.38,.177,15.87,ink);
  box(-18.2,-.91,-10.57,17,1.83,.34,0x926551,masonry);
  box(-18.2,-.91,5.08,17,1.83,.34,0x85604c,masonry);
  box(-18.2,-1.83,-2.775,16.82,.16,15.46,0x8c9285);
  const bush=new T.IcosahedronGeometry(1,1);
  for(const z of [-8.45,3.48]){
    box(-18.2,-1.68,z,15.63,.17,1.88,0x6e8556,mat.shrub);
    for(let j=0;j<46;j++)solid(bush,-25.69+j*.33,-1.48,z+r()-.5,.49,.24+r()*.43,.52,0x86aa71,mat.shrub);
  }
  local(-26.55,0,pi/2,()=>{
    for(let i=0;i<28;i++){
      box((i-13.5)*.56,3.7,.016,.554,7.19,.056,[0xc5c1b6,0xc8c5bc,0xc8c2ba][i%3]);
    }
    box(0,2.31,.05,9.19,4.49,.13,chalk);
    box(0,4.6,.08,9.4,.12,.3,ink);
    entry(5.7,.32,.18);canopy(4.7,3.48);
    for(let j=0;j<42;j++)box(-4.48+j*.22,3.96,.124,.011,.99,.018,stone);
    box(0,3.59,.172,5.63,.093,.16,navy);
    for(const x of [-3.81,4.14,6.48,8.82])lights(x,-.73,.166,2.18,1.32,2);
    pylon(3.24,1.69,art.chad);
    for(const x of [2.72,3.76])post(x,-.832,1.69,.042,1.85,silver);
  });
  // Ramp lies along local x. Clip the parapet at the landings.
  profile([[-26.6,-.14],[-9.8,-.42],[-9.8,.04],[-26.6,.326]],-2.12,4.24,0xa39785);
  for(let j=0;j<112;j++){
    const x=-26.525+j*.15;
    box(x,.043+(-9.8-x)*.017,0,.144,.012,4.04,j%5?0x9f8d79:0xaa9681);
  }
  for(const s of [-1,1]){
    profile([[-26.6,-.2],[-9.8,-.48],[-9.8,.145],[-26.6,.431]],s*2.03-.095,.19,0x776458);
    for(let i=0;i<=85;i++){
      const x=-26.6+i*16.8/85;
      box(x,.866-i*.286/85,s*2.03,i%8?.023:.072,1.1,.048,metal);
    }
    for(let j=0;j<28;j++){
      const y=.326-(j+.5)*.286/28;
      box(-26.3+.6*j,y-.19,s*2.03,.597,.46,.213,0x726359,masonry);
      box(-26.3+.6*j,y+.096,s*2.03,.596,.089,.235,0xd9d6c9);
    }
    for(const y of [.16,1.07])rod(-26.6,.326+y,s*2.03,-9.8,.04+y,s*2.03,.043,silver);
    obstacle(-18.2,s*2.045,16.8,.144,1.42,-1.8);
  }
  for(const [a,b] of [[-10.5,-2.04],[2.04,4.95]]){
    for(let v=a;v<b;v+=.151)box(-9.73,.56,v,.054,1.11,.023,metal);
    rod(-9.73,1.12,a,-9.73,1.12,b,.04,ink);
    box(-9.78,-.86,(a+b)/2,.18,1.79,b-a,stone);
    obstacle(-9.73,(a+b)/2,.13,b-a,1.18,-1.82);
  }
  finish('Chadwick · theatres and entrance bridge');

  // The two north wings project either side of the orange entrance.
  for(const [t,x,z] of researchWings){
    const w=x+52;
    box(x-w/2,2.58,t,w,5.31,z,0xc9c5bc);
    for(const side of [-1,1])local(x-w/2,t+side*z/2,side<0?pi:0,()=>{
      lights(side*5,2.54,.04,w-11,2.43,Math.round((w-11)/1.45));
      box(side*5,4.55,.097,w-10,1.36,.19,metal);
    });
    local(x,t,pi/2,()=>{
      for(let j=0;j<13;j++){
        const u=(j-6)*z/13;
        box(u,2.79,.129,z/13-.013,4.91,.29,[0xd2cdc4,0xc5c4bc,0xd2d1cb][j%3]);
        for(let k=0;k<3;k++)box(u,1.49+k*1.29,.279,z/13-.02,.012,.021,0xaea99f);
      }
      box(0,5.28,.064,z+.1,.104,.538,silver);
      contact(0,.035,0,z,.93);
    });
  }
  box(-30,2.51,23.01,24.87,5.1,10.95,brick,masonry);
  box(-30,2.5,46,25.95,5.21,10.74,ink);
  // The two recessed service roofs between the white lab ranges are
  // below the adjoining eaves. Cover the exposed masonry right to the
  // parapet, keeping the open western ends of both courts.
  for(const [z,w] of [[23.01,24.87],[46,25.95]]){
    box(-30,5.116,z,w,.122,10.32,0x747779);
    for(const s of [-1,1])box(-30+s*(w/2-.071),5.262,z,.142,.241,10.32,silver);
    box(-30,5.309,z-2.42,w-2.25,.267,.62,0x9fa2a2);
    for(const x of [-37.5,-32.5,-27.5,-22.5]){
      box(x,5.385,z+.5,1.88,.443,1.92,ink);
      box(x,5.659,z+.5,2,.157,2.04,silver);
      box(x,5.334,z-.99,.638,.301,1.15,0x9fa2a2);
    }
  }
  local(-11.99,23.05,pi/2,()=>{
    box(0,2,-2.83,3.62,4,5.71,ink);
    entry(3.29,.05,.06);
    for(const s of [-1,1]){
      box(s*2.06,1.73,1.18,.63,3.49,2.61,orange);
      box(s*2.06,.14,1.18,.66,.28,2.62,ink);
      obstacle(s*2.06,1.18,.66,2.62,3.64);
      for(const y of [.96,1.93,2.97])box(s*2.06,y,2.491,.634,.014,.018,0xac5019);
      box(s*3.57,2,-2.25,2.37,4,.13,orange);
    }
    box(0,3.43,1.17,4.75,.9,2.65,orange);
    for(let j=-1;j<=1;j++)box(j*1.26,3.43,2.5,.014,.891,.019,0x94411a);
    for(const y of [1.04,2.07,3.09])box(3.57,y,-2.14,2.37,.092,.118,metal);
    for(const x of [2.65,4.44]){
      for(const z of [-2.15,.38])post(x,.58,z,.035,1.14,silver);
      rod(x,1.14,-2.15,x,1.14,.38,.041,silver);
      obstacle(x,-.88,.092,2.54,1.15);
    }
    box(0,3.91,1.17,4.86,.089,2.73,silver);
    overhang(0,3.01,.25,3.41,.99);
    pylon(3.56,3.42,art.sire);
  });
  // Ventilation plant, twin stacks and the equipment screen between wings.
  local(-12.33,45.61,pi/2,()=>{
    for(let j=0;j<4;j++){
      box(-3.31+j*2.21,1.42,-1.55,2.08,2.83,2.83,metal);
      for(let i=0;i<17;i++)box(-3.31+j*2.21,.39+.123*i,-.086,1.88,.057,.11,ink);
      post(-3.31+j*2.21,3.56,-1,.248,1.57,silver);
      rod(-3.31+j*2.21,4.34,-1,0,5.23,-1,.22,silver);
    }
    for(const side of [-1,1])post(side*.41,5.18,-1,.31,5.74,metal);
    for(let j=0;j<=8;j++)post(-4.4+j*1.1,1.18,2.63,.033,2.34,metal);
    for(let j=0;j<27;j++)box(0,.19+j*.076,2.63,9.14,.04,.042,metal);
    obstacle(0,2.63,9.2,.12,2.37);
  });
  finish('Stephenson Institute · research wings');
  chadwickLabs(m,mat,art);
  physicalSciences(T,m,mat,art);
}
