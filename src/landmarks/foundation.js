import {exterior,line} from './exterior.js';
import {foundation,first,last,bays,bend,curve,doorstep,nose,treads,wellDepth} from './mount-pleasant.js';
import {rng} from '../geom.js';
import {surfaces} from './surfaces.js';
import {campusArt} from './campus-art.js';
import {pleasantArt} from './pleasant-art.js';

// The Brownlow Hill gateway is a single slab. Keep the wordmark, dotted
// motif and small inscription on one opaque face so they mipmap together.
function quarterStone(T){
  const {canvas,texture}=surfaces(T),g=canvas(1024,640),random=rng(150);
  g.fillStyle='#ddd7c5';
  g.fillRect(0,0,1024,640);
  for(let i=0;i<48000;i++){
    g.fillStyle=i%3?'#72695927':'#fffff870';
    g.fillRect(random()*1024,random()*640,1+random()*2,1+random()*2);
  }
  g.fillStyle='#232222';
  for(let i=0;i<80;i++){
    const t=i*2.4,r=14*Math.sqrt(i);
    g.beginPath();
    g.arc(185+Math.cos(t)*r,310+Math.sin(t)*r,3+i*.039,0,2*Math.PI);
    g.fill();
  }
  g.textBaseline='middle';
  g.font='bold 126px Georgia, serif';
  g.fillText('Knowledge',350,251,634);
  g.fillText('Quarter',350,361,473);
  g.font='bold 58px Georgia, serif';
  g.fillText('Liverpool',351,446);
  g.fillStyle='#534f49';
  g.font='49px Georgia, serif';
  g.fillText('Where great discoveries are made',61,540,902);
  return new T.MeshLambertMaterial({map:texture(g),vertexColors:true});
}

