// buildings.js: every ordinary building, extruded from its OSM footprint.
//
// - Each building stands on a level pad: the median ground height along its outline. Walls start below the lowest
//   ground point so nothing floats on a slope; facade details are measured from the pad so doors and floors line up.
// - Flat roofs get a parapet. roof:shape gabled / hipped / pyramidal get a simple pitched roof over the footprint's
//   minimum-area rectangle (only when the footprint is close to that rectangle; otherwise flat).
// - Everything is batched into ~250 m chunks: one merged geometry and one draw call per chunk, all sharing ONE
//   ShaderMaterial. The shader draws windows, floor lines, a base course and a cornice band from per-vertex attributes
//   (no textures, no extra geometry), and fades the detail out with distance before it can shimmer.
// - Landmark ids (src/landmarks/) are skipped here; they still collide via their footprint.
import * as THREE from 'three';
import {glazingShader,glazingUniforms} from './landmarks/glazing.js';
import { U, LIGHT, FOG, palette } from './look.js';
import { toPts, hash, area, Grid } from './geom.js';

const CHUNK = 250;
const SMALL = new Set(['house', 'detached', 'semidetached_house', 'terrace', 'bungalow', 'shed', 'garage', 'hut', 'cabin']);

// Per vertex: position, normal, color, aFac (u along the wall, v above the pad, wall top above the pad, kind),
// aStyle (floor height, window width, bay width, span of whole bays). kind 0 = roof, 1 = facade, 2 = plain wall.
class Batch {
  constructor() { this.P = []; this.N = []; this.C = []; this.F = []; this.S = []; this.indices = []; }
  vertices(verts, n, col, fac = [], style = NO_STYLE) { // verts: [[x, y, z], [u, v]?]
    for (const [p, uv] of verts) {
      this.P.push(...p); this.N.push(...n); this.C.push(...col);
      this.F.push(uv ? uv[0] : 0, uv ? uv[1] : 0, fac[0] ?? 0, fac[1] ?? 0); this.S.push(...style);
    }
  }
  tri(verts, n, col, fac, style) {
    const i = this.P.length / 3;
    this.vertices(verts, n, col, fac, style);
    this.indices.push(i, i+1, i+2);
  }
  wall(a, b, c, d, n, col, fac, style) {
    // Only share the two corners within a wall. Adjacent walls have their
    // own window coordinates and roof triangles get independent finishes.
    const i = this.P.length / 3;
    this.vertices([a, b, c, d], n, col, fac, style);
    this.indices.push(i, i+1, i+2, i, i+2, i+3);
  }
  mesh(material) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3));
    g.setAttribute('aFac', new THREE.Float32BufferAttribute(this.F, 4));
    g.setAttribute('aStyle', new THREE.Float32BufferAttribute(this.S, 4));
    g.setIndex(this.indices);
    g.computeBoundingSphere();
    const mesh = new THREE.Mesh(g, material);
    mesh.castShadow = true;
    return mesh;
  }
}
const NO_STYLE = [3.6, 0, 1, 0];
const rgb = (hex, k = 1) => { const c = new THREE.Color(hex); return [c.r * k, c.g * k, c.b * k]; };

// Outward wall normal of edge a->b (outer rings are counter-clockwise in x/z, holes the other way; fetch_campus.py
// orients them), so this points away from the solid for both.
const outward = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1; return [dz / L, 0, -dx / L]; };

// Miter-offset a ring by d metres toward its solid side.
function inset(r, d) {
  return r.map((p, i) => {
    const n1 = outward(r[(i - 1 + r.length) % r.length], p), n2 = outward(p, r[(i + 1) % r.length]);
    let mx = n1[0] + n2[0], mz = n1[2] + n2[2]; const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
    const k = d / Math.max(0.5, mx * n1[0] + mz * n1[2]);
    return [p[0] - mx * k, p[1] - mz * k];
  });
}

