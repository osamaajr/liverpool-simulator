import * as T from 'three';

// Partition only the large opaque surfaces after terrain fitting. The
// renderer can reject entire tiles while the walking grid and every shared
// vertex (including its fitted normal and texture coordinates) stay intact.
const divisions=4;
const minTriangles=100000;

export function tileGround(floor,footways){
  for(const mesh of [floor,...footways.children]){
    const g=mesh.geometry;
    if(!g.index||g.index.count<3*minTriangles||g.groups.length||mesh.material.transparent)continue;
    const index=g.index.array,p=g.attributes.position;
    if(!g.boundingBox)g.computeBoundingBox();
    const {min,max}=g.boundingBox;
    const dx=max.x-min.x,dz=max.z-min.z;
    if(!dx||!dz)continue;

    // Count first to allocate each index buffer exactly once. Each face
    // belongs to one tile, even where its corners cross a grid line.
    const cells=Array.from({length:divisions**2},()=>({bounds:new T.Box3(),size:0}));
    const tiles=new Uint8Array(index.length/3);
    for(let i=0;i<index.length;i+=3){
      const a=index[i],b=index[i+1],c=index[i+2];
      const x=(p.getX(a)+p.getX(b)+p.getX(c))/3;
      const z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3;
      const col=Math.min(divisions-1,Math.floor((x-min.x)*divisions/dx));
      const row=Math.min(divisions-1,Math.floor((z-min.z)*divisions/dz));
      const tile=row*divisions+col;
      tiles[i/3]=tile;
      cells[tile].size+=3;
    }
    const occupied=cells.filter(cell=>cell.size);
    if(occupied.length<2)continue;
    for(const cell of occupied){
      cell.index=new index.constructor(cell.size);
      cell.cursor=0;
    }
    const v=new T.Vector3();
    for(let i=0;i<tiles.length;i++){
      const cell=cells[tiles[i]];
      for(let j=i*3;j<i*3+3;j++){
        const vertex=index[j];
        cell.index[cell.cursor++]=vertex;
        cell.bounds.expandByPoint(v.fromBufferAttribute(p,vertex));
      }
    }

    for(const cell of occupied){
      const part=new T.BufferGeometry();
      for(const [key,attr] of Object.entries(g.attributes))part.setAttribute(key,attr);
      part.setIndex(new T.BufferAttribute(cell.index,1));
      // Three.js's default bounds cover all vertices, including other tiles.
      part.boundingBox=cell.bounds;
      part.boundingSphere=cell.bounds.getBoundingSphere(new T.Sphere());
      const tile=cell===occupied[0]?mesh:mesh.clone(false);
      tile.geometry=part;
      if(tile!==mesh)mesh.parent.add(tile);
    }
  }
}
