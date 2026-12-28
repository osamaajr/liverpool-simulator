import {rng} from '../geom.js';
import {bicycle} from './bicycle.js';
import {nearKerb,farKerb,serviceLane,entranceRamp,labYard,passage,artsYard} from './lodge-plan.js';
import {artsCourt} from './arts-court.js';

const pi=Math.PI,cream=0xe1ded6,navy=0x222e56,iron=0x252b2d,steel=0x858889;
const {left:L,right:R,north:N,south:S}=passage;

function pavers(T,mat,columns,rows,tones){
  const g=mat.canvas(512,512),r=rng(148+columns);
  g.fillStyle='#77736d';g.fillRect(0,0,512,512);
  const w=512/columns,h=512/rows;
  for(let j=0;j<rows;j++)for(let i=-1;i<columns;i++){
    const x=w*(i+(j%2)*.5),y=j*h,v=tones[Math.floor(r()*tones.length)];
    g.fillStyle=v;g.fillRect(x+.54,y+.55,w-1.08,h-1.1);
    g.fillStyle='#fff9da45';g.fillRect(x+.84,y+.32,w-1.9,.67);
    for(let k=0;k<24;k++){
      g.fillStyle=k%2?'#27171718':'#ffffff20';
      g.fillRect(x+w*r(),y+h*r(),1.51,1.26);
    }
  }
  const m=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true});
  m.userData.uv=true;
  return m;
}

