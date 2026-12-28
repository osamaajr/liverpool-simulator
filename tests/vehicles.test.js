import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {vehicle} from '../src/parking.js';
import {Grid,inside} from '../src/geom.js';
import {exterior} from '../src/landmarks/exterior.js';
import {siteVehicle} from '../src/landmarks/site-vehicles.js';
import {excavator} from '../src/landmarks/laboratory-yard.js';
import {vehicleShadow} from '../src/vehicle-shadow.js';

test('only tyres touch the ground and the window trim stays on the body',()=>{
  const paint=new T.MeshLambertMaterial({vertexColors:true});
  for(const [type,length,height] of [[0,1.94,1.48],[1,2.21,1.41],[2,2.21,1.66]]){
    const {position}=vehicle(T,paint,0x426079,type).attributes;
    const touches=new Set();
    for(let i=0;i<position.count;i++){
      const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
      assert.ok(y<=height+.001&&y>=-.005);
      if(y<.12){
        assert.ok(Math.abs(Math.abs(x)-(length-.62))<.34&&Math.abs(z)>.68);
        if(y<.01)touches.add([Math.sign(x),Math.sign(z)].join());
      }
      // No trim hanging over the sloped bonnet, or flying above the roof.
      if(y>.89)assert.ok(x<=1.28+.001);
      if(y>height-.06)assert.ok(Math.abs(z)<.82);
    }
    assert.equal(touches.size,4);
  }
});

test('the shared car shadow fades into the road and leaves depth untouched',()=>{
  const {material}=vehicleShadow(T);
  assert.ok(material.transparent&&!material.depthWrite&&material.depthTest);
  const {data,width,height}=material.map.image;
  const alpha=(x,y)=>data[(y*width+x)*4+3];
  for(let i=0;i<width;i++)for(const j of [0,height-1])assert.equal(alpha(i,j),0);
  for(let j=0;j<height;j++)for(const i of [0,width-1])assert.equal(alpha(i,j),0);
  const centre=alpha(width/2,height/2);
  assert.ok(centre>0&&centre<255);
  for(const u of [-1,1])for(const v of [-1,1]){
    const x=Math.floor(width*(.5+u*.28)),z=Math.floor(height*(.5+v*.3));
    assert.ok(alpha(x,z)>centre,'missing soft contact at tyre');
  }
});

test('site machinery stays on its own movable frame with a matching parking footprint',()=>{
  const buildings={grid:new Grid(8)};
  const site=exterior(T,buildings,{paint:new T.MeshLambertMaterial({vertexColors:true})});
  const names=['loader','dumper','roller','excavator'];
  for(const [i,name] of names.entries()){
    site.local(i*9,4,Math.PI/2,()=>{
      if(name==='excavator')excavator(T,site);
      else siteVehicle(T,site,name);
    });
  }
  site.finish('Empty yard');
  assert.equal(site.root.children.length,0,'part of a vehicle left in the yard');
  assert.deepEqual(buildings.vehicles.map(v=>v.spec.name),names);
  for(const {frame,model,body,spec} of buildings.vehicles){
    const {x,z}=new T.Vector3().setFromMatrixPosition(frame);
    assert.ok(buildings.grid.at(x,z).includes(body)&&inside(body.rings,x,z));
    const {min,max}=new T.Box3().setFromObject(model,true);
    assert.ok(Math.abs(min.y)<.001&&max.y<=spec.height);
    assert.ok(Math.max(-min.z,max.z)<=spec.width);
    // Allow the small rear light lenses to sit proud of the counterweight.
    assert.ok(Math.max(-min.x,max.x)<spec.length+.031);
    if(spec.tracked)continue;
    model.userData.animate({steer:.5,roll:1.2});
    const [back,front]=model.children;
    assert.equal(back.rotation.z,-1.2);
    assert.equal(front.rotation.z,-1.2);
    assert.ok(front.rotation.y>0&&back.rotation.y===0);
  }
});