// Walls of one ring from y0 to y1. Window bays are centred on each wall, so corners never cut a window in half.
function walls(B, r, y0, y1, base, top, col, kind, style) {
  const bay = style[2];
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.05) continue;
    const count = Math.max(0, Math.floor((L - 1) / bay)), o = (L - count * bay) / 2, st = [style[0], style[1], bay, count * bay];
    const v0 = y0 - base, v1 = y1 - base;
    B.wall([[a[0], y0, a[1]], [-o, v0]], [[b[0], y0, b[1]], [L - o, v0]], [[b[0], y1, b[1]], [L - o, v1]], [[a[0], y1, a[1]], [-o, v1]],
      outward(a, b), col, [top, kind], st);
  }
}

function cap(B, rings, y, col) {
  const V = THREE.Vector2, contour = rings[0].map(p => new V(p[0], p[1])), holes = rings.slice(1).map(r => r.map(p => new V(p[0], p[1])));
  const all = [contour, ...holes].flat();
  for (const f of THREE.ShapeUtils.triangulateShape(contour, holes)) B.tri(f.map(i => [[all[i].x, y, all[i].y]]), [0, 1, 0], col);
}

// Minimum-area rectangle over the convex hull edges: [cx, cz, ux, uz (long axis), L, W].
function obb(r) {
  let best = null;
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.5) continue;
    const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
    let s0 = Infinity, s1 = -Infinity, t0 = Infinity, t1 = -Infinity;
    for (const p of r) { const s = p[0] * ux + p[1] * uz, t = -p[0] * uz + p[1] * ux; s0 = Math.min(s0, s); s1 = Math.max(s1, s); t0 = Math.min(t0, t); t1 = Math.max(t1, t); }
    if (!best || (s1 - s0) * (t1 - t0) < best.A) best = { A: (s1 - s0) * (t1 - t0), ux, uz, s: (s0 + s1) / 2, t: (t0 + t1) / 2, L: s1 - s0, W: t1 - t0 };
  }
  const { ux, uz, s, t } = best, cx = s * ux - t * uz, cz = s * uz + t * ux;
  return best.L >= best.W ? [cx, cz, ux, uz, best.L, best.W, best.A] : [cx, cz, -uz, ux, best.W, best.L, best.A];
}

// Gabled, hipped or pyramidal roof over the rectangle, ridge along the long axis, 0.4 m overhang.
function pitchedRoof(B, box, shape, eave, rise, wallCol, roofCol, base) {
  const [cx, cz, ux, uz, L0, W0] = box, ov = 0.4, L = L0 / 2 + ov, W = W0 / 2 + ov;
  const at = (s, t, y) => [cx + ux * s - uz * t, eave + y, cz + uz * s + ux * t];
  const half = shape === 'gabled' ? L : shape === 'pyramidal' ? 0 : Math.max(0, L - W);
  const ridge = rise * (W / (W0 / 2)); // the overhang continues the slope down past the eave line
  const yE = rise - ridge;
  const face = (a, b, c, d) => { // planar quad (or triangle when c == d), normal from its corners
    const e1 = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), e2 = new THREE.Vector3(...c).sub(new THREE.Vector3(...a));
    let n = e1.cross(e2).normalize(); if (n.y < 0) n.negate();
    B.tri([[a], [b], [c]], n.toArray(), roofCol);
    if (c !== d) B.tri([[a], [c], [d]], n.toArray(), roofCol);
  };
  const r0 = at(-half, 0, rise), r1 = at(half, 0, rise);
  face(at(-L, -W, yE), at(L, -W, yE), r1, r0);
  face(at(L, W, yE), at(-L, W, yE), r0, r1);
  if (shape === 'gabled') { // gable end walls, on the wall plane
    for (const sgn of [-1, 1]) {
      const a = at(sgn * L0 / 2, -W0 / 2, 0), b = at(sgn * L0 / 2, W0 / 2, 0), c = at(sgn * L0 / 2, 0, rise);
      B.tri([[a, [0, a[1] - base]], [b, [0, b[1] - base]], [c, [0, c[1] - base]]], [ux * sgn, 0, uz * sgn], wallCol, [0, 2]);
    }
  } else {
    face(at(L, -W, yE), at(L, W, yE), r1, r1);
    face(at(-L, W, yE), at(-L, -W, yE), r0, r0);
  }
}