export function lodgeCourt(T,m,mat,edge){
  const {box,solid,finish,rod,contact,obstacle}=m;
  const r=rng(210),cycle=bicycle(T,m);
  const flags=pavers(T,mat,8,12,['#cccac7','#c8c5c1','#d1cfcd','#ccc9c6','#c7c4c2']);
  const roadway=pavers(T,mat,16,32,['#767674','#817d79','#747473','#868585','#696762']);
  const apron=pavers(T,mat,14,17,['#9c9b9a','#828285','#adadab','#aca8a4','#86827f','#b8b8b3']);
  function pave(points,y,material,tint=0xffffff,scale=4.8){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    const geo=new T.ShapeGeometry(shape).rotateX(-pi/2),{uv,position}=geo.attributes;
    for(let i=0;i<position.count;i++){
      const x=position.getX(i),z=position.getZ(i);
      uv.setXY(i,x/scale,z/scale);
      if(typeof y==='function')position.setY(i,y(x,z));
    }
    geo.computeVertexNormals();
    solid(geo,0,typeof y==='number'?y:0,0,1,1,1,tint,material);
  }
  const rect=(x,z,X,Z)=>[[x,z],[X,z],[X,Z],[x,Z]];
  // Separate courses of light flags, clay paviors and charcoal setts.
  // The road winds through the arch to the right of the track centre.
  pave([[-10,122.6],[4.57,122.6],[6.11,133.03],[6.1,147.59],[14.32,147.69],
    [14.32,179.71],[5.85,181],[5.93,194.42],[-5.89,194.59],[-6.47,180.03],
    [-12.36,179.99],[-12.36,158.02],[-26.87,158.02],[-26.87,152.68],[-9.91,148]],.049,flags);
  pave(artsYard,.036,roadway,0xd1cecb,3.95);
  pave([[-74.87,135.62],[-65.63,135.62],[-65.63,159.8],[-67.34,161.13],[-74.87,161.13]],
    .044,flags,0xe4d6b9,4.1);
  pave(rect(-15.38,157.57,-9.01,163.23),.042,flags,0xcdc9c6);
  pave(rect(5.41,148,14.4,176.6),.052,roadway,0xb1b2b4);
  pave(serviceLane,.055,roadway,0xf1eae6,3.33);
  pave(rect(-2.61,178.02,2.92,190.79),.058,apron,0xe2e4e6,4.13);
  const roadMouth=[...nearKerb.slice(-5),...farKerb.slice(-5).reverse()];
  pave(roadMouth,.059,roadway,0xabaeb3,2.18);
  pave(rect(L,132.77,R,148.14),.061,flags,0x969393);
  pave(rect(.53,132.77,3.37,148.14),.064,roadway,0xafaaab,3.33);
  // A shallow 93 mm rise onto the entrance landing is local to the east side.
  for(let j=1;j<entranceRamp.length;j++){
    const [a,y]=entranceRamp[j-1],[b,Y]=entranceRamp[j];
    pave(rect(3.65,a,R,b),(_,t)=>y+(Y-y)*(t-a)/(b-a)+.004,flags,0xbfbcb7);
    box(3.66,.067,(a+b)/2,.08,.095,b-a,0x827d75);
    rod(3.692,y-.01,a,3.692,Y-.01,b,.025,0xa09991);
  }
  function kerb(points,s){
    for(let j=1;j<points.length;j++)edge(points[j-1],points[j],w=>{
      const t=points[j][1];
      box(w/2,.045,0,w+.022,.059,.136,0x928e86);
      for(let i=.914;i<w;i+=.914)box(i,.074,0,.012,.003,.135,0x565658);
      if((s>0&&t>=154)||(s<0&&t>=157&&t<180)){
        const end=t>180&&w>12?w-10.83:w;
        for(const v of [.192,.346])box(end/2,.064,v*s,end+.035,.007,.063,0xcaae70);
      }
      if(w>5){
        box(w*.337,.069,s*.604,.43,.014,.33,0x3f4040);
        for(let k=-3;k<=3;k++)box(w*.337+k*.054,.077,s*.604,.022,.008,.31,steel);
      }
    });
  }
  kerb(nearKerb,-1);kerb(farKerb,1);
  for(const x of [-3.04,-2.02,-1,.02,1.04,2.06,3.08])box(x,.067,194.349,.612,.007,.122,0xe2dac8);
  for(const v of [.28,.436])box(.124,.067,190.29+v,5.55,.009,.076,0xd1b274);
  for(let i=0;i<13;i++){
    const x=-2.44+i*.431;
    box(x,.069,190.838,.429,.019,.144,0x858482);
  }
  for(const x of [-4.49,4.03])box(x,.074,191.64,1.34,.016,1.013,0x706c67);
  box(.01,.063,178.03,5.443,.011,.088,0x655d53);
  for(const x of [4.96,-3.2])box(x,.065,186.91,.651,.011,.845,0x77756e);
  // Drain lids, stop lines and the light bollards at the northern exit.
  for(const [x,t] of [[1.27,158.59],[.24,168.28],[1.06,184.68],[-1.37,131.26]]){
    box(x,.069,t,.638,.014,.603,0x575453);box(x,.076,t,.57,.011,.542,0x726e68);
    for(let i=-2;i<=2;i++)box(x+.103*i,.084,t,.014,.008,.433,0x494742);
  }
  for(const x of [-.83,4.79])box(x,.068,132.58,1.61,.018,.396,0x868384);
  finish('Chatham Street · curved service lane and Oxford Street footway',192);

  // The timber enclosure hides most of the service yard from Oxford Street.
  for(let i=1;i<labYard.length;i++)edge(labYard[i-1],labYard[i],w=>{
    for(const v of [.45,1.52])box(w/2,v,-.043,w,.107,.082,0x77644b);
    const n=Math.ceil(w/.156);
    for(let j=0;j<n;j++){
      const x=(j+.5)*w/n,h=1.88+.047*r();
      box(x,h/2+.09,0,w/n-.013,h,.067,[0xae9676,0xa89277,0xb69b7a,0xbfa78b][Math.floor(4*r())]);
      for(const y of [.45,1.52])box(x,y,.039,.014,.016,.017,0x5c574d);
    }
    for(let j=0;j<Math.ceil(w/1.83);j++)box(j*w/Math.ceil(w/1.83),1.026,-.066,.109,1.96,.111,0x635342);
    obstacle(w/2,0,w,.17,2.02);contact(w/2,.066,.021,w,.54);
  });
  for(const [x,z,c] of [[9.34,154.21,0x2e5685],[10.17,161.81,0xcbcecb]]){
    box(x,1.265,z,2.43,2.436,5.89,c);box(x,2.53,z,2.52,.131,5.99,0xb3b6b6);
    for(let j=-13;j<=13;j++)box(x-1.24,1.25,z+j*.215,.087,2.243,.096,c);
    for(const s of [-1,1]){
      box(x+.589*s,1.276,z+2.97,.058,2.38,.057,steel);
      box(x+1.171*s,1.276,z+2.97,.104,2.48,.077,c);
      box(x+.414*s,1.046,z+3.038,.398,.053,.063,0x656867);
    }
    box(x,1.28,z+2.955,.033,2.43,.021,iron);
    for(let n=-4;n<=4;n++)box(x+n*.246,2.603,z,.083,.031,5.684,0xbfc1c1);
    obstacle(x,z,2.5,6,2.61);
  }
  for(let i=0;i<3;i++){
    const x=7.35+i*1.58,lid=i===1?0x525254:0x99513c;
    box(x,.709,174.83,1.39,1.09,1.08,0xc7c5b9);
    box(x,1.231,174.83,1.429,.076,1.109,0x4a4943);
    box(x,1.307,174.83,1.466,.119,1.164,lid);
    for(let j=-2;j<=2;j++)box(x+j*.264,1.379,174.83,.067,.043,.894,lid);
    box(x,.812,174.26,.452,.242,.016,0x34576b);
    for(const s of [-1,1]){
      for(const t of [174.36,175.12])rod(x-.506*s,.168,t,x-.506*s,.168,t+.186,.122,iron);
      box(x+.642*s,.694,174.267,.042,.943,.034,0x989a97);
      rod(x+.72*s,1.07,174.493,x+.72*s,1.07,175.197,.038,steel);
    }
    contact(x,.06,174.176,1.492,1.32);
    obstacle(x,174.83,1.42,1.12,1.39);
  }
  for(let j=0;j<7;j++){
    const x=10.1+j*.207;
    rod(x,.057,168,x,2.15,167.24,.079,0xbb9975);
  }
  for(const y of [.42,1.77])box(10.72,y,168.07-y*.36,1.54,.126,.066,0x9b7858);
  obstacle(10.71,167.65,1.56,.85,2.24);
  finish('Oliver Lodge · timber screen and service yard',159);

  artsCourt(T,m,mat,pave);
  courtFurniture(T,m,mat,cycle,r);
}

