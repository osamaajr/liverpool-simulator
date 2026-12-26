import {exterior} from './exterior.js';
import {campusArt} from './campus-art.js';
import {bicycle} from './bicycle.js';
import {surface} from '../garden.js';
import {rng} from '../geom.js';
import {chathamWalk,promenades,lawns,rectangle,treeSeats,hubRow} from './south-plan.js';
import {justiceGarden,residenceGardens} from './south-gardens.js';
import {rendallWalk} from './rendall-walk.js';

const ash=0xb7b0a4,cream=0xe5dac7,steel=0x929ca0,rail=0x383f42,black=0x242833;
const pi=Math.PI;

// Only the hard landscaping is above the campus sheet. Reuse its metre
// coordinates as UVs so a joint continues through adjacent polygons.
function paving(T,m){
  const flag=surface(false),grass=surface(true);
  for(const material of [flag,grass]){
    material.vertexColors=material.userData.uv=true;
    material.side=T.FrontSide;
  }
  function patch(points,tint=0xfffcf9,y=.012,k=1,material=flag){
    const g=new T.ShapeGeometry(new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z))));
    const uv=g.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*k,uv.getY(j)*k);
    m.solid(g.rotateX(-pi/2),0,y,0,1,1,1,tint,material);
  }
  function area(a,b,c,d,...args){patch(rectangle(a,b,c,d),...args)}
  for(const p of promenades)patch(p);
  // Red-brown setts on Chatham, buff flags against the buildings. Grey
  // cross strip runs from the threshold on Law's east face to the trees.
  area(-2.02,-36.9,2.02,74.6,0xc9a9a0,.018,2.45);
  for(const s of [-1,1]){
    m.box(s*2.08,.018,18.84,.127,.011,111.52,cream);
    m.box(s*2.191,.016,18.84,.063,.009,111.52,0x68635e);
  }
  area(-11.48,-.17,-2.27,6.08,0x838690,.023,1.25);
  area(2.26,-2,119.94,.53,0xe1d6cb,.019,2.38);
  area(7,23.1,42.55,24.86,0xd6c5b4,.019,2);
  area(-42.7,21.65,-11,34.62,0xf5f5f7,.018,2.36);
  area(-27.38,34.62,-24.05,41.2,0xf2f1eb,.018,2.38);
  // The lighter east/west bands cross the red break courses in Vine Court.
  area(18.37,33.4,21.04,41.86,0xfffcf9,.021);
  area(20.9,30,42.15,54.93,0xe3e0da,.017,1.15);
  area(8.1,26.25,27.97,29.57,0xd9d2cc,.018,1.1);
  area(7.8,33.1,28.13,33.37,0xbc795d,.023);
  area(22.51,33.34,22.78,52.96,0xca896e,.023);
  area(7.3,29.62,32.84,29.91,0xc78165,.023);
  area(28.12,24.9,28.4,54.85,0xc78165,.023);
  area(31.96,29.9,32.25,54.85,0xc78165,.023);
  area(60.36,50.06,75.4,99.05,0xf7efdd,.018,1.44);
  for(const x of [63.77,68.91,73.28])area(x,50.6,x+.23,99.05,0xcb886f,.024);
  for(const z of [55.02,74.2,93.38])area(60.45,z,75.56,z+.29,0xd39479,.027);
  area(75.6,49.63,92.52,49.92,0xcc866a,.018);
  area(92.23,35.83,92.52,49.69,0xcc866a,.023);
  area(92.52,35.83,127,36.12,0xc47c66,.018);
  area(89.38,38.41,127,38.66,0xd38f76,.021);
  for(const lawn of lawns)area(...lawn,0xbfd59a,.028,1,grass);
  area(-38.85,25.04,-37.7,33.18,0xd7ccb9,.031);
  area(-44.76,9.47,-39.62,19.1,0xd1deaf,.023,.94,grass);
  // At the two southern corners, close the gaps left where the actual
  // building rounds back from the right-angled cadastral footprint.
  area(3.52,92,15,100.23,0xfffaf2,.018);
  area(119.4,91.2,129.82,98.6,0xfffff3,.018);
  m.finish('Chatham Street · setts, flags, garden lawns and Myrtle pavement');
}

