import {line} from './exterior.js';
import {rng} from '../geom.js';

// Felt seams and patch repairs are in world metres. Using the roof shape's
// own UVs keeps both roof courts open and the joints continuous around them.
export function roofFelt(T,mat){
  const g=mat.canvas(512,512),r=rng(9231);
  g.fillStyle='#827f79';g.fillRect(0,0,512,512);
  for(let i=0;i<12;i++){
    const x=i*512/12,y=r()*512;
    g.fillStyle=i%3?'#e5dfd610':'#231d1912';g.fillRect(x,0,43,512);
    g.fillStyle='#23252335';g.fillRect(x,0,1.1,512);g.fillRect(x,y,42.7,1.7);
    g.fillStyle='#fff8ee2d';g.fillRect(x+1.1,0,.8,512);
  }
  for(let i=0;i<16000;i++){
    g.fillStyle=i%2?'#463f361c':'#d8d6ca25';
    g.fillRect(512*r(),512*r(),.5+2*r(),.6+1.9*r());
  }
  const felt=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true});
  felt.userData.uv=true;felt.map.repeat.setScalar(1/12);
  return felt;
}

function cabinet(m,x,z,y,w,d,h,fans=2){
  const {box,obstacle,post}=m;
  box(x,y+.116,z,w+.16,.23,d+.12,0x414748);
  box(x,y+h/2+.08,z,w,h-.16,d,0x949896);
  box(x,y+h,z,w+.078,.072,d+.076,0xb8bdbb);
  for(let j=0;j<fans;j++){
    const u=x+w*((j+.5)/fans-.5),radius=Math.min(w/fans,d)*.366;
    post(u,y+h+.071,z,radius,.093,0x515a5c);
    post(u,y+h+.136,z,radius*.25,.063,0x9c9d98);
    for(let k=-2;k<=2;k++)box(u,y+h+.125,z+radius*.3*k,radius*1.52,.022,.027,0x878c8c);
  }
  for(let j=0;j<6;j++)box(x,y+.23+(h-.24)*j/6,z+d/2,w-.21,.047,.057,0x555d5f);
  obstacle(x,z,w,d,y+h+.052,y);
}

function trunk(m,deck,x,z,w,d,h=.64){
  const {box,obstacle}=m;
  box(x,deck+.15,z,w*.91,.3,d*.91,0x404547);
  box(x,deck+h*.5+.092,z,w,h-.12,d,0x969e9d);
  box(x,deck+h,z,w+.053,.064,d+.053,0xc1c6c3);
  const n=Math.floor(Math.max(w,d)/1.42);
  for(let i=1;i<n;i++){
    const t=i/n-.5;
    box(x+(w>d?w*t:0),deck+h+.049,z+(w>d?0:d*t),w>d?.05:w,.049,w>d?d:.05,0x888e8c);
  }
  obstacle(x,z,w,d,deck+h+.049,deck);
}

// Facing south from the NW corner. The plant is concentrated on the
// west wing, with two offset ducts alongside the raised central section.
export function rathbonePlant(m,deck){
  const {box,post,obstacle}=m,x=36.4;
  box(x,deck+1.056,17.33,9.65,2.113,27.56,0x505455);
  box(x,deck+2.14,17.33,9.87,.146,27.82,0x747575);
  obstacle(x,17.33,9.65,27.56,deck+2.213,deck);
  for(const sign of [-1,1]){
    box(x+sign*4.84,deck+2.248,17.33,.157,.082,27.82,0xa09f96);
    box(x,deck+2.248,17.33+sign*13.84,9.87,.082,.156,0xa09f96);
    const u=x+sign*2.37;
    box(u,deck+1.112,31.149,3.96,1.423,.146,0x262b31);
    for(let j=0;j<11;j++)box(u,deck+.497+j*.125,31.24,3.93,.061,.158,0x64696a);
  }
  for(let i=-4;i<=4;i++)box(x+i*1.02,deck+2.218,17.33,.04,.018,27.55,0x686a6b);
  for(const [u,v,w,d,h,n] of [[20.5,6.1,4.61,3.55,1.31,3],[25.76,6.1,3.74,3.57,1.38,2],
    [16.45,28.72,4.3,2.69,1.33,3],[21.78,28.72,4.94,2.72,1.27,3],[26.32,27.64,2.62,4.85,1.52,2]])
    cabinet(m,u,v,deck,w,d,h,n);
  // The inner parapets are at u=29.83 and 42.15. Jog out only
  // beyond their south ends. Curb the terminal drops into the roof.
  for(const p of [[10.68,7,15.2,.73],[29,5.81,2.8,1.02],[30.75,14.94,.89,19.22],
    [29.37,24.07,1.92,.96],[28.92,26.36,1.02,3.61],[28.03,28.25,.82,.99],
    [44.67,5.82,5.17,1.04],[47.69,7.84,.87,5.04],[41.7,17.78,.67,23.44],
    [42.35,29.09,.64,.82],[43.14,30.21,.96,3.06],[50.77,31.3,14.35,.97]])
    trunk(m,deck,...p);
  for(const u of [30.75,41.7]){
    box(u,deck+1.53,5.84,.89,2.49,1.05,0xa5aaaa);
    obstacle(u,5.84,.89,1.05,deck+2.77,deck);
  }
  trunk(m,deck+2.213,36.225,5.84,11.94,1.06,.53);
  for(const [u,v] of [[3,7],[47.69,10.36],[57.96,31.29]]){
    box(u,deck+.44,v,1.39,.88,1.31,0x848987);
    box(u,deck+.918,v,1.53,.103,1.45,0xb7bbb8);
    obstacle(u,v,1.39,1.31,deck+.97,deck);
  }
  for(const [u,v] of [[3,4.98],[19,3],[54,8],[68,13],[68,33],[5,24],[50,29],[18,25]]){
    post(u,deck+.317,v,.201,.63,0x929497);
    post(u,deck+.651,v,.259,.109,0xa2a4a2);
  }
}

export function roxbyPlant(m,buildings){
  const tower=buildings.records.find(b=>b.id==='w86127525');
  if(!tower)return;
  const [a,b]=tower.rings[0],h=tower.top;
  m.orient(line(a,b));
  for(const s of [-1,1]){
    m.box(6.87+6.53*s,h+.147,16.33,.171,.294,32.31,0x656565);
    m.box(6.87,h+.147,16.33+16.03*s,13.08,.294,.171,0x6b6a67);
  }
  for(const p of [[4.42,6.82,4.21,3.68,1.47,2],[9.26,7.03,3.66,4.08,1.73,2],
      [5.36,19.13,4.96,3.81,1.61,3],[9.4,19.14,2.56,3.81,1.43,2]])
    cabinet(m,p[0],p[1],h,...p.slice(2));
  for(const p of [[7.42,12.98,.97,8.16],[4.55,13.7,4.87,.93],[2.29,17.85,.79,7.37],
      [6.36,23.4,1.02,4.68],[7.42,25.84,3.11,.79],[10.46,24.84,1.05,6.73]])trunk(m,h,...p);
  m.box(7.11,h+.653,28.91,8.44,1.32,3.75,0xaaa9a2);
  m.box(7.11,h+1.392,28.91,8.71,.157,3.92,0xcccac4);
  m.obstacle(7.11,28.91,8.44,3.75,h+1.47,h);
  m.finish('Roxby · ventilation and service roof',290);
}
