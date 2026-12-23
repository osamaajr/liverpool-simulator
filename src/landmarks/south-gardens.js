import {courts,vineAvenue} from './south-plan.js';

const iron=0x282d35,blue=0x273b65,silver=0x9d9f9e,pi=Math.PI;
function flowers(T,m,art,r){
  const leaf=new T.IcosahedronGeometry(1,0),bud=new T.OctahedronGeometry(1);
  const colours=[0x9368a7,0xffde6e,0xf0eede,0xc64f77,0xe19056];
  return function bed(x,z,w,d,h){
    const count=Math.round(5.2*w*d);
    for(let i=0;i<count;i++){
      const u=x+(r()-.5)*(w-.16),v=z+(r()-.5)*(d-.16),a=.14+r()*.24;
      m.solid(leaf,u,h+a*.52,v,.19+r()*.1,a,.14+r()*.17,i%2?0x7c9a49:0x5b8644,art.shrub);
      if(i%2===0)for(let k=0;k<3;k++)
        m.solid(bud,u+.21*(r()-.5),h+a*1.28+r()*.09,v+.23*(r()-.5),.064,.078,.06,colours[i%5]);
    }
  };
}

export function justiceGarden(T,m,art,r){
  const {box,sit,obstacle,solid,rod,post,local}=m;
  const flower=flowers(T,m,art,r);
  const sprig=new T.IcosahedronGeometry(1,0);
  // The black timber frames run in two rows in front of the teaching hub.
  // They span only their beds, leaving a grass aisle and both ends open.
  for(const [x,z,w,d] of [[-20.48,36.73,4.43,1.18],[-14.33,36.73,3.21,1.18],
      [-21.61,39.38,3.28,1.39],[-15.43,39.38,4.1,1.39]]){
    box(x,.153,z,w,.266,d,0x40312a);
    obstacle(x,z,w,d,.58);
    for(const s of [-1,1]){
      for(let i=0;i<3;i++){
        box(x,.092+.095*i,z+s*d/2,w+.083,.09,.068,iron);
        box(x+s*w/2,.092+.095*i,z,.068,.09,d,iron);
      }
      const u=x+s*(w/2-.043);
      for(const v of [-d/2,d/2]){
        box(u,1.206,z+v,.087,2.39,.087,iron);
        if(s<0)box(x,2.393,z+v,w,.094,.097,iron);
        obstacle(u,z+v,.09,.09,2.43);
      }
      box(u,2.393,z,.091,.094,d,iron);
    }
    flower(x,z,w,d,.294);
    for(let j=0;j<9;j++){
      const u=x+w*((j+1)/10-.5);
      box(u,1.29,z-.02,.009,2.05,.009,0x6d6e61);
      if(j%3===1)for(let k=0;k<7;k++){
        const y=.59+.211*k;
        solid(sprig,u+.077*Math.sin(y*12),y,z,.131,.163,.11,0x799c45,art.shrub);
      }
    }
  }
  // Low seats and a plaque at the path end of the allotment.
  box(-18.82,.239,39.58,2.02,.421,.66,0x5b544d);
  for(let i=0;i<6;i++)box(-18.82,.483,39.32+.103*i,2.06,.062,.088,i%2?0xb98851:0xab794c);
  obstacle(-18.82,39.58,2.02,.67,.515);
  sit(-18.82,.515,39.58,2,0);
  const plaque=art.canvas(512,448);
  plaque.fillStyle='#c8c9bc';plaque.fillRect(0,0,512,448);
  plaque.fillStyle='#36423f';plaque.textAlign='center';
  plaque.font='bold 36px Georgia';plaque.fillText('Justice Garden',256,74);
  plaque.fillRect(32,102,448,3);plaque.font='26px Georgia';
  for(const [i,s] of ['In honour of the eleven','Hungarian students who','found refuge in Liverpool','in October 1957','University of Liverpool'].entries())
    plaque.fillText(s,256,163+46*i+(i===4?42:0));
  const plate=new T.MeshLambertMaterial({map:art.texture(plaque),vertexColors:true});
  local(-23.49,36.47,-pi/2,()=>{
    post(0,.553,0,.041,1.098,iron);box(0,1.15,0,.614,.545,.052,iron);
    solid(new T.PlaneGeometry(),0,1.15,.031,.556,.488,1,0xffffff,plate,m.full);
    obstacle(0,0,.56,.09,1.43);
  });
  // Loose, black metal chairs on the grass beside Law's south curtain wall.
  for(const [x,z] of [[-35.8,29.62],[-21.63,27.04]]){
    post(x,.404,z,.056,.758,iron);post(x,.783,z,.474,.056,iron);
    obstacle(x,z,.86,.86,.813);
    for(const a of [.22,2.39,4.41])local(x,z,a,()=>{
      box(0,.475,-1.12,.497,.047,.483,iron);
      for(const s of [-1,1]){
        rod(s*.24,.038,-.823,s*.2,.475,-1.29,.018,iron);
        rod(s*.24,.038,-1.39,s*.2,.475,-.94,.018,iron);
        rod(s*.2,.471,-1.29,s*.2,.941,-1.388,.018,iron);
      }
      for(let j=0;j<4;j++)box(0,.655+j*.081,-1.337-j*.017,.43,.066,.047,iron);
      obstacle(0,-1.12,.5,.49,.955);sit(0,.498,-1.104,.49);
    });
  }
  m.finish('Justice Garden · arbours, plaque and lawn chairs',139);
}

