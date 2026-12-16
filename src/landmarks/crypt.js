// Simplified Brownlow Hill elevation and the cathedral skyline, behind the Foundation Building.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {toPts} from '../geom.js';

export function cathedral(plot) {
  const stone=0xc1b5a6, ivory=0xd7cebb, dark=0x29343e;
  const pieces=[],m=new T.Matrix4();
  function add(g,x,y,z,c,rot=0){
    if(g.index)g=g.toNonIndexed();
    g.rotateY(rot).translate(x,y,z).applyMatrix4(m);
    const col=new T.Color(c),a=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<a.length;i+=3)col.toArray(a,i);
    g.setAttribute('color',new T.BufferAttribute(a,3));pieces.push(g);
  }
  function box(x,y,z,w,h,d,c,rot=0){add(new T.BoxGeometry(w,h,d),x,y,z,c,rot)}
  const s=new T.Shape(toPts(plot.rings[0]).map(([x,z])=>new T.Vector2(x,-z)));
  add(new T.ExtrudeGeometry(s,{depth:8.8,bevelEnabled:false}).rotateX(-Math.PI/2),0,0,0,stone);
  // Lantern with sixteen ribs and an open crown.
  m.makeTranslation(-107,0,192);
  for(const [rt,rb,h,y,c] of [[37,37,14,15,ivory],[11.6,38,22,33,0x9fabad],[11,11.6,21,54.5,0x414c5e]])
    add(new T.CylinderGeometry(rt,rb,h,32),0,y,0,c);
  for(const y of [44,63,67,69]){
    add(new T.TorusGeometry(11.28,.24,4,32).rotateX(-Math.PI/2),0,y,0,ivory);
  }
  for(let j=0;j<16;j++){
    const a=Math.PI*j/8;
    const radial=(d,y,g,c)=>add(g,d*Math.sin(a),y,d*Math.cos(a),c,a);
    radial(11.34,60,new T.CylinderGeometry(.21,.63,33,6),ivory);
    radial(27,31,new T.BoxGeometry(1.02,42,1.27).rotateX(-.88),ivory);
    radial(37,15,new T.BoxGeometry(1.24,16,2),stone);
  }
  m.makeRotationY(Math.PI-.344).setPosition(-78,0,92.7);
  box(0,5.3,0,79,10.6,1.1,stone);
  for(const y of [1,7.53,10.15])box(0,y,.66,79,.33,.54,ivory);
  for(let i=-5;i<=5;i++){
    const x=6.7*i,r=i===0?3.55:1.33,top=i===0?4.08:4.24;
    box(x,top*.5,.61,r*2,top,.14,dark);
    add(new T.CircleGeometry(r,12,0,Math.PI),x,top,.708,dark);
    add(new T.RingGeometry(r,r+.46,16,1,0,Math.PI),x,top,.773,ivory);
    for(const side of [-1,1])box(x+side*(r+.22),top/2,.78,.43,top,.48,ivory);
    box(x,3,.8,.12,6,.085,stone);
    box(x,top*.84,.816,2*r,.12,.09,stone);
    if(i!==0)box(x,8.7,.64,1.2,1,.15,dark);
  }
  for(const x of [-37,37]){
    box(x,5.66,.8,5,11.32,2,stone);
    add(new T.ConeGeometry(4.31,4.32,4),x,13.47,-1,0x8a8075,Math.PI/4);
  }
  box(0,5.1,1.08,.45,10,1,ivory);box(0,4.7,1.15,5.99,.38,1,ivory);
  const mesh=new T.Mesh(mergeGeometries(pieces),new T.MeshLambertMaterial({vertexColors:true}));
  mesh.name='Metropolitan Cathedral';return mesh;
}
