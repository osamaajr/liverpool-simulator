// ground.js: paint land cover into one canvas texture that the terrain shader samples in world space.
//
// Order matters (later paints over earlier): base ground, lawns and parks, woods, pitches, paving, water, then roads,
// paths and steps as round-capped strokes of their real width. Variation at two scales (big soft patches, small dabs)
// keeps large lawns from reading as flat fills. A second, coarse mask (1 px per metre) records where trees must not
// grow (paths, roads, water, pitches, paving); trees.js asks it through blocked(x, z).
import * as THREE from 'three';
import { palette } from './look.js';
import { toPts, rng } from './geom.js';
import { paintDentalYard } from './landmarks/dental-surface.js';

const AREA_ORDER = ['grass', 'park', 'wood', 'pitch', 'paving', 'parking', 'water'];
const NO_TREES = new Set(['pitch', 'paving', 'parking', 'water']);
// In the coverage pass only, red still controls the shader's joints.
// Keep roads and stairs in the spare channels for sounds on painted ground.
const cover={paving:'#f00',path:'#f00',road:'#0f0',parking:'#0f0',steps:'#00f'};

function paint(ctx, data, field, s, mask, courses=false) {
  // Keep a coverage mask for the flags. Bright asphalt, pitches, water
  // and desaturated scenery must never acquire a second layer of joints.
  const colour=k=>mask?'#fff':courses?(cover[k]??'#000'):palette[k];
  const { x0, z0 } = field, X = x => (x - x0) * s, Z = z => (z - z0) * s;
  const ring = r => { ctx.moveTo(X(r[0][0]), Z(r[0][1])); for (const p of r) ctx.lineTo(X(p[0]), Z(p[1])); ctx.closePath(); };
  for (const k of AREA_ORDER) {
    if (mask && !NO_TREES.has(k)) continue;
    ctx.fillStyle = colour(k);
    for (const a of data.areas) if (a.k === k) { ctx.beginPath(); a.rings.map(toPts).forEach(ring); ctx.fill('evenodd'); }
  }
  ctx.lineCap = ctx.lineJoin = 'round';
  // Continuous backing for the raised flags and flush entrances.
  // The kerb face is geometry, not a second dark band in the asphalt.
  if(!mask){
    for(const p of data.paths)if(p.k==='road'){
      ctx.beginPath();const pts=toPts(p.p);ctx.moveTo(X(pts[0][0]),Z(pts[0][1]));
      for(const q of pts)ctx.lineTo(X(q[0]),Z(q[1]));
      ctx.strokeStyle=courses?cover.paving:'#bcb4ab';ctx.lineWidth=(p.w+5.6)*s;ctx.stroke();
    }
  }
  // Keep parking asphalt visible under the generic service-road verges.
  if(!mask)for(const a of data.areas)if(a.k==='parking'){
    ctx.fillStyle=colour('parking');ctx.beginPath();a.rings.map(toPts).forEach(ring);ctx.fill('evenodd');
  }
  for (const k of ['path','steps','road']) {
    ctx.strokeStyle = colour(k);
    for (const p of data.paths) if (p.k === k) {
      const pts = toPts(p.p);
      ctx.lineWidth = (p.w + (mask ? 2 : 0)) * s;
      ctx.beginPath(); ctx.moveTo(X(pts[0][0]), Z(pts[0][1]));
      for (const q of pts) ctx.lineTo(X(q[0]), Z(q[1]));
      ctx.stroke();
    }
  }
}

