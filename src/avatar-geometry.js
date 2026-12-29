import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const tint=(colour,factor)=>new T.Color(colour).multiplyScalar(factor);
const material = new T.MeshLambertMaterial({vertexColors: true, flatShading: true});

export function group(parent, x, y, z) {
  const joint = new T.Group();
  joint.position.set(x, y, z);
  parent.add(joint);
  return joint;
}

// Profile rows give height, x and z radii, forward/back offset. A rounded
// rectangle cross-section gives the backpack and soles their boxier profiles.
export function loft(rows, exponent = 1, n = 12) {
  const vertices = [], indices = [];
  const shape = v => Math.sign(v) * Math.pow(Math.abs(v), exponent);
  for (let j = 0; j < rows.length; j++) {
    const [y, rx, rz, z = 0] = rows[j];
    for (let i = 0; i < n; i++) {
      const a = Math.PI * 2 * i / n;
      vertices.push(rx * shape(Math.cos(a)), y, z + rz * shape(Math.sin(a)));
      const k = j * n + i, l = j * n + (i + 1) % n;
      if (j) indices.push(k - n, k, l, l, l - n, k - n);
    }
  }
  const end = (rows.length - 1) * n;
  for (let i = 1; i < n - 1; i++) indices.push(0, i, i + 1, end, end + i + 1, end + i);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  return geometry.toNonIndexed();
}

export function batch(joint, build) {
  const shapes = [];
  function add(source, hex, x = 0, y = 0, z = 0) {
    const g = source.index ? source.toNonIndexed() : source;
    g.translate(x, y, z);
    g.deleteAttribute('uv');
    g.computeVertexNormals();
    const c = new T.Color(hex), data = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < data.length; i += 3) c.toArray(data, i);
    g.setAttribute('color', new T.BufferAttribute(data, 3));
    shapes.push(g);
  }
  const box = (color,x,y,z,w,h,d,angle=0) => add(new T.BoxGeometry(w,h,d).rotateZ(angle),color,x,y,z);
  const oval = (color,x,y,z,w,h,d) => add(new T.SphereGeometry(1,10,7).scale(w,h,d),color,x,y,z);
  build(add, box, oval);
  const mesh = new T.Mesh(mergeGeometries(shapes), material);
  mesh.receiveShadow = true;
  joint.add(mesh);
  return mesh;
}

