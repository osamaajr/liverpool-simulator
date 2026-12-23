import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {vehicle} from '../parking.js';
import {streetPoint} from './pleasant-road.js';
import {campusArt} from './campus-art.js';
import {inside,rng} from '../geom.js';
import {surface} from '../garden.js';
import {boundaryWall,houseLanding} from './cathedral-drive.js';
import {line} from './exterior.js';

// Two different ranges share one mapped footprint (w44722593). Their
// street elevations and first-floor bay counts follow the 2025 listing,
// Historic England 1493183. Heights and individual bay widths are estimates.
const house=line([-41.6,212.3],[-31.8,182.7]);
const convent=line([-20.9,186.3],[-13.3,164.5]);
// The back gardens are between the house and the podium links.
// The two mature trees by the house are already in hartTrees.
export const cathedralHouseTrees=[
  [-61.32,181.22,0,1.16,1.39],[-46.42,175.94,0,1.27,1.47],
  [-38.54,161.7,0,1.31,1.47],[-26.57,158.9,0,1.06,1.25],
  [...house.xy(11.79,5.22),0,.91,1.57]
];

export function cathedralHouse(m,materials){
  const {ashlar,timber}=materials;
  const {box,orient,local,face,finish,contact,overhang,rod}=m;
  const glass=0x425353,slate=0x3d4347,stone=0xeee9dc,trim=0x958e80,oak=0xa37c58,pi=Math.PI;
  // Set the glass behind the stone reveals and the projecting slate sill.
  function window(x,y,w,h,lights=false){
    box(x,y,.051,w+.126,h+.117,.146,slate);
    box(x,y,.127,w,h,.024,glass);
    m.glass(x,y,.145,w,h,0x839693);
    for(const s of [-1,1])box(x+s*(w/2+.026),y,.105,.057,h+.118,.209,0xd6d2c7,ashlar);
    if(lights){
      for(const s of [-1,1])box(x+s*w*.264,y,.159,.05,h,.074,0xc8c6bc);
      box(x,y+h*.198,.166,w,.055,.089,0xb1ac9f);
    }
    box(x,y-h*.5-.056,.14,w+.19,.078,.293,0x555858);
    overhang(x,y-h*.5-.102,.029,w+.22,.16);
  }
  function upper(x,apron){
    const w=apron?2.71:2.08;
    window(x,5.333,w,2.19,true);
    box(x,6.732,.066,w+.11,.477,.121,0x606568);
    for(const s of [-1,1])box(x+s*(w/2+.026),6.732,.126,.052,.477,.08,trim);
    if(!apron){
      for(const s of [-1,1])box(x+s*w*.49,5.332,.183,.071,2.208,.038,0xebeae2);
      box(x,4.271,.174,w,.069,.041,0xebeae2);
    }
    if(apron){
      box(x,3.837,.063,w+.126,.702,.119,0xc5c8c4);
      for(const i of [-1,0,1])box(x+i*w*.5,3.837,.13,.025,.695,.022,0x777b7b);
    }
  }
  function entrance(x,name){
    box(x,1.374,.054,2.61,2.735,.164,slate);
    if(name==='convent')box(x,1.334,.156,1.302,2.561,.095,0xedece3);
    else box(x,1.334,.156,1.302,2.561,.095,0x8b7467,timber);
    box(x,.104,.276,2.658,.11,.491,0xbdb8a9);
    box(x,1.313,.205,.012,2.537,.01,slate);
    contact(x,.056,.1,2.91,1.173);
    for(const s of [-1,1]){
      box(x+s*.943,1.414,.148,.47,2.35,.044,glass);
      m.glass(x+s*.943,1.414,.173,.47,2.35);
      box(x+s*.943,.174,.19,.548,.209,.123,trim);
      box(x+s*.468,1.439,.214,.122,1.76,.047,glass);
      rod(x+s*.133,.88,.292,x+s*.133,1.44,.292,.023,trim);
    }
    box(x,2.904,.323,3.18,.443,.988,0x696965);
    for(let i=-19;i<=19;i++)box(x+i*.08,2.904,.825,.021,.419,.024,0x938f82);
    overhang(x,2.68,.03,3.211,.657);
    if(name==='house'){
      face(x,1.703,.222,.79,.094,materials.art.text('CATHEDRAL HOUSE'),stone);
      box(x-1.45,1.334,.05,.143,.332,.088,slate);
      for(const h of [1.24,1.31,1.38])box(x-1.45,h,.098,.073,.028,.013,trim);
    }
    if(name==='convent'){
      box(x+1.587,2.454,.147,.254,.277,.304,0x56544d);
      box(x+1.587,2.404,.313,.201,.137,.038,0xf9f1da);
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
  box(7.02,.598,.01,14.05,.199,.026,0x383834);
  local(house.len-.04,0,0,()=>{
    shell(9.14,12.15,3.61);
    entrance(2.4);
    window(6.67,2.02,3.04,.47);
    // Barrel rooflights over the link rooms.
    const vault=new T.CylinderGeometry(.59,.59,5.74,12,1,false,-pi/2,pi).rotateX(-pi/2);
    for(let i=0;i<3;i++){
      const x=1.67+i*2.814;
      box(x,3.672,-6.04,1.316,.128,5.83,trim);
      m.solid(vault,x,3.71,-6.04,1,.73,1,0xa2b6bb);
    }
    local(4.57,-12.15,pi,()=>{
      for(const x of [-2.87,0,2.87])window(x,2.25,2.415,.518);
    });
  });
  for(const s of [-1,1])local(house.len/2,-6.075+s*6.075,s<0?pi:0,()=>{
    for(let i=0;i<4;i++){
      const x=(i-1.5)*7.45;
      upper(x,true);
      if(i<3)window(x+3.725,5.76,2.35,.49);
    }
    if(s>0){
      for(const [x,n] of [[-13.65,7],[-5.41,5],[2.93,2],[13.18,2]])
        for(let i=0;i<n;i++)window(x+i*.991,1.918,.463,2.111);
      m.matrix.elements[13]=.46;
      entrance(9.354,'house');
    }else{
      for(const [x,n] of [[-13.91,2],[-7.45,3],[-2.45,5],[4.62,2],[13.18,2]])
        for(let i=0;i<n;i++)window(x+i*.924,1.747,.463,2.111);
      box(-10.019,1.35,.09,2.313,2.7,.186,slate);
      for(const t of [-1,1]){
        m.glass(-10.019+t*.571,1.417,.19,1.056,2.357);
        rod(-10.019+t*.109,.977,.251,-10.019+t*.109,1.436,.251,.022,trim);
      }
    }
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
      for(let i=0;i<9;i++)window(-2.63+i*1.53,1.72,.457,2.087);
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
  finish('Cathedral House · former convent and link');
  gardens(m,materials);
  forecourt(m,materials);
}

// Historic England 1493183 describes two enclosed passages to the
// cathedral. Their approximate centres follow the satellite roof lines.
function gardens(m,{ashlar}){
  const {orient,local,box,rod,obstacle,post,finish}=m;
  orient(house);
  for(const [x,z0,z1] of [[7.45,-24.65,-12.12],[43.3,-30.08,.69]]){
    const length=z1-z0,z=(z0+z1)/2;
    box(x,1.796,z,2.844,3.596,length,0xe4ddd1,ashlar);
    box(x,.128,z,2.865,.256,length,0x383d3d);
    box(x,3.632,z,3.015,.147,length,0x979995);
    box(x,3.707,z,2.874,.037,length,0x6e7575);
    obstacle(x,z,2.844,length,3.725);
  }
  // Openwork stairs at the garden end of each wing. They belong
  // to the private buildings, which remain closed to the player.
  function stair(x,z,angle){
    local(x,z,angle,()=>{
      box(0,3.56,0,1.28,.1,1.1,0x6a716f);
      for(let i=0;i<20;i++){
        const u=.76+i*.26,y=3.44-i*.175;
        box(u,y,0,.274,.057,1.08,0x575e62);
        if(i%4===0)for(const side of [-1,1])post(u,y+.465,side*.534,.019,.97,0x4d5557);
      }
      for(const side of [-1,1]){
        const v=side*.524;
        rod(.56,3.428,v,5.68,.018,v,.068,0x495459);
        rod(.56,4.48,v,5.68,1.07,v,.029,0x6c7477);
        post(.51,1.78,v,.062,3.56,0x575e62);
      }
      obstacle(2.56,0,6.37,1.1,4.45);
    });
  }
  stair(39.64,-12.83,Math.PI/2);
  orient(convent);
  stair(21.58,-12.05,Math.PI);
  local(21.58,-11.27,Math.PI,()=>{
    box(0,4.951,.258,1.217,2.69,.234,0x4d5557);
    m.glass(0,5.207,.384,1.013,1.908);
  });
  finish('Cathedral House · covered links and garden stairs',139);
}

const lawn=[[-41.6,212.3],[-37.12,198.88],[-26.72,202.2],streetPoint(146,7.4),houseLanding];
const rise=.51,toe=17.27,landing=23.4,stop=26.64;
const rampY=x=>rise*Math.min(1,(x-toe)/(landing-toe));
export function cathedralHouseFloor(x,z){
  if(x< -42||x> -26||z<185||z>216)return;
  if(inside([lawn],x,z))return rise;
  const u=(x+41.6)*Math.cos(house.angle)-(z-212.3)*Math.sin(house.angle);
  const v=(x+41.6)*Math.sin(house.angle)+(z-212.3)*Math.cos(house.angle);
  if(u>=toe&&u<=stop&&v>=0&&v<=2.13)return rampY(u);
}

// Keep the entrance clear between the parked vehicles. The concrete
// grass lattice continues up to the paved threshold on the west side.
function forecourt(m,mat){
  const {matrix,orient,local,box,solid,rod,post,finish,obstacle}=m;
  const {shrub}=campusArt(T),rand=rng(44722593);
  const grey=0xa29d90,iron=0x3e4749,white=0xedece3;
  const grid=mat.canvas(256,256);
  grid.fillStyle='#b0ada2';grid.fillRect(0,0,256,256);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
    const x=i*32,y=j*32;
    grid.fillStyle='#757571';grid.fillRect(x+4,y+4,23,23);
    grid.fillStyle=rand()>.55?'#737c5d':'#858379';grid.fillRect(x+6,y+7,20,19);
    for(let k=0;k<40;k++){
      grid.fillStyle=rand()>.5?'#645f5242':'#f2f1e635';
      grid.fillRect(x+rand()*32,y+rand()*32,1.6,1.8);
    }
  }
  const paving=new T.MeshLambertMaterial({map:mat.texture(grid),vertexColors:true});
  paving.userData.uv=true;
  function patch(points,y,material,colour){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    solid(new T.ShapeGeometry(shape).rotateX(-Math.PI/2),0,y,0,1,1,1,colour,material);
  }
  matrix.identity();
  const grass=surface(true);
  grass.vertexColors=grass.userData.uv=true;
  m.slab(lawn,.504,.506,0x787260);
  patch(lawn,rise,grass,0xe8efda);
  patch([lawn[1],[-31.75,182.66],[-20.91,186.28],convent.xy(6.28,0),
    streetPoint(108,7.4),streetPoint(119.7,7.4),streetPoint(131.4,7.4),lawn[2]],.044,paving,0xe7e4dc);
  orient(convent);
  box(4.58,.042,1.19,3.02,.028,2.38,0xbdb9ad);
  for(let i=1;i<5;i++)box(4.58,.057,i*.474,3.02,.005,.017,grey);
  // Dropped crossing opposite the university service drive.
  const drive=line(streetPoint(119.7,4.18),streetPoint(119.7,7.4));
  orient(drive);
  box(1.63,.038,0,3.4,.024,3.5,0x858687);
  for(const s of [-1,1]){
    const z=s*1.75;
    box(1.58,.061,z,3.19,.074,.11,0xbdb9ad);
    box(1.15,.048,z+s*.64,1.86,.009,1.11,0x696967);
    for(let i=0;i<12;i++)for(let j=0;j<7;j++)
      box(.34+i*.147,.055,z+s*(.19+j*.147),.055,.011,.055,0x898884);
    for(const offset of [.26,.47]){
      box(1.625,.057,z-s*offset,3.25,.007,.074,0xe0be58);
      for(let i=0;i<6;i++){
        const a=i*Math.PI/12,b=a+Math.PI/12;
        rod(-offset*Math.cos(a),.053,z-s*offset*Math.sin(a),
          -offset*Math.cos(b),.053,z-s*offset*Math.sin(b),.037,0xe0be58);
      }
    }
  }
  // The landing is level with the grass, the open end meets the setts.
  orient(house);
  m.profile([[toe,.006],[landing,rise],[stop,rise],[stop,-.015],[toe,-.015]],0,2.13,grey);
  for(const z of [.36,2.04]){
    const end=z<1?landing:stop;
    for(const [a,b] of [[toe,landing],[landing,end]]){
      if(a===b)continue;
      const n=Math.ceil((b-a)/1.36);
      for(let i=0;i<=n;i++){
        const x=a+i*(b-a)/n;
        post(x,rampY(x)+.48,z,.027,.96,white);
      }
      for(const h of [.47,.96])rod(a,rampY(a)+h,z,b,rampY(b)+h,z,.029,white);
    }
    obstacle((toe+end)/2,z,end-toe,.055,1.46);
  }
  rod(stop,1.47,.28,stop,1.47,2.04,.029,white);
  for(const v of [.28,1.18])post(stop,.99,v,.027,.96,white);
  obstacle(stop,1.16,.065,1.75,1.46);
  // Satellite footprint w264210367 and the two cars in the 2025 view.
  const cars=[];
  for(const [x,z,colour,type] of [[17.32,8.04,0x9e302b,0],[28.61,7.16,0x81898d,2]]){
    local(x,z,Math.PI,()=>{
      cars.push(vehicle(T,mat.paint,colour,type).translate(0,.044,0).applyMatrix4(matrix));
      obstacle(0,0,type?4.43:3.94,1.86,type?1.7:1.46);
    });
  }
  const vehicles=new T.Mesh(mergeGeometries(cars),mat.paint);
  vehicles.name='Cathedral House · forecourt vehicles';
  vehicles.userData.limit=140;
  m.root.add(vehicles);
  const tuft=new T.IcosahedronGeometry(1,1);
  for(let i=0;i<12;i++){
    const x=.354+i*.573;
    box(x,.846,.918,.582,.662,.83,0x788f49,shrub);
    for(const side of [-1,1])solid(tuft,x+.096*side,1.171,.918+.247*side,.429,.227,.309,0x8fa95a,shrub);
  }
  obstacle(3.51,.918,6.96,.85,1.3);
  for(const x of [1.06,6.44]){
    post(x,1.11,1.95,.074,1.2,0x62543b);
    solid(tuft,x,2.019,1.95,.827,.811,.827,0x688641,shrub);
    for(let i=0;i<17;i++){
      const a=i*2.4;
      solid(tuft,x+.557*Math.cos(a),2.02+.78*(rand()-.5),1.95+.557*Math.sin(a),.336,.409,.366,0x799a4c,shrub);
    }
    obstacle(x,1.95,1.32,1.32,2.83);
  }
  finish('Cathedral House · forecourt, ramp and south garden',151);

  // Thin sandstone courses line up with the sacristy garden wall.
  for(const [start,end] of [[108,117.95],[121.45,146]]){
    matrix.identity();
    boundaryWall(T,m,streetPoint(start,start===108?7.62:7.4),streetPoint(end,7.4));
  }
  const sign=mat.canvas(256,128);
  sign.fillStyle='#b83129';sign.fillRect(0,0,256,128);
  sign.fillStyle='#fff';sign.font='bold 46px Arial';sign.textAlign='center';
  sign.fillText('CAUTION',128,58,238);
  sign.font='bold 28px Arial';sign.fillText('VEHICLES',128,103);
  const warning=new T.MeshLambertMaterial({map:mat.texture(sign),vertexColors:true});
  for(const [d,end] of [[117.5,111],[121.9,131.4]]){
    const a=streetPoint(d,7.4),b=streetPoint(end,7.4);
    const f=line(a,b),n=Math.ceil(f.len/1.57);
    orient(f);
    for(let i=0;i<=n;i++)post(i*f.len/n,.921,0,.027,.737,iron);
    for(const y of [.746,1.271])rod(0,y,0,f.len,y,0,.026,0xbabfc1);
    obstacle(f.len/2,0,f.len,.09,1.29);
    local(.419,0,d<end?Math.PI:0,()=>{
      box(0,.989,0,.743,.363,.047,iron);
      solid(new T.PlaneGeometry(),0,.989,.027,.72,.352,1,0xffffff,warning,[0,0,1,1]);
    });
  }
  finish('Cathedral House · boundary and crossover',150);
}
