import {rng} from '../geom.js';
import {beds,pathZ} from './beach-plan.js';
import {rect} from './lennon-plan.js';

export function lodgeGarden(T,m,mat,{ground,along}){
  const {box,local,solid,rod,obstacle}=m;
  const r=rng(202208),leaf=new T.IcosahedronGeometry(1,0);
  const wood=0xffedcf;
  const bush=(x,y,z,w,h,d,col=0x90ad6d)=>solid(leaf,x,y,z,w,h,d,col,mat.shrub);
  // Repeat the leaf texture in metres. A single UV rectangle on the
  // long hedge beside the drive used to stretch it into horizontal stripes.
  const leafy=new T.IcosahedronGeometry(1,1),growth=rng(5318);
  function hedge(a,b,h=.88,w=.74){
    along(a,b,l=>{
      const shape=new T.BoxGeometry(l,h*.68,w*.84,Math.ceil(l*2.45),3,2);
      const {normal,position:p,uv}=shape.attributes;
      for(let i=0;i<p.count;i++){
        const u=p.getX(i),v=p.getY(i),t=p.getZ(i);
        const ripple=.034*Math.sin(u*20+v*19+t*35)+.029*Math.sin(u*11-v*13+t*8);
        p.setXYZ(i,u,v+ripple,t*(1+ripple));
        uv.setXY(i,normal.getX(i)?t:u,normal.getY(i)?t:v);
      }
      solid(shape,l/2,h*.431,0,1,1,1,0x90a499,mat.shrub);
      obstacle(l/2,0,l,w,h);
      const steps=Math.ceil(l/.38);
      for(let i=0;i<steps;i++){
        const x=(i+.5)*l/steps,height=(.87+growth()*.21)*h;
        solid(leafy,x,height*.698,(growth()-.5)*w*.16,.264+growth()*.097,height*.358,w*.529,
          i%3?0xd3ded0:0xc1cdb1,mat.shrub);
        for(const side of [-1,1]){
          const y=height*(.285+growth()*.351);
          bush(x,y,side*w*.401,.226,.218+growth()*.114,.148,side===1?0xb6c9bc:0xa8baa6);
        }
      }
    });
  }
  hedge([20.88,-3.08],[20.88,-28.16],1.17,1.18);
  hedge([20.13,-.418],[25.97,-.418],1.584,1.358);
  hedge([20.59,-.856],[20.59,-3.32],1.316,.819);
  hedge([26.59,.654],[28.48,.654],.885,.721);
  hedge([35.35,.76],[35.35,-1.56],.93,.77);
  hedge([35.71,-3.44],[35.71,-41.58],.84,.75);
  hedge([42.55,-6.04],[42.55,-31.02],.82,1.02);
  hedge([15.42,-64.82],[15.42,-47.83],1.07);
  hedge([2.8,-41.3],[2.8,-54.16],.71,.61);
  hedge([13.92,-54.16],[13.92,-41.37],.83,.55);
  for(const u of [2.91,9.71])hedge([u,-40.71],[u+3.92,-40.71],.75);
  // Mixed understory along the shaded boundary of the service drive.
  for(let i=0;i<116;i++){
    const x=20.95+6.4*r(),z=-2.34-r()*44;
    if(Math.abs(z-pathZ)<2.27||z> -6.4&&x>25.8)continue;
    const h=.27+r()*.64;
    bush(x,.39*h,z,h*.848,h*.59,h*.783,i%2?0x80a95e:0x9fac71);
  }
  // Higher, less formal shrubs fill in behind the lighter stock fence.
  for(let i=0;i<37;i++){
    const x=21.18+growth()*1.49,z=-1.22-.693*i,h=.92+growth()*1.28;
    solid(leafy,x,h*.587,z,.804,h*.63,.91,i%2?0xbcccb5:0x9cb8b3,mat.shrub);
  }

  // Pollinator border across the north end of the sand.
  for(let i=0;i<90;i++){
    const x=3.92+r()*15.2,z=pathZ-2.01-r()*1.94,h=.53+.825*r();
    if(x>7.02&&x<9.86)continue;
    solid(leafy,x,.396*h,z,.494,h*.518,.453,i%2?0xc5d48f:0x96a873,mat.shrub);
    for(const side of [-1,1]){
      const X=x+.243*side;
      rod(X,.239,z,X+.062,h,z-.083,.01,0x89964c);
      bush(X,h*.84,z,.14,.165,.172,i%4?0x9ebb62:0xbf9258);
    }
    if(Math.sin(x*1.81)<-.21)continue;
    for(let k=0;k<4;k++){
      const a=x+r()*.48-.24,b=z+r()*.48-.24,y=h*(.87+r()*.55);
      rod(a,.33*h,b,a+.07,y,b+.05,.006,0x749048);
      solid(leaf,a+.07,y,b+.05,.053,.068,.056,k===3?0xffefc6:0xf8c847);
    }
  }
  m.finish('Oliver Lodge · hedges and wildflowers',156);

  // Timber growing beds with clear gravel aisles between them.
  ground(rect(3.16,-54.21,13.68,-41.14),.06,mat.chip,0xe9daa9);
  const blade=new T.BufferGeometry();
  const positions=[],indices=[];
  for(let j=0;j<=5;j++){
    const t=j/5,s=Math.sin(t*Math.PI);
    for(const k of [-1,0,1])positions.push(.66*s*k,t*.71+.3*s+Math.abs(k)*s*.08,t*t);
    if(j<5)for(let i=3*j;i<3*j+2;i++)indices.push(i,i+3,i+1,i+1,i+3,i+4);
  }
  blade.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  blade.setIndex(indices);blade.computeVertexNormals();
  const petal=new T.SphereGeometry(1,7,4);
  const leaves=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
  beds.forEach(([u,v],i)=>local(u,v,0,()=>{
    for(const s of [-1,1]){
      for(const y of [.139,.29]){
        box(0,y,s*1.382,2.06,.145,.086,wood,mat.timber);
        box(s*.984,y,0,.09,.145,2.68,wood,mat.timber);
      }
      for(const t of [-1,1]){
        box(s*.915,.228,t*1.273,.091,.364,.094,0xe7d4ab,mat.timber);
        for(const y of [.139,.29])box(s*.915,y,t*1.432,.023,.024,.015,0x716353);
      }
    }
    box(0,.2,0,1.91,.225,2.72,0x4e392d);
    obstacle(0,0,2.064,2.86,.38);
    for(let j=0;j<138;j++)solid(leaf,1.82*(r()-.5),.317,2.56*(r()-.5),.044,.019,.05,j%2?0x6a4838:0x332e24);
    for(let j=0;j<12;j++){
      const a=(j%3-1)*.61,z=(Math.floor(j/3)-1.5)*.61,b=.22+r()*.41;
      if(i===2||i===4){
        for(let k=0;k<6;k++)local(a,z,2.4*k,()=>{
          solid(blade,0,.302,0,.021,.416+r()*.233,.075+r()*.118,k%2?0x7e9d50:0x91b861,leaves);
        });
        rod(a,.308,z,a+.021,.848,z,.008,0x609949);
        local(a+.021,z,r()*6.28,()=>{
          for(let k=0;k<6;k++){
            const t=k*Math.PI/3;
            solid(petal,.041*Math.cos(t),.855+.041*Math.sin(t),0,.036,.033,.018,0xffe755);
          }
          solid(petal,0,.854,.031,.032,.032,.038,0xffb118);
        });
      }else{
        for(let k=0;k<9;k++)local(a,z,2.4*k,()=>{
          solid(blade,0,.311,0,.168,b*(.58+r()*.59),.122+.192*r(),i%3?
            (k%2?0x77a151:0x93be58):(k%2?0x568866:0x719b68),leaves);
        });
        bush(a,.31+b*.46,z,.138,.132,.15,i%3?0xa9b758:0x625774);
      }
    }
    if(i===2){
      box(.28,.706,-.388,.078,.83,.075,0xae7542,mat.timber);
      box(.28,1.062,-.328,.865,.177,.055,0x32795c);
      solid(new T.PlaneGeometry(),.28,1.062,-.298,.864,.175,1,0xffffff,mat.marker,[0,0,1,1]);
    }
    if(i===0){
      // Hoops over the brassicas. The mesh ends at the timber rim.
      const hood=new T.CylinderGeometry(.91,.91,2.64,16,1,true,-Math.PI/2,Math.PI);
      hood.rotateX(-Math.PI/2);
      const uv=hood.attributes.uv;
      for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*7,uv.getY(j)*7);
      solid(hood,0,.315,0,1,1,1,0x233e38,mat.net);
      for(const v of [-1.32,0,1.32])for(let j=0;j<16;j++){
        const a=Math.PI*j/16,b=Math.PI*(j+1)/16;
        rod(.91*Math.cos(a),.315+.91*Math.sin(a),v,.91*Math.cos(b),.315+.91*Math.sin(b),v,.012,0x566c57);
      }
    }
    if(i===1||i===3)for(const z of [-.75,.75]){
      for(let k=0;k<5;k++){
        const a=k*1.2566;
        rod(.686*Math.cos(a),.303,z+.585*Math.sin(a),-.109*Math.cos(a),1.942,z-.095*Math.sin(a),.014,0xc4a16c);
      }
      box(0,1.72,z,.111,.057,.138,0x715738);
    }
  }));
  // Timber edge to the path linking the garden and the court entrance.
  for(const s of [-1,1])box(11.19,.072,pathZ+1.362*s,19.81,.068,.069,0x93897b);
  m.finish('Oliver Lodge Garden · growing beds and cane frames',123);
}
