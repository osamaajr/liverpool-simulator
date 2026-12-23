import {quadSeats} from './quad-seats.js';
import {cycleGreen} from './bicycle.js';
// Courtyard furniture follows the axes of the four surrounding façades.
// Local +z points into the court. Keep the approaches to the two vaults free.
import {exterior,line} from './exterior.js';
import {holtGarden} from './holt-garden.js';
import {campusArt} from './campus-art.js';
import {broadleafTrees} from '../planting.js';
import {rng} from '../geom.js';

export function quadCourt(T,buildings,turf){
  const materials=campusArt(T),{shrub}=materials;
  const model=exterior(T,buildings,materials);
  const {sit,root,local,orient,box,post,solid,arc,obstacle,rod,finish}=model;
  const r=rng(1973),pi=Math.PI,iron=0x292930,silver=0x909490,stone=0xc5b399,earth=0x574236;
  const ball=new T.IcosahedronGeometry(1,1);
  function fence(x,z,w){
    for(const y of [.22,.967])box(x,y,z,w,.05,.061,iron);
    const n=Math.ceil(w/.148);
    for(let j=0;j<=n;j++){
      const X=x+(j/n-.5)*w;
      box(X,.585,z,.029,1.04,.029,iron);
      if(j%6===0)post(X,.586,z,.037,1.17,iron);
    }
    obstacle(x,z,w,.092,1.13);
  }
  function cycles(x,z,n,bike=false){
    const tyre=new T.TorusGeometry(.326,.024,5,22);
    for(let i=0;i<n;i++)local(x+i*.951,z,pi/2,()=>{
      for(const s of [-1,1]){
        post(.38*s,.407,0,.027,.791,silver);
        post(.38*s,.042,0,.069,.056,iron);
      }
      box(0,.797,0,.79,.053,.053,silver);
      obstacle(0,0,.84,.09,.83);
      if(!bike||i!==n-1)return;
      local(.05,.157,.08,()=>{
        for(const u of [-.543,.543]){
          solid(tyre,u,.369,0,1,1,1,iron);
          for(let j=0;j<9;j++){
            const a=j*pi/9,dx=.313*Math.cos(a),dy=.313*Math.sin(a);
            rod(u-dx,.369-dy,0,u+dx,.369+dy,0,.004,silver);
          }
        }
        const frame=[[-.543,.369],[-.074,.347],[.409,.878],[-.229,.858],[-.543,.369]];
        for(let j=1;j<frame.length;j++)rod(...frame[j-1],0,...frame[j],0,.022,cycleGreen);
        rod(-.074,.347,0,-.255,1.013,0,.024,iron);
        rod(.543,.369,0,.376,1.131,0,.021,silver);
        box(-.239,1.022,0,.236,.072,.129,iron);
        box(.376,1.121,0,.047,.048,.491,iron);
        obstacle(0,0,1.76,.32,1.14);
      });
    });
  }
  function grate(x,z){
    box(x,.017,z,.416,.03,.416,iron);
    for(let k=-3;k<=3;k++)box(x+.051*k,.034,z,.022,.008,.38,0x716961);
  }
  orient(line([-1.3,-31.8],[18.3,-33.8]));
  fence(6.91,1.18,12.84);fence(20.49,1.39,4.52);
  for(const x of [.49,13.33,18.23,22.75])local(x,.71,pi/2,()=>fence(0,0,.97));
  cycles(24.09,1.76,5,true);
  holtGarden(T,model,materials,turf);
  // Rows of individual steel studs cross the approach to the gate,
  // outside the diagonal footprint of Red Between.
  const cap=new T.CylinderGeometry(.013,.019,.011,6,1,true);
  const top=new T.CircleGeometry(.013,6).rotateX(-Math.PI/2);
  function stud(x,z){
    solid(cap,x,.0175,z,1,1,1,0x716d68);
    solid(top,x,.023,z,1,1,1,0xd6d4cb);
  }
  for(const z of [.69,4.81])for(let i=0;i<5;i++)for(let j=-29;j<=29;j++)
    stud(16.66+j*.089,z+i*.081);
  for(const x of [14.16,18.83])for(let i=0;i<4;i++)for(let j=0;j<43;j++)
    stud(x+i*.085,1.09+j*.085);
  for(const x of [2.6,12.9,19.3,30.2])grate(x,9.85);

  // Low parapets curl back to meet the Ashton doorway.
  orient(line([29.4,-22.5],[31.7,8.5]));
  const mid=15.542;
  for(const s of [-1,1]){
    const x=mid+9.61*s;
    box(x,.339,2.218,10.92,.647,.338,0x947361);
    box(x,.691,2.218,11.07,.117,.421,stone);
    box(x,.048,1.24,10.91,.073,1.602,earth);
    obstacle(x,1.38,10.92,2.01,.79);
    box(mid+15*s,.424,1.217,.43,.814,2.41,stone);
    for(let j=0;j<17;j++)solid(ball,x+.606*(j-8),.399,1.26,.51,.339+r()*.222,.686,0x9faf7b,shrub);
    local(mid+4.15*s,1.051,-s*pi/4,()=>{
      arc(0,0,1.33,pi/4,.015,.658,.341,0x947361);
      arc(0,0,1.379,pi/4,.65,.755,.444,stone);
      for(let i=-2;i<=2;i++)local(0,0,i*pi/10,()=>obstacle(0,1.15,.396,.416,.76));
    });
    grate(mid+s*6.3,4.14);
  }
  // West court, beyond the entrance of Harrison Hughes.
  const west=line([-16.2,22.4],[-20.5,-5.7]);
  orient(west);
  // A clear threshold in front of the glazed arch. The racks sit
  // beside the projecting bay. The railings protect both window wells.
  cycles(23.58,1.56,5,true);
  for(const x of [2.16,17.8,23.5])grate(x,3.93);

  // Keep the arches clear. The young trees line the north return.
  const north=line([-35.4,-22.8],[-.6,-25.9]);
  orient(north);
  cycles(22.4,1.93,4);fence(30.61,1.21,6.91);
  for(const [axis,trees] of [
    [west,[[28.41,2.32,.83],[34.87,2.26,.66]]],
    [north,[12.24,15.62,19,22.38,25.76,29.14].map(x=>[x,3.03,.62])]
  ]){
    orient(axis);
    root.add(broadleafTrees(buildings,trees.map(([x,z,k])=>[...axis.xy(x,z),k,true,true])));
    for(const [x,z] of trees){
      box(x,.012,z,1.45,.009,1.46,earth);
      for(const s of [-1,1]){
        box(x+s*.703,.022,z,.037,.017,1.44,iron);
        box(x,.022,z+s*.703,1.39,.017,.037,iron);
        box(x+s*.242,.022,z,.038,.017,.517,iron);
        box(x,.022,z+s*.239,.447,.017,.038,iron);
      }
      for(let i=-8;i<=8;i++){
        const u=x+i*.082;
        if(Math.abs(i)>2)box(u,.021,z,.048,.014,1.38,iron);
        else for(const s of [-1,1])box(u,.021,z+s*.474,.048,.014,.432,iron);
      }
    }
  }
  // Drainage channels end flush with the coursing beside the lawn.
  orient(line([0,0],[1,0]));
  quadSeats(model);
  for(const [x,z] of [[-21.86,-12.73],[-5.59,-16.58],[-12.22,16],[-10,30],[12,24],[22.18,-19.52],[-37,-12]])grate(x,z);
  // Curved timber seat and two sweeps of box beside the Victoria Building.
  orient(line([34.1,26.7],[-6.19,31.64]));
  local(21.17,4.98,0,()=>{
    for(let i=0;i<6;i++)arc(0,-4.12,4.4-i*.103,.333,.469,.55,.091,0x8d5036);
    for(const a of [-.295,0,.295])local(0,-4.12,a,()=>{
      box(0,.246,4.09,.166,.46,.617,stone);
      obstacle(0,4.09,1.06,.61,.55);
      sit(0,.55,4.11,.95);
    });
  });
  for(const s of [-1,1])local(21.17,-39,0,()=>{
    const radius=s<0?43.31:45.22;
    local(0,0,s*.213,()=>{
      arc(0,0,radius,.154,.018,.221,1.39,stone);
      arc(0,0,radius-.086,.152,.212,.254,1.21,earth);
      for(let i=-10;i<=10;i++)local(0,0,i*.01452,()=>{
        solid(ball,0,.481,radius-.693,.606,.372+r()*.213,.635,0x9bb07f,shrub);
        obstacle(0,radius-.687,.655,1.32,.891);
      });
    });
  });
  for(const x of [1.39,15.23,20.49,33])grate(x,5.63);
  finish('Quadrangle · Red Between, gardens and street furniture');
  return root;
}
