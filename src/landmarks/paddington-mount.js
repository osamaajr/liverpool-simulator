import {line} from './exterior.js';
import {crossingArt} from './crossing-art.js';
import {surface} from '../garden.js';
import {inside} from '../geom.js';
import {lowHillNorthWall} from './lowhill-north.js';
import {rng} from '../geom.js';

// OpenStreetMap outlines. Only the wings facing Mount Vernon Road can
// be seen over the fence. The small link between the two roofs is lower.
export const mountIds=['w68095088','w68095193'];

// Retained edge seen from Hall Lane and Mount Vernon Road. This polyline
// follows the centre of the coping. Its left side in map view is uphill.
export const mountWall=[[398,-197],[397.26,-178],[396.5,-164.4],[397.35,-156.14],[399.3,-149],
  [402.76,-142.16],[409.31,-134.47],[415.93,-129.92],[425,-126.3],[436.1,-122.46],[455,-119.04],
  [511.31,-111.25],[548,-116]];

// The car park is on a raised terrace above both roads. On Low Hill
// the sandstone wall gets shorter as the pavement catches the plateau.
const grounds=[...lowHillNorthWall.slice(1).reverse().map(([x,z])=>[x,z]),...mountWall,
  [553,-116],[553,-210],[502,-284],[430,-284],[408,-335]];
export function terraceLift(z){
  if(z>=-220)return 4;
  for(let i=2;i<lowHillNorthWall.length;i++){
    const [,a,h]=lowHillNorthWall[i-1],[,b,H]=lowHillNorthWall[i];
    if(z>=b)return h+(H-h)*(z-a)/(b-a)-.11;
  }
  return 1.65;
}
export function mountFloor(x,z,ground){
  if(x>396&&x<=553&&z<=-111&&z>=-335&&inside([grounds],x,z))return ground(x,z)+terraceLift(z)+.04;
}
function retainingWall(T,m,{canvas,texture}){
  const {box,obstacle,orient,solid}=m,rand=rng(2834);
  // Split red sandstone in uneven horizontal courses, with fine pale
  // bedding lines, recessed joints and darker, rain-stained block ends.
  const g=canvas(1024,512);
  g.fillStyle='#756057';g.fillRect(0,0,1024,512);
  const courses=[0,47,84,130,176,219,253,297,339,388,428,470,512];
  for(let j=1;j<courses.length;j++){
    const y=courses[j-1],h=courses[j]-y;
    for(let x=-rand()*106;x<1024;){
      const w=64+rand()*92,l=rand()*14+48;
      g.fillStyle='hsl('+(7+rand()*9)+','+(28+rand()*14)+'%,'+l+'%)';
      g.fillRect(x+1,y+1,w-1.35,h-1.34);
      g.fillStyle='#f5d4b661';g.fillRect(x+1,y+1,w-1.45,1.43);
      g.fillStyle='#3823204b';g.fillRect(x+1,y+h-2.43,w-1.39,1.78);
      for(let k=0;k<35;k++){
        g.fillStyle=k%2?'#ffe6cc19':'#3f172211';
        g.fillRect(x+rand()*w*.74,y+1+rand()*(h-4),rand()*w*.25,rand()*3);
      }
      x+=w;
    }
  }
  const pixels=g.getImageData(0,0,1024,512);
  for(let i=0;i<pixels.data.length;i+=4){
    const n=(rand()-.5)*46;
    for(let c=0;c<3;c++)pixels.data[i+c]+=n;
  }
  g.putImageData(pixels,0,0);
  const stone=new T.MeshLambertMaterial({map:texture(g),vertexColors:true});
  stone.userData.tileSize=[8.8,4.4];
  // The narrow mesh guard follows the coping around the entire bend.
  const net=canvas(128,128);
  net.fillStyle='#fff';
  for(let j=0;j<128;j+=16)net.fillRect(j,0,1.8,128);
  for(let j=0;j<128;j+=32)net.fillRect(0,j,128,1.6);
  const mesh=new T.MeshLambertMaterial({map:texture(net),vertexColors:true,alphaTest:.38,side:T.DoubleSide});
  const sheet=new T.PlaneGeometry(),iron=0x414748;
  for(let i=1;i<mountWall.length;i++){
    const f=line(mountWall[i-1],mountWall[i]),w=f.len,n=Math.ceil(w/2.43);
    orient(f);
    box(w/2,1.638,0,w+.11,4.494,.537,0xf1e4e1,stone);
    box(w/2,3.936,0,w+.126,.128,.631,0xb89180);
    for(let j=0;j<=n;j++){
      const x=j*w/n;
      if(j<n||i===mountWall.length-1)box(x,4.53,0,.062,1.072,.068,iron);
      for(const u of [x,x+w/n/2])if(j<n)box(u,3.946,.314,.016,.108,.012,0x69534d);
    }
    for(const y of [4.094,5.008])box(w/2,y,0,w+.02,.045,.048,iron);
    solid(sheet,w/2,4.551,0,w,.924,1,iron,mesh,[0,0,w/.6,1.54]);
    obstacle(w/2,0,w+.1,.556,5.07);
  }
  m.finish('Hall Lane East · retaining wall',370);
}

