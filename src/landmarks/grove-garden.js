import {line,exterior} from './exterior.js';
import {groveArt} from './grove-art.js';
import {garden} from './grove-plan.js';
import {rng} from '../geom.js';

const pi=Math.PI,iron=0x283138,clay=0xad5340,concrete=0xb3afa5,bronze=0xa8512f;
const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];

// The circular roof over the former lecture theatre is visible above the
// much lower Oxford Street portico. Centre it on the four mapped walls.
export function brettBuilding(T,buildings,p){
  const mat=groveArt(T),m=exterior(T,buildings,mat);
  const {root,box,post,glass,slab,orient,local,label,finish,obstacle,overhang}=m;
  const record=buildings.records.find(b=>b.id==='w44724280');
  if(record)record.top=10.9;
  slab(p,8.83,.48,0x636367);
  for(let i=0;i<4;i++){
    const f=line(p[(i+1)%4],p[i]),w=f.len,n=i%2?6:8;
    orient(f);
    box(w/2,4.35,-.12,w,8.74,.239,clay,mat.brick);
    box(w/2,8.64,.134,w,.392,.499,concrete);
    for(let j=0;j<n;j++){
      const x=w*(j+.5)/n;
      for(const y of [2.32,6.47]){
        const width=w/n-.37,h=i===1?2.82:1.88;
        box(x,y,.02,width+.119,h+.134,.163,iron);
        for(const s of [-1,1])glass(x+s*width*.25,y,.107,width*.5-.05,h,0xacc4d2);
        box(x,y-h*.5,.113,width+.17,.116,.275,concrete);
        overhang(x,y+h*.5,.12,width,.422);
      }
      if(i!==3)box(j*w/n,4.29,.162,.342,8.65,.444,concrete);
    }
    if(i===1){
      const door=w*.308;
      for(const s of [-1,1]){
        box(door+s*2.506,2.38,2.06,.38,4.76,4.22,0xd4cec3);
        obstacle(door+s*2.506,2.06,.38,4.22,4.76);
        for(const k of [0,1])glass(door+s*(.552+1.134*k),2.237,4.034,1.104,4.401,0x93aeb6);
        box(door+s*.106,1.169,4.107,.057,.76,.094,concrete);
        box(door+s*1.129,2.237,4.036,.084,4.481,.132,iron);
      }
      box(door,4.653,2.059,5.52,.291,4.38,0xd4cec3);
      box(door,2.493,4.044,4.49,.111,.147,iron);
      box(door,2.202,3.944,4.622,4.54,.158,iron);
      obstacle(door,2.04,4.77,4.05,4.72);
      local(door+2.717,2.209,pi/2,()=>{
        label('UNIVERSITY OF LIVERPOOL',0,3.311,.014,3.26,.404,iron,false);
        label('BRETT BUILDING',0,1.979,.014,2.39,.284,iron,false);
      });
      box(w/2,5.098,1.072,w,.261,2.284,concrete);
    }
  }
  orient(line([0,0],[1,0]));
  post(255.63,9.798,400.91,9.22,2.03,0x757778);
  post(255.63,10.847,400.91,9.27,.111,concrete);
  post(255.63,10.916,400.91,9.07,.053,0x535a5d);
  post(255.63,11.006,400.91,1.03,.163,concrete);
  // Glazed connector between Brett Gardens' two courts.
  local(235.13,405.121,-.084,()=>{
    for(const h of [3.05,6.08])box(0,h,0,12.07,.27,3.121,concrete);
    for(const s of [-1,1])local(0,0,s>0?0:pi,()=>{
      for(let j=-4;j<=4;j++){
        glass(j*1.29,4.55,1.477,1.259,2.83,0xa5c7ce);
        box(j*1.29+.629,4.55,1.476,.059,2.91,.082,iron);
      }
    });
    obstacle(0,0,12.06,3.12,6.22,2.91);
  });
  finish('Brett Building · lecture theatre and glazed link');
  return root;
}