export function southWalk(T,buildings){
  const art=campusArt(T),m=exterior(T,buildings,art),r=rng(487);
  const {box,obstacle,solid,post,rod,sit,local,contact,finish}=m,cycle=bicycle(T,m);
  const leaf=new T.IcosahedronGeometry(1,0),cone=new T.CylinderGeometry(.323,.119,.479,10);
  m.orient(chathamWalk);
  paving(T,m);
  function hedge(x,z,w,d,h=.57){
    box(x,.058,z,w,.086,d,0x645441);
    const n=Math.ceil(w/.64),k=Math.ceil(d/.64);
    for(let j=0;j<n;j++)for(let i=0;i<k;i++)
      solid(leaf,x+w*((j+.5)/n-.5),.31,z+d*((i+.5)/k-.5),.56*w/n+.14,h*.54+r()*.08,.56*d/k+.14,
        j%2?0x678544:0x5b7637,art.shrub);
    obstacle(x,z,w,d,h+.05);
  }
  function bench(x,z,a,w=2.05){
    local(x,z,a,()=>{
      for(const s of [-1,1]){
        const u=s*(w/2-.104);
        rod(u,.041,.32,u,.49,.211,.034,steel);
        rod(u,.041,-.28,u,.74,-.218,.034,steel);
        rod(u,.445,-.224,u,.448,.246,.033,steel);
        rod(u,.448,.192,u,.71,.18,.028,steel);
        rod(u,.71,.18,u,.71,-.24,.032,steel);
        box(u,.036,0,.104,.041,.65,rail);
      }
      for(let j=0;j<5;j++)box(0,.485,-.18+j*.096,w,.061,.083,j%2?0x845840:0x976343);
      for(let j=0;j<4;j++)box(0,.635+j*.102,-.24-.018*j,w,.084,.044,j%2?0x875c45:0x724c39);
      obstacle(0,0,w,.61,1);sit(0,.51,.012,w-.27);contact(0,.034,-.36,w+.12,.92);
    });
  }
  function lamp(x,z,arm=false){
    post(x,2.46,z,.068,4.9,arm?rail:steel);
    post(x,.57,z,.096,1.14,arm?rail:steel);
    if(arm){
      rod(x,4.74,z,x+.55,4.89,z,.035,rail);
      post(x+.59,4.82,z,.295,.123,rail);
      post(x+.59,4.737,z,.235,.062,0xfff9d4);
    }else{
      solid(cone,x,4.84,z,1,1,1,0xe6e4d4);
      post(x,5.11,z,.353,.079,rail);
      for(const s of [-1,1])rod(x+s*.112,4.62,z,x+s*.316,5.106,z,.016,rail);
    }
    obstacle(x,z,.145,.145,5);
  }
  function bin(x,z){
    post(x,.519,z,.307,.985,rail);
    post(x,1.006,z,.331,.096,black);
    post(x,1.059,z,.212,.012,0x17161b);
    for(const y of [.113,.875])post(x,y,z,.313,.039,steel);
    obstacle(x,z,.62,.62,1.07);
  }
  function racks(x,z,a,count){
    local(x,z,a,()=>{
      for(let j=0;j<count;j++){
        const u=(j-(count-1)/2)*1.04;
        for(const s of [-1,1]){
          post(u,.413,s*.428,.028,.8,steel);
          rod(u,.811,s*.428,u,.893,s*.349,.028,steel);
        }
        rod(u,.893,-.349,u,.893,.349,.028,steel);
        if(j===1||j===count-2)local(u+.134,.02,pi/2-.064,cycle);
      }
      obstacle(0,0,count-.72,1.29,1.03);
    });
  }
  for(const [x,z] of treeSeats){
    box(x,.092,z,1.91,.135,1.76,0x4f4436);
    for(const edge of [-1,1])box(x+edge*1.108,.096,z,.074,.156,1.78,ash);
    for(const s of [-1,1]){
      hedge(x+s*.893,z,.449,1.74,.47);
      bench(x,z+s*1.018,s<0?pi:0,1.94);
    }
  }
  for(const z of hubRow){
    hedge(-2.9,z,.96,2.22);
    if(z!==48.35)bench(-3.82,z,-pi/2,1.92);
  }
  for(const z of [58.9,65.88,72.86,79.84])hedge(3.42,z,1.24,2.24);
  for(const [x,z] of [[-4.29,-14],[-3.72,18.61],[2.57,19.61],[-27.75,32.52],[-13.29,33.2],
    [-40.2,24.73],[-4.45,56.77],[-3.33,71.73],[17.61,-2.83],[44.63,-3.74],
    [80.86,-4.34],[111.6,-4.02],[23.64,29.6],[85,50.46],[118.93,38.88],[52,103.47],[85,101.67],[114,100.67]])
    lamp(x,z,x>22||z>47);
  for(const [x,z] of [[-5.09,-12.48],[2.53,20.44],[-28.36,32.65],[4.89,56.21],[28.44,29.42],[71,89.73],[91.35,101.46]])bin(x,z);
  racks(4.76,38.71,pi/2,5);
  racks(5.19,90.45,pi/2,4);
  racks(51.16,101.43,0,5);
  racks(31.5,-3.71,0,6);
  hedge(19.82,5.23,19.72,.88,.53);
  hedge(69.64,2.514,29.7,.71,.45);
  for(const z of [-5.12,30.06])hedge(125.26,z,4.89,.63,.62);
  hedge(123.35,12.45,.71,20.32,.46);
  for(const x of [46.5,61.5,75.5,102.3,112.3])bench(x,1.48,pi);
  for(const x of [24,30.6,37.2])bench(x,25.3,0);
  // Restrict vehicle access at the Grove Wing and at the service spur,
  // leaving gaps wide enough to walk or ride through.
  for(const [x,z] of [[120.7,35.2],[120.7,36.59],[120.7,37.98],[120.7,39.37],[-1.72,74.29],[1.72,74.29]]){
    post(x,.49,z,.086,.961,rail);post(x,.842,z,.088,.099,0xe4e0d5);obstacle(x,z,.18,.18,.97);
  }
  for(const x of [-2.68,2.64]){
    box(x,.604,96.1,.426,1.202,.465,0x353f4f);box(x,1.214,96.1,.46,.064,.495,steel);
    obstacle(x,96.1,.45,.48,1.22);
  }
  box(.02,.93,96.1,5.44,.099,.073,0xf6f5e7);
  for(let j=0;j<7;j++)box(-2.36+.785*j,.93,96.1,.344,.103,.077,0xcb352c);
  obstacle(0,96.1,5.36,.085,.987);
  finish('Chatham Street · tree seats, cycle stands and approaches',185);
  justiceGarden(T,m,art,r);
  residenceGardens(T,m,art,r,{hedge,lamp,bin});
  m.root.add(rendallWalk(T,buildings));
  return m.root;
}
