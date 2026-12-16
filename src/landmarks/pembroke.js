// Pembroke Place, Daulby Street and the university science buildings.
// One textured draw per outline. Distances run along each wall, towards the street.
import {rng} from '../geom.js';
export const ids=['w596647470','w196564031','r6878404','w393253539','w393253540','w393253538','w264212452'];
export default function pembroke(T,data,buildings){
  const group=new T.Group(),random=rng(1929),steel=0x46545c,coal=0x23303a,cream=0xe3dac3,white=0xf6f4ee,
    green=0x216852,terra=0xb76950;
  const sheet=document.createElement('canvas');sheet.width=sheet.height=1024;
  const ctx=sheet.getContext('2d'),rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  const tile=(x,y,w,h)=>[(x+2)/1024,1-(y+h-2)/1024,(x+w-2)/1024,1-(y+2)/1024];
  rect(0,0,1024,1024,'white');
  const blank=tile(0,970,38,38),brick=tile(0,0,512,512);
  rect(0,0,512,512,'#d6c2a8');
  for(let r=0;r<44;r++)for(let q=-1;q<18;q++){
    const t=183+random()*71,x=(q+(r%2)*.5)*512/18,y=r*512/44;
    rect(x,y,27.71,10.93,'rgb('+t+','+(t-6)+','+(t-9)+')');rect(x,y,27.71,1,'#45241251');
  }
  const panes=[];
  for(let k=0;k<8;k++){
    const x=512+k%4*128,y=256*Math.floor(k/4);
    const g=ctx.createLinearGradient(0,y,0,y+256);
    g.addColorStop(0,'#30495e');g.addColorStop(.56,k%2?'#6c8f9c':'#9abbca');g.addColorStop(1,'#2d404c');
    panes.push(tile(x,y,128,256));
    rect(x,y,128,256,k>5?'#ede3d1':'#273342');rect(x+6,y+6,116,244,g);
    for(let l=0;l<6;l++)rect(x+6+l*19.3,y+133+random()*39,19.7,78,'#1c2f41a3');
    rect(x+6,y+192,116,58,'#1b2e4290');
    if(k===1||k===7)for(let l=0;l<13;l++)rect(x+6,y+6+l*11,116,9,'#e6d0b5b9');
    if(k===4)rect(x+6,y+6,116,244,'#e1aa6e80');
    if(k>5){
      for(let l=1;l<7;l++)rect(x+6,y+256*l/7,116,l===3?7:3,'#dacfbf');
      for(let l=1;l<3;l++)rect(x+l*42.7,y+6,3,244,'#dacfbf');
    }
  }
  const labels=['Liverpool Bio Innovation Hub','North West Cancer Research Centre','Liverpool University Dental Hospital','JANE HERDMAN BUILDING','EARTH, OCEAN AND ECOLOGICAL SCIENCES','National Oceanography Centre','WHELAN BUILDING'].map((name,k)=>{
    const y=514+64*k;
    rect(0,y,1024,64,k===0?'#ebe9e4':k===2?'#205544':k===3?'#795b46':'#203553');
    ctx.fillStyle=k===0?'#af4934':'#fff8e7';ctx.font='bold 51px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(name,512,y+34,993);return tile(0,y,1024,64);
  });
  const atlas=new T.CanvasTexture(sheet);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
  const mat=new T.MeshLambertMaterial({vertexColors:true,map:atlas}),colors=new Map();
  let P,N,U,I,x0,z0,dx,dz,L;
  function xyz(x,y,z){return [x0+x*dx-z*dz,y,z0+x*dz+z*dx]}
  function face(v,t,uv=blank){
    if(!colors.has(t))colors.set(t,new T.Color(t).toArray());
    const col=colors.get(t),start=P.length/3;
    v.forEach((p,q)=>{P.push(...p);N.push(...col);U.push(uv[q===1||q===2?2:0],uv[q>1?3:1])});
    I.push(start,start+1,start+2);
    if(v.length===4)I.push(start,start+2,start+3);
  }
  function block(x,y,z,w,h,d,t,uv=blank){
    const a=x-w/2,b=x+w/2,o=y-h/2,p=y+h/2;
    const A=xyz(a,o,z),B=xyz(b,o,z),C=xyz(b,p,z),D=xyz(a,p,z);
    face([A,B,C,D],t,uv);
    if(!d)return;
    const E=xyz(a,o,z-d),F=xyz(b,o,z-d),G=xyz(b,p,z-d),H=xyz(a,p,z-d);
    face([E,A,D,H],t);face([B,F,G,C],t);face([D,C,G,H],t);face([E,F,B,A],t);
  }
  function arch(x,y,z,r,w,t,cover=false){
    for(let i=0;i<16;i++){
      const p=(a,r,d=0)=>xyz(x+Math.cos(a*Math.PI/16)*r,y+Math.sin(a*Math.PI/16)*r,z-d);
      if(cover)face([xyz(x,y,z),p(i,r),p(i+1,r)],0x617d80);
      face([p(i,r),p(i,r+w),p(i+1,r+w),p(i+1,r)],t);
      if(cover)face([p(i,r+w),p(i,r+w,z),p(i+1,r+w,z),p(i+1,r+w)],green);
    }
  }
  function glass(x,y,z,w,h,n=1,old=false,t=white){
    for(let j=0;j<n;j++){
      const q=old?6+(random()<.17?1:0):Math.floor(random()*6);
      block(x+w*((j+.5)/n-.5),y,z,w/n+.002,h,0,t,panes[q]);
    }
  }
  function lobby(k,x,w=5.1){
    const edge=k===2?green:k===3||k===6?cream:steel;
    block(x,1.73,.116,w,3.46,.164,coal);
    glass(x,1.64,.16,w-.26,3.16,4);
    for(const side of [-1,1]){
      block(x+side*.139,1.32,.33,.067,.89,.13,cream);
      block(x+side*(w/2-.19),1.63,.63,.35,3.26,.66,edge);
      block(x+side*(w/2-.19),.28,.69,.44,.56,.71,edge);
      const s=x+side*(w/2-.19);
      const ring=[[-.2,0],[.2,0],[.2,.62],[-.2,.62]].map(([u,v])=>{const [a,b,c]=xyz(s+u,0,v);return [a,c]});
      const [a,b,c]=xyz(s,0,0);
      buildings.grid.add({base:0,top:3.3,rings:[ring]},a-1,c-1,a+1,c+1);
    }
    block(x,2.64,.32,w,.127,.17,edge);block(x,1.31,.236,.072,2.62,.09,edge);
    block(x,3.49,1.31,w+.68,.53,1.36,edge);
    block(x,3.49,1.325,w+.52,.45,0,0xffffff,labels[k]);
    block(x,.078,1.14,w,.156,1.2,cream);block(x,.04,1.56,w+.24,.08,.45,cream);
    if(k===2){
      arch(x,3.77,1.24,w/2,.15,green,true);
      for(let j=-2;j<=2;j++)block(x+j*.84,4.34,1.256,.073,1.53,.11,green);
    }
  }
  const heights=[20.4,15.6,21.5,14.86,17.42,15.18,13.95];
  for(let k=0;k<ids.length;k++){
    const b=buildings.records.find(r=>r.id===ids[k]),H=heights[k];b.top=H;
    P=[];N=[];I=[];U=[];
    const contours=b.rings.map(r=>r.map(([x,z])=>new T.Vector2(x,z))),all=b.rings.flat();
    for(const [a,u,v] of T.ShapeUtils.triangulateShape(contours[0],contours.slice(1)))face([a,v,u].map(i=>[all[i][0],H,all[i][1]]),steel);
    for(const ring of b.rings)for(let i=0;i<ring.length;i++){
      const [X,Z]=ring[i];[x0,z0]=ring[(i+1)%ring.length];
      L=Math.hypot(X-x0,Z-z0);if(!L)continue;
      dx=(X-x0)/L;dz=(Z-z0)/L;
      const band=(y,h,z,t)=>block(L/2,y,z,L+.093,h,z+.05,t);
      const front=ring===b.rings[0]&&i===[7,6,16,11,7,1,1][k];
      const wall=[0x4c5058,0xb8a28b,0xc3b7a3,0xb76749,0xab724f,0xbc623d,0x934939][k];
      const old=k===3||k===6;
      if(old||k===4||k===1){
        const m=Math.ceil(L/4.35),n=Math.ceil(H/4.3);
        for(let q=0;q<m;q++)for(let j=0;j<n;j++)
          block(L*(q+.5)/m,H*(j+.5)/n,0,L/m,H/n,0,wall,brick);
      }else block(L/2,H/2,0,L,H,0,wall);
      band(.285,.57,.1,old?cream:steel);band(H,.18,.15,old?cream:steel);
      if(L<2.56)continue;
      if(k===0){
        // Blue glass and silver ribbon spandrels around the rounded north nose.
        const count=Math.ceil(L/2.56),w=L/count;
        for(let j=0;j<count;j++){
          const x=(j+.5)*w,solid=L>14&&(j%9===4||j%9===5);
          if(solid){
            block(x,H/2,.19,w,H,.21,0x424146);
            for(let q=-1;q<=1;q++)block(x+q*w/3,H/2,.225,.061,H,.062,steel);
          }
          for(let l=0;l<5;l++){
            if(solid&&l>0)continue;
            glass(x,2.12+4*l,.211,w,3.74,2,false,0xbce4ff);
            block(x,1.98+4*l,.259,w,.069,.084,coal);
          }
        }
        for(const y of [4,8,12,16,19.85])band(y,.58,.312,0xd4d7d8);
        if(i===0||i===7)lobby(k,i===7?L*.73:L*.5,6.1);
        if(i===7)block(L*.53,H+1.4,-2.15,22,3.1,7,0x51545a);
      }else if(k===2){
        // Hospital windows sit behind oversailing concrete ledges.
        const n=Math.max(1,Math.round(L/6)),w=L/n;
        for(let j=0;j<n;j++){
          const x=w*(j+.5);
          for(let l=0;l<5;l++){
            if(front&&l<2&&Math.abs(x-L/2)<4)continue;
            glass(x,2.14+l*4.22,.073,w-.66,2.11,Math.ceil(w/1.6));
            block(x,1.01+l*4.22,.312,w,.184,.327,0xa69781);
          }
          block(x-w/2+.14,H/2,.35,.39,H,.409,wall);
        }
        if(front)lobby(k,L/2,5.61);
        if(i===2)block(L/2,H+1.36,-1.4,9.55,3.1,7.63,0xb9ad99);
      }else if(old){
        // Jane Herdman's classical geology laboratories and Whelan's Waterhouse brickwork.
        const n=front&&k===3?9:Math.max(1,Math.round(L/3.04)),w=L/n;
        band(1.02,.19,.15,cream);band(4.44,.38,.32,k===3?cream:terra);
        band(H-1.01,.41,.39,k===3?cream:terra);band(H-.72,.16,.49,cream);
        for(let j=0;j<n;j++){
          const x=(j+.5)*w;
          for(let l=0;l<3;l++){
            if(!l&&front&&Math.abs(x-L/2)<3.66)continue;
            const y=[2.59,6.96,11.41][l],h=l===1?3.1:2.39;
            block(x,y,.09,w*.64,h+.182,.13,0x713e31);
            glass(x,y,.11,w*.58,h,1,true);
            block(x,y-h/2-.115,.255,w*.71,.21,.279,cream);
            if(k===6||l===1&&front&&Math.abs(x-L/2)<4.85)
              arch(x,y+h/2,.134,w*.26,.14,k===6?terra:cream);
            else block(x,y+h/2+.11,.19,w*.7,.23,.245,cream);
          }
          if(k===6){
            const lintel=front&&Math.abs(j*w+.09-L/2)<3?3.85:0;
            block(j*w+.09,(H+lintel)/2,.25,.24,H-lintel,.29,terra);
          }
        }
        if(front){
          lobby(k,L/2,4.9);
          if(k===3){
            block(L/2,H+.83,.24,10.07,2.06,2.51,wall,brick);
            block(L/2,H+1.89,.37,10.64,.31,2.77,cream);
            for(let n=-1;n<=1;n++)glass(L/2+n*2.87,H+.84,.29,1.47,1.13,1,true);
            for(let j=1;j<41;j++)block(j*L/41,H-1.39,.328,.284,.36,.35,cream);
          }
        }
      }else if(k===5){
        const n=Math.max(1,Math.round(L/2.91)),w=L/n;
        for(let j=0;j<n;j++){
          const x=(j+.5)*w;
          const atrium=front&&x>L*.54;
          for(let l=0;l<4;l++){
            const y=l*3.72+2.67;
            if(atrium&&l<2){
              glass(x,1.87+l*3.72,.132,w,3.72,2,false,0x94c6bc);
            }else if(L>20||j>=n-2){
              glass(x,y,.087,w-.16,1.65,2);
              block(x,y+.94,.44,w,.139,.47,white);
              for(let a=-1;a<=1;a++)block(x,y-.94+a*.39,.077,w,.021,.11,0x8e4729);
            }
          }
          const lintel=front&&Math.abs(x-w/2-L*.74)<3.4?3.78:0;
          block(x-w/2,(H+lintel)/2,.278,.17,H-lintel,.33,white);
          if(front)block(x-w/2,(H+lintel)/2+1.16,.58,.106,H-2.32-lintel,.4,cream);
        }
        for(const y of [3.74,7.46,11.18,14.92])band(y,.117,.16,white);
        if(front)lobby(k,L*.74,6.17);
      }else{
        const n=Math.max(1,Math.round(L/3.52)),w=L/n;
        for(let j=0;j<n;j++){
          const x=(j+.5)*w;
          for(let l=0;l<4;l++){
            if(front&&l===0&&Math.abs(x-L/2)<3.25)continue;
            const y=2.31+l*H/4;
            glass(x,y,.082,w*.81,2.33,2);
            block(x,y-1.22,.298,w*.93,.179,.33,k===1?cream:steel);
            block(x,y,.162,.075,2.36,.096,steel);
          }
          if(k===1&&j%3===0)block(j*w+.1,H/2,.221,.25,H,.24,0xa5957b);
        }
        if(front)lobby(k,L/2,k===4?6.24:5.64);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('uv',new T.Float32BufferAttribute(U,2));
    geo.setAttribute('color',new T.Float32BufferAttribute(N,3));geo.setIndex(I);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,mat);mesh.name=b.name;group.add(mesh);
  }
  return group;
}
