import {line} from './exterior.js';

// The three pitches in plan have separate arrays and gravel margins.
// The unobstructed strips between them are the pale roof access paths.
export function collegeRoofs(m,p,high,low,top,roof){
  const {orient,local,box,post,finish,slab}=m;
  const metal=0xb9bab4,kerb=0x8a8179,deck=0xe2ddd0,frame=0x3e4141;
  function band(a,b,y,w,d,tone){
    const f=line(a,b);orient(f);
    box(f.len*.5,y,0,f.len+.06,d,w,tone);
  }
  function parapet(ring,y){
    ring.forEach((a,i)=>{
      const b=ring[(i+1)%ring.length];
      band(a,b,y+.094,.238,.309,kerb);
      band(a,b,y+.264,.298,.055,metal);
    });
  }
  function hatch(u,v,w,d,h,light=false){
    box(u,top+h*.5,v,w,h,d,light?0xbebdb9:frame);
    box(u,top+h+.028,v,w+.122,.076,d+.098,light?0xe2e2dd:0x777369);
    box(u,top+h+.083,v,w-.185,.04,d-.222,light?0xebede6:0x393a3b);
    if(h>1)for(let j=0;j<5;j++)box(u,top+.179+.17*j,v+d/2,w-.18,.074,.073,0x777579);
  }
  parapet(high,top);
  parapet(low,roof);
  // The red-brown roof between the skylights has no PV. All panel banks are
  // on the residential roof. Each row has separate pale aluminium frames.
  function pv(u,v,n,pitch=1.65){
    for(let j=0;j<n;j++){
      const x=u+(j+.5)*pitch;
      box(x,top+.185,v,pitch-.021,.131,1.151,0xf0f0eb);
      box(x,top+.263,v,pitch-.115,.043,1.068,[0x35577b,0x385778,0x3c6084][j%3]);
      for(const d of [-1,0,1])box(x+d*pitch*.232,top+.288,v,.015,.012,1.04,0x8297ab);
      box(x,top+.288,v,pitch-.101,.012,.012,0x98a8b0);
    }
  }
  for(const [i,j] of [[28,24],[24,20],[20,15]]){
    const f=line(p[i],p[j]),w=f.len;orient(f);
    // The pointed northern corner cuts across each strip at a different angle.
    for(const v of [-1.018,-5.566,-10.82]){
      const left=i===28?-.562*v+.55:.42,right=w-.44;
      box((left+right)/2,top+.039,v,right-left,.057,.602,deck);
    }
    if(i===28){
      for(const u of [6.77,18.78,25.64])box(u,top+.041,-6,.693,.052,9.85,deck);
      for(const v of [-2.106,-3.581,-5.01])pv(8.62,v,6,1.538);
      for(const v of [-7.35,-8.9])pv(7.63,v,6,1.598);
      for(const v of [-3.1,-4.54])pv(20.47,v,2);
      for(const v of [-6.81,-8.27,-9.73])pv(20,v,3);
      hatch(9.28,-12.23,2.85,2.74,.91);
      hatch(5.82,-3.24,1.46,1.42,.29,true);
      hatch(5.64,-6.57,1.44,2.96,.44,true);
    }else if(i===24){
      hatch(2.93,-2.04,4.21,2.85,1.37);
      hatch(2.48,-6.93,2.95,1.34,.48,true);
      hatch(3.43,-8.94,1.61,1.47,.34,true);
      for(const v of [-2.187,-3.72])pv(5.52,v,11,1.63);
      for(const v of [-7.34,-8.94])pv(6.42,v,9,1.71);
      pv(5.85,-5.957,3);pv(12.31,-5.957,1);pv(17.31,-5.957,3);
      for(const u of [4.92,24.3])box(u,top+.041,-6,.621,.056,9.95,deck);
      hatch(25.64,-2.65,1.65,1.49,.34,true);
      hatch(25.94,-5.03,2.49,1.45,.45,true);
      hatch(25.73,-9.27,4.18,3.23,.99);
    }else{
      box(7.114,top+.041,-5.868,.61,.053,9.92,deck);
      box(w-1.36,top+.041,-5.868,.61,.053,9.92,deck);
      for(let j=0;j<5;j++)pv(7.63,-2.31-j*1.785,3,1.519);
    }
  }
  orient(line([0,0],[1,0]));
  function rooflight(x,z,a,w,d,n){
    local(x,z,a,()=>{
      box(0,roof+.19,0,w+.47,.384,d+.475,kerb);
      box(0,roof+.397,0,w,.089,d,0x8097a2);
      for(let j=0;j<=n;j++)box(0,roof+.459,d*(j/n-.5),w+.12,.046,.066,metal);
      for(let j=-2;j<=2;j++)box(w*j*.25,roof+.461,0,.065,.051,d+.08,metal);
    });
  }
  // The eastern rooflight turns to follow the return wall, independently
  // of the angled plant screen. The smaller light is over the lobby.
  rooflight(464.86,75.95,-.024,6.37,13.12,12);
  rooflight(453.28,54.83,-.397,5.18,1.51,2);
  // Low upstands, a steel plant screen and a pair of insulated ducts.
  local(455.91,66.64,-.393,()=>{
    box(0,roof+.129,0,5.22,.32,17.54,0x706b62);
    for(const d of [-2.56,2.56]){
      for(let j=0;j<=8;j++)post(d,roof+.83,-8.62+j*2.155,.063,1.69,frame);
      for(const h of [.94,1.59])box(d,roof+h,0,.085,.072,17.43,frame);
    }
    for(const s of [-1,1]){
      const u=s*.898;
      box(u,roof+.867,0,1.585,1.123,16.52,metal);
      for(let j=-5;j<=5;j++)box(u,roof+1.449,j*1.475,1.633,.054,.046,0x787c80);
      for(const k of [-1,1]){
        box(u,roof+.673,k*9.654,1.398,1.031,3.116,0xe2e3dc);
        box(-2.75,roof+.674,k*(11.34+u),7.108,1.047,1.522,0xe2e3dc);
      }
    }
  });
  // Keep this trapezoid on the teaching roof, clear of the folded
  // residential parapet. Glazing bars follow the oblique edges.
  const light=[[431.15,59.09],[435.79,70.01],[443.78,67.55],[443.41,54.45]];
  slab(light,roof+.192,.258,kerb);
  slab(light,roof+.274,.08,0x47647b);
  const [a,b,c,d]=light;
  const lerp=(u,v,t)=>[u[0]+t*(v[0]-u[0]),u[1]+t*(v[1]-u[1])];
  for(let j=0;j<=10;j++)band(lerp(a,b,j/10),lerp(d,c,j/10),roof+.305,.061,.082,metal);
  for(let j=0;j<=6;j++){
    band(lerp(a,d,j/6),lerp(b,c,j/6),roof+.312,.067,.09,metal);
  }
  for(const [a,b] of [[[440.62,83.36],[455.02,89.32]],[[455.02,89.32],[470.09,89.24]],[[470.09,89.24],[470.42,78.49]],[[470.42,78.49],[474.82,62.85]],
    [[474.82,62.85],[453.72,53.86]],[[425.21,39.33],[450.6,59.87]],[[437.89,48.21],[446.02,72.22]]])
    band(a,b,roof+.042,.617,.051,deck);
  finish('Kaplan Living · solar roofs and college rooflights');
}