export function foundationBuilding(T,buildings){
  const materials=pleasantArt(T),{art,brick,ashlar,mirror}=materials;
  const {root,orient,local,finish,solid,box,face,post,rod,contact,overhang,obstacle,slab,label}=exterior(T,buildings,materials);
  const sheet=new T.PlaneGeometry(),steel=0xabb1b1,shadow=0x555753,ink=0x1a3034,navy=0x18295a,
    wall=0xe9e2d5,ivory=0xecebe0,pi=Math.PI;
  const pane=(x,y,z,w,h,col)=>solid(sheet,x,y,z,w,h,1,col,mirror);
  orient(foundation);
  // The two skins share facet boundaries. On the lower level, pulling the
  // glazing back leaves a sheltered walk between the column line and glass.
  const step=(last-first)/bays;
  const band=(r,a,b,h,d,col)=>slab([[72,15.6],...curve(r,a,b)],h,d,col);
  const levels=[3.73,7.79,11.44,15.09,18.74];
  for(let n=0;n<levels.length;n++){
    const y=levels[n];
    band(16.19,first,last,y+.28,.55,n?0xb0ada3:0x8c887d);
    for(const dy of [-.28,.28])band(16.25,first,last,y+dy+.051,.085,shadow);
  }
  for(let i=0;i<bays;i++){
    const t=first+(i+.5)*step;
    const facet=(r,fn)=>local(...bend(r*Math.cos(step/2),t),pi/2-t,()=>fn(2*r*Math.sin(step/2)));
    facet(16,w=>{
      for(let j=1;j<5;j++){
        const bot=levels[j-1]+.27,top=levels[j]-.27,y=(bot+top)/2,h=top-bot;
        // A second plane of blinds, interior columns, ceiling panels and
        // desks stays visible beneath the reflected skyline.
        box(0,y,-2.64,w+.1,h+.16,.171,j===1?0x293c3c:0x607777);
        box(0,top-.429,-2.48,w+.02,.921,.231,0x9caea9);
        box(0,top-.267,-1.702,w,.43,1.782,0xa7b6af);
        if((i+j)%3!==0)box(.05,top-.519,-1.526,.706,.054,.68,0xffe2a3);
        if((i+j)%5===2)box(.675,y,-1.358,.247,h,.269,0xc6c8b7);
        if(j===1||i%3===0){
          box(0,bot+.674,-1.722,1.266,.092,.645,0x817659);
          box(-.112,bot+1.017,-1.786,.533,.399,.054,0x28383c);
        }
        if((i*3+j)%7===1)box(0,top-.711,-.322,w-.061,1.41,.058,0x97aaa7);
        pane(0,y,.018,w+.009,h+.08,[0x9db7ba,0xacc7bf,0xbececc,0xc2cfce][(i+j)%4]);
        box(-w/2,y,.046,.043,h+.06,.076,0x142931);
      }
      for(const y of levels){
        box(0,y,.177,w+.027,.426,.06,0xd7d4ca);
        box(-w/2-.009,y,.214,.022,.471,.022,shadow);
      }
      // The lettering crosses several panes rather than repeating per bay.
      if(i>=12){
        const [u,v,U,V]=art.rigby;
        face(0,6.058,.078,w,1.535,[u+U*(15-i)/4,v,U/4,V],0xf3f7e7);
      }
    });
    facet(14.95,w=>{
      const low=i>=13?-.335:0;
      box(0,1.621,-2.03,w+.05,3.726,.175,0x233b3c);
      box(0,1.093,-1.04,1.289,.872,.563,i%3?0xa5a78f:0x897461);
      box(0,1.567,-1.101,1.443,.081,.691,0xe9dec7);
      box(.189,1.843,-1.127,.536,.375,.116,ink);
      box(0,3.271,-.835,.691,.049,.848,0xffefb0);
      box(0,low+.18,0,w+.017,.47,.219,0x908476,brick);
      box(0,low+.438,0,w+.028,.084,.272,steel);
      pane(0,1.987+low/2,.019,w+.012,3.055-low,0x7b9d95);
      box(-w/2,1.723+low/2,.04,.067,3.48-low,.091,ink);
      box(0,3.341,.054,w,.105,.134,ink);
      if(i===0)face(0,1.846,.113,1.232,2.978,art.posters[3]);
      else{
        face(0,low+.787,.061,w-.045,.596,art.strip[i%4]);
        if(i%4===3)face(0,2.117,.071,1.079,.928,art.studio);
      }
    });
  }
  for(let i=0;i<=bays;i+=3){
    const t=first+i*step,[x,z]=bend(15.831,t),h=i>=15?3.818:3.478;
    post(x,3.46-h/2,z,.151,h,steel);
    post(x,3.46-h+.05,z,.179,.104,shadow);
    obstacle(x,z,.252,.252,3.48,-.35);
  }
  for(const i of [2,4,7]){
    const [x,z]=bend(16.57,first+i*step);
    post(x,.563,z,.059,1.117,steel);
    obstacle(x,z,.12,.12,1.127);
  }
  // End returns seal the wedge and tie it to the taller stone spine.
  for(const [t,s] of [[last,1],[first,-1]]){
    local(...bend(16,t),-t+(s<0?pi:0),()=>{
      for(let j=1;j<5;j++){
        const y=(levels[j-1]+levels[j])/2;
        box(-s*2.02,y,-.371,4.123,3.575,.19,0x455e5d);
        pane(-s*1.98,y,.024,3.966,levels[j]-levels[j-1]-.48,0xb3caca);
        box(-s*1.893,y,.061,.059,3.32,.082,ink);
        box(0,y,.018,.091,3.52,.095,ink);
      }
      for(const y of levels)box(-s*1.935,y,.022,4.269,.435,.087,0xcac7bc);
    });
  }
  // Return down Mount Pleasant. The circular tread noses turn towards a
  // recessed pair of doors and the bank of blue and green poster cases.
  for(const [i,[r,z,y]] of treads.entries()){
    const edge=nose(r,z),inner=treads[i+1];
    if(!inner){
      slab([doorstep[0],...edge],y,.184,0xb6a998);
      continue;
    }
    // Only fill the band between two nosings. A solid fan here would
    // cover the lower flight and the recessed landing at the door.
    const rim=d=>nose(inner[0]+d,inner[1]+d);
    slab([...edge,...rim(0).reverse()],y,.184,0xb6a998);
    slab([...rim(.054),...rim(0).reverse()],y+.004,.031,ivory);
    slab([...rim(.084),...rim(.061).reverse()],y+.003,.018,shadow);
  }
  for(let i=0;i<doorstep.length;i++){
    const a=doorstep[i],edge=line(a,doorstep[(i+1)%doorstep.length]);
    local(...a,edge.angle,()=>box(edge.len/2,-.182,0,edge.len+.012,.393,.033,0x827566));
  }
  for(let j=0;j<4;j++)box(82.994,-.332,24.711+.339*j,3.011,.006,.012,shadow);
  for(const r of [17.821,18.863]){
    const edge=(d)=>curve(d,-.92,.735,40);
    slab([...edge(r),...edge(r-.344).reverse()],.029,.016,0x766f65);
  }
  box(82.611,1.492,24.26,2.55,3.789,.477,ink);
  for(const x of [82.036,83.188]){
    pane(x,1.187,24.523,1.096,2.74,0x96aaa4);
    box(x,1.141,24.504,1.134,2.829,.021,0x234047);
    box(x,1.108,24.553,1.143,.052,.101,steel);
    box(x,2.701,24.553,1.143,.121,.101,steel);
    box(x,.98,24.642,.04,.67,.076,steel);
  }
  for(const x of [81.45,82.611,83.766])box(x,1.461,24.555,.074,3.532,.099,steel);
  box(83.927,1.44,24.47,.429,3.61,.114,ink);
  face(83.934,1.442,24.537,.42,3.408,art.posters[3]);
  finish('Career Studio · sixteen glazed bays and sheltered entrance');

  function office(x,y,z,w,h,ratio=.5){
    box(x,y,z,w+.104,h+.095,.142,ink);
    box(x,y,z+.08,w-.06,h-.094,.043,0x44625d);
    box(x,y+h*.318,z+.111,w-.093,h*.319,.017,0xa1b5a9);
    pane(x,y,z+.146,w-.062,h-.062,0xaeccc1);
    for(const t of [-1,1]){
      box(x,y+t*h/2,z+.132,w+.13,.062,.154,steel);
      box(x+t*w/2,y,z+.123,.053,h,.104,steel);
    }
    box(x+w*(ratio-.5),y,z+.131,.061,h,.102,steel);
    overhang(x,y-h/2-.035,z+.075,w+.14,.267);
  }
  box(72.75,11.238,24.23,17.26,22.476,18.84,wall,ashlar);
  box(72.75,22.512,24.23,17.396,.147,18.973,0xaca99e);
  box(67.31,11.032,13.58,6.88,22.046,15.84,wall,ashlar);
  for(let j=0;j<5;j++){
    const y=4.39+3.669*j;
    office(78.17,y,33.675,4.39,2.331,.21);
    office(65.587,y-.394,33.675,1.92,2.972);
  }
  for(const t of [64.489,66.676])box(t,11.295,33.862,.256,22.454,.57,wall,ashlar);
  face(71.168,19.135,33.705,7.211,1.882,art.brand);
  label('F O U N D A T I O N',70.046,8.747,33.718,5.464,.606,navy,false);
  label('B U I L D I N G',69.188,8.081,33.718,3.769,.602,navy,false);
  for(const x of [68.428,69.811,71.194]){
    box(x,.265,33.711,1.369,3.099,.152,0xb8bab6);
    box(x,.252,33.848,1.136,.058,.137,steel);
    box(x,-.378,33.802,.384,.184,.045,0x267047);
  }
  for(const x of [68.82,73.251,79.414]){
    box(x,2.46,33.809,.322,.191,.32,ink);
    box(x,2.405,33.977,.272,.089,.051,ivory);
  }
  local(81.38,33.65,pi/2,()=>{
    for(let j=0;j<5;j++)office(4.603,4.39+j*3.669,0,7.345,2.319);
    for(let j=0;j<3;j++){
      const x=2.276+j*2.46;
      box(x,1.447,.047,2.48,2.774,.128,steel);
      face(x,1.45,.122,2.422,2.697,art.posters[j]);
    }
  });
  local(64.05,15,-pi/2,()=>{
    for(let j=0;j<5;j++)for(let i=0;i<4;i++)office(2.44+i*4.482,4.37+3.669*j,.093,3.795,2.321);
  });
  // Brownlow Hill end pier, deep vertical glazing and glass canopy.
  local(78.81,0,pi,()=>{
    box(3.313,10.733,-1.277,6.741,21.461,2.577,wall,ashlar);
    for(let j=0;j<5;j++)office(3.899,5.394+3.295*j,.073,4.363,3.084,.46);
    box(3.845,1.781,.105,4.433,3.516,.222,ink);
    for(let j=0;j<4;j++)office(2.221+j*1.08,1.694,.185,1.033,3.211);
    box(3.844,3.608,1.147,5.085,.106,2.321,0x77918f);
    for(const t of [-1,1])rod(3.849+2.095*t,3.657,2.171,3.849+2.095*t,4.508,.114,.031,steel);
    box(-.237,10.733,-1.13,.63,21.461,2.328,wall,ashlar);
  });
  // Continue the two granite courses from the shops up to the crossing.
  // The sign cuts diagonally across the end of the bed, facing the junction.
  local(76.44,-5.686,pi+.028,()=>{
    box(2.2,.34,0,4.4,.68,1.74,0x756761);
    for(let j=0;j<2;j++)for(let i=0;i<5;i++)
      box(.44+i*.88,.188+j*.301,0,.867,.289,1.78,(i+j)%2?0xbda599:0xc2a795);
    box(2.2,.671,0,4.4,.096,1.85,0x9d9282);
    box(2.2,.719,0,4.22,.019,1.56,0x483a27);
    local(1.32,0,-.79,()=>{
      box(0,1.38,0,2.08,1.32,.17,0xd8d2c1);
      solid(sheet,0,1.38,.088,2.08,1.32,1,0xffffff,quarterStone(T),[0,0,1,1]);
    });
    const shrub=campusArt(T).shrub,bush=new T.SphereGeometry(1,12,8);
    const random=rng(741);
    // Keep all tall growth behind the slab. The exposed triangle at the
    // crossing has ankle-high plants below even the small inscription.
    for(const side of [-1,1])for(let x=side<0?1.55:2.42;x<4.4;x+=.48){
      solid(bush,x,1.02,side*.36,.48,.49+random()*.15,.45,0x91af83,shrub);
    }
    for(let i=0;i<50;i++){
      const x=.15+random()*1.48,z=.08+random()*.55;
      if(x>z+1)continue;
      solid(bush,x,.75,z,.16,.05+random()*.049,.14,i%2?0xa4c981:0x86ae61,shrub);
    }
    obstacle(2.2,0,4.4,1.85,2.04);
  });
  finish('Foundation Building · ashlar spine, rear stair and Brownlow return');
  // Enclosed lower service court with an open flight from the Hart side.
  box(65.006,-.104,35.095,.055,.244,3.216,shadow);
  box(66.352,-.664,36.622,2.784,1.357,.128,0x817768,brick);
  for(let j=0;j<8;j++)box(68.06+j*1.034,-wellDepth+.002,35.138,.016,.008,3.018,shadow);
  box(70.705,-wellDepth-.142,35.109,11.454,.284,3.222,0x837e75);
  box(70.677,-.633,33.511,11.4,1.292,.32,0xada699,brick);
  for(let j=0;j<8;j++){
    const y=-wellDepth*(j+1)/8,x=65.17+j*.34;
    box(x,y-.614,35.1,.347,1.228,3.196,0xb1a794);
    box(x+.147,y-.013,35.1,.057,.036,3.186,ivory);
  }
  for(const [x,z,w,d] of [[72.059,36.59,8.677,.246],[76.256,35.069,.241,3.229]]){
    box(x,-.126,z,w,2.351,d,0x90816f,brick);
    box(x,1.059,z,w+.038,.085,d+.045,shadow);
    obstacle(x,z,w,d,1.096,-wellDepth);
  }
  for(let i=0;i<5;i++)post(65+i*.68,.199,36.512,.037,1.591,ink);
  for(let i=0;i<4;i++)rod(65,.238+i*.244,36.51,67.731,.238+i*.244,36.51,.021,ink);
  obstacle(66.37,36.51,2.732,.087,1.027,-wellDepth);
  rod(65,1,33.954,67.737,1-wellDepth,33.954,.041,steel);
  for(const x of [65.101,66.416,67.665])post(x,.498-(x-65)*wellDepth/2.737,33.956,.037,1.216,steel);
  contact(72.029,.028,36.72,8.526,1.08);
  finish('Foundation Building · lower service steps');
  return root;
}