export function buildBuildings(data, heightAt, skip = new Set(), shift) {
  const chunks = new Map(), grid = new Grid(16), records = [];
  let extruded = 0;
  const masonry = ['#b9826c','#9b5340','#bc8d73','#8e5549','#bcaf99','#a46b57'];
  const finishes = {w42733274:'#a85a48',w42733276:'#d3cabb',w68095305:'#c6bea6',
                    w42729347:'#ad6346',w42729397:'#ac654d',w193390737:'#a15541',
                    w42733258:'#85605b',w264212452:'#9f5144',w1037383969:'#c5b7a1'};
  for (const b of data.buildings) {
    const rings = b.rings.map(toPts), outer = rings[0];
    // level pad: median ground along the outline (sampled every ~4 m)
    const g = [], surveyed = [];
    for (let i = 0; i < outer.length; i++) {
      const p = outer[i], q = outer[(i + 1) % outer.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 4));
      for (let k = 0; k < n; k++) {
        const x=p[0]+(q[0]-p[0])*k/n,z=p[1]+(q[1]-p[1])*k/n,y=heightAt(x,z);
        g.push(y);
        if(shift)surveyed.push(y+shift(x,z));
      }
    }
    g.sort((x, y) => x - y);
    let base = g[g.length >> 1], foot = g[0] - 0.6, top = base + b.h;
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of outer) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    const rec = { id: b.id, name: b.name, rings, pad:base, base:g[0], top, h: b.h, box: [x0, z0, x1, z1] };
    records.push(rec);
    if (b.minHeight != null) rec.base = base + b.minHeight;
    grid.add(rec, x0, z0, x1, z1);
    if (skip.has(b.id)) {
      if(shift){
        // Landmarks already have their own floors. Retain the median
        // correction, independent of the existing foundation depth.
        const offsets=outer.map(([x,z])=>shift(x,z)).sort((a,b)=>a-b);
        rec.roofLift=offsets[offsets.length>>1];
      }
      continue;
    }
    // Keep roofs level. The wall skirt reaches the lowest point of the
    // surveyed outline even when the door is on the uphill side.
    if(shift){
      surveyed.sort((a,b)=>a-b);
      rec.lift=surveyed[surveyed.length>>1]-base;
      base+=rec.lift;top+=rec.lift;
      foot=surveyed[0]-.6;
      if(b.minHeight==null)rec.base=foot-rec.lift;
    }
    extruded++;

    const key = `${Math.floor((x0 + x1) / 2 / CHUNK)},${Math.floor((z0 + z1) / 2 / CHUNK)}`;
    if (!chunks.has(key)) chunks.set(key, new Batch());
    const B = chunks.get(key), j = hash(b.id);
    const wall = b.backdrop ? rgb('#939ba5',.78+j*.5) : rgb(finishes[b.id] ?? masonry[Math.floor(j*masonry.length)]);
    // facade grammar: floor height from levels, window size and rhythm varied per building
    const small = SMALL.has(b.kind), fh = b.lv ? Math.min(5, Math.max(2.8, (b.h - 1.5) / b.lv)) : small ? 2.9 : 3.6;
    const ww = small ? 1.0 : 1.2 + hash(b.id + 'w') * 0.8, style = [fh, ww, ww + (small ? 1.8 : 1.1 + hash(b.id + 'b') * 1.4), 0];

    const box = b.roof ? obb(outer) : null;
    const pitched = box && rings.length === 1 && area(outer) / box[6] > 0.72;
    if (b.silhouette) {
      // Only a light and a shaded plane. Skip the window, brick and
      // parapet shaders behind the campus boundary.
      const stone=rgb('#bbc1c6',.94+.10*j),roof=rgb('#a6adb4',.95+.08*j);
      for(const r of rings)walls(B,r,foot,top,base,0,stone,2,NO_STYLE);
      if(pitched)pitchedRoof(B,box,b.roof,top,Math.min(2.59,box[5]*.257),stone,roof,base);
      else cap(B,rings,top,roof);
    } else if (b.backdrop) {
      for (const r of rings) walls(B, r, foot, top, base, b.h, wall, 1, style);
      cap(B,rings,top,rgb('#808791'));
    } else if (pitched) {
      const rise = Math.min(box[5] / 2 * Math.tan(THREE.MathUtils.degToRad(small ? 35 : 28)), b.h * 0.45), eave = top - rise;
      for (const r of rings) walls(B, r, foot, eave, base, eave - base, wall, 1, style);
      pitchedRoof(B, box, b.roof, eave, rise, wall, rgb(palette.roofPitched, 0.92 + j * 0.16), base);
    } else if (area(outer) > 80) { // flat roof with a 0.7 m parapet
      const par = top + 0.7, trim = rgb(palette.trim), ins = rings.map(r => inset(r, 0.3));
      for (const r of rings) walls(B, r, foot, par, base, par - base, wall, 1, style);
      for (const r of ins) walls(B, [...r].reverse(), top, par, base, 0, trim, 2, NO_STYLE); // inner face, facing the roof
      rings.forEach((r, k) => { const s = ins[k]; // parapet top
        for (let i = 0; i < r.length; i++) { const n = (i + 1) % r.length;
          const a=[[r[i][0], par, r[i][1]]], b=[[r[n][0], par, r[n][1]]];
          const c=[[s[n][0], par, s[n][1]]], d=[[s[i][0], par, s[i][1]]];
          B.tri([a,b,c], [0,1,0], trim);
          B.tri([a,c,d], [0,1,0], trim); } });
      cap(B, ins, top, rgb(palette.roof, 0.94 + j * 0.12));
    } else {
      for (const r of rings) walls(B, r, foot, top, base, top - base, wall, 1, style);
      cap(B, rings, top, rgb(palette.roof));
    }
  }

  const material = buildingMaterial(), group = new THREE.Group();
  let triangles = 0;
  for (const B of chunks.values()) { const m = B.mesh(material); triangles += m.geometry.index.count / 3; group.add(m); }
  return { group, grid, records, heightAt, shift, material, stats: { buildings: extruded, chunks: chunks.size, drawCalls: chunks.size, triangles } };
}