function courtSigns(T,art){
  const g=art.canvas(512,512);
  g.fillStyle='#542640';g.fillRect(0,0,256,512);
  g.fillStyle='#193468';g.fillRect(256,0,256,512);
  g.textAlign='center';g.fillStyle='#faf8e9';
  g.beginPath();
  for(let i=0;i<22;i++){
    const a=i*pi/11-.67,d=i%2?75:103;
    g.lineTo(136+Math.cos(a)*d,148+Math.sin(a)*d);
  }
  g.fill();
  g.fillStyle='#542640';g.font='bold 52px Georgia';g.fillText('vine',132,145);g.fillText('court',132,190);
  g.fillStyle='white';g.font='bold 27px Georgia';g.fillText('LIVERPOOL',128,456);
  g.font='bold 21px Arial';g.fillText('UNIVERSITY OF',128,425);
  g.fillStyle='#fffaf1';g.fillRect(256,0,256,178);
  g.fillStyle='#1a3065';g.font='bold 15px Georgia';g.fillText('UNIVERSITY OF',384,36);
  g.font='bold 26px Georgia';g.fillText('LIVERPOOL',384,58);
  g.font='bold 28px Arial';g.fillText('Vine Court',384,134);
  g.fillStyle='#d1ad62';g.fillRect(256,174,256,4);
  g.fillStyle='#fff';g.font='bold 24px Arial';
  g.fillText('Welcome to',384,214);g.fillText('South Campus',384,242);
  g.font='bold 17px Arial';g.textAlign='left';
  ['Student Residences','Restaurant','Café','Conference Facilities','Management School'].forEach((line,i)=>{
    g.fillText('↑  '+line,271,303+i*29,225);
  });
  return new T.MeshLambertMaterial({map:art.texture(g),vertexColors:true});
}

