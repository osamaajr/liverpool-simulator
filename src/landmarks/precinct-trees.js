import {rng} from '../geom.js';
import {bankHeight} from './precinct-plan.js';

// The pines at the pavement have open tiers of branches, quite different
// from the clipped, dense crowns on the streets elsewhere on campus.
const pines=[[-175.46,91.42,9.12,2.57],[-152.1,89.4,8.55,2.37],
  [-156.44,89.49,10.33,2.81],[-161.27,90.26,6.14,1.77],[-158.69,100.54,8.22,2.24]];
const birches=[[-143.1,98.5,7.6],[-145.7,95.8,8.4],[-147.3,91.8,6.7],[-151.51,91.4,8.13],[-143.61,123.42,7.34]];

export function grove(T,m,mat,leaves){
  const r=rng(397);
  // Alpha-cut sprays on the tips let the limestone show between branches.
  const g=mat.canvas(512,512);
  function shoot(x,y,a,l,order){
    const dx=Math.cos(a),dy=Math.sin(a);
    g.strokeStyle=order?'#787760':'#817255';g.lineWidth=order*1.33+.68;
    g.beginPath();g.moveTo(x,y);g.lineTo(x+dx*l,y+dy*l);g.stroke();
    for(let j=0;j<8;j++){
      const t=.19+j*.11,dir=a+(j%2?1:-1)*(.42+r()*.53);
      const X=x+dx*l*t,Y=y+dy*l*t;
      if(order)shoot(X,Y,dir,l*(.47+r()*.17)*(1.27-t*.71),order-1);
      else{
        g.save();g.translate(X,Y);g.rotate(dir);
        g.fillStyle='hsl('+(92+r()*30)+','+(25+r()*18)+'%,'+(19+24*r())+'%)';
        g.beginPath();g.ellipse(5,0,7+8*r(),1.3+r()*3,0,0,Math.PI*2);g.fill();g.restore();
      }
    }
  }
  for(let j=0;j<17;j++)shoot(256,265,j*2.4,120+43*r(),2);
  const sprays=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true,side:T.DoubleSide,alphaTest:.37});
  sprays.userData.uv=true;
  const tip=new T.PlaneGeometry(),lump=new T.IcosahedronGeometry(1,0);
  const limb=new T.CylinderGeometry(.43,1,1,6,1,true),up=new T.Vector3(0,1,0),q=new T.Quaternion();
  function branch(a,b,radius,col){
    const dir=b.clone().sub(a),length=dir.length(),center=b.clone().lerp(a,.5);
    q.setFromUnitVectors(up,dir.normalize());
    m.solid(limb,...center.toArray(),radius,length,radius,col,mat.paint,null,q);
  }
  function crown(pos,w,h,tint){
    m.solid(lump,...pos.toArray(),w*.72,h*.61,w*.71,tint,leaves);
    for(let j=0;j<3;j++){
      q.setFromEuler(new T.Euler(.18+r()*1.37,j*1.17+r()*.56,r()-.5));
      m.solid(tip,...pos.toArray(),w*2.89,h*2.71,1,tint,sprays,null,q);
    }
  }
  for(const [x,z,height,width] of [...pines,...birches]){
    const y=bankHeight(x,z),lean=(r()-.48)*1.31,tilt=(r()-.5)*.74;
    const at=t=>new T.Vector3(x+t*lean,y+t*height,z+t*tilt);
    branch(at(-.027),at(.53),width?.164:.089,width?0x574337:0xc1bba8);
    branch(at(.52),at(.99),width?.089:.049,width?0x735947:0xaca594);
    m.obstacle(x,z,.31,.3,y+3.22,y-.09);
    const layers=width?43:23;
    for(let j=0;j<layers;j++){
      const t=j/layers,a=j*2.398+r()*.44;
      const u=width?.28+t*.68:.32+t*.6;
      const len=(width??1.18)*(.72+r()*.36)*Math.pow(1-t,width?.58:.39);
      const dx=len*Math.cos(a),dz=len*Math.sin(a);
      const joint=at(u).add(new T.Vector3(dx*.54,.18+len*.073,dz*.54));
      const end=at(u).add(new T.Vector3(dx,.34+r()*.36,dz));
      const tone=width?0x534132:0x736656;
      branch(at(u),joint,width?.047:.028,tone);branch(joint,end,width?.022:.014,tone);
      const w=width?(.47+r()*.39)*(1-t*.44):.49+r()*.31;
      const tint=width?[0x98b9a7,0xa2bdab,0xb9caac][j%3]:j%2?0xebf2c2:0xf4dd8d;
      crown(end,w,width?w*.66:w*1.72,tint);
      if(width&&j%2)crown(joint,w*.78,w*.54,tint);
    }
  }
}
