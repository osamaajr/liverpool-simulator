import {courtPlanting} from './vine-planting.js';
import {residenceYards} from './vine-yards.js';
import {vineBeds} from './vine-plan.js';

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
  const {hedge,lamp,bin,racks}=kit;
  // Gabion cages with irregular pale rock faces, mesh and slatted seats.
  const stone=new T.IcosahedronGeometry(1,0);
  function seat(x,z,a){
    local(x,z,a,()=>{
      box(0,.245,0,2.46,.41,.69,0x736554);
      for(const s of [-1,1]){
        for(let j=0;j<26;j++)solid(stone,1.17-j%13*.195,.14+.17*Math.floor(j/13),s*.307,.11+r()*.08,.109,.066,j%2?0xb4a394:0x948370);
        for(let i=-10;i<=10;i++)box(.12*i,.24,s*.376,.011,.42,.012,iron);
        for(let j=0;j<8;j++)solid(stone,s*1.216,.141+.179*Math.floor(j/4),.267-j%4*.179,.058,.111,.12,j%2?0xaa9989:0x9d9180);
        for(let i=-3;i<=3;i++)box(s*1.258,.24,.12*i,.012,.42,.011,iron);
        for(let i=0;i<4;i++){
          box(0,.079+i*.117,s*.38,2.52,.012,.01,iron);
          box(s*1.26,.079+i*.117,0,.01,.012,.766,iron);
        }
      }
      for(let j=0;j<19;j++)box(.134*(j-9),.48,0,.127,.072,.898,[0xd99d70,0xc98a59,0xce915f,0xd69766][j%4]);
      m.contact(0,.043,-.43,2.59,1.27);
      obstacle(0,0,2.46,.76,.524);sit(0,.517,.05,2.39);
    });
  }
  const {bed,spray}=courtPlanting(T,m,art);
  for(const params of vineBeds)bed(...params);
  // Slatted gabions alternate with the long sides and ends of the beds.
  // The paved centres and each cross aisle stay clear.
  for(const [x,z,a] of [
    [36.25,30.42,pi/2],[38.55,37.61,0],[35.54,38.76,pi/2],[36.7,44.36,0],
    [38.41,45.17,-pi/2],[34.22,46.4,0],
    [63.62,44.72,-pi/2],[78.01,47.16,0],[83.83,47.16,0]
  ])seat(x,z,a);
  residenceYards(T,m,art,{racks,spray});
  // The taller lamps follow the walking route. Keep access to the stores clear.
  for(const [x,z] of [[32.42,42.78],[32.42,46.83],[41.06,44.35],[66.51,48.74],
      [66.51,60.11],[66.51,72.86],[66.51,84.76]]){
    post(x,1.55,z,.098,3.08,silver);
    post(x,3.46,z,.099,.749,0xf3f1e6);
    post(x,3.854,z,.104,.052,0x969da1);
    post(x,.109,z,.131,.162,0x6c7375);
    obstacle(x,z,.21,.21,3.89);
  }
  for(const [x,z] of [[27.36,41.74],[34.34,54.82],[43.44,76.81],[97.31,79.35],
    [72.59,57.4],[72.59,73.6],[72.59,90.43],[89.8,34.57],[101.44,38.96]])lamp(x,z,true);
  for(const [x,z] of [[32.56,35.32],[44.36,59.16],[97.56,55.05],[72.61,89.73],[88.29,46.61]])bin(x,z);
  // Public stands at the covered café corner and against the chapel lawn.
  for(const group of [[17.89,27.34,0,5],[31.06,28.31,pi/2,4],[73.25,94.56,pi/2,5]])racks(...group);
  hedge(40.79,30.43,.7,9.1,.57);
  hedge(58.45,42.55,.77,11.98,.47);
  hedge(77.36,36.04,16.97,.97,.52);
  hedge(87.34,42.28,.68,7.31,.61);
  // The low planting tracks the angled hall wall across from the Grove Wing.
  local(106.43,39.04,.014,()=>hedge(0,0,22.49,.64,.48));
  for(const [x,z] of [[94.29,22.34],[94.28,29.08],[99.62,32.12],[111.64,32.04],[115.21,35.18]]){
    box(x,.026,z,.744,.019,.626,0x686969);
    box(x,.037,z,.684,.011,.567,0xb7b3ab);
    for(const s of [-1,1])box(x+s*.262,.045,z,.026,.005,.084,iron);
  }
  // Drainage channels and discrete inspection covers along the aprons.
  for(const [x,z,len] of [[27.13,68,25.92],[42.28,69.68,22.27],
      [96.64,68.13,25.55],[110.48,68.18,25.36],[71.81,74.65,44.12],[62.71,75.22,41.09]]){
    box(x,.029,z,.074,.01,len,0x756d66);
    for(let u=z-len/2+1.4;u<z+len/2;u+=7.17){
      box(x,.037,u,.235,.016,.39,0x42413e);
      for(let j=0;j<8;j++)box(x,.048,u+.045*(j-3.5),.227,.009,.018,0x787471);
    }
  }
  // Camera column rooted in the resin triangle beside the chapel.
  post(33.74,3.57,41.69,.103,7.1,silver);
  box(33.74,.139,41.69,.7,.217,.7,0xbaaf95);
  box(33.74,6.32,41.69,.226,.34,.263,0xbdbebe);
  rod(33.74,7.1,41.69,33.43,7.32,41.69,.035,silver);
  rod(33.43,7.32,41.69,33.24,7.02,41.69,.035,silver);
  post(33.24,6.96,41.69,.152,.155,iron);post(33.24,7.057,41.69,.168,.081,0xe5e2dc);
  obstacle(33.74,41.69,.63,.63,7.1);
  const signs=courtSigns(T,art);
  for(const [x,z,a,k] of [[4.07,80.97,-1.14,0],[63.1,100.72,0,1],[38.79,47.89,-1.65,0]]){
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
