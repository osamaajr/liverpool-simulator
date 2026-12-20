import {line} from './exterior.js';

// Two different ranges share one mapped footprint (w44722593). Their
// street elevations and first-floor bay counts follow the 2025 listing,
// Historic England 1493183. Heights and individual bay widths are estimates.
const house=line([-41.6,212.3],[-31.8,182.7]);
const convent=line([-20.9,186.3],[-13.3,164.5]);
export function cathedralHouse(m,materials){
  const {ashlar,timber}=materials;
  const {box,orient,local,face,finish,contact,overhang,post,rod,obstacle}=m;
  const glass=0x425353,slate=0x3d4347,stone=0xeee9dc,trim=0x958e80,oak=0xa37c58,pi=Math.PI;
  function window(x,y,w,h,lights=false){
    box(x,y,.051,w+.126,h+.117,.146,slate);
    box(x,y,.129,w,h,.033,glass);
    if(lights){
      for(const s of [-1,1])box(x+s*w*.264,y,.159,.046,h,.074,0xb1ac9f);
      box(x,y+h*.198,.166,w,.055,.089,0xb1ac9f);
    }
    box(x,y-h*.5-.056,.14,w+.19,.078,.293,0x555858);
    overhang(x,y-h*.5-.102,.029,w+.22,.16);
  }
  function upper(x,apron){
    const w=apron?2.71:2.08;
    window(x,5.333,w,2.19,true);
    box(x,6.732,.066,w+.11,.477,.121,0x7a7e7a);
    if(apron){
      box(x,3.837,.063,w+.126,.702,.119,0xe2c291,timber);
      for(let i=-3;i<=3;i++)box(x+i*.382,3.837,.13,.019,.695,.022,0x574233);
    }
  }
  function entrance(x,name){
    box(x,1.374,.054,2.61,2.735,.164,slate);
    box(x,1.334,.156,1.302,2.561,.095,0xccac8d,timber);
    for(const s of [-1,1]){
      box(x+s*.943,1.414,.148,.47,2.35,.044,glass);
      box(x+s*.468,1.439,.214,.122,1.76,.047,glass);
      rod(x+s*.133,.88,.292,x+s*.133,1.44,.292,.023,trim);
    }
    box(x,2.904,.323,3.18,.443,.988,0xa7a498);
    for(let i=-19;i<=19;i++)box(x+i*.08,2.904,.825,.021,.419,.024,0x938f82);
    overhang(x,2.68,.03,3.211,.657);
    if(name==='house')face(x,1.703,.222,.79,.094,materials.art.text('CATHEDRAL HOUSE'),stone);
    if(name==='convent'){
      for(const s of [-1,1])window(x+2.51*s,1.67,.33,1.63);
      face(x-1.85,1.72,.035,.85,.119,materials.art.text('CONVENT'),slate);
      face(x-1.85,1.55,.035,.96,.096,materials.art.text('OF CHRIST THE KING'),slate);
      box(x-1.62,1.22,.059,.142,.222,.081,slate);
    }
  }
  function shell(length,depth,height){
    box(length/2,.215,-depth/2,length-.26,.432,depth-.32,0x282b2b);
    box(length/2,(height+.415)/2,-depth/2,length,height-.415,depth,stone,ashlar);
    box(length/2,height-.052,-depth/2,length+.126,.113,depth+.141,trim);
    box(length/2,height+.013,-depth/2,length-.34,.041,depth-.34,0x5d615f);
    contact(length/2,.048,0,length,.825);
  }
  orient(house);
  shell(house.len,12.15,7.42);
  local(house.len-.04,0,0,()=>{
    shell(9.14,12.15,3.61);
    entrance(2.4);
    window(6.67,2.02,3.04,.47);
    for(let i=0;i<3;i++)box(1.67+i*2.814,3.77,-6.04,1.182,.289,5.74,0xacbcb9);
  });
  for(const s of [-1,1])local(house.len/2,-6.075+s*6.075,s<0?pi:0,()=>{
    for(let i=0;i<4;i++){
      const x=(i-1.5)*7.45;
      upper(x,true);
      if(i<3)window(x+3.725,5.76,2.35,.49);
    }
    for(const [x,n] of [[-13.91,4],[-8.4,3],[-2.45,5],[4.62,2],[13.18,2]])
      for(let i=0;i<n;i++)window(x+i*.924,1.747,.463,2.111);
    entrance(s>0?9.354:-10.019,s>0?'house':undefined);
  });
  local(0,-6.075,-pi/2,()=>{
    upper(-3.62,true);upper(3.62,true);
    for(const y of [2.1,5.76])window(0,y,2.44,.51);
  });
  orient(convent);
  shell(convent.len,11.27,7.31);
  for(const s of [-1,1])local(convent.len/2,-5.635+s*5.635,s<0?pi:0,()=>{
    for(let i=0;i<7;i++)upper(-8.02+i*3.027,false);
    if(s>0){
      entrance(-6.98,'convent');
      for(const x of [-2.84,-1.91,-.98,2.89,3.82,7.23,8.16,9.09,10.02])window(x,1.72,.457,2.087);
    }else{
      for(let i=-1;i<=1;i++){
        const x=i*6.68;
        window(x,2.12,4.841,1.908,true);
        box(x,.788,.071,4.955,.704,.13,oak,timber);
      }
      box(0,3.54,.07,convent.len,.81,.172,trim);
    }
  });
  local(0,-5.635,-pi/2,()=>{
    for(let i=0;i<6;i++)window(-4.41+i*.913,1.68,.464,2.01);
  });
  local(convent.len,-5.635,pi/2,()=>{
    window(-2.57,2.09,3.056,.471);upper(-2.57,false);entrance(2.96);
  });
  // The drive contracts beside the convent, then fans out into the
  // existing parking court. Leave the carriage entrance open at the kerb.
  m.matrix.identity();
  m.slab([[-32,182.46],[-20.95,186.16],[-18.81,181.71],[-14.88,183.79],
    [-17.53,188.27],[-26.68,202.23],[-37.29,198.94]],.024,.056,0x938c7e);
  for(const [a,b] of [[[-18.81,181.71],[-14.88,183.79]],[[-18.54,188.23],[-26.68,202.23]]]){
    const f=line(a,b);
    orient(f);
    box(f.len/2,.115,0,f.len,.172,.213,0xb6ac99);
    for(const x of [.16,f.len-.16]){
      post(x,.498,0,.087,.94,slate);
      obstacle(x,0,.18,.18,.98);
    }
  }
  finish('Cathedral House · former convent and link');
}
