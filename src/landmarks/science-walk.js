import {gardenPaths} from './chatham-garden.js';
import {runningTrack} from './chatham-track.js';
import {towerArt,towerGlass} from './chadwick-tower-art.js';
import {chadwickTower} from './chadwick-tower.js';
import {oliverLodge} from './oliver-lodge.js';
import {axis,at} from './chatham-plan.js';
import {campusArt} from './campus-art.js';
import {atlas} from './surfaces.js';
import {officeSigns} from './physical-sciences.js';
import {reflectPanes} from './glazing.js';
import {exterior} from './exterior.js';
import {scienceBuildings} from './science-buildings.js';
import {rng} from '../geom.js';
import {surface} from '../garden.js';
import {broadleafTrees} from '../planting.js';
import {bicycle} from './bicycle.js';

function waymarks(T,mat){
  const sheet=atlas(T,3),{a,art,tile,rect,word,decals}=sheet,blue='#162c71';
  officeSigns(sheet,mat);
  towerArt(sheet,mat);
  reflectPanes(decals,[towerGlass,[798,1829,1248,216],[0,1091,2048,399]],.36,2.56);
  const dot=(x,y,r,c)=>{a.fillStyle=c;a.beginPath();a.arc(x,y,r,0,7);a.fill()};
  for(const [i,key,name,sub] of [[0,'chad','Chadwick Building','Lecture Theatres'],[1,'sire','Stephenson Institute','for Renewable Energy'],[2,'school','School of','Physical Sciences']]){
    art[key]=tile(i*334,0,324,672,(w,h)=>{
      rect(0,0,w,h,'#f5f4ee');rect(0,291,w,381,blue);
      if(i===2){
        word('Chadwick Building',22,153,26,280,blue);word('207',22,233,31,140,'#ac9167');
        for(const [j,str] of ['School of','Physical','Sciences','','Welcome','←'].entries())
          word(str,22,338+j*44,32,271);
        return;
      }
      word(name,22,158,26,284,blue);word(key==='chad'?'207':sub,22,196,24,284,blue);
      if(i)word('207',22,262,28,149,'#a58856');
      if(i===1){
        a.strokeStyle='#00a46c';a.lineWidth=45;a.beginPath();a.moveTo(94,322);a.bezierCurveTo(86,438,208,391,214,534);a.stroke();
        dot(189,358,27,'#ff8021');
        word('Finding global',23,587,26,288,'#ff962b');word('energy solutions',23,621,26,288,'#ff962b');
      }else{
        word(sub,21,342,26,280);
        word('Barkla and Rotblat',21,376,23,282);
        word('CENTRAL CAMPUS',21,618,21,277);
      }
    });
  }
  art.repair=tile(1024,0,360,464,(w,h)=>{
    rect(0,0,w,h,'#1e4e49');word('bikiosk',22,60,71,303,'#ffdb73');
    word('Cycle workshop',22,136,38,314);
    for(const [i,t] of ['Repairs','Servicing','Bike checks'].entries())word(t,22,230+i*49,36,312);
    rect(21,377,314,3,'#ffdb73');word('PELOTON',24,417,24,310,'#ffdb73');
  });
  art.tools=tile(0,697,1014,387,(w,h)=>{
    rect(0,0,w,h,'#323535');
    for(let x=0;x<w;x+=17)for(let y=0;y<h;y+=17)dot(x,y,2,'#121412');
    for(let j=0;j<19;j++){
      const x=23+j*37,y=50+j%7*16;
      rect(x,y,9,135,'#d0caba');rect(x-4,y+60,16,88,j%2?'#c9441a':'#3081a1');dot(x+4,y,13,'#c8c1ad');dot(x+4,y,7,'#282c27');
    }
    for(let i=0;i<3;i++){dot(826+33*i,158,102,'#0f161c');dot(826+33*i,158,89,'#3b3b39')}
    for(let i=0;i<16;i++)rect(25+i*62,327-i%3*14,44,120,i%2?'#76614e':'#52616c');
  });
  // Recessed strip windows, some with blinds lowered behind the transom.
  const random=rng(894);
  art.windows=Array.from({length:8},(_,i)=>tile(254*i,1092,248,395,(w,h)=>{
    const daylight=a.createLinearGradient(0,0,0,h);
    daylight.addColorStop(0,'#273849');
    daylight.addColorStop(.43,i%2?'#648393':'#536c7a');
    daylight.addColorStop(1,'#263b46');
    rect(0,0,w,h,daylight);
    for(let j=0;j<58;j++)dot(random()*w,239+random()*136,12+random()*44,'#1f34382a');
    if(i>3){
      const drop=[95,186,267,361][i-4];
      rect(0,0,w,drop,'#d7d7c88c');
      for(let y=4;y<drop;y+=9)rect(0,y,w,2,'#2a373e59');
    }
    if(i===2||i===5)rect(47,47,144,6,'#fff5d5aa');
    rect(0,0,9,h,'#182c3b99');rect(0,0,w,18,'#1727348c');
    rect(0,83,w,6,'#283a44');rect(0,89,w,2,'#bad0ce');
  }));
  return {art,decals};
}

