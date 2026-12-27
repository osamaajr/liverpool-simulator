import {rng} from '../geom.js';

// Thin, translucent-looking sprays for the young trees in the pale court.
// Each stem has its own fork and tips, leaving the facade visible through it.
export function courtPlanting(T,m,art){
  const r=rng(4713),g=art.canvas(256,256);
  for(let j=0;j<16;j++){
    g.save();g.translate(128,128);g.rotate(2.4*j);
    const length=62+r()*60;
    g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(14,-length*.48,0,-length);
    g.lineWidth=1.75;g.strokeStyle='#5b5930';g.stroke();
    for(let i=0;i<9;i++){
      g.save();g.translate(6,-length*(.13+.091*i));
      g.rotate((i%2?1:-1)*(.45+r()*.9));
      g.fillStyle=['#a2b65a','#b4c264','#579038','#7fa643','#82a153'][Math.floor(r()*5)];
      const h=14+r()*16;
      g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-h*.57,-h*.62,0,-h);
      g.quadraticCurveTo(h*.45,-h*.43,0,0);g.fill();
      g.fillStyle='#203e283f';g.fillRect(-.71,-h*.87,1.5,h*.84);
      g.restore();
    }
    g.restore();
  }
  const foliage=new T.MeshLambertMaterial({map:art.texture(g),alphaTest:.43,side:T.DoubleSide,vertexColors:true});
  foliage.userData.uv=true;
  const sprig=new T.PlaneGeometry(),q=new T.Quaternion(),e=new T.Euler();
  function spray(x,y,z,w,h,tint){
    q.setFromEuler(e.set((r()-.5)*2.54,r()*Math.PI,r()*6.28));
    m.solid(sprig,x,y,z,w,h,1,tint,foliage,null,q);
  }
  function sapling(x,z,width,height){
    const y=height*5.42;
    for(let i=0;i<5;i++){
      const a=i*2.4+r()*.44,u=Math.cos(a),v=Math.sin(a);
      const x1=x+width*.46*u,z1=z+width*.46*v,h=y*(.41+r()*.09);
      m.rod(x+.081*u,.071,z+.081*v,x1,h,z1,.028,0x645140);
      for(let j=-1;j<=1;j++){
        const angle=a+j*.7,d=width*(j?1.63:.93);
        const X=x+Math.cos(angle)*d,Y=y*((j?.64:.86)+r()*.17),Z=z+Math.sin(angle)*d;
        const U=x1+(X-x1)*.54,V=z1+(Z-z1)*.54,H=h+(Y-h)*.72;
        m.rod(x1,h,z1,U,H,V,.019,0x705943);
        m.rod(U,H,V,X,Y,Z,.012,0x745d4a);
        for(let k=0;k<8;k++){
          const t=r(),s=width*(1.01+r()*.74);
          spray(U+(X-U)*t+(r()-.5)*.47,H+(Y-H)*t+(r()-.5)*.34,V+(Z-V)*t+(r()-.5)*.47,
            s,s*.96,j?0xb9cf99:0xe4e7bc);
        }
      }
    }
    m.obstacle(x,z,.25,.25,y*.63);
  }
  const mound=new T.IcosahedronGeometry(1,0),bud=new T.OctahedronGeometry(1);
  function bed(x,z,w,d,tx,tz,width,height){
    m.box(x,.046,z,w,.052,d,0x584535);
    for(const s of [-1,1]){
      m.box(x+s*w/2,.067,z,.059,.092,d+.052,0xa7a397);
      m.box(x,.067,z+s*d/2,w-.055,.092,.054,0xb5b0a0);
    }
    for(let i=0;i<w*d*5.2;i++){
      const u=(r()-.5)*(w-.33),v=(r()-.5)*(d-.33);
      if(Math.hypot(u-tx,v-tz)<.24)continue;
      const h=.079+r()*.12;
      m.solid(mound,x+u,.078+h*.4,z+v,.164,h,.136,0xabb770,art.shrub);
      for(let j=0;j<3;j++)spray(x+u,.078+h,z+v,.42+r()*.15,.37,i%3?0xaac398:0xdee5a5);
      if(i%4===0){
        const y=.22+h+r()*.12;
        m.rod(x+u,.11,z+v,x+u+.044,y,z+v,.006,0x758344);
        m.solid(bud,x+u+.044,y,z+v,.026,.062,.023,i%3?0xbaa7ca:0xece3bb);
      }
    }
    if(width<.7)sapling(x+tx,z+tz,width,height);
    else{
      const u=x-w/2-.22;
      m.post(u,.033,z,.121,.021,0x9d9f9e);m.post(u,.046,z,.091,.009,0x282d35);
      m.post(u,.053,z,.068,.006,0xb9c5bc);
    }
  }
  return {bed,spray};
}
