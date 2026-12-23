import {northEnd,hillEnd,walkEnd,stationsBetween,kerb,crownPoint,cuts,westCuts} from './crown-plan.js';
import {walkableSurface} from '../geom.js';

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
  buildings.crownFloor=(x,z)=>floor.heightAt(x,z,batch)??previous?.(x,z);
}

export function crownRoad(T,buildings,{road,paving,orient,add,box,line}){
  const ground=buildings.heightAt,ivory=0xe8e5d9,yellow=0xedca58;
  const stones=[],stations=stationsBetween(northEnd,hillEnd);
  // Shared cross-sections keep the asphalt, flags and paint continuous.
  function band(path,from,to,h,columns=1,scale=1){
    const geom=new T.PlaneGeometry(1,1,path.length-1,columns);
    const {position:p,uv}=geom.attributes;
    for(let j=0;j<=columns;j++)for(let i=0;i<path.length;i++){
      const s=path[i],a=from(s),b=to(s),k=i+j*path.length;
      const x=a[0]+(b[0]-a[0])*j/columns,z=a[1]+(b[1]-a[1])*j/columns;
      p.setXYZ(k,x,ground(x,z)+h,z);uv.setXY(k,x*scale,-z*scale);
    }
    geom.computeVertexNormals();
    return geom;
  }
  const asphalt=band(stations,s=>kerb(s),s=>kerb(s,-1),.0384,10,.22);
  road.push(asphalt);
  orient(0,0,0);
  for(const [side,openings] of [[1,cuts],[-1,westCuts]]){
    // Continue the flags behind the curved kerb returns at Brownlow Hill.
    const walk=band(stationsBetween(northEnd,walkEnd),s=>kerb(s,side,side>0?2.82:0),s=>kerb(s,side,side>0?0:2.82),.027,4);
    paving.push(walk);stones.push(walk);
    // Kerbs descend to the drive level across each entrance, over a metre
    // at each end. The yellow lines stay on the road side of the channel.
    const height=s=>.043+.044*Math.min(1,...openings.map(({a,b})=>Math.max(a-s,0,s-b)));
    for(let i=1;i<stations.length;i++){
      const a=stations[i-1],b=stations[i];
      const [x,z]=kerb(a,side),[X,Z]=kerb(b,side);
      const h=height(a),H=height(b),len=Math.hypot(X-x,Z-z);
      orient((x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x));
      const block=new T.BoxGeometry(len+.002,1,.19),p=block.attributes.position;
      for(let j=0;j<p.count;j++){
        const end=p.getX(j)>0;
        p.setY(j,(end?ground(X,Z):ground(x,z))+(p.getY(j)>0?(end?H:h):-.018));
      }
      block.computeVertexNormals();add(block,0xb7b6b3,0,0,0);
      if(Number.isInteger(a)&&len>.3)line(-len/2,0,.014,.19,0x81817e,ground(x,z)+h+.002);
    }
    orient(0,0,0);
    for(const d of [.255,.462]){
      const paint=band(stations,s=>kerb(s,side,-d+side*.04),s=>kerb(s,side,-d-side*.04),.051);
      add(paint,yellow,0,0,0);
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
  for(let s=-104;s<hillEnd-2;s+=6){
    const paint=band(stationsBetween(s,s+2),u=>crownPoint(u,.054),u=>crownPoint(u,-.054),.051);
    add(paint,ivory,0,0,0);
  }
  registerPaving(buildings,[asphalt,...stones]);
}
