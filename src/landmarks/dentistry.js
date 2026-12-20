// Pembroke Place, north side. The school and hospital occupy one mapped
// outline. Four elevated clinical wings meet the taller east-west spine.
import {rng} from '../geom.js';
import {exterior,line} from './exterior.js';
import {campusArt} from './campus-art.js';

export const ids=['r6878404','w465709332'];

// Board-marked concrete, painted sign faces and the slender balusters.
function finishes(T,{canvas,texture},random){
  const c=canvas(256,256),im=c.createImageData(256,256);
  for(let x=0;x<256;x++){
    const grain=(x%8===0?-43:x%8===1?-19:x%8===2?6:0)+random()*12;
    for(let y=0;y<256;y++){
      const k=(y*256+x)*4,g=211+grain+random()*56;
      im.data[k]=im.data[k+1]=im.data[k+2]=g;im.data[k+3]=255;
    }
  }
  c.putImageData(im,0,0);
  const concrete=new T.MeshLambertMaterial({map:texture(c),vertexColors:true});
  concrete.userData.tileSize=[1.28,1.28];
  const a=canvas(1024,256);
  a.fillStyle='#fff';a.textAlign='center';a.textBaseline='middle';
  a.font='bold 62px Arial';a.fillText('Liverpool University Dental Hospital',512,38,1004);
  a.font='bold 73px Arial';a.fillText('School of Dentistry',512,123,994);
  a.font='bold 47px Arial';a.fillText('Special Care Dentistry',265,210,509);
  for(let x=548;x<1024;x+=16)a.fillRect(x,180,3,75);
  const signs=new T.MeshLambertMaterial({map:texture(a),vertexColors:true,alphaTest:.37,side:T.DoubleSide});
  return {concrete,signs};
}

