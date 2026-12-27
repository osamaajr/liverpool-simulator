// Clip broad faces to the 5 m terrain triangles before lifting them.
// A curved kerb, its yellow lines and the asphalt under it can all have
// different triangulations. Sampling only their corners causes gaps.
export function fitStreet(T,geometry,heightAt,step=5){
  const entries=Object.entries(geometry.attributes);
  const p=geometry.attributes.position,source=geometry.index?.array;
  const arrays=entries.map(([,a])=>Array.from(a.array));
  const coords=arrays[entries.findIndex(([name])=>name==='position')];
  function splitVertex(a,b,t){
    const index=coords.length/3;
    for(let j=0;j<entries.length;j++){
      const values=arrays[j],n=entries[j][1].itemSize;
      for(let k=0;k<n;k++){
        const start=values[a*n+k];
        values.push(start+t*(values[b*n+k]-start));
      }
    }
    return index;
  }
  function cut(polygons,value){
    const result=[];
    for(let face of polygons){
      let min=Infinity,max=-Infinity;
      for(const id of face){
        const q=value(id);
        min=Math.min(min,q);
        max=Math.max(max,q);
      }
      for(let d=step*Math.ceil((min+.0001)/step);d<max-.0001;d+=step){
        const lo=[],hi=[];
        let a=face.at(-1),u=value(a)-d;
        for(const b of face){
          const v=value(b)-d;
          if((u<0&&v>0)||(u>0&&v<0)){
            const i=splitVertex(a,b,u/(u-v));
            lo.push(i);hi.push(i);
          }
          if(v<=0)lo.push(b);
          if(v>=0)hi.push(b);
          a=b;u=v;
        }
        if(lo.length>=3)result.push(lo);
        face=hi;
      }
      if(face.length>=3)result.push(face);
    }
    return result;
  }
  const X=i=>coords[i*3],Z=i=>coords[i*3+2],diag=i=>X(i)+Z(i);
  const faces=[];
  for(let k=0;k<(source?.length??p.count);k+=3){
    const a=source?.[k]??k,b=source?.[k+1]??k+1,c=source?.[k+2]??k+2;
    // Leave short props alone. Large triangles crossing the boundary of
    // the slope still need splitting even if all three corners are level.
    if(Math.min(Z(a),Z(b),Z(c))>=25||Math.max(X(a),X(b),X(c))<=265||
       (Math.max(X(a),X(b),X(c))-Math.min(X(a),X(b),X(c))<.34&&
        Math.max(Z(a),Z(b),Z(c))-Math.min(Z(a),Z(b),Z(c))<.34)){
      faces.push(a,b,c);continue;
    }
    for(const face of cut(cut(cut([[a,b,c]],X),Z),diag))
      for(let j=2;j<face.length;j++)faces.push(face[0],face[j-1],face[j]);
  }
  for(let i=0;i<coords.length;i+=3)coords[i+1]+=heightAt(coords[i],coords[i+2]);
  entries.forEach(([name,a],j)=>geometry.setAttribute(name,new T.Float32BufferAttribute(arrays[j],a.itemSize)));
  geometry.setIndex(faces);
}

// Level window heads and roofs. Carry the foot of each wall down to
// the lower pavement along a sloping frontage.
export function fitBlock(geometry,heightAt,level){
  const p=geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const y=p.getY(i);
    const h=y<.011?Math.min(level,heightAt(p.getX(i),p.getZ(i))-.16):level;
    p.setY(i,y+h);
  }
}
