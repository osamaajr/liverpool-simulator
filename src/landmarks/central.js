import {northTerrace} from './north-terrace.js';
import {oxfordCrossing} from './oxford-crossing.js';
import {sportsCentre} from './sports-centre.js';
import {materialsFactory} from './mif.js';
import {reflectPanes} from './glazing.js';
import {architecture} from './architecture.js';
import {xjtlu} from './xjtlu.js';
import {hub502} from './hub-502.js';
import {sportsGround} from './sports-ground.js';
import teachingHub from './teaching-hub.js';
import guild,{guildId} from './guild.js';
// Liverpool's central campus. Coordinates come from the building outlines.
// Each edge is a little elevation with x pointing right as seen from the street.
export const ids=[guildId,'w42729162','w193369808','w1589268239','w502458717','w1491017251','w42729313','w364433130'];

export default function central(T,data,buildings) {
  const group=new T.Group(), white=0xf3eedf, ink=0x243549, steel=0x52636d, chalk=0xd7c7ae;
  const grey=0xc8c9c7;
  // One shared texture atlas for the remaining buildings. Give every region a
  // gutter so that labels, reflected windows and masonry survive minification.
  const page=document.createElement('canvas');
  page.width=page.height=2048;
  const ctx=page.getContext('2d');
  let seed=502;
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  function tile(x,y,w,h,fill) {
    ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);
    return [(x+3)/2048,1-(y+h-3)/2048,(x+w-3)/2048,1-(y+3)/2048];
  }
  const plain=tile(0,0,64,64,'white');
  const masonry=tile(512,0,512,512,'#d7c7ac');
  for(let j=0;j<40;j++)for(let i=-1;i<16;i++){
    const x=512+(i+(j%2)*.5)*32,y=j*12.8,t=187+random()*68;
    ctx.fillStyle='rgb('+t+','+(t-4)+','+(t-7)+')';ctx.fillRect(x,y,31.1,11.9);
    ctx.fillStyle='#47291e50';ctx.fillRect(x,y,31,1.35);
  }
  const windows=[];
  for(let j=0;j<8;j++){
    const x=1024+(j%4)*256,y=Math.floor(j/4)*256;
    windows.push(tile(x,y,256,256,'#1c2e35'));
    const glass=ctx.createLinearGradient(0,y,0,y+256);
    glass.addColorStop(0,j%3?'#395168':'#233646');
    glass.addColorStop(.48,j%3?'#85a8bd':'#566b83');
    glass.addColorStop(1,'#304554');
    ctx.fillStyle=glass;ctx.fillRect(x+8,y+8,240,240);
    if(j===6) {
      ctx.fillStyle='#dfd8bf99';for(let k=0;k<19;k++)ctx.fillRect(x+8,y+8+k*8,240,6);
    }
    if(j===7){
      ctx.fillStyle='#ffde9859';ctx.fillRect(x+9,y+9,238,238);
      ctx.fillStyle='#fffdebce';ctx.fillRect(x+38,y+42,163,8);
    }
    if(j<3){
      ctx.fillStyle='#fbeac8';
      for(let k=1;k<4;k++)ctx.fillRect(x+8,y+k*64,240,4);
      for(let k=1;k<3;k++)ctx.fillRect(x+k*85,y+8,4,240);
    }
  }
  const atlas=new T.CanvasTexture(page);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
  // The first three tiles are traditional divided lights. Keep the last
  // two (drawn blinds and a lit room) softer than the open modern panes.
  const material=reflectPanes(new T.MeshLambertMaterial({map:atlas,vertexColors:true}),
    [[1024,0,768,256,.44],[1792,0,256,256],[1024,256,512,256],[1536,256,512,256,.65]],.46,1.55);
  const rgb=new Map();
  let P=[], C=[], U=[], I=[], base=0, ring,W,originX,originZ,dx,dz,H;
  function emit(v,c,uv=plain){
    const offset=P.length/3;
    if(!rgb.has(c))rgb.set(c,new T.Color(c).toArray());
    const color=rgb.get(c);
    for(let j=0;j<v.length;j++){
      P.push(...v[j]);C.push(...color);
      U.push(uv[j===1||j===2?2:0],uv[j>=2?3:1]);
    }
    I.push(offset,offset+1,offset+2);
    if(v.length===4)I.push(offset,offset+2,offset+3);
  }
  function finish(name){
    if(!I.length)return;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(U,2));
    g.setAttribute('color',new T.Float32BufferAttribute(C,3));
    g.setIndex(I);g.computeVertexNormals();
    const mesh=new T.Mesh(g,material);
    mesh.name=name;group.add(mesh);
    P=[];C=[];U=[];I=[];
  }
  function align(a,b){
    originX=a[0];originZ=a[1];
    W=Math.hypot(b[0]-a[0],b[1]-a[1]);dx=(b[0]-a[0])/W;dz=(b[1]-a[1])/W;
  }
  function edge(i){align(ring[(i+1)%ring.length],ring[i])}
  function pt(x,y,z){return [originX+x*dx-z*dz,base+y,originZ+x*dz+z*dx]}
  function panel(x,y,z,w,h,c,uv=plain){
    const a=x-w/2,b=x+w/2,t=y+h/2,u=y-h/2;
    emit([pt(a,u,z),pt(b,u,z),pt(b,t,z),pt(a,t,z)],c,uv);
  }
  // Open-backed solids are used on the walls. The final two offsets tilt fins.
  function box(x,y,z,w,h,d,c,ox=0,oz=0,closed=false){
    const a=x-w/2,b=x+w/2,t=y+h/2,u=y-h/2,f=z+d/2,r=z-d/2;
    const A=pt(a,u,f),B=pt(b,u,f),C=pt(b+ox,t,f+oz),D=pt(a+ox,t,f+oz);
    const E=pt(a,u,r),F=pt(b,u,r),G=pt(b+ox,t,r+oz),J=pt(a+ox,t,r+oz);
    emit([A,B,C,D],c);emit([E,A,D,J],c);emit([B,F,G,C],c);
    emit([D,C,G,J],c);emit([E,F,B,A],c);if(closed)emit([F,E,J,G],c);
  }
  function start(id,h,color,bricks=false,openEnds=false){
    const rec=buildings.records.find(b=>b.id===ids[id]);
    if(!rec)throw Error('Central campus footprint missing '+ids[id]);
    base=rec.base;ring=rec.rings[0];H=h;
    const outline=ring.map(([x,z])=>new T.Vector2(x,z));
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(outline,[]))
      emit([a,c,b].map(i=>[ring[i][0],base+H,ring[i][1]]),0x656568);
    for(let i=0;i<ring.length;i++){
      if((openEnds&&i%2)||(id===7&&(i===6||i===7)))continue;
      edge(i);
      const rows=bricks?Math.ceil(H/3.35):1,cols=bricks?Math.ceil(W/4):1;
      const h=(H+.35)/rows,w=W/cols;
      for(let a=0;a<cols;a++)for(let b=0;b<rows;b++)
        panel((a+.5)*w,(b+.5)*h-.35,0,w,h,color,bricks?masonry:plain);
      box(W/2,.235,.027,W,.51,.1,steel);
      box(W/2,H,.01,W,.19,.3,bricks?chalk:steel);
    }
  }
  function band(y,h,d,c,z=.025){box(W/2,y,z,W,h,d,c)}
  function glazing(x,y,z,w,h,n,frame=steel,traditional=false){
    const d=w/n;
    for(let j=0;j<n;j++){
      const k=traditional?Math.floor(random()*3):3+Math.floor(random()*5);
      panel(x-w/2+d*(j+.5),y,z,d+.002,h,0xffffff,windows[k]);
      if(j>0)box(x-w/2+d*j,y,z+.017,.057,h,.086,frame);
    }
    for(const s of [-1,1]){
      box(x+s*w/2,y,z,.085,h+.088,.14,frame);
      box(x,y+s*h/2,z,w+.13,.09,.143,frame);
    }
  }
  group.add(guild(T,buildings));

  // Both entrance elevations, including their recesses, belong to hub502.
  start(3,10.65,0x694e46,true,true);
  group.add(hub502(T,buildings));
  edge(2);
  band(3.05,4.18,.25,steel);
  glazing(W/2,3.06,.16,W-.43,3.81,32,ink);
  for(let j=0;j<=32;j++)box(.25+j*(W-.5)/32,3.03,.44,.086,4.18,.85,grey,0,0,true);
  for(let j=0;j<22;j++)band(5.33+j*.24,.083,.81,0xb8bcbb,.39);
  for(let j=0;j<=16;j++)box(.25+j*(W-.5)/16,7.92,.83,.08,5.51,.12,white,0,0,true);
  for(const x of [5,8,11,32,35,38,41,44,47]){
    box(x,10.91,-11,1.64,.5,2.13,grey,0,0,true);
    box(x,11.18,-11,1.39,.08,1.86,steel,0,0,true);
  }


  finish('502 Teaching Hub');
  group.add(sportsCentre(T,buildings),sportsGround(T,buildings),xjtlu(T,buildings));

  // School of Architecture. A Georgian terrace on Abercromby Square, the
  // white-framed strip windows of the Leverhulme building, and the new wing.
  start(7,13.85,0x915043,true);
  for(const i of [1,3]){
    edge(i);
    if(W<3)continue;
    glazing(W/2,3.01,.084,W-1.1,3.34,Math.ceil(W/1.71),white);
    for(const y of [1.27,1.93,2.64,3.35,4.06,4.68])band(y,.088,.147,white,.139);
    for(let j=0;j<Math.floor(W/3.07);j++){
      const x=(j+.5)*W/Math.floor(W/3.07);
      glazing(x,10.89,.107,1.54,1.18,2,white,true);
    }
    band(13.61,.33,.61,steel);
    if(i===1){
      box(W-3.81,6.44,.588,5.17,10.96,1.42,steel);
      glazing(W-3.81,6.56,1.31,4.89,10.13,5,ink);
      for(const y of [3.93,6.25,8.57])box(W-3.81,y,1.436,4.97,.107,.15,steel);
    }
  }
  finish('School of Architecture · Leverhulme');
  group.add(northTerrace(T,buildings));
  group.add(architecture(T,data,buildings),oxfordCrossing(T,data,buildings));

  group.add(teachingHub(T,buildings));
  start(2,17.7,0xdbd8cc);
  for(let i=0;i<4;i++){
    edge(i);
    if(i===0){
      // The Hub supplies the only entrance at the north end of this face.
      // Three ribbons of west-facing glazing with vertical solar fins.
      const span=W-8,mid=8+span/2;
      box(mid,8.85,.063,span,17.7,.12,0xe5e3db);
      for(let j=0;j<3;j++){
        const y=2.56+j*5.29;
        glazing(mid,y,.184,span-3.25,2.82,44,ink);
        for(let k=4;k<=88;k++){
          const x=mid+(k/88-.5)*(span-3.25);
          box(x,y,.311,k%4?.048:.105,2.88,.323,k%4?0x41474a:steel);
        }
        box(mid,y-1.46,.224,span-3.18,.083,.365,steel);
      }
      for(let j=1;j<40;j++)box(8+j*span/40,8.85,.128,.016,17.65,.01,0xbdbcb8);
      box(mid,17.21,.151,span,.36,.35,steel);
      band(17.64,.249,.836,white);
      continue;
    }
    const startX=.973,w=W-startX-.94;
    for(let j=0;j<4;j++){
      const y=2.36+j*4.22;
      glazing(startX+w*.5,y,.129,w,2.81,Math.round(w/1.46),ink);
      band(y+1.66,.315,.312,0xf4efe3,.084);
    }
    for(let x=startX;x<W-.78;x+=2.876)box(x,8.786,.238,.095,17.36,.34,0xbebcb4);
    if(i===2){
      box(W*.67,9.17,.231,8.18,18.35,.48,steel);
      glazing(W*.67,9.37,.48,7.45,16.23,5,ink);
    }
    band(17.64,.249,.836,white);
  }
  finish('Central Teaching Labs');
  group.add(materialsFactory(T,buildings));
  return group;
}