export function brettGarden(T,m,mat,{patch,hedge,lamp,sign,grass}){
  const {solid,box,rod,arc,obstacle,local,post,face,sit,contact}=m;
  const {art,flags,shrub,asphalt}=mat,r=rng(2223);
  const grit=mat.canvas(256,256);
  grit.fillStyle='#efe1ca';grit.fillRect(0,0,256,256);
  for(let i=0;i<19000;i++){
    grit.fillStyle=i%2?'#9d7b564c':'#fffdf48c';
    grit.fillRect(r()*256,r()*256,1+r()*2,1+r()*2);
  }
  const gravelBed=new T.MeshLambertMaterial({map:mat.texture(grit),vertexColors:true});
  gravelBed.map.repeat.set(.51,.51);gravelBed.userData.uv=true;
  const ball=new T.IcosahedronGeometry(1,1),puff=new T.IcosahedronGeometry(1,0);
  const gravel=0xdcccac;
  patch([[231.24,426.6],[240,419.21],[268.97,422.03],[269.54,416.57],[280.87,417.61],
    [278.68,450.23],[274.81,453.2],[232.73,451.27]],.044,flags,0xf4ecda);
  patch([[231.96,447.34],[234.21,421.73],[238.43,421.73],[237.05,450.46]],.053,asphalt);
  patch(garden,.059,grass,0xc9ddb7);
  lamp(239.52,445.06);lamp(270.45,443.57);
  function bush(x,z,h){
    solid(ball,x,h*.58,z,h*.531,h*.531,h*.514,[0x8faa54,0x6d8d4e,0x79965e][Math.floor(r()*3)],shrub);
    if(h>=.941)obstacle(x,z,h*.73,h*.72,h);
  }
  function flowers(x,z,n,width){
    for(let i=0;i<n;i++){
      const a=i*2.4,d=Math.sqrt(r())*width,u=x+Math.sin(a)*d,v=z+Math.cos(a)*d,h=.32+r()*.49;
      solid(puff,u,.272,v,.157,.128+r()*.151,.166,i%2?0x7e9d50:0x5e7d52,shrub);
      if(i%3)continue;
      const col=[0xbc92c6,0x9561ad,0xf6ecd2,0xd2818b,0xb079bb][i%5];
      box(u,.32+h/2,v,.012,h,.013,0x698249);
      for(let j=0;j<3;j++)solid(puff,u+Math.sin(4*j)*.032,.211+h+j*.067,v,.051-j*.009,.059,.048,col);
    }
  }
  // A cluster of mesh umbrellas at different heights. Curved ribs taper
  // to the six tips of each scalloped canopy.
  function umbrella(x,z,h,radius){
    post(x,h/2,z,.021,h+.024,bronze);
    const cap=new T.SphereGeometry(radius,30,8,0,pi*2,0,1.17);
    solid(cap,x,h-radius,z,1,1,1,0xffe3ce,mat.decals,art.mesh);
    for(let k=0;k<6;k++){
      const point=j=>{
        const a=k*pi/3,t=1.17*j/6;
        return [x+radius*Math.cos(a)*Math.sin(t),h-radius*(1-Math.cos(t)),z+radius*Math.sin(a)*Math.sin(t)];
      };
      for(let j=0;j<6;j++)rod(...point(j),...point(j+1),.008,bronze);
    }
    for(let j=0;j<8;j++)rod(x+.085-.085*Math.cos(j*pi/8),h-.49-.1*Math.sin(j*pi/8),z,
      x+.085-.085*Math.cos((j+1)*pi/8),h-.49-.1*Math.sin((j+1)*pi/8),z,.011,bronze);
  }
  function bench(x,z,yaw,w=2.5){
    local(x,z,yaw,()=>{
      for(const s of [-1,1])box(s*w*.369,.266,0,.163,.412,.432,bronze);
      box(0,.498,0,w,.144,.491,0xc4865d,mat.timber);
      contact(0,.103,-.29,w,.69);obstacle(0,0,w,.511,.578);sit(0,.569,0,w-.27);
    });
  }
  // The willow screen is on the library side. Leave both ends open.
  local(253.3,434.32,-.087,()=>{
    patch(rect(-14,-8.04,14.02,-6.04),.068,flags,0xfde8ca);
    patch(rect(-5.02,-7,5.02,6.56),.072,flags,gravel);
    patch(rect(3.83,3.71,6.47,13.92),.073,flags,gravel);
    patch(rect(-13.99,-2.02,13.9,.21),.074,flags,gravel);
    for(let j=-2;j<=1;j++){
      const x=2.982*j;
      box(x,1.041,7.08,2.988,2.046,.079,bronze);
      for(const s of [-1,1])local(x,7.08,s<0?pi:0,()=>face(0,1.06,.046,2.991,2.011,art.willow));
      box(x+1.491,1.029,7.08,.083,2.04,.106,0x80614c);
    }
    obstacle(-1.491,7.08,11.93,.129,2.07);
    const circle=new T.CircleGeometry(4.369,48).rotateX(-pi/2);
    const {uv,position}=circle.attributes;
    for(let j=0;j<uv.count;j++)uv.setXY(j,position.getX(j),position.getZ(j));
    solid(circle,0,.102,0,1,1,1,0xf0debd,gravelBed);
    post(0,.187,0,1.733,.194,0x53412f);
    arc(0,0,1.792,pi,.071,.317,.078,bronze,mat.paint,null,48);
    for(let j=0;j<8;j++)obstacle(1.183*Math.sin(j*pi/4),1.183*Math.cos(j*pi/4),.96,.96,.439);
    obstacle(0,0,1.66,1.66,.437);
    for(const p of [[-.749,-.23,2.49,.451],[.27,-.172,3.24,.502],[.79,.39,2.711,.51],
      [-.399,.737,2.29,.386],[.308,.897,2.37,.361]])umbrella(...p);
    flowers(0,0,174,1.55);
    arc(0,0,4.283,.46,.071,.267,.104,bronze);
    for(const s of [-1,1]){
      local(0,0,s*1.513,()=>arc(0,0,4.283,.96,.071,.266,.073,bronze));
      for(let j=0;j<21;j++){
        const a=j*.105-1.029,dist=4.79+r()*.74;
        const x=s*dist*Math.cos(a),z=dist*Math.sin(a);
        if(Math.abs(z+.8)<1.2||s>0&&z>2.952)continue;
        bush(x,z,.48+r()*.74);flowers(x,z,18,.729);
      }
      bench(s*3.6,.61,-s*pi/2);
      for(let i=0;i<7;i++){
        const x=s*(.491+i*.99);
        if(s>0&&i>=3)continue;
        bush(x,5.99,.5+r()*.75);flowers(x,5.83,23,.711);
      }
    }
    bench(-.521,4.714,pi,2.876);
    sign(7.01,9.31,-.36,3,1.352);
  });
  hedge([240.04,442.81],[244.62,443.29],.78,.94);
  hedge([262.12,445.49],[267.28,445.88],.78,.94);
  for(const p of [[244.93,431.1],[242.72,440.65],[264.88,432.54],[264.15,441.73]])flowers(...p,55,1.472);
  // Orange timber study carrels in pairs either side of the link.
  local(235.13,405.12,-.085,()=>{
    patch(rect(-5.75,-21,5.814,14.86),.067,flags,0xfcf0d6);
    for(const z of [-11.06,8.43]){
      const width=z<0?11.71:8.87;
      patch(rect(-2.26,z-width*.5,2.26,z+width*.5),.084,gravelBed,0xfff2d5);
      for(const side of [-1,1])for(let j=0;j<6;j++){
        const u=side*(1.495+.508*r()),v=z+width*(j/6-.411);
        flowers(u,v,12,.391);
        if(j%2===0)bush(u,v,.584+r()*.239);
      }
      for(const s of [-1,1])local(s*4.417,z,-s*pi/2,()=>{
        for(const q of [-1,1]){
          box(q*(width/2-.097),1.253,0,.199,2.473,2.023,0xb74c2a);
          obstacle(q*(width/2-.097),0,.198,2.021,2.5);
        }
        box(0,2.442,0,width,.204,2.024,0xc05832);
        box(0,.121,0,width,.1,2.018,0xba7952,mat.timber);
        for(let u=.226;u<width-.15;u+=.239){
          box(u-width/2,1.411,-.819,.118,2.14,.131,0xc39165,mat.timber);
          box(u-width/2,2.307,0,.082,.132,1.86,0x8c533c);
        }
        box(0,.833,-.502,width-.188,.085,.652,0xb47b54,mat.timber);
        obstacle(0,-.54,width,.774,.981);
        for(let x=-width/2+1.39;x<width/2-.7;x+=2.412)bench(x,.447,pi,1.82);
      });
    }
  });
}