function courtFurniture(T,m,mat,cycle,r){
  const {art}=mat,{box,local,face,solid,finish,post,rod,contact,obstacle}=m;
  const leaf=new T.IcosahedronGeometry(1,1);
  function planter(x,t,w,d){
    box(x,.35,t,w,.55,d,0x252d46);
    box(x,.14,t,w+.02,.061,d+.02,0x141929);
    box(x,.63,t,w+.043,.067,d+.044,navy);
    box(x,.67,t,w-.114,.065,d-.115,0x473629);
    for(const s of [-1,1]){
      box(x+s*w/2,.677,t,.048,.04,d+.076,0x4c5264);
      box(x,.677,t+s*d/2,w+.076,.04,.048,0x4c5264);
    }
    for(let i=0;i<d*9;i++){
      const u=x+(r()-.5)*(w-.27),v=t+(r()-.5)*(d-.28);
      solid(leaf,u,.713,v,.16,.087+r()*.134,.16,0x7e914e,mat.shrub);
    }
    obstacle(x,t,w+.04,d+.04,.71);
    contact(x,.074,t+d/2,w+.17,.54);
  }
  function tree(x,t,h){
    const bark=0x584537;
    rod(x,.69,t,x+.045,h*.81,t-.048,.059,bark);
    rod(x-.199,.666,t,x-.191,2.32,t,.036,0x8a7358);
    box(x-.088,2.16,t,.326,.066,.108,0x35372c);
    const small=t>175;
    for(let j=0;j<12;j++){
      const a=j*2.4+1.2*r(),reach=(.496-.031*j)*(small?.74:1);
      const u=x+Math.cos(a)*reach,v=t+Math.sin(a)*reach;
      const y=h*(.47+.04*j)+.173*r(),b=(.21+r()*.181)*(small?.69:1);
      rod(x+.03,y-.589,t,u,y,v,.019,bark);
      solid(leaf,u,y,v,b,.34+.287*r(),b*.91,0xd6e1a5,mat.shrub);
      local(u,v,a,()=>face(0,y+.018,0,b*4.43,1.288,art.sprays[j%4]));
    }
    obstacle(x,t,.132,.132,h*.76);
  }
  // The three mapped trunks share one long raised trough.
  planter(-4.27,164.99,1.52,6.83);
  for(const [u,t] of [[-4.36,162.84],[-4.28,164.84],[-4.17,167.14]])tree(u,t,4.72+r()*.63);
  for(const [x,t] of [[-3.88,181.52],[3.94,181.63],[-3.91,184.4],[3.94,184.36]]){
    planter(x,t,1.374,1.372);
    if(t<183)tree(x,t,3.32+r()*.3);
  }
  finish('Chatham Street · raised planters and avenue trees',163);
  for(const [x,t] of [[-3.09,153.06],[-5.114,182.42]]){
    post(x,2.375,t,.056,4.66,0x9da4aa);post(x,.43,t,.089,.77,steel);
    post(x,4.63,t,.142,.075,iron);
    post(x,4.844,t,.214,.365,0xefeacf);
    post(x,5.028,t,.389,.085,iron);
    post(x,5.091,t,.29,.047,0x485259);
    for(const s of [-1,1])post(x+s*.197,4.836,t,.014,.4,iron);
    if(t>162){
      for(const y of [2.85,4.42])box(x+.43,y,t,1.028,.035,.041,steel);
      box(x+.497,3.635,t,.868,1.578,.035,0x243e36);
      face(x+.497,3.635,t+.021,.866,1.568,art.banner);
      local(x+.497,t,pi,()=>face(0,3.635,.021,.866,1.568,art.banner));
    }
    obstacle(x,t,.17,.17,5.12);
  }
  for(const [x,t] of [[3.11,131.63],[-.932,131.68],[-2.16,179.19]]){
    if(t<150){
      post(x,.519,t,.072,.94,iron);
      post(x,.88,t,.074,.079,cream);
      post(x,.982,t,.078,.038,0x535863);
    }else box(x,.527,t,.143,.925,.146,steel);
    obstacle(x,t,.143,.143,1);
  }
  post(4.21,1.52,185.66,.041,2.97,steel);
  box(4.21,2.53,185.71,.63,.869,.049,0x818987);
  face(4.21,2.53,185.742,.625,.86,art.physics);
  post(4.21,1.44,185.66,.043,.057,0x994723);
  obstacle(4.21,185.66,.09,.09,3.03);
  for(const t of [158.89,159.85,169.43,170.4,171.37]){
    const x=-4.45;
    for(const s of [-1,1]){
      rod(x+.41*s,.054,t,x+.41*s,.79,t,.028,steel);
      rod(x+.41*s,.79,t,x+.318*s,.88,t,.028,steel);
    }
    rod(x-.325,.88,t,x+.325,.88,t,.028,steel);
    obstacle(x,t,.865,.064,.91);
  }
  local(-4.56,159.035,0,()=>cycle(0x3a596f));
  local(3.348,143.29,pi/2,()=>cycle(0xbd352f));
  obstacle(-4.56,159.035,1.73,.28,1.06);
  obstacle(3.348,143.29,.308,1.76,1.06);
  finish('Oliver Lodge · hoop stands, cycles and banner lanterns',121);
}