// The track is straight, with separate paved paths either side. Keep each of
// the mapped cross walks open through both tree beds.
export function scienceWalk(T,buildings){
  const mat=campusArt(T),sheet=waymarks(T,mat),m=exterior(T,buildings,{...mat,...sheet});
  const {sit,root,box,post,rod,local,obstacle,solid,finish,contact,label}=m;
  const r=rng(241),ink=0x354148,steel=0x9da8ab,cream=0xf2eee3,pi=Math.PI;
  m.orient(axis);
  scienceBuildings(T,m,mat,sheet.art);
  chadwickTower(T,m,mat,sheet);
  const paving=surface(false,'concrete'),turf=surface(true);
  for(const mat of [paving,turf]){mat.vertexColors=true;mat.userData.uv=true}
  function patch(points,y,color,material=paving){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    solid(new T.ShapeGeometry(shape).rotateX(-pi/2),0,y,0,1,1,1,color,material);
  }
  function rect(x,X,z,Z,y=.013,c=0xe4e4e1,material){
    patch([[x,z],[X,z],[X,Z],[x,Z]],y,c,material);
  }
  // Paving stops at the lowered Chadwick court. The Hub forecourt uses its own flags.
  rect(-9.8,9.92,-34,116);
  rect(-17.6,-9.8,17.7,27.98);
  rect(-26.6,-9.8,-10.79,-10.5);
  rect(-9.86,9.91,-1.52,1.47,.022,0xfaf7ec);
  rect(9.92,22.63,11.98,69.93);
  // Join the two paving grids at the south wall of the teaching labs.
  rect(22.63,40.61,66.15,69.93,.017);
  rect(40.61,62.11,66.1,71.84,.017);
  rect(9.92,40.61,69.93,116);
  rect(-10,40.63,116,133);
  runningTrack(T,m,mat);
  const trees=[[...at(12.14,102.83),1.13]];
  // Map the outer gardens to the corners of the two grass parcels facing MIF.
  patch([[8.84,12],[19.78,12],[19.78,67],[9.7,65.4]],.031,0xcbd7ad,turf);
  gardenPaths(m,mat,sheet.art,patch,turf);
  patch([[4.7,122.62],[39.5,122.62],[39.5,131.98],[4.7,132.92]],.033,0xd1e6bd,turf);
  for(let j=0;j<4;j++)trees.push([...at(10.6+j*7.22,115.3),.84+.21*r(),true]);
  // Young trees and a narrow perimeter path continue round the lab corner.
  rect(39.38,40.98,130.95,177.18,.039,0xb1aca7);
  rect(5.62,40.73,131.72,132.82,.041,0xb3afab);
  for(const [u,t] of [[15.86,126.52],[27.38,126.26],[36.61,126.46]])
    trees.push([...at(u,t),.824,true,true]);
  // Plant on the lab side of the diagonal walk, with soil to the trunk.
  rect(23.09,36.08,67.31,69.84,.032,0xd5e3bb,turf);
  for(const x of [25.52,32.67])trees.push([...at(x,68.79),.79]);
  const grove=broadleafTrees(buildings,trees);
  grove.traverse(o=>{if(o.isMesh)o.userData.limit=205});root.add(grove);
  finish('Chatham Street · track and lawns');
  const clump=new T.IcosahedronGeometry(.93,1);
  function hedge(x,z,w,d,h){
    box(x,.22,z,w,.41,d,0x536636,mat.shrub);
    const n=Math.ceil(Math.max(w,d)*2.37);
    for(let j=0;j<n;j++){
      const k=(j+.5)/n-.5;
      solid(clump,x+(w>d?k*w:0),h*.51,z+(d>w?k*d:0),w>d?.47:w*.71,h*(.54+r()*.15),d>w?.47:d*.67,0x95b462,mat.shrub);
    }
    obstacle(x,z,w,d,h);
  }
  for(const [a,b] of [[12.3,20.4],[24.6,41],[43.6,57.1],[59,65.2]]){
    hedge(9.47,(a+b)/2,.7,b-a,.71);
    hedge(19.12,(a+b)/2,.68,b-a,.53);
    for(const t of [a,b])hedge(14.3,t,9.44,.58,.46);
    for(let i=0;i<86;i++){
      const x=10.3+7.68*r(),z=a+.3+r()*(b-a-.6);
      solid(clump,x,.32,z,.38+r()*.75,.21+r()*.8,.36+r()*.54,[0x97ac70,0xe0c488,0x759257,0xacbb91][i%4],mat.shrub);
    }
  }
  for(const x of [25.52,32.67]){
    for(let j=0;j<38;j++){
      const x0=x+(r()-.5)*4.46,t0=68.61+(r()-.5)*1.66;
      solid(clump,x0,.22,t0,.36,.25+r()*.33,.38,j%2?0xb6c785:0x92a55e,mat.shrub);
    }
  }
  hedge(8.04,83,.75,10,.56);
  hedge(8.04,103.4,.75,9.77,.56);
  finish('Chatham Street · garden borders and understory',110);
  function bench(x,z,a){
    local(x,z,a,()=>{
      for(const s of [-1,1]){
        const u=s*.81;
        for(const t of [-1,1])rod(u,.014,.26*t,u,.48,.16*t,.041,ink);
        rod(u,.32,-.13,u,.93,-.36,.046,ink);
        rod(u,.44,.19,u,.68,.18,.028,ink);rod(u,.68,.18,u,.68,-.25,.028,ink);
      }
      for(let j=0;j<5;j++)box(0,.484,j*.104-.2,2.13,.055,.089,0xa5724a);
      for(let j=0;j<4;j++)box(0,.561+j*.105,-.225-j*.037,2.13,.091,.061,0x95623e);
      contact(0,.044,-.32,2.17,1.14);
      obstacle(0,0,2.14,.68,.916);
      sit(0,.512,.025,2.13);
    });
  }
  for(const z of [15.8,33,39.5,53.4,62.4,83,100])bench(7.96+(z>65?.96:0),z,-pi/2);
  for(const z of [119.17,122.45])bench(-3.02,z,pi/2);
  for(const x of [28.18,31.45,34.72])local(x,122.83,pi,()=>{
    box(0,.245,0,2.57,.416,.704,0xb6b2a9);
    box(0,.465,0,2.604,.048,.725,0xd7d5cd);
    box(0,.096,0,2.56,.09,.722,0x666466);
    contact(0,.059,.351,2.74,.57);
    obstacle(0,0,2.58,.727,.495);
    sit(0,.49,0,2.57);
  });
  for(const z of [7.3,28,47.5,65.1,85.6,103.7,114.1]){
    const x=z>70?5.99:5.61;
    post(x,2.83,z,.056,5.68,ink);
    post(x,.51,z,.111,1,ink);
    post(x,5.74,z,.219,.284,0xe3e2cd);
    post(x,5.94,z,.293,.115,ink);
    obstacle(x,z,.16,.16,5.86);
  }
  const cycle=bicycle(T,m);
  for(const [x,z,n] of [[-8.02,-16.7,6],[7.46,-11,9],[-5.94,126.42,4]]){
    local(x,z,pi/2,()=>{
      for(let i=0;i<n;i++){
        const u=(i-(n-1)/2)*.97;
        for(const s of [-1,1])post(u,.42,s*.398,.027,.82,steel);
        rod(u,.83,-.398,u,.83,.398,.028,steel);
        if(i===1||i===4||i===7)local(u+.204,0,1.49,cycle);
      }
      obstacle(0,0,n*.972,1.4,1.06);
    });
  }
  // Signal crossing into Abercromby Square.
  for(const s of [-1,1]){
    const t=198.83+s*5.05;
    local(-8.18+s*2.23,t,s*pi/2,()=>{
      post(0,1.89,0,.072,3.79,ink);
      box(0,3.04,.173,.496,1.3,.329,0x202528);
      for(let j=0;j<3;j++)solid(new T.CylinderGeometry(.145,.145,.066,12).rotateX(pi/2),0,3.41-j*.374,.359,1,1,1,j?0x0f231e:0xf34132);
      box(0,1.074,-.11,.23,.397,.207,0xeebb25);obstacle(0,0,.216,.276,3.71);
    });
    for(let j=0;j<17;j++)box(-8.1+s*1.66,.057,194.11+j*.56,.142,.012,.156,cream);
    box(-8.1,.052,t,3.23,.027,1.24,0xb78168);
  }
  finish('Chatham Street · benches, stands and crossing',128);
  root.add(oliverLodge(T,buildings,mat));
  return root;
}