export default function dentistry(T,data,buildings,heightAt){
  const [hospital,care]=ids.map(id=>buildings.records.find(b=>b.id===id));
  const r=hospital.rings[0],frame=line(r[17],r[16]);
  const materials=campusArt(T),{art,brick}=materials,random=rng(1969);
  const {concrete,signs}=finishes(T,materials,random);
  const {root,orient,local,box,face,solid,piece,rod,obstacle,profile,finish}=exterior(T,buildings,materials);
  const tau=Math.PI*2,plane=new T.PlaneGeometry();
  const stone=0xe0d3ba,pale=0xf3ebda,sand=0xc9bba3,shadow=0x998e80,coal=0x29292a,
    roof=0x615f59,green=0x147463,jade=0x37998a,navy=0x18275a,red=0x895648;
  const clinic=-6.5,school=40.95;
  const base=heightAt(...frame.xy(clinic,3.04));
  const grade=(x,z)=>heightAt(...frame.xy(x,z))-base;
  orient(frame);root.position.y=base;
  const ca=Math.cos(frame.angle),sa=Math.sin(frame.angle);
  function toLocal([x,z]){
    x-=r[17][0];z-=r[17][1];
    return [x*ca-z*sa,x*sa+z*ca];
  }
  function wall(x,y,z,w,h,d,c=stone){box(x,y,z,w,h,d,c,concrete)}
  function block(x,z,w,d,h,b=-1){obstacle(x,z,w,d,base+h,base+b)}
  function lettering(i,x,y,z,w,h,col){
    const uv=[[0,.7,1,.299],[0,.344,1,.35],[0,0,.52,.32],[.531,0,.469,.304]][i];
    solid(plane,x,y,z,w,h,1,col,signs,uv);
  }
  function windows(x,y,z,w,h,n){
    box(x,y,z,w,h,.14,coal);
    const step=w/n;
    for(let j=0;j<n;j++){
      const f=random(),u=x+(j+.5)*step-w/2;
      const blind=f<.22;
      face(u,y,z+.088,step-.104,h-.137,blind?art.blinds[j%4]:art.glass,
        blind?0xbac6c6:[0x82a2b5,0xc0ced4,0x98b8c0,0x8f969c][Math.floor(random()*4)]);
    }
  }

  // Use the actual light well and stepped rear outline. At street level the
  // wall beneath both towers recedes behind the columns and the two ramps.
  const plinth=r.map(toLocal);
  plinth.splice(12,12,[58.84,-3.5],[-46.22,-3.5]);
  hospital.rings[0]=plinth.map(([u,v])=>frame.xy(u,v));
  const vector=([u,v])=>new T.Vector2(u,-v);
  const shape=new T.Shape(plinth.map(vector));
  shape.holes.push(new T.Path(hospital.rings[1].map(toLocal).map(vector)));
  const body=new T.ExtrudeGeometry(shape,{depth:6.38,bevelEnabled:false}).rotateX(-Math.PI/2);
  solid(body,0,-1,0,1,1,1,stone,concrete);
  hospital.top=base+24.97;
  for(const [a,b] of [[-46.12,-11.84],[-1.16,37.9]]){
    const w=b-a;
    wall((a+b)/2,2.29,-3.445,w,4.37,.18);
    windows((a+b)/2,4.2,-3.32,w-.36,.83,Math.ceil(w/3.36));
    box((a+b)/2,.02,-3.37,w,2.33,.21,red,brick);
  }

  // High-level strip windows at the end walls. The six white ducts on
  // each street end are independent of the four structural piers.
  const top=20.63,span=13.25,front=.19,back=-33.44;
  function endWall(x,z,a,street){
    local(x,z,a,()=>{
      for(let k=0;k<4;k++){
        const y=5.38+3.81*k;
        box(0,y+2.84,.04,span-.21,.5,.21,coal);
        wall(0,y+1.35,.136,span-.19,2.58,.29);
        wall(0,y+3.48,.078,span-.19,.66,.19);
      }
      for(let i=0;i<=3;i++){
        const u=(i-1.5)*(span-.49)/3;
        const low=street?-1:4.9;
        wall(u,(low+top)/2,.29,.5,top-low,.79);
        if(street){
          block(u,.29,.5,.79,top);
          wall(u,.51,.28,.58,1.99,.87,sand);
        }
      }
      for(let i=0;i<6;i++){
        const u=(i-2.5)*2.13;
        box(u,13.67,.604,.58,14.93,.65,0xe6ebef);
        box(u,6.35,.38,.57,.52,.77,0xaeb5bb);
        box(u,21.06,-1.36,.57,.56,4.49,0xdce2e8);
      }
      box(0,21.07,-3.43,11.48,.58,.58,0xaeb9be);
    });
  }
  // Large precast panels project beyond the narrow bands of dark glazing.
  function ribbons(x,z,a,w){
    local(x,z,a,()=>{
      for(let k=0;k<4;k++){
        const y=5.38+3.81*k;
        wall(0,y+.78,.17,w-.06,1.53,.37);
        wall(0,y+3.49,.13,w-.06,.61,.34);
        box(0,y+.033,.161,w-.02,.089,.438,shadow);
        windows(0,y+2.34,.033,w-.34,1.65,Math.round(w/1.41));
        for(const s of [-1,1])wall(s*(w/2-.13),y+2.29,.12,.235,1.98,.34);
      }
    });
  }
  for(const x of [-24.4,11.46]){
    wall(x,13.005,(front+back)/2,span,15.25,front-back,sand);
    box(x,top+.028,(front+back)/2,span-.26,.06,front-back-.29,roof);
    for(const s of [-1,1]){
      const side=x+s*span/2,rot=s*tau/4;
      ribbons(side,-6.045,rot,12.47);
      ribbons(side,-27.39,rot,12.1);
      wall(side,12.65,-16.84,.56,15.86,3.9);
      box(side+s*.21,13.18,-16.84,.48,14.67,3.16,0x365351);
      for(let j=1;j<4;j++)box(side,5.38+j*3.81,-16.84,1.12,.19,3.64,sand);
    }
    endWall(x,front,0,true);
    endWall(x,back,Math.PI,false);
    for(const z of [-8.58,-25.44]){
      box(x,21.15,z,4.9,1.06,1.84,0xb5b9b7);
      box(x+.18,21.39,z,1.57,1.58,2.01,0xe0dfd6);
      box(x-2.8,21.21,z,1.4,.81,6.75,0x778181);
    }
  }
  wall(-6.47,12.95,-16.82,22.61,15.22,9.08);
  ribbons(-6.47,-12.28,0,22.61);
  ribbons(-6.47,-21.36,Math.PI,22.61);
  wall(-6.47,22.78,-16.81,49.55,4.34,6.54);
  box(-6.47,24.96,-16.81,49.16,.13,6.26,roof);
  for(const s of [-1,1])local(-6.47,-16.81+s*3.27,s>0?0:Math.PI,()=>{
    for(let j=-4;j<=4;j++)windows(j*4.88,22.88,.027,4.59,1.59,3);
    box(0,25.18,-.4,48.62,.059,.064,shadow);
    for(let j=-8;j<=8;j++)box(j*3,24.91,-.4,.065,.62,.062,shadow);
  });

  // School of Dentistry. The ribbed, almost windowless auditorium overhangs
  // the doors. A lower glass link separates it from the rear service wing.
  wall(47.85,7.88,-8.71,22.1,7.25,14.81,pale);
  box(47.85,11.5,-8.71,21.81,.12,14.45,roof);
  for(let j=1;j<=6;j++)box(47.85,4.25+j*1.04,-1.296,22.05,.017,.022,0xcfc6b8);
  box(47.85,4.33,-2.39,22.1,.19,2.24,shadow);
  face(53.8,9.71,-1.246,7.26,1.9,art.brand);
  lettering(1,54.49,8.6,-1.222,5.89,.524,navy);
  for(const x of [37.25,58.39]){
    wall(x,2.51,-2.89,.52,3.77,1.36,pale);
    block(x,-2.89,.52,1.36,4.3);
  }
  wall(48.61,7.9,-21.38,23.85,5.06,9.63,pale);
  local(60.55,-21.38,tau/4,()=>{
    box(0,5.24,0,9.42,9.76,.11,0x444749);
    for(let j=0;j<4;j++){
      windows(0,2.08+j*2.31,.12,9.2,2.16,4);
      box(0,3.16+j*2.31,.21,9.4,.11,.27,0xa3afb4);
    }
    for(const x of [-4.66,-2.34,0,2.34,4.66])box(x,5.3,.24,.091,9.51,.19,0xc5cdcd);
  });
  wall(57.26,11.91,-37.91,10.43,13.13,18.88,0xc8c7bf);
  wall(45.02,11.9,-41.37,14.1,13.12,12.03,0xc8c7bf);
  for(const [x,z,w,a] of [[62.5,-37.94,18.7,tau/4],[50.18,-47.4,24.29,Math.PI],[45,-35.32,13.92,0]]){
    local(x,z,a,()=>{
      for(let j=0;j<4;j++)windows(0,j*4.16+3.18,.12,w-.69,2.08,Math.round(w/1.53));
    });
  }
  box(55.6,19.93,-40.84,9.5,3.08,5.06,0x858b8c);
  for(let i=0;i<6;i++)box(55.6,18.91+i*.33,-38.24,9.58,.138,.28,0x494f4e);
  for(const x of [22,27,32]){
    box(x,5.6,-22,1.42,.62,1.78,0xb1b3a9);
    box(x,5.93,-22,1.24,.09,1.35,0x637e86);
  }

  // The long, low Daulby Street gallery has a continuous barrel rooflight.
  local(-40.32,-3.5,0,()=>{
    wall(0,2.62,-15,11.83,5.61,30);
    for(const x of [-5.64,-1.35,1.35,5.64]){
      wall(x,2.65,.13,.38,6.52,.52);
      block(x,.13,.38,.52,5.92);
    }
    for(const x of [-3.45,3.45])windows(x,4.21,.037,3.78,.78,1);
    windows(0,2.53,.36,2.49,5.72,3);
    box(0,2.58,.46,.072,5.83,.066,green);
  });
  local(-46.24,-18.52,-tau/4,()=>{
    for(let j=0;j<8;j++){
      windows((j-3.5)*3.62,4.09,.044,3.02,.86,1);
      windows((j-3.5)*3.62,.48,.064,3.1,.87,2);
    }
  });
  // Special Care Dentistry stands above the adjacent gallery.
  const c=care.rings[0],side=line(c[1],c[0]);
  care.top=base+16.63;
  local(...toLocal(c[1]),side.angle-frame.angle,()=>{
    const w=side.len;
    box(w/2,7.77,-4.59,w,17.64,9.18,0xc99171,brick);
    for(const [x,z,angle,len] of [[w/2,0,0,w],[0,-4.59,-tau/4,9.18],
      [w/2,-9.18,Math.PI,w],[w,-4.59,tau/4,9.18]]){
      local(x,z,angle,()=>{
        for(let i=0;i<4;i++){
          const u=len/2-3.73;
          box(u,i*3.83+2.09,.043,4.78,3.81,.16,0x393d3f);
          windows(u,i*3.83+2.26,.153,4.7,2.01,3);
        }
        box(0,16.53,.06,len+.27,.227,.27,0xbab8ab);
      });
    }
    box(w*.41,2.12,.08,4.85,.62,.24,navy);
    lettering(2,w*.41,2.12,.218,4.49,.47,0xffffff);
    box(w/2,17.52,-4.53,14.38,2.12,5.56,0x9eaba9);
    for(let k=0;k<5;k++)box(w/2,16.83+k*.312,-1.63,14.38,.108,.27,0x616466);
  });

  // The two green glazed barrels have different radii. Narrow hoops run
  // over the roof, with a second concentric fanlight at the hospital.
  function barrel(x,h,r,z,depth,main){
    const turn=Math.PI/18;
    function arc(radius,v,length,w,col){
      for(let i=0;i<18;i++){
        const a=(i+.5)*turn;
        piece(x+Math.cos(a)*radius,h+Math.sin(a)*radius,v-length/2,
          2*radius*Math.tan(turn/2)+.014,w,length,col,a+tau/4);
      }
    }
    arc(r,z,depth,.066,0x3b5853);
    const n=main?11:12;
    for(let i=0;i<=n;i++)arc(r+.053,z+.03-depth*i/n,i===0?.161:.062,.093,i===0?jade:0x577f72);
    arc(r-.052,z+.039,.166,.058,jade);
    const half=Array.from({length:19},(_,j)=>[x+Math.cos(j*turn)*r,h+Math.sin(j*turn)*r]);
    profile(half,z-.183,.051,0x2e4541);
    for(const s of [-1,1]){
      box(x+s*r,h*.47,z,r*.058,h*1.078,.213,jade);
      block(x+s*r,z,r*.058,.21,h);
    }
    if(main){
      arc(r*.46,z+.013,.154,.111,jade);
      arc(r*.414,z+.013,.139,.039,jade);
      for(let i=1;i<4;i++){
        const a=i*tau/8;
        piece(x+Math.cos(a)*r*.721,h+Math.sin(a)*r*.721,z-.022,r*.567,.122,.14,jade,a);
      }
      box(x,h-.112,z,2*r,.286,.243,green);
      lettering(0,x,h-.115,z+.137,r*1.903,.349,0xffffff);
      for(const s of [-1,1]){
        box(x+s*r*.998,h-.25,z-1.79,.117,.134,3.62,green);
        box(x+s*r*.998,h-1.13,z-1.79,.117,.128,3.62,green);
        box(x+s*r*.995,3.14,z-.21,.059,6.17,.069,green);
      }
    }else box(x,h,z,2*r,.119,.126,green);
  }
  barrel(-40.32,5.34,1.205,-2.91,30.41,false);
  barrel(clinic,6.22,2.61,.472,12.62,true);

  function doors(x,y,w,col,nhs){
    const z=-3.12;
    box(x,y+1.23,z-.199,w+.14,2.48,.38,coal);
    face(x,y+1.23,z+.018,w,2.45,art.lobby,0xb4c4c3);
    for(const s of [-1,1]){
      for(const u of [.725,w/2]){
        box(x+s*u,y+1.19,z+.067,.098,2.43,.127,col);
        box(x+s*u,y+.06,z+.116,.134,.118,.14,0x40474d);
      }
      box(x+s*.395,y+.87,z+.117,.57,.038,.047,0xe6efe7);
      box(x+s*1.122,y+1.41,z+.121,.25,.348,.031,0xe5e9e0);
      box(x+s*1.122,y+1.48,z+.148,.221,.071,.013,navy);
    }
    box(x,y+1.21,z+.078,.076,2.44,.114,col);
    box(x,y+.148,z+.081,w,.184,.167,col);
    box(x,y+2.41,z+.076,w+.16,.166,.167,col);
    box(x,y+.016,z+.449,w*.72,.026,.82,0x383939);
    if(nhs){
      windows(x,y+3.283,z-.024,5.13,1.626,3);
      for(const u of [-2.55,-.87,.87,2.55])box(x+u,y+3.26,z+.081,.141,1.79,.151,green);
      box(x,6.116,z+.081,5.24,.22,.24,green);
      for(const s of [-1,1]){
        windows(x+s*3.87,4.284,-3.18,2.55,.759,2);
        box(x+s*3.87,4.7,-3.03,2.65,.107,.22,green);
        box(x+s*3.87,4.989,-4.233,2.5,.139,2.57,0x5e7772);
      }
    }else{
      box(x+2.35,y+1.44,-3.234,1.11,.728,.189,navy);
      lettering(1,x+2.35,y+1.46,-3.126,.993,.165,0xffffff);
      box(x+1.82,y+1.02,-3.091,.089,.17,.069,coal);
      box(x+1.82,y+1.07,-3.048,.034,.026,.017,0x78b698);
    }
  }

  // The pavement rises eastwards. Anchor each flight at its own bottom
  // tread, then sample again at the foot of the long, right-hand ramp.
  const deck=-3.42;
  const approaches=[
    {x:clinic,half:1.135,edge:2.62,start:-.08,step:.348,count:9,rise:.21,end:17.77,nhs:true},
    {x:school,half:1.795,edge:2.18,start:.261,step:.377,count:4,rise:.19,end:58.17,nhs:false}
  ];
  for(const a of approaches){
    const {x,half,edge,start,step,count,rise,end,nhs}=a;
    const foot=start+step*count,y=grade(x,foot)+rise*count;
    const rt=x+edge,outer=start-.27,inner=deck+.316;
    const slope=(grade(end,outer)+.027-y)/(end-rt);
    Object.assign(a,{foot,y,inner,outer,slope});
    const hand=nhs?0xeed7ab:navy;
    doors(x,y,nhs?5.02:3.43,nhs?green:navy,nhs);
    box(x,y/2-.589,(deck+start)/2,2*edge,y+.982,start-deck,shadow);
    box(x,y-.049,(deck+start)/2,2*edge,.098,start-deck,0xcabda6);
    for(let i=0;i<count;i++){
      const h=y-i*rise,z=start+(i+.5)*step;
      box(x,(h-1.07)/2,z,2*half,h+.93,step,nhs?0x957d65:shadow);
      box(x,h-.035,z,2*half+.041,.07,step-.005,nhs?0xd1c5ae:0xb6ada0);
      if(nhs)box(x,h-.076,z+step/2+.013,2*half-.032,.115,.017,0xf4c733);
    }
    for(const s of [-1,1]){
      const u=x+s*half;
      if(nhs){
        local(u+s*.178,0,-tau/4,()=>{
          profile([[start,-1],[foot,-1],[foot,y-rise*count+.99],[start,y+1]],-.163,.326,red);
          const angle=Math.atan2(-rise,step);
          piece((start+foot)/2,y+1-rise*count/2,0,Math.hypot(foot-start,count*rise)+.08,.08,.382,0x73483c,angle);
        });
        block(u+s*.177,(start+foot)/2,.318,foot-start,y+1);
      }
      for(const h of nhs?[.61,.91]:[.95]){
        rod(u-s*.063,y+h,start,u-s*.063,y+h-count*rise,foot,.03,hand);
      }
      for(let i=0;i<=2;i++){
        const h=y-rise*count*i/2,v=start+step*count*i/2;
        rod(u-s*.063,h-.047,v,u-s*.063,h+.948,v,.026,hand);
      }
      if(!nhs)block(u-s*.063,(start+foot)/2,.069,foot-start,y+1);
      if(!nhs||s>0){
        const w=edge-half+.081;
        box(x+s*(half+w/2),y/2-.51,start,w,y+1.03,.19,shadow);
        block(x+s*(half+w/2),start,w,.19,y+.015);
      }
    }
    // Textured guidance strips at the top and foot of the hospital steps.
    if(nhs){
      for(const [v,h] of [[start-.58,y],[foot+.06,y-count*rise]])
        for(let j=0;j<7;j++)box(x,h+.014,v+j*.067,half*1.93,.022,.043,0xa89272);
    }else{
      block(x-edge,(deck+start)/2,.106,start-deck,y+.97);
      rod(x-edge,y+.94,deck,x-edge,y+.94,start,.029,hand);
      rod(x-edge,y,start,x-edge,y+.94,start,.029,hand);
    }

    const width=end-rt,low=y+width*slope;
    profile([[rt,-1],[end,-1],[end,low-.085],[rt,y-.085]],inner,outer-inner,shadow);
    const rot=Math.atan(slope),length=Math.hypot(width,low-y);
    piece((rt+end)/2,(y+low)/2-.05,(inner+outer)/2,length,.102,outer-inner,0xc1b5a3,rot);
    const runs=Math.ceil(width/1.83);
    for(const v of nhs?[outer,inner]:[outer]){
      for(let j=0;j<=runs;j++){
        const u=rt+width*j/runs,h=y+(u-rt)*slope;
        box(u,h+.474,v,.053,1,.056,hand);
        if(j<runs&&nhs){
          const m=width*(j+.5)/runs;
          lettering(3,rt+m,y+.479+m*slope,v,width/runs,.93,hand);
        }
      }
      for(const h of nhs?[.07,.69,.942]:[.944]){
        piece((rt+end)/2,(y+low)/2+h,v,length+.044,.061,.068,hand,rot);
      }
      block((rt+end)/2,v,width,.083,y+.965);
    }
  }
  const main=approaches[0];
  // A shorter flight enters the left side of the same landing beside a
  // brick return. The two planting beds frame the yellow-nosed steps.
  const left=clinic-main.edge,sideRun=3.78,sideRise=(main.y-grade(left-sideRun,main.outer))/10;
  for(let i=0;i<10;i++){
    const u=left-sideRun*(i+.5)/10,h=main.y-i*sideRise;
    box(u,(h-1)/2,(main.inner+main.outer)/2,sideRun/10,h+1,main.outer-main.inner,0xb8a58e);
  }
  for(const v of [main.outer,main.inner]){
    for(let j=0;j<=4;j++)box(left-sideRun*j/4,main.y-sideRise*2.5*j+.482,v,.064,1.07,.065,pale);
    for(const h of [.618,.95])rod(left,main.y+h,v,left-sideRun,main.y-10*sideRise+h,v,.033,pale);
    block(left-sideRun/2,v,sideRun,.08,main.y+1);
  }
  for(const s of [-1,1]){
    const u=clinic+s*3.87;
    box(u,.014,1.11,4.78,1.93,2.21,red,brick);
    box(u,.99,1.11,4.82,.11,2.25,0x855645);
    box(u,1.052,1.11,4.26,.036,1.79,0x514735);
    block(u,1.11,4.8,2.21,1.07);
  }
  // Low concrete bollards on the School side, west of the staircase.
  for(let i=0;i<8;i++){
    const x=23.96+1.75*i,y=grade(x,.42);
    wall(x,y+.312,.42,.506,.76,.57,sand);
    box(x,y+.71,.42,.515,.049,.59,0x595c5e);
    block(x,.42,.508,.59,y+.73);
  }

  buildings.dentalFloor=(x,z)=>{
    if(x< -29||x>47||z< -257||z> -238)return;
    const [u,v]=toLocal([x,z]);
    for(const a of approaches){
      if(v<deck||v>a.foot||u<a.x-a.edge-(a.nhs?sideRun:0)||u>a.end)continue;
      const dx=u-a.x;
      if(Math.abs(dx)<=a.edge&&v<=a.start)return base+a.y;
      if(Math.abs(dx)<=a.half&&v>a.start)
        return base+a.y-a.rise*Math.min(a.count,Math.floor((v-a.start)/a.step));
      if(v<a.inner||v>a.outer)continue;
      if(dx>a.edge)return base+a.y+(dx-a.edge)*a.slope;
      if(a.nhs&&u<left)return base+a.y-sideRise*Math.floor((left-u)*10/sideRun);
    }
  };
  finish('Pembroke Place · School of Dentistry, Dental Hospital and Special Care Dentistry');
  return root;
}