export function residenceGardens(T,m,art,r,kit){
  const {box,obstacle,solid,rod,post,local,sit,finish}=m;
  const {hedge,lamp,bin}=kit,flower=flowers(T,m,art,r);
  // Gabion cages with irregular pale rock faces, mesh and slatted seats.
  const stone=new T.IcosahedronGeometry(1,0);
  function seat(x,z,a){
    local(x,z,a,()=>{
      box(0,.245,0,2.46,.41,.69,0x736554);
      for(const s of [-1,1]){
        for(let j=0;j<26;j++)solid(stone,1.17-j%13*.195,.14+.17*Math.floor(j/13),s*.307,.11+r()*.08,.109,.066,j%2?0xb4a394:0x948370);
        for(let i=-10;i<=10;i++)box(.12*i,.24,s*.376,.011,.42,.012,iron);
        for(let i=0;i<4;i++)box(0,.079+i*.117,s*.38,2.47,.012,.01,iron);
      }
      for(let j=0;j<8;j++)box(0,.48,.101*(j-3.5),2.55,.072,.087,j%2?0xb3794b:0xb7804c);
      obstacle(0,0,2.46,.76,.524);sit(0,.517,.05,2.39);
    });
  }
  seat(25.34,38.11,pi);seat(25.34,47.24,0);
  box(25.43,.098,42.54,1.39,.103,5.34,0x796250);
  flower(25.43,42.54,1.25,5.27,.149);
  for(const z of vineAvenue){
    box(66.4,.044,z,2.45,.039,2.33,0xbcaca0);
    box(66.4,.067,z,2.23,.035,2.12,0x7f6958);
    flower(66.4,z,1.91,1.83,.074);
    if(z%4===1)seat(65.18,z,-pi/2);
  }
  // Permeable paving, pairs of young trees and an opening for each court.
  for(const [i,[x,z]] of courts.entries()){
    const east=i===1;
    for(const side of [-1,1])for(const t of [-1,1]){
      const u=x+3.1*side,v=z+4.9*t;
      box(u,.041,v,2.62,.044,2.42,0x96846d);box(u,.073,v,2.46,.035,2.24,0x6b5b42);
      flower(u,v,2.26,1.84,.088);
      seat(u,v+1.29*t,t<0?pi:0);
    }
    const a=east?90.4:21.43,b=east?94.14:46.21,gate=east?52:55.36;
    // Keep the card-reader gate visibly open, with the leaf swung inwards.
    for(const [start,end] of [[a,a+.86],[a+2.63,b]]){
      const mid=(start+end)/2,w=end-start;
      for(let j=0;j<=Math.ceil(w/.144);j++)box(start+j*w/Math.ceil(w/.144),1.112,gate,.032,2.178,.04,iron);
      for(const y of [.14,1.98])box(mid,y,gate,w,.07,.058,iron);
      for(let u=start;u<end;u+=2.43)box(u,1.11,gate,.081,2.2,.092,iron);
      obstacle(mid,gate,w,.078,2.24);
    }
    for(const s of [.86,2.63])box(a+s,1.136,gate,.13,2.272,.148,iron);
    box(a+2.78,1.12,gate-.098,.172,.256,.099,blue);
    box(a+2.78,1.18,gate-.151,.088,.029,.022,0xa6d957);
    for(let j=0;j<12;j++)box(a+.86,1.104,gate+j*.14,.042,2.152,.033,iron);
    for(const y of [.14,1.98])box(a+.86,y,gate+.79,.075,.072,1.58,iron);
    obstacle(a+.86,gate+.79,.076,1.58,2.23);
    for(const t of [-1,1])lamp(x+t*7.12,z+3.29*t,true);
    bin(x+7.2,z-8.81);
  }
  for(const z of [57.4,73.6,90.43])lamp(72.59,z,true);
  // The red resin court in front of the chapel has a tall camera column,
  // low timber-topped planters, with a clear way through to the square.
  box(35.72,.046,33.71,5.86,.037,16,0x914c43);
  box(38.17,.073,36.78,5.6,.051,21.13,0x799449);
  for(const z of [30.15,38.4,45.3]){
    box(37.2,.119,z,2.04,.062,2.4,0x6a563e);
    flower(37.2,z,1.97,2.21,.135);seat(35.98,z,-pi/2);
  }
  hedge(40.88,35.71,.71,20.41,.75);
  lamp(27.36,41.74);
  post(33.74,3.57,29.84,.103,7.1,silver);
  box(33.74,.139,29.84,.7,.217,.7,0xbaaf95);
  box(33.74,6.32,29.84,.226,.34,.263,0xbdbebe);
  rod(33.74,7.1,29.84,33.43,7.32,29.84,.035,silver);
  rod(33.43,7.32,29.84,33.24,7.02,29.84,.035,silver);
  post(33.24,6.96,29.84,.152,.155,iron);post(33.24,7.057,29.84,.168,.081,0xe5e2dc);
  obstacle(33.74,29.84,.63,.63,7.1);
  const signs=courtSigns(T,art);
  for(const [x,z,a,k] of [[4.07,80.97,-1.14,0],[63.1,100.72,0,1],[32.88,47.62,-1.65,0]]){
    local(x,z,a,()=>{
      if(k){
        box(0,1.489,0,1.034,2.901,.163,blue);
        box(0,.146,0,1.069,.215,.21,silver);
        for(const turn of [0,pi])local(0,0,turn,()=>solid(new T.PlaneGeometry(),0,1.574,.086,1.002,2.677,1,0xffffff,signs,[.505,.005,.49,.99]));
        obstacle(0,0,1.072,.205,2.95);
        return;
      }
      post(0,.47,0,.065,.91,silver);
      box(0,1.774,0,.91,1.777,.102,iron);
      for(const turn of [0,pi])local(0,0,turn,()=>solid(new T.PlaneGeometry(),0,1.774,.055,.895,1.761,1,0xffffff,signs,[.005,.005,.49,.99]));
      obstacle(0,0,.92,.141,2.67);
    });
  }
  finish('Vine Court · gardens, gates, gabions and directory',165);
}
