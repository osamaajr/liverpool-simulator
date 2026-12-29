// geom.js: small 2D helpers shared by buildings, trees, the player and landmarks.
// Footprints arrive as flat [x0, z0, x1, z1, ...] rings in local metres (outer ring first, holes after).

export const toPts = flat => { const p = []; for (let i = 0; i < flat.length; i += 2) p.push([flat[i], flat[i + 1]]); return p; };

// Deterministic 0..1 hash of a string or number, for per-building and per-tree jitter that stays put across reloads.
export function hash(s) {
  let h = 2166136261;
  for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return ((h >>> 0) % 100000) / 100000;
}

// A seeded random generator (mulberry32).
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Even-odd point in polygon over all rings (holes count as outside).
export function inside(rings, x, z) {
  let c = false;
  for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const a = r[i], b = r[j], zi = a[1], zj = b[1];
    if ((zi > z) !== (zj > z) && x < (b[0] - a[0]) * (z - zi) / (zj - zi) + a[0]) c = !c;
  }
  return c;
}

export const centroid = r => { let x = 0, z = 0; for (const p of r) { x += p[0]; z += p[1]; } return [x / r.length, z / r.length]; };
export const area = r => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };

// Conservative broad phase. Recompute from the live outline so lifting
// barriers and vehicles can change shape without invalidating a second grid.
export function overlapsBox(rings, x0, z0, x1, z1) {
  let left = true, right = true, above = true, below = true;
  for (const ring of rings) for (const point of ring) {
    const x = point[0], z = point[1];
    if (x >= x0) left = false;
    if (x <= x1) right = false;
    if (z >= z0) above = false;
    if (z <= z1) below = false;
    if (!(left || right || above || below)) return true;
  }
  return false;
}

// Uniform grid over bounding boxes: "which footprints are near (x, z)" without scanning them all. No allocation
// per query, so it is safe to call many times a frame (collision, camera, tree scatter).
export class Grid {
  constructor(cell = 16) { this.cell = cell; this.map = new Map(); }
  key(i, j) { return i * 65536 + j; }
  add(item, x0, z0, x1, z1) {
    const c = this.cell;
    for (let i = Math.floor(x0 / c); i <= Math.floor(x1 / c); i++) for (let j = Math.floor(z0 / c); j <= Math.floor(z1 / c); j++) {
      const k = this.key(i, j); let l = this.map.get(k);
      if (!l) this.map.set(k, l = []);
      l.push(item);
    }
  }
  remove(item, x0, z0, x1, z1) {
    const c=this.cell;
    for(let i=Math.floor(x0/c);i<=Math.floor(x1/c);i++) for(let j=Math.floor(z0/c);j<=Math.floor(z1/c);j++){
      const list=this.map.get(this.key(i,j));
      const index=list?.indexOf(item)??-1;
      if(index>=0)list.splice(index,1);
    }
  }
  at(x, z) { return this.map.get(this.key(Math.floor(x / this.cell), Math.floor(z / this.cell))) || EMPTY; }
}
const EMPTY = [];

// Closest point on segment ab to p, as [x, z, distance squared].
export function closest(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz;
  const t = L ? Math.min(1, Math.max(0, ((px - ax) * dx + (pz - az) * dz) / L)) : 0;
  const x = ax + dx * t, z = az + dz * t;
  return [x, z, (px - x) ** 2 + (pz - z) ** 2];
}

export function walkableSurface(){
  const grid=new Grid(2);
  // Interpolate on the very same triangles the player sees, including where
  // the risers taper out. Give vertical risers no horizontal footprint.
  function triangle(batch,a,b,c){
    batch.push(...a,...b,...c);
    const [x,y,z]=a,dx=b[0]-x,dz=b[2]-z,ex=c[0]-x,ez=c[2]-z;
    const det=dx*ez-ex*dz;
    if(Math.abs(det)<1e-8)return;
    grid.add({x,y,z,dx,dz,ex,ez,det,dy:b[1]-y,ey:c[1]-y,batch},
      Math.min(x,b[0],c[0]),Math.min(z,b[2],c[2]),Math.max(x,b[0],c[0]),Math.max(z,b[2],c[2]));
  }
  function heightAt(x,z,only){
    for(const t of grid.at(x,z)){
      const u=((x-t.x)*t.ez-(z-t.z)*t.ex)/t.det;
      const v=((z-t.z)*t.dx-(x-t.x)*t.dz)/t.det;
      if(u>=-1e-8&&v>=-1e-8&&u+v<=1.00000001)
        return only&&only!==t.batch ? null : t.y+u*t.dy+v*t.ey;
    }
    return only?null:0;
  }
  function band(batch,a,b,c,d){
    triangle(batch,a,b,c);triangle(batch,a,c,d);
  }
  return {triangle,band,heightAt};
}
