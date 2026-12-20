import {axis,at,grades} from './chatham-plan.js';
import {campusArt} from './campus-art.js';
import {atlas} from './surfaces.js';
import {exterior} from './exterior.js';
import {scienceBuildings} from './science-buildings.js';
import {rng} from '../geom.js';
import {surface} from '../garden.js';
import {broadleafTrees} from '../planting.js';
import {bicycle} from './bicycle.js';

function waymarks(T){
  const {a,art,tile,rect,word,decals}=atlas(T),blue='#162c71';
  const dot=(x,y,r,c)=>{a.fillStyle=c;a.beginPath();a.arc(x,y,r,0,7);a.fill()};
  for(const [i,key,name,sub] of [[0,'chad','Chadwick Building','Lecture Theatres'],[1,'sire','Stephenson Institute','for Renewable Energy'],[2,'school','School of','Physical Sciences']]){
    art[key]=tile(i*334,0,324,672,(w,h)=>{
      rect(0,0,w,h,'#f5f4ee');rect(0,291,w,381,blue);
      word(name,22,158,26,284,blue);word(key==='chad'?'207':sub,22,196,24,284,blue);
      if(i)word('207',22,262,28,149,'#a58856');
      if(i===1){
        a.strokeStyle='#00a46c';a.lineWidth=45;a.beginPath();a.moveTo(94,322);a.bezierCurveTo(86,438,208,391,214,534);a.stroke();
        dot(189,358,27,'#ff8021');
        word('Finding global',23,587,26,288,'#ff962b');word('energy solutions',23,621,26,288,'#ff962b');
      }else{
        word(i?'Student Support':sub,21,342,26,280);
        word(i?'Office':'Barkla and Rotblat',21,376,23,282);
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
  art.physics=['Particle physics','Nuclear physics','Accelerator science'].map((s,i)=>tile(1024+i*338,487,326,489,(w,h)=>{
    rect(0,0,w,h,blue);word('PHYSICS',22,40,29,290);word(s,22,92,34,289);
    for(let j=0;j<32;j++){
      a.beginPath();a.ellipse(163,259,133,13+j*1.65,j*(.099+i*.035),0,7);a.strokeStyle=['#62c6cf','#f59d49','#94bcff'][i];a.lineWidth=1.75;a.stroke();
    }
    word('UNIVERSITY OF LIVERPOOL',21,450,19,286);
  }));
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
  const mat=campusArt(T),sheet=waymarks(T),m=exterior(T,buildings,{...mat,...sheet});
  const {sit,root,box,post,rod,local,obstacle,solid,finish,contact,label}=m;
  const r=rng(241),ink=0x354148,steel=0x9da8ab,cream=0xf2eee3,pi=Math.PI;
  m.orient(axis);
  scienceBuildings(T,m,mat,sheet.art);
  const paving=surface(false),turf=surface(true);
  for(const mat of [paving,turf]){mat.vertexColors=true;mat.userData.uv=true}
  function patch(points,y,color,material=paving){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    solid(new T.ShapeGeometry(shape).rotateX(-pi/2),0,y,0,1,1,1,color,material);
  }
  function rect(x,X,z,Z,y=.013,c=0xe4e4e1,material){
    patch([[x,z],[X,z],[X,Z],[x,Z]],y,c,material);
  }
  // Paving is cut around both lowered courts. The Hub forecourt uses its own flags.
  rect(-9.8,9.92,-34,116);
  rect(-17.6,-9.8,17.7,27.98);
  rect(-26.6,-9.8,-10.79,-10.5);
  rect(-9.86,9.91,-1.52,1.47,.022,0xfaf7ec);
  rect(9.92,22.63,11.98,69.93);
  rect(9.92,40.61,69.93,116);
  rect(4.55,40.63,116,133);
  rect(-10,-4.55,116,133);
  rect(-7.91,-4.55,151.5,165);
  rect(4.55,14,148,165);
  rect(-8.74,14,165,191.2);
  rect(-4.9,4.82,191.2,194.9);
  // Paired 1.22 m lanes, grey margins, white splits and transverse marks.
  box(0,.019,57.3,3.36,.017,108.6,0x75787b);
  box(0,.029,57.3,2.49,.009,108.53,0xc98c4d);
  for(const x of [-1.22,0,1.22])box(x,.038,57.3,.054,.007,108.55,cream);
  for(let i=0;i<=10;i++)box(0,.042,6.76+10*i,2.5,.005,.054,cream);
  for(const z of [4.12,108.93])box(0,.043,z,3.36,.007,.056,0xefbb44);
  for(const s of [-1,1]){
    for(const [a,b] of [[3,20.96],[24.55,68.72],[75.34,91.54],[95.43,109.42]]){
      const w=s<0?2.78:3.1,x=s*(1.68+w/2);
      rect(x-w/2,x+w/2,a,b,.029,0x97633f,turf);
      box(s*(1.65+w),.041,(a+b)/2,.089,.058,b-a,0xa29887);
    }
    for(let j=0;j<112;j+=4)box(s*5.18,.021,j+2,.039,.012,3.93,0xa49d93);
  }
  const treePoints=[[214.5,174.8],[219.9,174.5],[213.8,183.7],[219.5,184],[213.4,190.4],[219,191.3],
    [212.7,196.3],[218.9,196.6],[212.1,205],[218.4,205.3],[211.4,213.9],[217.2,214.7],
    [210.6,221.5],[216.8,222.2],[210,229.8],[216.9,230.3],[216.4,236.9],[208.2,245.1],[216,245.5],
    [207.6,253.1],[215.1,253.7],[206.9,262.1],[220.8,269.7]];
  const trees=treePoints.map(([x,z])=>[x,z,1.32+r()*.32,false,true]);
  // Map the outer gardens to the corners of the two grass parcels facing MIF.
  patch([[8.84,12],[19.78,12],[19.78,67],[9.7,65.4]],.031,0xcbd7ad,turf);
  patch([[7.39,75.9],[35.94,81.27],[35.94,90.94],[7.38,90.94]],.034,0xe1ebd4,turf);
  rect(7.32,36.16,95.88,117.45,.032,0xe4efd1,turf);
  patch([[4.7,122.62],[39.5,122.62],[39.5,131.98],[4.7,132.92]],.033,0xd1e6bd,turf);
  for(let j=0;j<4;j++)trees.push([...at(10.6+j*7.22,115.3),.84+.21*r(),true]);
  trees.push([...at(27.1,77.2),1.03]);
  for(const [x,a,b,times] of [[-6.74,114.6,120.2,[116,119]],[-6.52,161,168.6,[162,165,167.4]]]){
    rect(x-.78,x+.78,a,b,.032,0xb3c89a,turf);
    for(const z of times)trees.push([...at(x,z),.65+r()*.08,true]);
  }
  const grove=broadleafTrees(buildings,trees);
  grove.traverse(o=>{if(o.isMesh)o.userData.limit=205});root.add(grove);
  // Approach, shaded passage and return ramp share the movement profile.
  for(let j=1;j<grades.length;j++){
    const [a,y]=grades[j-1],[b,Y]=grades[j];
    const geo=new T.PlaneGeometry(9.1,b-a).rotateX(-pi/2);
    const pos=geo.attributes.position,uv=geo.attributes.uv;
    for(let i=0;i<pos.count;i++){
      const z=pos.getZ(i)+(a+b)/2;
      pos.setY(i,y+(z-a)*(Y-y)/(b-a));uv.setXY(i,pos.getX(i),z);
    }
    geo.computeVertexNormals();
    solid(geo,0,.008,(a+b)/2,1,1,1,j===2?0x888687:0xcdd0d1,paving);
    for(const side of [-1,1]){
      const x=side*4.5;
      if(j!==2){
        box(x,-.414,(a+b)/2,.175,1.06,b-a,0x8e8276);
        box(x,.13,(a+b)/2,.235,.102,b-a,0xc3bcb2);
        for(let i=0;i<=12;i++)post(x,.592,a+(b-a)*i/12,.033,1.06,steel);
        for(const h of [.63,1.126])rod(x,h,a,x,h,b,.04,ink);
        obstacle(x,(a+b)/2,.19,b-a,1.14,-1.01);
      }
      for(const u of [2.9,3.04])rod(side*u,y+.011,a,side*u,Y+.011,b,.021,0x6e6e69);
    }
  }
  finish('Chatham Street · track, lawns and sloping passage');
  const leaf=new T.IcosahedronGeometry(1),clump=new T.IcosahedronGeometry(.93,1);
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
  for(let i=0;i<620;i++){
    const z=3+r()*106,x=(r()<.5?-1:1)*(2.07+r()*2.09);
    if(Math.abs(z-22.8)<2||Math.abs(z-72)<3.55||Math.abs(z-93.5)<2.21)continue;
    solid(leaf,x,.109,z,.13+r()*.2,.07+r()*.18,.13+r()*.16,[0x87935a,0x758757,0xabc16e][i%3],mat.shrub);
  }
  for(const z of [83,102])hedge(8.04,z,.75,10,.56);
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
  for(const z of [115.9,118.96])bench(-5.49,z,pi/2);
  for(const z of [7.3,28,47.5,65.1,85.6,103.7,114.1,170,185.4]){
    const x=z>115?3.2:5.26;
    post(x,2.83,z,.056,5.68,ink);
    post(x,.51,z,.111,1,ink);
    post(x,5.74,z,.219,.284,0xe3e2cd);
    post(x,5.94,z,.293,.115,ink);
    obstacle(x,z,.16,.16,5.86);
  }
  const cycle=bicycle(T,m);
  for(const [x,z,n] of [[-8.02,-16.7,6],[7.46,-11,9],[-6.19,122.8,4],[-5.94,159.31,3],[-5.19,172.2,3]]){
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
  // School of the Arts side gate and the signal crossing into Abercromby Square.
  local(-8.81,178.4,pi/2,()=>{
    box(0,1.54,.073,2.37,3.1,.164,ink);
    box(0,1.36,.16,1.59,2.68,.06,0x253b55);
    for(const x of [-.13,.13])post(x,1.16,.24,.028,.54,steel);
    for(const x of [-.39,.39])box(x,1.86,.206,.62,1.16,.039,0x648298);
    box(0,3.2,.49,2.84,.14,1.21,0xd6cfc5);
    label('School of the Arts',0,2.879,.172,2.12,.187,cream,false);
    box(0,.1,.72,2.53,.21,1.49,0xbab4a8);
  });
  for(const x of [-4.92,-3.41,-1.84,1.84,3.41,4.92]){
    post(x,.458,188.83,.071,.914,ink);
    post(x,.839,188.83,.075,.067,cream);
    obstacle(x,188.83,.153,.153,.94);
  }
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
  return root;
}
