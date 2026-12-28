import {northEnd,hillEnd,walkEnd,stationsBetween,kerb,crownPoint,cuts,westCuts,walkLift,stops} from './crown-plan.js';
import {walkableSurface,rng} from '../geom.js';

// The court joins the falling ground north of the theatres. Split its
// triangles on the 5 m terrain grid, including the diagonal in each cell.
// Long triangles otherwise slice through the surface at the top of the hill.
export function drape(T,g,ground){
  const {position:p,uv}=g.attributes,pos=[],uvs=[],indices=[];
  function emit(poly){
    const start=pos.length/3;
    for(const [x,z,u,v] of poly){
      pos.push(x,ground(x,z),z);uvs.push(u,v);
    }
    for(let j=2;j<poly.length;j++)indices.push(start,start+j-1,start+j);
  }
  const axes=[q=>q[1],q=>q[0],q=>q[0]+q[1]];
  function split(poly,axis){
    const value=axes[axis],values=poly.map(value);
    if(axis===0 && Math.min(...values)>=-75-1e-6)return emit(poly);
    const lo=Math.min(...values),hi=Math.max(...values);
    // Split near the middle to avoid a chain of tiny, thin triangles.
    const at=axis===0&&hi> -75?-75:Math.max(5*Math.floor((lo+1e-6)/5)+5,5*Math.round((lo+hi)/10));
    if(at>=hi-1e-6)return axis===2?emit(poly):split(poly,axis+1);
    const a=[],b=[];
    for(let i=0;i<poly.length;i++){
      const j=(i+1)%poly.length,d=values[i]-at,D=values[j]-at;
      if(d<=0)a.push(poly[i]);
      if(d>=0)b.push(poly[i]);
      if(d*D<0){
        const q=poly[i].map((x,k)=>x+(poly[j][k]-x)*d/(d-D));
        a.push(q);b.push(q);
      }
    }
    split(a,axis);split(b,axis);
  }
  const point=i=>[p.getX(i),p.getZ(i),uv.getX(i),uv.getY(i)];
  for(let j=0;j<g.index.count;j+=3)split([0,1,2].map(i=>point(g.index.getX(j+i))),0);
  const out=new T.BufferGeometry();
  out.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  out.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  out.setIndex(indices);out.computeVertexNormals();
  return out;
}

// The last surface laid is the exposed one. Use the rendered triangles for
// the walking height, including the sloping entrances and dropped crossings.
export function registerPaving(buildings,geometries){
  const floor=walkableSurface(),batch=[];
  for(const g of geometries.slice().reverse()){
    const p=g.attributes.position;
    const point=i=>[p.getX(i),p.getY(i),p.getZ(i)];
    for(let k=0;k<g.index.count;k+=3)
      floor.triangle(batch,...[0,1,2].map(i=>point(g.index.getX(k+i))));
  }
  const previous=buildings.crownFloor;
  buildings.crownFloor=(x,z)=>{
    const a=floor.heightAt(x,z,batch),b=previous?.(x,z);
    return a==null?b:b==null?a:Math.max(a,b);
  };
}

// A cooler flagstone mix and patched asphalt for this street only. UVs
// run with the carriageway so the long joints follow the kerb.
export function crownSurfaces(T){
  const rand=rng(280039);
  function material(flags){
    const c=document.createElement('canvas');c.width=c.height=1024;
    const g=c.getContext('2d');
    g.fillStyle=flags?'#737578':'#656668';g.fillRect(0,0,1024,1024);
    if(flags){
      for(let j=0;j<6;j++)for(let i=-1;i<4;i++){
        const a=(i+(j%2)*.5)*256,b=j*1024/6,v=166+rand()*21;
        g.fillStyle='rgb('+[v,v+1,v+2]+')';g.fillRect(a+1.2,b+1.2,253.7,168.5);
        g.fillStyle='#ffffff4a';g.fillRect(a+1,b+1,253,2);
      }
    }else{
      // Patches along the utility trench and darker seams in the asphalt.
      for(const y of [281,688]){
        g.fillStyle='#3038402f';g.fillRect(0,y,1024,2);
        g.fillStyle='#c4c1b117';g.fillRect(0,y+2,1024,97);
        g.fillStyle='#30374143';g.fillRect(0,y+99,1024,1.6);
      }
      for(let j=0;j<11;j++){
        g.fillStyle=j%3?'#25293726':'#c5b99d16';
        g.fillRect(rand()*1024,rand()*1024,33+rand()*300,45+rand()*93);
      }
      for(let i=0;i<5;i++){
        let x=rand()*960,y=rand()*930;
        g.strokeStyle='#34333679';g.lineWidth=.9+rand()*1.1;g.beginPath();g.moveTo(x,y);
        for(let j=0;j<24;j++)g.lineTo(x+=rand()*9-2.6,y+=rand()*11-3);
        g.stroke();
      }
    }
    const img=g.getImageData(0,0,1024,1024),p=img.data;
    for(let i=0;i<p.length;i+=4){
      const v=(rand()-.5)*(flags?18:52)+(flags?0:rand()**11*52-6);
      p[i]+=v;p[i+1]+=v;p[i+2]+=v;
    }
    g.putImageData(img,0,0);
    const map=new T.CanvasTexture(c);
    map.userData.footing=flags?'stone':'asphalt';
    map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return new T.MeshLambertMaterial({map});
  }
  return [material(false),material(true)];
}