export function paintGround(data, field, renderer) {
  const s = Math.min(2.5, 4096 / Math.max(field.W, field.D)); // pixels per metre
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(field.W * s); canvas.height = Math.ceil(field.D * s);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = palette.ground; ctx.fillRect(0, 0, canvas.width, canvas.height);
  paint(ctx, data, field, s, false);
  // variation: big soft patches, then small dabs, both faint so the palette still reads
  const r = rng(1);
  for (let i = 0; i < canvas.width * canvas.height / 9000; i++) {
    const x = r() * canvas.width, y = r() * canvas.height, rad = (8 + r() * 30) * s;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, r() < 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,240,0.06)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < canvas.width * canvas.height / 120; i++) {
    ctx.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.035)' : 'rgba(255,255,255,0.035)';
    ctx.fillRect(r() * canvas.width, r() * canvas.height, 1 + r() * 2 * s, 1 + r() * 2 * s);
  }
  paintDentalYard(ctx,field,s);
  // Grey the finished ground, including all the roads that continue past
  // campus. The grass shader also reads this texture to decide where to grow.
  ctx.beginPath();ctx.rect(0,0,canvas.width,canvas.height);
  for(const [i,[x,z]] of data.edge.entries())ctx[i?'lineTo':'moveTo']((x-field.x0)*s,(z-field.z0)*s);
  ctx.closePath();ctx.globalCompositeOperation='saturation';ctx.fillStyle='#888';ctx.fill('evenodd');
  ctx.globalCompositeOperation='source-over';ctx.fillStyle='#a5aebb80';ctx.fill('evenodd');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  // tree mask, 1 px per metre
  const m = document.createElement('canvas');
  m.width = Math.ceil(field.W); m.height = Math.ceil(field.D);
  const mc = m.getContext('2d', { willReadFrequently: true });
  // Save a single channel for the 3D scenery before adding the tree exclusions.
  mc.beginPath();mc.rect(0,0,m.width,m.height);
  for(const [i,[x,z]] of data.edge.entries())mc[i?'lineTo':'moveTo'](x-field.x0,z-field.z0);
  mc.closePath();mc.fillStyle='#fff';mc.fill('evenodd');
  const rgba=mc.getImageData(0,0,m.width,m.height).data;
  const mask=new Uint8Array(m.width*m.height);
  for(let i=0;i<mask.length;i++)mask[i]=rgba[4*i+3];
  const city=new THREE.DataTexture(mask,m.width,m.height,THREE.RedFormat);
  city.magFilter=city.minFilter=THREE.LinearFilter;
  city.needsUpdate=true;
  paint(mc, data, field, 1, true);
  paintDentalYard(mc,field,1,true);
  const px = mc.getImageData(0, 0, m.width, m.height).data;
  const width=m.width, height=m.height;
  const surface=new Uint8Array(mask.length);
  const blocked = (x, z) => {
    const i = Math.floor(x - field.x0), j = Math.floor(z - field.z0);
    return i < 0 || j < 0 || i >= width || j >= height || !!(surface[j * width + i] & 4);
  };
  // Reuse the tree canvas after reading its pixels. Both maps have the
  // same world origin. Data textures use north as the first row.
  mc.clearRect(0,0,m.width,m.height);
  paint(mc,data,field,1,false,true);
  mc.globalCompositeOperation='destination-out';
  paintDentalYard(mc,field,1,true);
  const coverage=mc.getImageData(0,0,m.width,m.height).data;
  // Red carries the map finish. Green records the footprints of the
  // modelled paths once the buildings are assembled (paved-level.js).
  const courses=new Uint8Array(2*mask.length);
  // Retain one byte per cell instead of both canvas readbacks. The low
  // two bits carry the footstep surface, bit 2 the wider tree exclusion.
  const finishes=['grass','stone','asphalt','step'];
  for(let i=0;i<mask.length;i++){
    const j=4*i;
    courses[2*i]=coverage[j]*(coverage[j+3]/255)*(1-mask[i]/255);
    const finish=coverage[j+2]>127?3:coverage[j+1]>127?2:coverage[j]>127?1:0;
    surface[i]=finish | (px[j]>127 ? 4 : 0);
  }
  function finishAt(x,z){
    const i=Math.floor(x-field.x0),j=Math.floor(z-field.z0);
    if(i<0||j<0||i>=width||j>=height)return 'stone';
    return finishes[surface[j*width+i] & 3];
  }
  const paving=new THREE.DataTexture(courses,width,height,THREE.RGFormat);
  // Average fine edges in distant paving. The grass vertex shader
  // still reads the full-resolution mask at each blade's root.
  paving.generateMipmaps=true;
  paving.minFilter=THREE.LinearMipmapLinearFilter;
  paving.magFilter=THREE.LinearFilter;
  paving.needsUpdate=true;
  return { texture: tex, blocked, city, paving, finishAt };
}