// The ONE material for every extruded building. Restyle the facade here (window shapes, bands, glass) or add more
// window types keyed on an extra attribute; keep it a single shared material.
function buildingMaterial() {
  const tile = document.createElement('canvas');
  tile.width=512;tile.height=256;
  const ctx=tile.getContext('2d');
  ctx.fillStyle='#eadacf';ctx.fillRect(0,0,512,256);
  for(let y=0;y<16;y++)for(let x=-1;x<11;x++){
    const u=x*51.2+(y%2)*25.6, v=y*16;
    const intensity=Math.round(198+hash(x+'-'+y)*56);
    ctx.fillStyle='rgb('+[intensity,intensity-3,intensity-7]+')';ctx.fillRect(u,v,50,15);
    ctx.fillStyle='#290e0636';ctx.fillRect(u,v+13,50,2);
  }
  const bricks=new THREE.CanvasTexture(tile);
  bricks.wrapS=bricks.wrapT=THREE.RepeatWrapping;
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexColors: true,
    uniforms: { ...U, ...glazingUniforms, uBrick: {value:bricks}, uTrim: { value: new THREE.Color(palette.trim) }, uBase: { value: new THREE.Color(palette.base) }, uGlass: { value: new THREE.Color(palette.glass) } },
    vertexShader: /* glsl */`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      attribute vec4 aFac, aStyle;
      varying vec3 vWorld, vN, vCol; varying vec4 vFac, vStyle;
      void main() {
        vWorld = position; vN = normal; vCol = color; vFac = aFac; vStyle = aStyle;
        gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}
      #include <logdepthbuf_pars_fragment>
      uniform sampler2D uBrick;
      uniform vec3 uTrim, uBase, uGlass;
      ${glazingShader}
      varying vec3 vWorld, vN, vCol; varying vec4 vFac, vStyle;
      void main() {
        #include <logdepthbuf_fragment>
        vec3 n = normalize(vN), col = vCol;
        vec3 occupied=vec3(0.);
        float u = vFac.x, v = vFac.y, top = vFac.z, kind = vFac.w;
        if (kind > 0.5) {
          float fw = max(fwidth(u), fwidth(v)) + 1e-4;
          float detail = 1.0 - smoothstep(0.12, 0.5, fw);                 // fade fine lines out with distance
          float stone = step(.35,col.g);
          vec2 brickUV=vec2(u/2.45,v/1.28);
          vec3 brick=texture2D(uBrick,brickUV).rgb;
          col*=mix(brick,vec3(.94+.06*smoothstep(.0,.02,fract(u/1.4))),stone);
          col*=.74+.26*smoothstep(.0,2.5,v);
          col = mix(col, uBase, 1.0 - smoothstep(0.55 - fw, 0.55 + fw, v)); // base course
          if (kind < 1.5) {
            col = mix(col, uTrim, smoothstep(top - 0.5 - fw, top - 0.5 + fw, v)); // cornice band
            float fh = vStyle.x, ww = vStyle.y, bay = vStyle.z, span = vStyle.w;
            float fl = floor(v / fh), fy = v - fl * fh;
            col *= 1.0 - 0.08 * detail * step(0.5, fl) * (1.0 - smoothstep(0.05, 0.05 + fw, abs(fy - 0.06))); // floor lines
            float wh = fh * 0.52, cx = (fract(u / bay) - 0.5) * bay;
            vec2 q = abs(vec2(cx, fy - fh * 0.3 - wh * 0.5)) - vec2(ww, wh) * 0.5;
            float d = max(q.x, q.y), on = step(0.0, u) * step(u, span) * step(0.6, v) * step(v, top - 0.9);
            float glass = (1.0 - smoothstep(-fw, fw, d)) * on, frame = (1.0 - smoothstep(-fw, fw, d - 0.1)) * on - glass;
            vec3 g = uGlass * mix(vec3(.56,.64,.78), vec3(.56,.82,.84), stone);
            // Recessed glass, transoms, aluminium frames and cast shadows under stone sills.
            float pane=(fy-fh*.3)/wh;
            float variation=fract(sin(dot(vec2(floor(u/bay),fl),vec2(13.13,94.32)))*341.651);
            g=mix(vec3(.019,.027,.043),g,smoothstep(-.3,1.2,pane)*(.65+.5*variation));
            g*=.58+.42*smoothstep(.0,.16,1.-pane);
            if (glazingReady && glass > .0 && detail > .0) {
              vec3 eye = normalize(vWorld - cameraPosition);
              vec3 reflection = campusView(vWorld, reflect(eye,n), mix(2.7,1.9,stone));
              float coat = mix(.19,.34,stone) * (.83 + .29 * variation);
              g = mix(g, reflection, mix(coat,.75,glassGrazing(eye,n)));
            }
            float bars=min(abs(cx),abs(pane-.68)*wh);
            vec3 trim=mix(uTrim*.62,vec3(.09,.11,.12),stone);
            g=mix(g,trim,1.-smoothstep(.018,.045+fw,bars));
            if(uRooms>0. && glass>0.){
              // Each wall starts its bay count at zero. Offset the light
              // pattern by its direction and the building's window width.
              float seed=fract(variation+ww*2.7+dot(n.xz,vec2(.31,.73)));
              if(seed>roomThreshold+.05){
                float blinds=.54+.39*smoothstep(.05,.95,pane);
                occupied=roomLight(seed)*glass*blinds*smoothstep(.018,.045+fw,bars)*uRooms;
              }
            }
            if(abs(cx)<ww*.5+.18 && on>.0){
              if(pane<-.06&&pane>-.15)col*=.63;
              if(pane<.0&&pane>-.06)col=uTrim*.9;
              if(pane>1.&&pane<1.1)col=mix(col*.72,uTrim,stone);
            }
            col*=.64+.36*smoothstep(.44,.96,top-v);
            if(fy<.16&&fl>.0)col=mix(col,uTrim,.45);
            vec3 near = mix(mix(col, trim, frame), g, glass);
            vec3 far = mix(col, uGlass, on * ww * wh / (bay * fh) * 0.8);  // the average a distant facade reads as
            col = mix(far, near, detail);
          }
        }
        gl_FragColor = vec4(fog(twoTone(col, n, 1.0)+occupied, vWorld), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}
