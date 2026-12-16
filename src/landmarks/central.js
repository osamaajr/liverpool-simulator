import guild,{guildId} from './guild.js';
// Liverpool's central campus. Coordinates come from the building outlines.
// Each edge is a little elevation with x pointing right as seen from the street.
export const ids=[guildId,'w42729162','w193369808','w1589268239','w502458717','w1491017251','w42729313','w364433130'];

export default function central(T,data,buildings) {
  const group=new T.Group(), white=0xf3eedf, ink=0x243549, steel=0x52636d, chalk=0xd7c7ae;
  const brick=0xa0543b, grey=0xc8c9c7, brass=0xbb8652;
  // One shared texture atlas for the seven buildings. Give every region a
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

  // Teaching Hub 502: a dark brick hall with timber entrance and metal rails.
  start(3,9.63,0x714a3b,true);
  for(let i=0;i<4;i++){
    edge(i);
    band(8.88,.095,.19,steel);
    if(i===2){
      band(2.64,4.28,.48,steel);
      glazing(W/2,2.54,.319,W-.86,3.74,18,ink);
      const x=W*.57;
      for(let j=0;j<19;j++)box(x-1.61+j*.18,2.65,.429,.182,4.37,.18,j%2?0xc5915e:0xd0a678);
      sign('TEACHING',x,3.95,.59,3.21,.48,'#a27143');
      sign('HUB',x,3.31,.59,1.56,.48,'#a27143');
      sign('502',x,2.31,.59,2.03,.65,'#a27143');
      for(const s of [-1,1])entry('',x+5.77*s,5.28,.42,.77,steel);
      stair(x,15.12,5);
      for(const s of [-1,1]){
        const a=x+13.13*s;
        box(a,.374,1.06,10.93,.75,1.86,0xb1835e);
        box(a,.762,1.06,11,.104,2.01,chalk);
        for(const y of [1.25,1.78])box(a,y,1.97,10.93,.062,.069,steel,0,0,true);
        for(let k=-3;k<=3;k++)box(a+k*1.77,1.27,1.97,.061,1.07,.061,steel,0,0,true);
      }
    }else{
      const n=Math.max(2,Math.floor(W/4.3));
      for(let j=0;j<n;j++)glazing(W*(j+.5)/n,6.64,.1,W/n-.72,1.32,3,steel);
      if(i===1)entry('TEACHING HUB 502',W*.51,7.38);
    }
  }

  // Sports Centre. An inclined structural frame and a continuous metal veil
  // wrap the court volume above the glazed entrance level.
  start(6,16.41,0xb5bdc1);
  for(let i=0;i<4;i++){
    edge(i);
    if(i===1){
      glazing(W*.5,1.92,.101,W-.45,3.52,21,steel);
      for(let j=0;j<6;j++){
        const x=(j+.5)*W/6;
        box(x,10.08,.28,W/6-.038,12.64,.45,0xdadbd9);
      }
      for(let j=0;j<5;j++)band(3.87+j*2.48,.057,.12,steel,.537);
      band(16.33,.33,2.92,steel,.81);
      for(let j=1;j<22;j++)box(j*W/22,15.72,1.89,.128,1.11,.168,white,0,-1.34,true);
      entry('ENTRANCE',W*.48,5.87,.373);
      sign('SPORTS AND FITNESS CENTRE',W*.691,4.86,.63,12.71,.689,'#bcc1bf','#1c3048');
      sign('LIVERPOOL',W*.689,9.72,.63,8.88,1.25,'#bcc1bf','#224266');
    }else if(i===3){
      for(let j=0;j<3;j++)glazing(W/2,5.21+j*4.04,.13,W-.62,3.86,10,steel);
      for(let j=0;j<=9;j++)box(j*(W-.73)/9+.365,8.16,1.72,.654,16.34,.77,0xddd8c6,0,-1.59,true);
      for(const y of [3.41,7.33,11.37,15.89])band(y,.346,.66,grey,1.71-y*.094);
      sign('SPORTS AND FITNESS CENTRE',W*.27,2.77,.48,14.75,.68,'#8d9491');
    }else{
      band(9.74,13.04,.56,0x878f94);
      for(let j=0;j<59;j++)box((j+.5)*W/59,9.72,.417,W/59-.056,12.98,.218,j%2?0xa2abae:0xb4bcc0);
      for(let j=1;j<7;j++)band(3.22+j*1.84,.036,.074,0x7e8589,.539);
      band(3.16,.29,.69,steel,.352);
      for(let j=0;j<16;j++)glazing((j+.5)*W/16,1.71,.113,W/16-.37,2.59,2,steel);
      box(.21,8.22,.62,.59,16.53,.51,white,4.28,0,true);
      box(W-.21,8.22,.62,.59,16.53,.51,white,-4.28,0,true);
    }
  }
  finish('502 Teaching Hub and Sports Centre');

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

  // The Central Teaching Hub: ribbed precast concrete volumes over a fine,
  // deeply sculpted ground-floor mural. The Labs join its south wall.
  start(1,12.98,0xc4beb4);
  for(let i=0;i<ring.length;i++){
    edge(i);
    if(W<2)continue;
    band(8.64,8.62,.69,0xdadad7,.317);
    band(4.4,.39,1.55,white,.099);
    band(12.84,.246,1.43,0xcecbc5,.106);
    for(let j=.18;j<W;j+=.421)box(j,8.67,.687,.067,7.99,.083,0xbebbb6);
    const n=Math.ceil(W/1.28);
    for(let j=0;j<n;j++){
      const x=(j+.5)*W/n;
      const h=.593+random()*1.22, w=W/n;
      box(x,1.47,.088,w-.044,2.49,.241,0xb4b1a4);
      box(x-.091,1.77,.219,w*.641,h,.224,0xd8d8ce,(random()-.5)*.51);
      box(x+.13,.617,.289,.791,.217,.132,0xaaa99b);
    }
    if(i===9||i===2||i===6){
      const x=i===9?W*.47:W*.53;
      entry('',x,Math.min(7,W-.84),.583);
      sign('CENTRAL TEACHING HUB',x,5.87,.867,Math.min(13.31,W-.89),.914,'#d4d4d1','#1a3252');
      if(i!==6)sign('LIVERPOOL',x,10.14,.867,Math.min(9.41,W-.72),1.08,'#d4d4d1','#1a3252');
    }
  }
  start(2,17.7,0xdbd8cc);
  for(let i=0;i<4;i++){
    edge(i);
    const front=i===0;
    const startX=front?8.67:.973;
    const w=W-startX-.94;
    for(let j=0;j<4;j++){
      const y=2.36+j*4.22;
      glazing(startX+w*.5,y,.129,w,2.81,Math.round(w/1.46),ink);
      band(y+1.66,.315,.312,0xf4efe3,.084);
    }
    for(let x=startX;x<W-.78;x+=2.876)box(x,8.786,.238,.095,17.36,.34,0xbebcb4);
    if(front){
      glazing(4.56,8.61,.181,7.86,16.94,4,steel);
      for(const y of [4.28,8.52,12.76,16.98])box(4.56,y,.28,8.11,.141,.241,steel);
      entry('Central Teaching Labs',4.52,7.36,.42);
      sign('CENTRAL TEACHING LABORATORIES',19.02,4.42,.49,15.92,.814,'#d7d6cd','#1a3550');
    }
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
      const n=Math.max(2,Math.round(W/2.01));
      for(let j=0;j<4;j++)glazing(W*.5,2.32+j*4.45,.111,W-.22,4.32,n,0x28404d);
      for(let j=1;j<13;j++)band(1.393*j,.072,.242,steel,.211);
      if(i===7){
        entry('Materials Innovation Factory',W*.423,7.14,.46);
        box(W*.423,4.1,.96,7.78,.52,1.29,0xb66f43,0,0,true);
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
          const c=[0xb96c42,0xd88c55,0xb4653f,0xe1995c,0xc77b49][(j*3+k)%5];
          box(x,3.42+(a+b)/2,.542,w-.032,b-a-.038,.192,c);
        }
        box(x-w/2,10.68,.632,.091,14.61,.148,0x995730);
      }
      if(W>15)glazing(W/2,1.73,.079,W-1,2.97,Math.round(W/2.37),ink);
      if(i===5||i===9)sign('LIVERPOOL  |  Materials Innovation Factory',W/2,1.91,.277,W-.88,.733,'#d7d3c6','#394454');
    }
    band(18.19,.24,1.24,steel,.192);
  }
  finish('Central Teaching Hub, Labs and Materials Innovation Factory');
  return group;
}
