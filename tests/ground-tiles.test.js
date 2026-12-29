import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {tileGround} from '../src/ground-tiles.js';

test('ground tiles conserve every directed triangle, including kerbs spanning tile edges',()=>{
  const scene=new T.Scene(),ways=new T.Group();
  const source=new T.PlaneGeometry(80,80,250,200).rotateX(-Math.PI/2);
  const floor=new T.Mesh(source,new T.MeshLambertMaterial());
  floor.receiveShadow=true;
  const small=new T.Mesh(new T.PlaneGeometry());
  const pavement=new T.Mesh(source.clone(),new T.MeshLambertMaterial());
  ways.add(small,pavement);
  scene.add(floor,ways);
  tileGround(floor,ways);
  assert.ok(ways.children.includes(small));
  const vertices=source.attributes.position,point=new T.Vector3();
  const original=source.index.array, stride=source.parameters.widthSegments+1;
  // PlaneGeometry emits adjacent pairs of triangles for each cell.
  for(const [tiles,model] of [[scene.children.filter(m=>m.isMesh),floor],
                             [ways.children.filter(m=>m!==small),pavement]]){
    assert.ok(tiles.length>1&&tiles.length<=16);
    const seen=new Uint8Array(original.length/3);
    for(const mesh of tiles){
      const {index,attributes,boundingSphere}=mesh.geometry;
      assert.equal(mesh.material,model.material);
      assert.equal(mesh.receiveShadow,model.receiveShadow);
      for(const [key,attr] of Object.entries(attributes)){
        assert.equal(attr,model.geometry.attributes[key]);
      }
      for(let i=0;i<index.count;i+=3){
        const a=index.array[i],b=index.array[i+1];
        const second=b===a+1,corner=second?a-stride:a;
        const face=2*(corner-Math.floor(corner/stride))+Number(second);
        assert.equal(seen[face]++,0);
        for(let j=0;j<3;j++){
          const vertex=index.array[i+j];
          assert.equal(vertex,original[3*face+j]);
          point.fromBufferAttribute(vertices,vertex);
          assert.ok(boundingSphere.distanceToPoint(point)<1e-6);
        }
      }
    }
    assert.ok(seen.every(n=>n===1));
  }
});
