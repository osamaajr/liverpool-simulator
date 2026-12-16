// Ashton Street's eastern edge. The short entrance front of Electrical
// Engineering faces west. The long side runs along Brownlow Hill.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rng,toPts} from '../geom.js';
import {lobby} from './quad.js';

export default function ashton(data,buildings){
  const r=rng(1914),group=new T.Group(),m=new T.Matrix4(),batches=[[],[],[]];
  const ivory=0xd9d4c6,gray=0x888688,ink=0x232f36,blue=0x223453,white=0xf4ebd6;
  const tile=document.createElement('canvas');tile.width=512;tile.height=512;
  const g=tile.getContext('2d');
  g.fillStyle='#c3bfb5';g.fillRect(0,0,512,512);
  for(let j=0;j<12;j++)for(let i=-1;i<6;i++){
    const v=227+Math.floor(27*r());
    g.fillStyle='rgb('+[v,v-1,v-2].join(',')+')';
    g.fillRect((i+j%2*.5)*512/6,j*512/12,84.65,42);
  }
  for(let i=0;i<8000;i++){g.fillStyle='#70563c13';g.fillRect(r()*512,r()*512,1.5,1.5)}
  const paneMap=document.createElement('canvas');paneMap.width=512;paneMap.height=512;
  const ctx=paneMap.getContext('2d');
  for(let i=0;i<4;i++){
    const grad=ctx.createLinearGradient(0,0,0,512);
    grad.addColorStop(0,'#233542');grad.addColorStop(.1,'#7b9dac');grad.addColorStop(.61,'#47616d');grad.addColorStop(.65,'#334553');grad.addColorStop(1,'#1b262d');
    ctx.fillStyle=grad;ctx.fillRect(i*128,0,128,512);
    for(let j=0;j<4;j++){ctx.fillStyle='#fdfae867';ctx.fillRect(i*128+r()*78,108+r()*140,30+r()*18,5)}
    if(i%2){ctx.fillStyle='#e8dbc732';for(let j=0;j<16;j++)ctx.fillRect(i*128,j*11,128,6)}
  }
  function add(geo,x,y,z,c,b=0){
    if(geo.index)geo=geo.toNonIndexed();
    geo.translate(x,y,z).applyMatrix4(m);
    const p=geo.attributes.position,uv=geo.attributes.uv,col=new T.Color(c),arr=new Float32Array(3*p.count),idx=Math.floor(r()*4);
    for(let i=0;i<p.count;i++){
      col.toArray(arr,i*3);
      if(b===1)uv.setXY(i,(p.getX(i)+p.getZ(i))*.18,p.getY(i)*.18);
      if(b===2)uv.setXY(i,(idx+.01+.98*uv.getX(i))*.25,uv.getY(i));
    }
    geo.setAttribute('color',new T.BufferAttribute(arr,3));batches[b].push(geo);
  }
  const box=(x,y,z,w,h,d,c,b=0)=>add(new T.BoxGeometry(w,h,d),x,y,z,c,b);
  const glass=(x,y,z,w,h,c=0xffffff)=>add(new T.PlaneGeometry(w,h),x,y,z,c,2);
  const clear=[];
  function pane(x,y,z,w,h,angle=0){
    clear.push(new T.PlaneGeometry(w,h).rotateY(angle).translate(x,y,z).applyMatrix4(m));
  }
  function sign(name,x,y,z,w,h){
    const label=document.createElement('canvas');label.width=1024;label.height=128;
    const c=label.getContext('2d');c.fillStyle='#1d3251';c.font='bold 94px Georgia';c.textAlign='center';c.fillText(name,512,97,980);
    const map=new T.CanvasTexture(label);map.colorSpace=T.SRGBColorSpace;
    group.add(new T.Mesh(new T.PlaneGeometry(w,h).translate(x,y,z).applyMatrix4(m),new T.MeshLambertMaterial({map,alphaTest:.36})));
  }
  function blocker(x,z,w,d){
    const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
      const v=new T.Vector3(x+i*w/2,0,z+j*d/2).applyMatrix4(m);return [v.x,v.z]
    });
    const X=points.map(q=>q[0]),Z=points.map(q=>q[1]);
    buildings.grid.add({rings:[points],base:0,top:5},Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z));
  }
  for(const [id,h,library] of [['w42733274',16.8,true],['w42733276',23.8,false]]){
    const ring=toPts(data.buildings.find(b=>b.id===id).rings[0]);
    // Carve a light well behind the projecting glazed vestibule. Keep the
    // building's OSM outline for collision beyond the front steps.
    const edge=library?2:3, span=library?6:5.51;
    const [x0,z0]=ring[(edge+1)%ring.length], [x1,z1]=ring[edge];
    const length=Math.hypot(x1-x0,z1-z0),dx=(x1-x0)/length,dz=(z1-z0)/length;
    const shape=ring.map(([x,z])=>new T.Vector2(x,-z));
    const inset=[[span/2,0],[span/2,-2.5],[-span/2,-2.5],[-span/2,0]].map(([u,v])=>
      new T.Vector2(x0+dx*(length/2+u)-dz*v,-(z0+dz*(length/2+u)+dx*v)));
    shape.splice(edge+1,0,...inset);
    const outline=new T.Shape(shape);
    m.identity();
    add(new T.ExtrudeGeometry(outline,{depth:h,bevelEnabled:false}).rotateX(-Math.PI/2),0,0,0,library?ivory:0xe8e6df,1);
    ring.forEach(([x,z],i)=>{
      const [X,Z]=ring[(i+1)%ring.length],w=Math.hypot(x-X,z-Z);
      m.makeRotationY(-Math.atan2(z-Z,x-X)).setPosition(X,0,Z);
      const entrance=library?i===2:i===3;
      const band=(y,t,d,c)=>box(w/2,y,0,w+.19,t,d,c);
      if(entrance){
        const y=library?5.16:4.55;
        box(w/2,(y+h)/2,-1.25,span+.01,h-y,2.497,library?ivory:0xe8e6df,1);
        for(const s of [-1,1])box(w/2+s*(span+w)/4,.35,0,(w-span)/2,.7,.24,gray);
      }else band(.35,.7,.24,gray);
      band(h,.28,.73,ink);
      if(library){
        band(14,.26,.85,ivory);band(5.3,.16,.34,ivory);
        const n=Math.max(1,Math.floor(w/3.65)),step=w/n;
        if(i===ring.length-1){
          sign('HAROLD COHEN LIBRARY',4.21,2.67,.086,6.8,.66);
          sign('UNIVERSITY OF LIVERPOOL',4.21,12.26,.086,7.45,.82);
        }
        for(let j=0;j<n;j++){
          const u=(j+.5)*step;
          box(u,15.45,.06,step-.17,2.32,.14,ink);glass(u,15.43,.14,step-.39,1.95);
          if((i===ring.length-1&&u<8)||w<3)continue;
          for(const row of [0,1]){
            if(!row&&entrance&&Math.abs(u-w/2)<3.7)continue;
            const y=row?9.59:3.18,k=row?6.02:2.98,b=row?1.84:2.72;
            box(u,y,.053,b+.28,k+.3,.14,0xb1a99b);
            glass(u,y,.14,b,k);
            for(const t of [-1,0,1])box(u+b*t/2,y,.18,.096,k,.09,white);
            for(let l=0;l<=5;l++)box(u,y+(l/5-.5)*k,.19,b,.076,.08,white);
            box(u,y-k/2-.08,.17,b+.43,.14,.33,ivory);
          }
        }
        if(entrance){
          const mid=w/2;
          for(let t=0;t<5;t++){
            add(new T.CylinderGeometry(5.3-t*.29,5.33-t*.29,.148,28,1,false,-Math.PI/2,Math.PI).scale(1,1,.62),mid,.09+t*.145,0,0xc2bcb0);
          }
          for(const s of [-1,1]){
            for(let j=0;j<5;j++)box(mid+s*2.16,1.14-j*.077,.6+j*.64,.067,1.04,.066,ink);
            add(new T.BoxGeometry(.081,.081,3.23).rotateX(.21),mid+s*2.16,1.57,1.87,ink);
          }
          lobby(box,pane,mid,.75,.61,5.86,4.38,ink);
          for(const s of [-1,1]){
            const x=mid+s*3.04;
            box(x,2.97,.84,.42,4.46,1.9,ivory,1);
            for(const y of [.92,4.83,5.02])box(x,y,.91,.58,.16,2.05,white);
            box(x,2.3,1.84,.24,.54,.11,ink);
            box(x,2.32,1.91,.154,.39,.05,0xffe3ac);
          }
          box(mid,5.24,1.02,7.56,.29,2.37,white);
          box(mid,4.79,1.36,5.72,.48,.52,white);
          sign('HAROLD COHEN LIBRARY',mid,4.78,1.631,5.07,.42);
          for(const y of [6.31,7.36])add(new T.TorusGeometry(1.55,.045,5,22,Math.PI).rotateX(Math.PI/2),mid,y,0,ink);
          for(let j=0;j<18;j++)box(mid+1.54*Math.cos(j*Math.PI/17),6.84,1.54*Math.sin(j*Math.PI/17),.056,1.02,.057,ink);
          blocker(mid,1.46,7.6,2.9);
        }
      }else{
        // Repeating bands of bronze-framed glazing and bright ceramic spandrels.
        const n=Math.max(3,Math.round(w/7.8)),step=w/n;
        for(let j=0;j<n;j++){
          const u=(j+.5)*step;
          box(j*step,h/2,.12,.85,h,.43,ivory,1);
          for(let row=0;row<6;row++){
            if(!row&&entrance&&j===1)continue;
            const y=row?4.11+row*3.08:2.76,k=row?1.72:3.36;
            box(u,y,.054,step-.55,k+.17,.15,0x602e26);
            for(let l=-2;l<=2;l++)glass(u+l*(step-.54)/5,y,.14,(step-.54)/5-.138,k,0xa9dfd6);
            box(u,y+k*.24,.169,step-.47,.08,.073,0x602e26);
            box(u,y-k/2-.14,.13,step-.36,.14,.27,0xaaa596);
          }
        }
        if(entrance){
          const mid=w/2;
          // Twin metal doors backed by a shallow reception lobby, a projecting
          // white box sign and a stone landing flanked by glass balustrades.
          const lift=.91;
          lobby(box,pane,mid,lift,.45,5.44,3.42,0xb0b8b6);
          for(let i=0;i<12;i++)for(let j=0;j<4;j++)
            box(mid+(i-5.5)*.98,.016,4.49+j*.7,.97,.032,.69,(i+j)%2?0xccc1ad:0xc1b6a4);
          box(mid,4.13,1.06,5.93,.53,2.56,0xeeeae1);
          sign('Electrical Engineering & Electronics',mid,4.12,2.355,5.68,.44);
          box(mid,3.81,1.21,5.81,.084,2.06,ink);
          box(mid,.44,1.28,9.12,.89,2.67,0xbbaca0);
          box(mid,.868,1.31,9.25,.091,2.71,0xd0bdae);
          for(let j=0;j<6;j++){
            const y=.15*(j+1),z=4.79-j*.36;
            box(mid,y/2,z-.18,9.09,y,.36,0x9d8980);
            box(mid,y-.016,z-.06,9.15,.035,.16,0xecd8b7);
            for(const s of [-1,0,1]){
              if(j===0||j===5)box(mid+s*4.42,y+.47,z-.14,.047,.95,.047,0x797f7b);
            }
          }
          for(const s of [-1,0,1]){
            add(new T.BoxGeometry(.054,.057,2.37).rotateX(.395),mid+s*4.42,1.45,3.74,0xbbbcb9);
          }
          for(const s of [-1,1]){
            box(mid+s*2.7,2.31,1.15,.17,3.34,2.16,0xb0b9b8);
            for(const z of [.51,1.94])box(mid+s*2.6,2.33,z,.14,3.09,.14,0xd7d5d2);
            box(mid+s*2.7,3.72,1.29,.18,.28,1.86,0xffffff);
            box(mid+s*3.77,4.97,.39,.25,.35,.25,ink);
            box(mid+s*3.77,4.92,.54,.17,.22,.14,0xffe3b2);
            box(mid+s*6.99,.53,1.65,5.05,1.02,2.3,ivory,1);
            pane(mid+s*7,1.54,2.81,4.91,.99);
            pane(mid+s*4.49,1.54,1.68,2.24,.99,s*Math.PI/2);
            for(let i=0;i<4;i++)box(mid+s*(4.5+i*1.66),1.48,2.84,.056,1.06,.06,gray);
            box(mid+s*7,2.02,2.82,5.03,.065,.068,gray);
            box(mid+s*4.5,2.02,1.67,.058,.065,2.39,gray);
            blocker(mid+s*7,1.51,5.03,2.93);
          }
          // Two small accessible entry signs and a card reader at the doors.
          box(mid-5.61,1.97,2.88,1.09,1.84,.16,blue);
          for(const y of [2.38,2.18,1.78,1.69,1.6])box(mid-5.61,y,2.975,.88,.026,.04,white);
          box(mid+2.62,2.17,1.99,.17,.32,.18,blue);
          box(mid+2.62,2.25,2.092,.12,.046,.021,0xb4e6dc);
          blocker(mid,2.38,9.15,4.79);
        }
      }
    });
  }
  for(const [i,parts] of batches.entries()){
    const mat=new T.MeshLambertMaterial({vertexColors:true});
    if(i){
      const map=new T.CanvasTexture(i===1?tile:paneMap);
      map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;mat.map=map;
    }
    group.add(new T.Mesh(mergeGeometries(parts),mat));
  }
  group.add(new T.Mesh(mergeGeometries(clear),new T.MeshBasicMaterial({
    transparent:true,depthWrite:false,opacity:.27,side:T.DoubleSide,color:0x98dbed
  })));
  return group;
}
