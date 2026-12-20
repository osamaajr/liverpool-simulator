import {seatFoundation} from './ashton-grade.js';
// Brownlow Street, the veterinary school and residences. Dimensions are
// estimated from street photographs and fitted to the mapped footprints.
import {rng} from '../geom.js';
export const ids=['w237524390','w264210371','w264210370','w310720831','w436060299'];
export default function west(T,data,buildings){
  const root=new T.Group(),rnd=rng(1885);
  const stone=0xd5bc97,coal=0x27303b,sash=0xe4ddd0,terra=0xb06144,plum=0x5e4038;
  const sheet=document.createElement('canvas');sheet.width=sheet.height=1024;
  const c=sheet.getContext('2d');
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  rect(0,0,1024,1024,'white');
  const tile=(x,y,w,h)=>[(x+2)/1024,1-(y+h-2)/1024,(x+w-2)/1024,1-(y+2)/1024];
  const white=tile(6,918,96,92),brick=tile(0,0,512,512),panes=[];
  rect(0,0,512,512,'#d3c6b6');
  for(let row=0;row<48;row++)for(let b=-1;b<20;b++){
    const x=(b+.5*(row%2))*25.6,y=row*512/48,s=192+62*rnd();
    rect(x,y,25,10,'rgb('+s+','+(s-6)+','+(s-11)+')');
    rect(x,y,25,1.1,'#48211275');
  }
  for(let k=0;k<8;k++){
    const x=512+128*(k%4),y=256*Math.floor(k/4),gl=c.createLinearGradient(x,y,x,y+256);
    const old=k<4;
    panes.push(tile(x,y,128,256));
    rect(x,y,128,256,old?'#ded4c5':'#253343');
    gl.addColorStop(0,'#364254');gl.addColorStop(.42,k%2?'#92afbd':'#667988');gl.addColorStop(1,'#25303e');
    rect(x+8,y+8,112,240,gl);
    for(let i=0;i<6;i++)rect(x+8+i*18.6,y+131+rnd()*35,19,79,'#1d2a397d');
    rect(x+8,y+194,112,54,'#202d3f90');
    if(k%4===2)for(let i=0;i<12;i++)rect(x+8,y+8+i*12,112,10,'#d3cbb4cc');
    if(k%4===3)rect(x+8,y+8,112,240,'#eaaf6861');
    c.beginPath();c.moveTo(x+8,y+8);c.lineTo(x+120,y+8);c.lineTo(x+120,y+61);c.lineTo(x+8,y+143);
    c.fillStyle='#fefde92a';c.fill();
    if(old){
      rect(x+8,y+103,112,6,'#d4d3cd');
      rect(x+62,y+8,4,240,'#e3dfd5');
    }else rect(x+8,y+163,112,8,'#26313d');
  }
  const labels=['SCHOOL OF VETERINARY SCIENCE','HARTLEY BUILDING','DERBY BUILDING','DOVER COURT','PHILHARMONIC COURT','UNIVERSITY OF LIVERPOOL'].map((name,i)=>{
    const y=514+i*67;
    rect(0,y,1024,67,['#61453a','#1a3452','#8b6343','#1a3452','#96392b','#ded6c8'][i]);
    c.font=(i>2?'bold 57px sans-serif':'bold 54px Georgia');c.textAlign='center';c.textBaseline='middle';
    c.fillStyle=i===5?'#2b3640':'#fff5de';c.fillText(name,512,y+35,1000);return tile(0,y,1024,67);
  });
  const atlas=new T.CanvasTexture(sheet);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;
  const mat=new T.MeshLambertMaterial({vertexColors:true,map:atlas});
  const colors=new Map();
  let X,Z,U,V,L,P,A,C,I,pad;
  function align([x,z],[x2,z2]){
    X=x;Z=z;L=Math.hypot(x2-x,z2-z);U=(x2-x)/L;V=(z2-z)/L;
  }
  function pt(x,y,d){return [X+U*x-V*d,y,Z+V*x+U*d]}
  function face(v,t,u=white){
    if(!colors.has(t))colors.set(t,new T.Color(t).toArray());
    const n=P.length/3,col=colors.get(t);
    v.forEach((q,i)=>{
      P.push(...q);C.push(...col);A.push(u[i===1||i===2?2:0],u[i>1?3:1]);
    });
    I.push(n,n+1,n+2);if(v.length===4)I.push(n,n+2,n+3);
  }
  function panel(x,y,d,w,h,t,u){
    const a=x-w/2,b=x+w/2,p=y-h/2,q=y+h/2;
    face([pt(a,p,d),pt(b,p,d),pt(b,q,d),pt(a,q,d)],t,u);
  }
  // d is the front surface. Omit the rear faces embedded in masonry.
  function box(x,y,d,w,h,depth,t,u,closed=false){
    const a=x-w/2,b=x+w/2,p=y-h/2,q=y+h/2,m=d-depth;
    const a0=pt(a,p,d),a1=pt(a,q,d),b0=pt(b,p,d),b1=pt(b,q,d);
    const e0=pt(a,p,m),e1=pt(a,q,m),f0=pt(b,p,m),f1=pt(b,q,m);
    face([a0,b0,b1,a1],t,u);
    face([e0,a0,a1,e1],t);face([b0,f0,f1,b1],t);
    face([a1,b1,f1,e1],t);face([a0,e0,f0,b0],t);
    if(closed)face([f0,e0,e1,f1],t);
  }
  function obstacle(x,w,d,h){
    const ring=[[-1,0],[1,0],[1,d],[-1,d]].map(([s,z])=>{const p=pt(x+s*w/2,0,z);return [p[0],p[2]]});
    const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
    buildings.grid.add({base:pad,top:pad+h,rings:[ring]},Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs));
  }
  function arch(x,y,d,r,w,t){
    const v=(j,r)=>pt(x+Math.cos(j*Math.PI/14)*r,y+Math.sin(j*Math.PI/14)*r,d);
    for(let k=0;k<14;k++){
      face([pt(x,y,d),v(k,r),v(k+1,r)],coal);
      face([v(k,r),v(k,r+w),v(k+1,r+w),v(k+1,r)],k===6||k===7?stone:t);
    }
  }
  function light(x,y,d,w,h,old=true){
    const n=old?Math.max(1,Math.round(w/.96)):1,frame=old?sash:coal;
    box(x,y,d+.063,w+.16,h+.18,.085,old?plum:coal);
    for(let i=0;i<n;i++){
      const k=(old?0:4)+(rnd()<.75?Math.floor(rnd()*2):2+Math.floor(rnd()*2));
      panel(x+(i+.5-n/2)*w/n,y,d+.077,w/n,h,0xffffff,panes[k]);
    }
    if(old)box(x,y+h*.09,d+.137,w,.07,.075,frame);
    box(x,y-h/2-.083,d+.23,w+.37,.156,.27,old?stone:coal);
  }
  function entry(i,x,w,shade,classic=false){
    box(x,1.66,.12,w,3.32,.16,coal);
    for(const s of [-1,1]){
      panel(x+.52*s,1.39,.15,1,2.52,0xffffff,panes[4]);
      box(x+.14*s,1.3,.29,.06,.88,.11,stone);
      box(x+(w/2-.15)*s,1.62,.61,.39,3.24,.64,shade);
      box(x+(w/2-.15)*s,.31,.7,.5,.62,.76,coal);
      box(x+(w/2-.15)*s,3.03,.68,.48,.26,.72,shade);
      if(w>3.3)panel(x+(w/4+.414)*s,1.53,.15,w/2-1.62,2.8,0xffffff,panes[5]);
      obstacle(x+(w/2-.15)*s,.41,.61,3.2);
    }
    box(x,2.71,.26,w,.109,.19,shade);
    box(x,1.42,.211,.072,2.82,.1,shade);
    if(classic){
      arch(x,3.15,.27,w*.45,.22,shade);
      for(let k=0;k<9;k++){
        const a=k*Math.PI/8,r=w*.43;
        const line=(l,v)=>pt(x+l*Math.cos(a)-v*Math.sin(a),3.15+l*Math.sin(a)+v*Math.cos(a),.302);
        face([line(.05,-.023),line(r,-.023),line(r,.023),line(.05,.023)],stone);
      }
      box(x,3.15,.33,w,.084,.21,shade);
    }
    const y=classic?3.45+w*.45:3.45;
    box(x,y,1.24,w+.77,.23,1.34,shade);
    box(x,y-.03,1.29,w+.51,.6,.44,shade,white,true);
    panel(x,y-.03,1.305,w+.41,.49,0xffffff,labels[i]);
    box(x,.07,.95,w,.14,.98,stone);
    box(x,.037,1.24,w+.38,.074,.36,stone);
  }
  const Hs=[9.52,16.9,17.85,18.9,16.12];
  for(let id=0;id<ids.length;id++){
    const record=buildings.records.find(b=>b.id===ids[id]),ring=record.rings[0];
    const H=Hs[id],tone=[0x93574a,0xc76d50,0xc97855,0xc37552,0xb35941][id];
    pad=record.pad;record.top=pad+H;
    P=[];A=[];C=[];I=[];
    const points=ring.map(([x,z])=>new T.Vector2(x,z));
    for(const [i,j,k] of T.ShapeUtils.triangulateShape(points,[]))face([i,k,j].map(n=>[ring[n][0],H,ring[n][1]]),coal);
    for(let i=0;i<ring.length;i++){
      align(ring[(i+1)%ring.length],ring[i]);
      const n=Math.ceil(L/4.48),m=Math.ceil(H/4.4);
      const pale=id===3&&[0,3,7].includes(i);
      for(let j=0;j<n;j++)for(let k=0;k<m;k++){
        const a=(L/n)*(j+.5),y=(H/m)*(k+.5);
        panel(a,y,0,L/n+.002,H/m+.002,pale?0xe4d9c3:id===4&&k===m-1&&i>3?0xeeab7f:tone,pale?white:brick);
        if(pale){
          for(let l=1;l<=7;l++)panel(a,y+H/m*(l/7-.5),.008,L/n,.032,0x97887c);
          panel(a-L/n/2,y,.009,.033,H/m,0x97887c);
        }
      }
      const trim=(y,h,d,t)=>box(L/2,y,d,L+.12,h,d+.08,t);
      trim(.27,.55,.097,id===0?stone:coal);
      trim(H,.148,.146,id<3?plum:coal);
      if(L<2)continue;
      if(id===0){
        // Terracotta, cream sandstone and the bay of the veterinary school.
        trim(.8,.34,.18,stone);trim(4.75,.27,.21,plum);trim(H-.33,.21,.21,terra);
        const N=Math.round(L/3),d=L/N;
        for(let j=0;j<N;j++){
          const x=d*(j+.5);
          if(i===1&&j===2)continue;
          for(const y of [2.86,6.95]){
            box(x,y,.135,1.88,2.84,.16,terra);
            light(x,y,.133,1.46,2.44);
          }
          if(j>0&&j%3===0)box(j*d,4.62,.19,.14,9.24,.211,coal);
        }
        if(i===1){
          const x=L/2;
          box(x,7.31,.78,4.45,5.38,.82,terra);
          for(let n=-1;n<=1;n++)light(x+n*1.22,6.95,.79,1.03,3.38);
          box(x,9.92,.92,4.71,.24,1,plum);
          for(let n=-3;n<=3;n++)box(x+n*.58,9.53,.9,.13,.56,.19,plum);
          entry(0,x,3.17,terra,true);
          for(const s of [-1,1]){
            box(x+s*4.92,.5,.64,5.51,.89,.66,tone,brick);
            box(x+s*4.92,1.01,.71,5.73,.17,.81,stone);
            box(x+s*4.92,1.6,.42,5.5,.068,.08,coal);
            for(let n=0;n<19;n++)box(x+s*(2.36+n*.288),1.43,.41,.046,.92,.057,coal,white,true);
            obstacle(x+s*4.92,5.51,.65,1.78);
          }
        }
      }else if(id===1){
        for(const y of [1.03,4.34,12.78,15.92])trim(y,.22,.28,plum);
        if(i===8||L<5)continue;
        const N=Math.round(L/4),d=L/N;
        for(let j=0;j<N;j++){
          const x=(j+.5)*d,bay=i===6&&j===N-2;
          box(x-d*.47,8.58,.19,.39,16.75,.25,tone);
          if(bay){
            box(x,8.47,.74,d-.1,16.94,.78,tone);
            for(const y of [1.03,4.34,12.78,15.92])box(x,y,.9,d+.19,.25,.95,plum);
            obstacle(x,d,.75,H);
          }
          for(const [y,h] of [[2.65,2.14],[6.35,2.45],[10.41,3.48],[14.38,2.03]]){
            if(i===7&&j===1&&y<5)continue;
            light(x,y,bay?.75:0,d*.617,h);
          }
          const ridge=(k,h)=>pt(x+(k/8-.5)*d,H+.33+.27*Math.cos(k*Math.PI/4)+h,.02);
          for(let n=0;n<8;n++){
            face([pt(x+(n/8-.5)*d,H,0),pt(x+((n+1)/8-.5)*d,H,0),ridge(n+1,0),ridge(n,0)],tone);
            face([ridge(n,0),ridge(n+1,0),ridge(n+1,.11),ridge(n,.11)],plum);
          }
        }
        if(i===7)entry(1,d*1.5,3.32,plum,true);
      }else if(id===2){
        trim(1.16,.33,.21,stone);trim(5.43,.36,.29,stone);trim(14.69,.37,.24,stone);
        trim(17.59,.44,.41,plum);
        if(i===4)continue;
        const N=i===5?11:Math.round(L/4),d=L/N;
        for(let j=0;j<N;j++){
          const x=d*(j+.5),portico=i===5&&Math.abs(j-5)<2;
          box(x-d*.48,9.44,portico?.65:.24,.57,16.57,portico?.72:.27,tone);
          for(const y of [1.36,5.43,14.74,17.5])box(x-d*.48,y,portico?.76:.31,.86,.34,.82,stone);
          if(i===5&&j===5){entry(2,x,3.88,stone,true)}
          else light(x,3.33,.04,2.18,3.12);
          light(x,7.81,.04,2.35,3.2);
          light(x,11.43,.04,2.35,3.02);
          arch(x,12.94,.124,1.19,.196,terra);
          box(x,13.49,.163,.076,1.15,.06,sash);
          box(x,13.04,.157,2.42,.077,.06,sash);
          light(x,16.2,.03,2.35,1.74);
        }
        if(i===5){
          const x=L/2;
          for(const s of [-1,1]){
            box(x+s*d*1.5,8.19,.84,1.05,15.09,.95,terra);
            for(const y of [1.15,5.48,14.78])box(x+s*d*1.5,y,.99,1.35,.59,1.06,stone);
            obstacle(x+s*d*1.5,1.05,.84,15);
          }
          box(x,15.14,1.08,d*3.58,.71,1.16,stone);
          for(const [r,h,color] of [[7.72,3.93,stone],[6.89,3.45,terra],[5.84,2.95,stone]]){
            const z=1.12+(8-r)*.024;
            face([pt(x-r,15.49,z),pt(x+r,15.49,z),pt(x,15.49+h,z)],color);
          }
          box(x,19.6,-2.26,8.81,4.6,7.86,tone,brick,true);
          box(x,21.9,-2.01,9.4,.53,8.36,plum,white,true);
          for(let j=-2;j<=2;j++)light(x+j*1.49,20.1,-2.24,1.04,2.04);
        }
      }else{
        const dover=id===3;
        const count=Math.max(1,Math.round(L/(dover?3.55:3.21))),step=L/count;
        const levels=dover?6:5,fh=H/levels;
        const door=dover?(i===0?Math.floor(count*.75):-1):(i===2?Math.floor(count*.346):-1);
        for(let j=0;j<count;j++){
          const x=(j+.5)*step;
          const glass=dover?(i===0?j<2:(j%8===4&&L>24)):(i===2&&Math.abs(j-door)===1||i>3&&j===1&&L>22);
          if(glass){
            box(x,H/2,.46,step+.01,H-.18,.51,coal);
            obstacle(x,step,.46,H);
          }
          for(let k=0;k<levels;k++){
            const y=(k+.5)*fh;
            if(door===j&&k===0)continue;
            if(glass){
              for(let a=-1;a<=1;a++)panel(x+a*step/3,y,.51,step/3,fh,0xffffff,panes[4+(j+k)%3]);
              box(x,y+fh/2-.34,.553,step,.67,.096,dover&&k<4?(k===0?0xcf4822:0xe6b528):0x414550);
            }else if(dover&&i===0&&k>3)continue;
            else if(!dover&&i===2&&k===0){
              for(let a=-1;a<=1;a++)panel(x+a*step*.3,1.65,.05,step*.3,2.39,0xffffff,panes[4]);
            }else{
              light(x,y+.11,0,Math.min(step*.56,dover?1.41:1.58),2.06,false);
              if(dover&&k>0&&j%4===0)box(x,y-1.35,.064,1.46,.62,.09,k===1?0xc74e32:0xe5b82b);
            }
          }
        }
        if(door>=0)entry(id,(door+.5)*step,dover?3.28:3.39,dover?coal:plum);
        if(dover&&i===0)panel(L*.5,H-1.8,.6,L*.78,.96,0xffffff,labels[5]);
        if(dover&&i===1)for(let j=0;j<3;j++)box((j+.5)*L/3,H-.37,-1.47,19,3.68,8.91,0xe8dbc3,white,true);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(A,2));
    g.setAttribute('color',new T.Float32BufferAttribute(C,3));
    g.setIndex(I);seatFoundation(g,record);g.computeVertexNormals();
    const mesh=new T.Mesh(g,mat);mesh.name=record.name;root.add(mesh);
  }
  return root;
}