// Use the painted bays for both the cross lines and the car centres.
const retainedRows=[
  [[426.41,-127.22],[436.48,-161.41],14,4.9],
  [[438.06,-168.02],[466.91,-170.47],12,4.9],
  [[438.81,-162.12],[467.66,-164.57],12,4.9],
  [[439.1,-123.03],[460.24,-119.88],9,-4.87],
  [[439.4,-141.72],[460.93,-138.29],9,4.85],
  [[439.4,-141.72],[460.93,-138.29],9,-4.85]
];
export const terraceCars=retainedRows.flatMap(([a,b,n,d],i)=>{
  const f=line(a,b),vehicles=[];
  for(let j=0;j<n;j++){
    if((j*7+i*3)%11>3)continue;
    vehicles.push([...f.xy((j+.5)*f.len/n,d*.5),f.angle+(j%3?-1:1)*Math.PI/2,(i*2+j)%6]);
  }
  return vehicles;
});

export function mountGrounds(T,m,data,mat){
  const {box,orient,solid,slab,finish,glass,post,face}=m;
  const {art}=mat,wire=0x383d3d,concrete=0xbdb9ae,wall=0xb06d54;
  const {flags,asphalt}=crossingArt(T),turf=surface(true);
  turf.vertexColors=turf.userData.uv=true;
  const sheet=new T.PlaneGeometry().rotateX(-Math.PI/2);
  function lineMark(a,b,w,y=.063,col=0xd7d3c1){
    const f=line(a,b);
    orient(f);solid(sheet,f.len/2,y,0,f.len,1,w,col);
  }
  function edge(points,h=1.99,col=wire){
    for(let i=1;i<points.length;i++){
      const f=line(points[i-1],points[i]),n=Math.ceil(f.len/2.7);
      orient(f);
      for(let j=0;j<n;j++)box(j*f.len/n,h/2,0,.084,h,.084,col);
      for(const y of [.195,h-.21])box(f.len/2,y,0,f.len,.049,.044,col);
      const bars=Math.ceil(f.len/.17);
      for(let j=0;j<bars;j++)box((j+.5)*f.len/bars,h/2,0,.024,h,.042,col);
    }
  }
  const world=line([0,0],[1,0]);
  function patch(points,material,h,col){
    orient(world);
    const path=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    solid(new T.ShapeGeometry(path).rotateX(-Math.PI/2),0,h,0,1,1,1,col,material);
  }
  const park=[mountWall[8],[436,-162.13],[436,-168.2],[469.7,-171.15],[477,-151.1],
    [516.1,-156.12],[544,-152.6],...mountWall.slice(9).reverse()];
  retainingWall(T,m,mat);
  patch(grounds,turf,.022,0xc5d4a4);
  patch(park,asphalt,.047,0xdfdddb);
  // The white lines turn through three bearings around the grass wedge,
  // and a pair of long concrete islands separates the central rows.
  function row(a,b,n,d=4.9){
    const f=line(a,b);
    for(let i=0;i<=n;i++)lineMark(f.xy(i*f.len/n,0),f.xy(i*f.len/n,d),.073);
    lineMark(a,b,.07);
  }
  for(const bay of retainedRows)row(...bay);
  for(const [a,b] of [[[470.8,-137.73],[473.97,-118.27]],[[487.1,-139.76],[490.8,-116.04]]]){
    const f=line(a,b);
    orient(f);
    box(f.len/2,.129,0,f.len,.132,1.027,concrete);
    box(f.len/2,.202,0,f.len-.3,.02,.8,0x837761);
    for(const s of [-1,1])row(f.xy(0,s*.56),f.xy(f.len,s*.56),Math.round(f.len/2.44),s*4.89);
  }
  row([502.27,-147],[507.41,-113.53],13,4.88);
  row([502.27,-147],[507.41,-113.53],13,-4.89);
  row([511.44,-111.92],[543.92,-116.55],13,-4.76);
  edge([[398.39,-195.24],[470.87,-196.66],[538.63,-200]],1.95,0x3a6c5a);
  edge([[398.39,-195.24],[401.22,-225.62],[430.51,-229.07],[431.09,-196.01]],3.41,0x346254);
  patch([[400.2,-196.76],[401.71,-220.03],[429.28,-221.66],[430.09,-197.38]],flags,.051,0x74aa6a);
  lineMark([400.7,-208.21],[429.46,-209.89],.085);
  for(const x of [403,427.58]){
    orient(world);
    for(const z of [-210.97,-207.32])post(x,1.09,z,.046,2.17,concrete);
    box(x,2.17,-209.145,.087,.086,3.72,concrete);
  }
  finish('Hall Lane East · parking and boundary',340);

  for(const [which,id] of mountIds.entries()){
    const ring=data.buildings.find(b=>b.id===id)?.rings[0];
    if(!ring)continue;
    const points=[];
    for(let k=0;k<ring.length;k+=2)points.push([ring[k],ring[k+1]]);
    const h=which?9.4:8.8;
    orient(world);
    slab(points,h,.32,which?0x706b60:0xbfbdb3);
    for(let i=0;i<points.length;i++){
      const f=line(points[(i+1)%points.length],points[i]),w=f.len;
      orient(f);
      box(w/2,h/2-.34,0,w+.07,h+.68,.113,which?wall:0xaba59d,which?mat.brick:mat.paint);
      box(w/2,h,.03,w+.18,.29,.36,0x626262);
      if(w<4)continue;
      const n=Math.floor(w/2.71),pitch=w/n;
      for(let j=0;j<n;j++){
        const x=(j+.5)*pitch;
        for(let k=0;k<2;k++){
          const y=1.96+k*(h-.47)/2;
          box(x,y,.081,pitch-.439,1.77,.097,0xe2dbd1);
          glass(x,y,.136,pitch-.56,1.615,0x93a9b6);
          box(x,y,.155,.066,1.59,.068,0x57646b);
          box(x,y+.442,.158,pitch-.572,.056,.062,0x57646b);
        }
      }
    }
    if(!which){
      orient(line(points[27],points[26]));
      for(let j=0;j<5;j++){
        const x=12.42+j*1.794;
        box(x,h+.65,-13.2,1.72,1.25,12.73,0x7d8483);
        face(x,h+.649,-6.807,1.68,.944,art.fins);
      }
    }
    finish(which?'Hall Lane East · Sacred Heart':'Hall Lane East · Mount Vernon',430);
  }
}
