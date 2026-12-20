import {sportsGround} from './sports-ground.js';
import teachingHub from './teaching-hub.js';
import guild,{guildId} from './guild.js';
// Liverpool's central campus. Coordinates come from the building outlines.
// Each edge is a little elevation with x pointing right as seen from the street.
export const ids=[guildId,'w42729162','w193369808','w1589268239','w502458717','w1491017251','w42729313','w364433130'];

export default function central(T,data,buildings) {
  const group=new T.Group(), white=0xf3eedf, ink=0x243549, steel=0x52636d, chalk=0xd7c7ae;
  const brick=0xa0543b, grey=0xc8c9c7, brass=0xbb8652;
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
    ctx.fillStyle='#19313f77';
    for(let k=0;k<7;k++)ctx.fillRect(x+8+k*34,y+157-random()*42,34,70);
    ctx.fillRect(x+8,y+192,240,54);
    ctx.fillStyle='#d2ddeb40';
    ctx.beginPath();ctx.moveTo(x+8,y+8);ctx.lineTo(x+235,y+8);ctx.lineTo(x+8,y+141);ctx.fill();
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
  let labelIndex=0;
  const labels=new Map();
  function lettering(text,bg,fg,aspect=10){
    const key=[text,bg,fg,aspect].join(',');
    if(labels.has(key))return labels.get(key);
    const x=labelIndex%3*682,y=512+Math.floor(labelIndex/3)*96;labelIndex++;
    const width=Math.min(682,Math.ceil(89*aspect+6));
    const tex=tile(x,y,width,96,bg);
    ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold 69px Arial, sans-serif';ctx.fillText(text,x+width/2,y+51,width-22);
    labels.set(key,tex);return tex;
  }
  const atlas=new T.CanvasTexture(page);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
  const material=new T.MeshLambertMaterial({map:atlas,vertexColors:true});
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
  function start(id,h,color,bricks=false){
    const rec=buildings.records.find(b=>b.id===ids[id]);
    if(!rec)throw Error('Central campus footprint missing '+ids[id]);
    base=rec.base;ring=rec.rings[0];H=h;
    const outline=ring.map(([x,z])=>new T.Vector2(x,z));
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(outline,[]))
      emit([a,c,b].map(i=>[ring[i][0],base+H,ring[i][1]]),0x656568);
    for(let i=0;i<ring.length;i++){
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
  function sign(text,x,y,z,w,h,bg='#1f3553',fg='#fcf8ed'){
    const u=lettering(text,bg,fg,w/h);
    box(x,y,z-.057,w+.07,h+.07,.096,ink);panel(x,y,z,w,h,0xffffff,u);
  }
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
  function entry(text,x,width=5,z=.22,y=0,c=steel){
    box(x,1.57+y,z,width,3.18,.21,ink);
    glazing(x,1.52+y,z+.13,width-.36,2.95,4,c);
    for(const s of [-1,1]){
      box(x+s*width*.247,1.34+y,z+.221,.098,2.64,.09,c);
      box(x+s*.126,1.32+y,z+.277,.057,.83,.096,white);
    }
    box(x,2.58+y,z+.24,width,.116,.124,c);
    box(x,3.45+y,z+.49,width+.48,.22,1.64,c,0,0,true);
    if(text)sign(text,x,3.42+y,z+1.399,width+.23,.57);
  }
  function stair(x,w,n,rise=.155){
    for(let j=0;j<n;j++){
      const h=rise*(n-j);
      box(x,h/2,.4+j*.34,w,h,.71,0xc1b7a9);
      box(x,h,.736+j*.34,w,.05,.08,white);
    }
    for(const s of [-1,1]){
      const p=x+s*(w/2-.2);
      for(let j=0;j<n;j+=2)box(p,.493+rise*(n-j),.45+j*.34,.07,1,.063,steel,0,0,true);
      for(const h of [.48,.94])box(p,h+rise*(n+1)/2,.45+(n-1)*.34,.069,rise*(n-1),.085,steel,0,-.34*(n-1),true);
    }
  }
  group.add(guild(T,buildings));

  // 502 faces the pedestrian spine. The windowless lecture theatres sit
  // above the long, screened study room on the car park side.
  start(3,10.65,0x69473d,true);
  edge(0);
  box(W/2,4.22,3.23,W-.65,8.44,6.8,0x514843,0,0,true);
  box(W/2,8.51,3.23,W-.35,.24,6.95,0x444446,0,0,true);
  edge(1);
  band(5.24,.22,.49,steel);
  for(let j=0;j<7;j++){
    const x=1.64+j*3.37;
    box(x,3.15,.143,3.35,4.09,.32,steel);
    if(j===1){
      for(let k=-11;k<=11;k++)box(x+k*.131,3.16,.36,.128,4,.13,k%2?0xb87746:0xc98c52);
      for(const [name,y,w] of [['TEACHING',4.69,2.82],['HUB',4.07,1.43],['502',2.74,1.27]])
        panel(x,y,.44,w,.573,white,lettering(name,'#ba804b','#ffffff',w/.573));
    }else{
      glazing(x,3.17,.34,2.99,3.45,2,ink);
      box(x,4.14,.41,3,.12,.12,ink);
      if(j===2||j===5)for(const s of [-1,1])box(x+s*.16,2.36,.52,.06,.82,.114,white);
    }
    box(x,5.55,.19,.36,.14,.4,steel);
  }
  glazing(W-1.91,7.72,.18,2.87,3.78,2,steel);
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
  edge(3);
  for(let i=0;i<5;i++)glazing(2.42+i*4.35,3.1,.12,3.35,3.15,2);

  // The sports hall roof dips between the two white end frames.
  start(6,12.4,0x898781);
  edge(1);
  band(7.2,10.73,.42,0x475260,.23);
  for(let j=0;j<64;j++){
    const y=1.65+j*.215;
    band(y,.162,.32,0x929b9e,4.64-.276*y);
  }
  for(let j=0;j<=12;j++)box(.14+(W-.28)*j/12,8.33,4.41,.107,13.92,.17,steel,0,-3.84,true);
  for(let j=0;j<3;j++)glazing((j+.5)*W/3,.86,.23,W/3-.16,1.61,9);
  edge(2);
  const hall=W-42,aluminium=0xd3d3cc;
  // Plant and ducts on the lower Oxford Street block.
  for(let j=0;j<5;j++){
    box(13+j*4.3,13.29,-20,3.46,1.8,6.1,grey,0,0,true);
    box(13+j*4.3,14.21,-20,3.27,.1,5.7,steel,0,0,true);
  }
  for(const z of [-10,-30]){
    box(21,12.97,z,27,.93,1.43,aluminium,0,0,true);
    for(const x of [8,34])box(x,12.97,z> -20?-14:-26,1.42,.93,8,aluminium,0,0,true);
  }
  for(let j=0;j<14;j++){
    box(1.5+j*3,7,.18,2.97,10.78,.47,0xb7aa94);
    glazing(1.5+j*3,1.5,.14,2.83,2.44,2);
  }
  for(const [x,title,col] of [[10,'ACTIVE LIVERPOOL','#193753'],[22,'SPORT','#275379'],[34,'FITNESS','#803d46']]){
    box(x,7.16,.53,10.84,8.2,.2,ink);
    panel(x,7.2,.65,10.6,7.97,white,lettering('',col,'#faf8ed',1.34));
    panel(x,7.2,.66,9.46,1.45,white,lettering(title,col,'#faf8ed',6.52));
  }
  const height=t=>12.89+2.88*(2*t-1)**2;
  for(let j=0;j<36;j++){
    const x=42+hall*j/36,X=x+hall/36,y=height(j/36),Y=height((j+1)/36);
    emit([pt(x,y,-46.6),pt(x,y,.82),pt(X,Y,.82),pt(X,Y,-46.6)],0xb9b6b2);
    for(const z of [.82,-46.6])emit([pt(x,12.36,z),pt(X,12.36,z),pt(X,Y,z),pt(x,y,z)],steel);
    emit([pt(x,y-.14,.89),pt(X,Y-.14,.89),pt(X,Y+.11,.89),pt(x,y+.11,.89)],white);
  }
  box(42,14.15,-23,1,3.61,47,grey,0,0,true);
  for(let j=0;j<10;j++){
    const x=42+(j+.5)*hall/10;
    for(let k=0;k<5;k++)box(x,4.58+k*1.75,.19,hall/10-.039,1.72,.38,aluminium);
    glazing(x,1.86,.19,hall/10-.075,3.46,3);
  }
  for(let i=0;i<6;i++)box(42+hall/2,3.69+i*1.75,.39,hall,.04,.028,0x909899);
  entry('ENTRANCE',W-17,5.25,.352);
  panel(W-8.92,7.69,.407,7.84,1.28,white,lettering('LIVERPOOL','#d3d3cc','#19314b',6));
  panel(W-8.92,4.94,.41,8.65,.55,white,lettering('SPORTS & FITNESS CENTRE','#d3d3cc','#19314b',15));
  edge(3);
  for(let j=0;j<3;j++)glazing(W/2,4.92+j*3.01,.13,W-.62,2.88,10,steel);
  for(let j=0;j<=8;j++)box(j*(W-.73)/8+.365,6.21,3.76,.654,12.42,.77,0xddd8c6,0,-3.28,true);
  for(const y of [3.41,6.43,9.43,12.38])band(y,.34,.66,grey,3.91-y*.264);
  band(12.52,1.32,1.8,grey,.81);
  edge(0);
  for(let j=0;j<36;j++)box((j+.5)*W/36,6.4,.18,W/36-.045,12.1,.41,j<18?0xaeb3b1:0xb2a68e);
  finish('502 Teaching Hub and Sports Centre');
  group.add(sportsGround(T,buildings));


  // School of Architecture. A Georgian terrace on Abercromby Square, the
  // white-framed strip windows of the Leverhulme building, and the new wing.
  start(7,13.85,0x915043,true);
  for(let i=0;i<ring.length;i++){
    edge(i);
    if(W<3)continue;
    if(i===1||i===3){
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
      continue;
    }
    const n=Math.max(1,Math.round(W/3.7));
    for(let j=0;j<n;j++){
      const x=(j+.5)*W/n;
      for(const y of [2.77,6.87,10.73]){
        if(i===6 && y===2.77 && (Math.abs(x-11.94)<2||Math.abs(x-29.37)<2))continue;
        glazing(x,y,.078,1.61,y===10.73?2.08:2.8,1,white,true);
        box(x,y+(y===10.73?1.17:1.53),.126,1.99,.183,.223,chalk);
        box(x,y-(y===10.73?1.17:1.51),.16,1.87,.16,.324,white);
      }
    }
    band(.86,.171,.268,chalk);
    band(12.7,.34,.53,white);
    band(13,.112,.727,chalk);
    if(i===6){
      for(const x of [11.94,29.37]){
        box(x,1.94,.137,1.95,3.38,.31,ink);
        for(const s of [-1,1]){
          box(x+s*1.21,1.99,.25,.319,3.29,.58,white);
          box(x+s*1.21,3.54,.278,.543,.347,.71,chalk);
          for(const y of [1.37,2.52])box(x+s*.466,y,.334,.693,.915,.094,0x334653);
        }
        box(x,3.877,.271,3.15,.313,.947,white);
        stair(x,3.3,3);
        sign(x<20?'25':'24',x,3.28,.448,.54,.39, '#18242b');
      }
      for(let j=0;j<5;j++){
        box(1.24+j*9.97,14.61,-2.78,.87,1.88,1.44,brick,0,0,true);
        box(1.24+j*9.97,15.62,-2.78,.997,.16,1.58,chalk,0,0,true);
      }
      sign('SCHOOL OF ARCHITECTURE',W/2,4.93,.29,10.23,.66);
    }
  }
  start(5,15.78,0xb96951,true);
  for(let i=0;i<ring.length;i++){
    edge(i);
    if(W<4)continue;
    const full=i===4;
    const n=Math.ceil(W/1.38);
    band(5.56,1.46,.59,0xc1bbae);
    glazing(W/2,2.56,.078,W-.86,4.57,n,0x775246);
    glazing(W/2,8.47,.105,W-.93,4.28,n,0x5e453d);
    for(let j=1;j<n;j++)box(.45+j*(W-.9)/n,8.54,.241,.12,4.49,.44,0x9f704b);
    if(full||i===2||i===5){
      glazing(W/2,13.38,.092,W-2.14,3.82,n,brass);
      for(let j=0;j<=n;j++)box(1.07+j*(W-2.14)/n,13.43,.31,.23,4.36,.72,0x9d6545);
    }
    if(i===0)entry('School of Architecture',W*.47,7.66,.311,0,brass);
    if(full){
      entry('LIVERPOOL SCHOOL OF ARCHITECTURE',W-14.08,11.19,.17,0,brass);
      for(let j=0;j<3;j++)box(1+j*15.62,2.47,.19,.49,5.27,.636,0xb4ada2);
      band(15.68,.271,.641,0x8a5d48);
    }
    if(i===3||i===2||i===1){
      box(W/2,5.67,.7,W,1.67,1.61,0xc6c0b6,0,0,true);
      box(.69,2.48,.49,.631,4.99,1.12,0xbeb6a8,1.11);
    }
  }
  finish('School of Architecture');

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
  // A copper rain screen and a glazed atrium with expressed stair flights.
  start(4,18.24,0xb9b7ab);
  for(let i=0;i<ring.length;i++){
    edge(i);
    if(W<1.25)continue;
    if(i===7||i===8||i===6){
      const n=Math.max(2,Math.round(W/1.61));
      for(let j=0;j<4;j++)glazing(W*.5,2.32+j*4.45,.111,W-.22,4.32,n,0x28404d);
      for(let j=1;j<13;j++)band(1.393*j,.085,.242,0x273847,.211);
      for(let j=0;j<=n;j++)box(.11+j*(W-.22)/n,8.95,.24,.079,17.8,.23,0x1b303e);
      if(i===7){
        entry('Materials Innovation Factory',W*.423,7.14,.46);
        box(W*.423,4.1,1.27,7.78,.52,2.42,0x854b38,0,0,true);
        for(const side of [-1,1])box(W*.423+side*3.77,2,2.25,.23,4,.28,0x694235,0,0,true);
      }
      if(i===8)for(let j=0;j<3;j++)
        box(j%2?W*.78:W*.22,5.32+j*4.48,.315,.459,4.39,.332,0x9eb9be,W*(j%2?-.56:.56));
    }else{
      band(10.73,14.63,.553,0x804735,.237);
      const cols=Math.max(1,Math.round(W/1.545)),w=W/cols;
      for(let j=0;j<cols;j++){
        const x=(j+.5)*w;
        for(let k=0;k<(j%2?5:4);k++){
          const h=14.62/4;
          const a=Math.max(0,(k-j%2*.5)*h),b=Math.min(14.62,(k+1-j%2*.5)*h);
          const c=[0x834933,0x955941,0x814733,0x89533e,0x8a4c37][(j*3+k)%5];
          box(x,3.42+(a+b)/2,.542,w-.032,b-a-.038,.192,c);
        }
        for(let k=0;k<6;k++)box(x-w/2+k*w/6,10.71,.646,.029,14.61,.083,k?0x754937:0x633927);
      }
      if(i===5||i===9){
        band(1.74,3.38,.27,0xd4cfc2,.092);
        for(let j=1;j<W/1.35;j++)box(j*1.35,1.74,.231,.016,3.38,.01,0xaea999);
        const width=Math.min(W-.7,9.24);
        panel(W/2,1.78,.256,width,.54,0xffffff,lettering('LIVERPOOL   |   Materials Innovation Factory','#d4cfc2','#394454',width/.54));
      }else if(W>15)glazing(W/2,1.73,.079,W-1,2.97,Math.round(W/2.37),ink);
    }
    band(18.19,.24,1.24,steel,.192);
  }
  finish('Central Teaching Labs and Materials Innovation Factory');
  return group;
}
