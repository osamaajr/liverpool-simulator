import {dental,ambulance,rearRow,worksite,linkCentre,eastFence} from './dental-plan.js';
import {rng} from '../geom.js';

// All paving is sampled with the same terrain interpolator as Pembroke
// Place. Even the short ramp approach has a measurable crossfall.
export function hospitalSurface(mat,{patch,stripe}){
  const D=dental.xy,A=ambulance.xy;
  const pale=0xe3e1d9,white=0xece7d8,red=0xc55454,yellow=0xe8bf61;
  const mark=(frame,x,z,u,v,w=.085,c=white)=>stripe(frame(x,z),frame(u,v),w,c,.069);
  const pave=(a,b,c,d,y=.053)=>patch(D,a,b,c,d,y,0xc6c4be,mat.flags);
  const tar=(a,b,c,d,y=.056)=>patch(D,a,b,c,d,y,0xd2cfd0,mat.asphalt);
  pave(57.94,78.03,-33.83,1.82);
  pave(60.41,67.32,-48.09,-32.9);
  pave(76.51,96.17,-28.47,1.82);
  pave(63.12,75.12,-54.87,-46);
  patch(A,-4.26,4.29,-35.21,.14,.058,0xd4d1d0,mat.asphalt);
  patch(A,4.22,10.71,-31.04,-4.92,.062,0xc9c6c3,mat.asphalt);
  tar(72.47,82.74,-5.86,1.84,.062);
  for(let i=0;i<=7;i++)mark(A,4.37,-30.073+2.73*i,9.72,-30.073+2.73*i,.071);
  mark(A,9.72,-30.073,9.72,-10.964);
  for(let i=0;i<=2;i++)mark(D,76.11+i*2.886,-5.15,76.11+i*2.886,1.12,.091);
  mark(A,-4.18,-33.99,-4.18,.21,.12,pale);
  // Break the diagonal strokes around the lettering in the red box.
  for(const u of [-4.04,4.04])mark(A,u,-.21,u,-4.851,.104,red);
  for(const v of [-.21,-4.851])mark(A,-4.04,v,4.04,v,.116,red);
  for(const s of [-1,1])for(let i=-8;i<=4;i+=1.98){
    const cut=[-4.04,4.04,-2.91,2.91,i,i+1.38,i+3.26,i+4.64].sort((a,b)=>a-b);
    for(let j=1;j<cut.length;j++){
      const a=cut[j-1],b=cut[j],mid=(a+b)/2;
      if(a< -4.04||b>4.04||mid<i||mid>i+4.64||b-a<.005)continue;
      if(Math.abs(mid)<2.91&&Math.abs(mid-i-2.32)<.94)continue;
      const z=x=>-2.53+s*(x-i-2.32);
      mark(A,a,z(a),b,z(b),.083,red);
    }
  }
  // UV x runs across the drive and UV y towards the hospital.
  patch((u,v)=>A(v,-u),1.65,3.41,-2.82,2.82,.07,white,mat.decals,mat.art.ambulance);
  for(let s of [-1,1])mark(A,s*1.26,.09,0,1.84,.17);
  mark(A,-1.26,.09,1.26,.09,.17);
  // Cross-campus access from Daulby Street. The footway continues round
  // the cleared site to the edge of the Clatterbridge complex.
  pave(-49,68.16,-67.02,-31.67,.035);
  tar(-37.06,65.54,-55.2,-48.2,.044);
  tar(-36.64,19.78,-50, -33.13,.047);
  tar(-49.6,67.53,-61.64,-54.34,.063);
  tar(63.94,70.91,-56.22,-33.7,.059);
  tar(68.67,78.42,-45.91,-32.23,.057);
  const bend=(u,v)=>D(u,linkCentre(u)+v);
  patch(bend,65.26,140,-5.82,5.52,.049,0xd0cdc8,mat.flags);
  patch(bend,65.23,140,-3.646,3.67,.061,0xe3dfdc,mat.asphalt);
  for(const s of [-1,1]){
    for(let i=0;i<2;i++){
      const v=(3.381-i*.147)*s;
      if(s<0)mark(D,-43,-58+v,65.49,-58+v,.075,yellow);
      else mark(D,-44,-58+v,-37.17,-58+v,.075,yellow);
      patch(bend,71.25,132,v,v+.072,.069,yellow);
    }
  }
  for(let i=-43;i<64;i+=5.75)mark(D,i,-58,i+1.78,-58,.099);
  for(let i=71;i<129;i+=5.7)mark(bend,i,0,i+1.78,0,.1);
  for(const x of rearRow)mark(D,x-1.324,-54.15,x-1.324,-49.063,.07);
  mark(D,37.43,-54.15,37.43,-49.09,.07);
  mark(D,-36.81,-49.06,37.41,-49.06,.076);
  for(let i=-33;i<16;i+=2.73)mark(D,i,-39.11,i,-34.37,.08);
  for(let i=0;i<8;i++)mark(D,39.69+i*.88,-61.58,39.69+i*.88,-54.42,.46);
  for(let i=0;i<11;i++)mark(D,47.81+i*.614,-54,51.28+i*.614,-49.44,.089,yellow);
}

// Paint the substrate into the existing terrain. Stacked meshes with a
// few millimetres of clearance disappear into the road from flight height.
export function paintDentalYard(ctx,field,scale,mask=false){
  const [x,z]=dental.xy(0,0);
  ctx.save();
  ctx.scale(scale,scale);
  ctx.translate(x-field.x0,z-field.z0);
  ctx.rotate(-dental.angle);
  function trace(points){
    ctx.beginPath();
    for(const [i,[u,v]] of points.entries())ctx[i?'lineTo':'moveTo'](u,v);
  }
  ctx.fillStyle=mask?'#fff':'#9e9c96';
  ctx.fillRect(-48,-66,114,31);
  trace([[57,-47],[73,-40],...eastFence.slice(1,4),[91,-26],[96,2],[59,2]]);
  ctx.fill();
  // The cleared plot continues beyond the playable boundary. Feather
  // its far edge into the same muted city background as the north mask.
  ctx.beginPath();
  for(const ring of worksite){
    ctx.moveTo(...ring[0]);
    for(const p of ring.slice(1))ctx.lineTo(...p);
    ctx.closePath();
  }
  ctx.clip();
  if(mask){ctx.fill();ctx.restore();return}
  const fade=ctx.createLinearGradient(0,-111,0,-153);
  fade.addColorStop(0,'#a79883');
  fade.addColorStop(1,'#a7988300');
  ctx.fillStyle=fade;
  ctx.fillRect(-9,-154,171,131);
  const random=rng(2026);
  ctx.lineCap='round';
  for(let i=0;i<1920;i++){
    const u=random()*170-8,v=-32-random()*110;
    ctx.strokeStyle=i%2?'#ede7d22b':'#56463720';
    ctx.lineWidth=.15+random()**3*1.45;
    trace([[u,v],[u+1+random()*10,v+random()*.82]]);
    ctx.stroke();
  }
  for(const path of [
    [[-4,-75],[8,-81],[40,-83],[86,-80],[108,-84],[123,-96],[123,-131]],
    [[4,-125],[4,-89],[14,-82],[53,-82],[67,-88],[75,-103],[75,-134]],
    [[75,-41],[95,-43],[130,-49],[162,-52]]
  ]){
    for(const [w,c] of [[7,'#bfb19d'],[4.4,'#978976'],[3.17,'#b9ad99'],[1.65,'#c5b8a5']]){
      trace(path);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();
    }
  }
  ctx.restore();
}