export function crownRoad(T,buildings,{road,paving,orient,add,box,line}){
  const ground=buildings.heightAt,ivory=0xede9dd,yellow=0xe1b65e;
  const stones=[],stations=stationsBetween(northEnd,hillEnd);
  // Shared cross-sections keep the asphalt, flags and paint continuous.
  function band(path,from,to,h,columns=1,scale=1){
    const geom=new T.PlaneGeometry(1,1,path.length-1,columns);
    const {position:p,uv}=geom.attributes;
    for(let j=0;j<=columns;j++)for(let i=0;i<path.length;i++){
      const s=path[i],a=from(s),b=to(s),k=i+j*path.length;
      const x=a[0]+(b[0]-a[0])*j/columns,z=a[1]+(b[1]-a[1])*j/columns;
      const lift=typeof h==='function'?h(s,j/columns):h;
      p.setXYZ(k,x,ground(x,z)+lift,z);
      uv.setXY(k,s*scale,j/columns*Math.hypot(b[0]-a[0],b[1]-a[1])*scale);
    }
    geom.computeVertexNormals();
    return geom;
  }
  const asphalt=band(stations,s=>kerb(s),s=>kerb(s,-1),.0384,14,.088);
  road.push(asphalt);
  orient(0,0,0);
  for(const [side,openings] of [[1,cuts],[-1,westCuts]]){
    const path=stationsBetween(northEnd,walkEnd);
    const height=s=>walkLift(s,side);
    // Carry the slab thickness into the verge with a shallow fall to
    // the surrounding forecourts. Keep the main walking line level.
    const outside=side>0?3.4:3.04;
    const walk=band(path,s=>kerb(s,side,side>0?outside:0),s=>kerb(s,side,side>0?0:outside),
      (s,v)=>height(s)-Math.max(0,(side>0?1-v:v)*3-2)*(height(s)-.028),6,1/3.6);
    paving.push(walk);stones.push(walk);
    for(let i=1;i<stations.length;i++){
      const a=stations[i-1],b=stations[i];
      if(openings.some(o=>a>=o.a&&b<=o.b))continue;
      const [x,z]=kerb(a,side,.105),[X,Z]=kerb(b,side,.105);
      const h=ground(x,z)+height(a),H=ground(X,Z)+height(b),len=Math.hypot(X-x,Z-z);
      if(len<.001)continue;
      orient((x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x));
      // Dark vertical granite riser, lighter coping and separate joints.
      for(const cap of [false,true]){
        const block=new T.BoxGeometry(len+.004,1,cap?.23:.208),p=block.attributes.position;
        for(let j=0;j<p.count;j++){
          const end=p.getX(j)>0,y=end?H:h;
          p.setY(j,p.getY(j)>0?y+(cap?.006:-.025):cap?y-.025:y-.204);
        }
        block.computeVertexNormals();add(block,cap?0xc4c3bd:0x888784,0,0,0);
      }
      if(Number.isInteger(a)&&len>.3)line(-len/2,0,.014,.223,0x727375,h+.008);
    }
    orient(0,0,0);
    const paint=(a,b,d,w=.085)=>{
      if(b>a)add(band(stationsBetween(a,b),s=>kerb(s,side,-d+side*w/2),
        s=>kerb(s,side,-d-side*w/2),.051),yellow,0,0,0);
    };
    const stop=stops.find(o=>o.side===side);
    let start=northEnd;
    for(const {a,b} of [...openings,{a:hillEnd,b:hillEnd}]){
      paint(start,a,.18);
      if(side===1||start>40){
        paint(start,Math.min(stop.a,a),.367);
        paint(Math.max(stop.b,start),a,.367);
      }
      start=b;
    }
    paint(stop.a,stop.b,.18,.152);
    for(let s=stop.a;s<stop.b;s+=2)paint(s,Math.min(s+1,stop.b),2.49,.109);
    for(const s of [stop.a,stop.b])for(const d of [.66,2.06]){
      const [x,z]=kerb(s,side,-d),[X,Z]=kerb(s+.1,side,-d);
      orient(x,z,Math.atan2(z-Z,X-x));
      line(0,0,.103,.91,yellow,ground(x,z)+.053);
    }
    for(let s=side>0?-92:-103;s<hillEnd-3;s+=24){
      if(openings.some(({a,b})=>s>a-1&&s<b+1))continue;
      const [x,z]=kerb(s,side,-.79),[X,Z]=kerb(s+.5,side,-.79);
      orient(x,z,Math.atan2(z-Z,X-x));
      const y=ground(x,z);
      box(0,y+.043,0,.48,.012,.34,0x292b30);
      for(let j=-3;j<=3;j++)line(j*.062,0,.025,.308,0x818388,y+.055);
    }
  }
  orient(0,0,0);
  // Leave the loading entrance stencil and the refuge noses clear.
  for(let s=-104;s<hillEnd-7;s+=6){
    if(s>99&&s<111)continue;
    const paint=band(stationsBetween(s,s+2),u=>crownPoint(u,.054),u=>crownPoint(u,-.054),.051);
    add(paint,ivory,0,0,0);
  }
  registerPaving(buildings,[asphalt,...stones]);
}
