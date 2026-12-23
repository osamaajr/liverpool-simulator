import {court,sandHeight,catchLine,rail} from './beach-plan.js';

const green=0x184738,yellow=0xffda32,black=0x29232c,white=0xfff5db;
export function sandCourt(T,m,mat,{along}){
  const {box,rod,obstacle,solid,post,local}=m;
  const {x,z,width,length,side,end,post:spacing}=court;
  const sand=new T.PlaneGeometry(width,length,84,132).rotateX(-Math.PI/2);
  const {position,uv}=sand.attributes;
  for(let i=0;i<position.count;i++){
    const u=position.getX(i)+x,v=position.getZ(i)+z;
    position.setY(i,sandHeight(u,v));
    uv.setXY(i,u*.135,v*.135);
  }
  sand.computeVertexNormals();
  solid(sand,x,0,z,1,1,1,0xf7e4d6,mat.sand);
  const wood=0xf9f7ec;
  for(const s of [-1,1]){
    box(x,.079,z+s*(length/2+.043),width+.18,.072,.088,wood,mat.fence);
    box(x+s*(width/2+.043),.079,z,.088,.072,length,wood,mat.fence);
  }

  // Black ropes follow the churned surface, with no centre line in the sand.
  function tape(a,b,n){
    along(a,b,w=>{
      const dx=(b[0]-a[0])/n,dz=(b[1]-a[1])/n;
      const points=[];
      for(let i=0;i<=n;i++){
        const h=sandHeight(a[0]+i*dx,a[1]+i*dz)+.014;
        const drift=Math.sin(.427*i)*Math.sin(.31*i)*.014;
        points.push(i*w/n,h,drift-.018,i*w/n,h,drift+.018);
      }
      const g=new T.BufferGeometry(),faces=[];
      for(let j=0;j<n*2;j+=2)faces.push(j,j+1,j+2,j+2,j+1,j+3);
      g.setAttribute('position',new T.Float32BufferAttribute(points,3));
      g.setIndex(faces);g.computeVertexNormals();solid(g,0,0,0,1,1,1,black);
    });
  }
  for(const s of [-1,1]){
    tape([x+s*side,z-end],[x+s*side,z+end],128);
    tape([x-side,z+s*end],[x+side,z+s*end],64);
  }

  // A shallow bow in each panel. The lower cable drops with the
  // headband on the playing net, while the outer nets are pegged down.
  function mesh(w,low,high,colour,spacing,sag,play=false){
    const g=new T.PlaneGeometry(w,high-low,24,4);
    const {position:p,uv:v}=g.attributes;
    for(let i=0;i<p.count;i++){
      const u=v.getX(i),t=v.getY(i),bow=4*u*(1-u);
      p.setY(i,low+(high-low)*t-sag*bow*(play?1:t));
      p.setZ(i,bow*4*t*(1-t)*(play?.033:.112));
      v.setXY(i,u*w/spacing/4,t*(high-low)/spacing/4);
    }
    g.computeVertexNormals();
    solid(g,w/2,0,0,1,1,1,colour,play?mat.net:mat.catchMesh);
    const n=play?16:7;
    for(let i=0;i<n;i++){
      const l=w/n,t=(i+.5)/n,fall=sag*4*t*(1-t);
      if(play){
        const angle=Math.atan2(sag*4*(2*t-1),w);
        m.piece(w*t,high-fall,0,l+.006,.078,.019,white,angle);
        m.piece(w*t,low-fall,0,l+.006,.021,.016,black,angle);
      }else{
        const y=j=>high-sag*4*j/n*(1-j/n);
        rod(i*l,y(i),0,(i+1)*l,y(i+1),0,.009,green);
      }
    }
  }

  const top=2.496;
  local(x-4.25,z,0,()=>mesh(8.5,top-1,top,0x231f22,.1,.121,true));
  for(const s of [-1,1]){
    const foot=x+spacing*s,head=foot-.306*s,u=x+s*4.25;
    rod(foot,.068,z,head,top+.092,z,.048,yellow);
    rod(foot,.069,z,foot-.124*s,1.09,z,.059,0xfcca22);
    rod(head,top+.091,z,head,top+.127,z,.052,black);
    box(u,top-.5,z,.032,1.02,.022,black);
    for(const dy of [0,.98]){
      const y=top-dy;
      rod(u,y,z,head+s*dy*.12,y-.018,z,.009,black);
      rod(u,y,z,head+s*dy*.12,y-.21,z,.006,black);
    }
    for(const h of [1.224,1.515,2.493]){
      const cx=foot-s*.306*(h-.068)/(top+.024);
      post(cx,h,z,.057,.026,h>2?0x454130:0xbc9236);
    }
    rod(head,top-.098,z,foot-.142*s,1.16,z+.109,.008,black);
    rod(foot-.14*s,1.16,z+.11,foot-.174*s,.738,z+.144,.005,black);
    box(foot-.138*s,1.18,z+.059,.055,.116,.049,black);
    obstacle(foot-.153*s,z,.399,.129,2.59);
  }
  obstacle(x,z,spacing*2-.305,.066,2.56,top-1.145);

  // A red and white practice ball resting outside the sideline.
  const centre=x+side+.53;
  const print=new T.CircleGeometry(1,18).rotateX(-Math.PI/2);
  solid(print,centre,sandHeight(centre,z+1.22)+.01,z+1.22,.088,1,.073,0x876445);
  for(let k=0;k<6;k++){
    const patch=new T.SphereGeometry(.106,6,16,k*Math.PI/3,Math.PI/3);
    const p=patch.attributes.position;
    for(let i=0;i<p.count;i++){
      const a=p.getY(i)*6,u=p.getX(i),v=p.getZ(i);
      p.setX(i,u*Math.cos(a)-v*Math.sin(a));
      p.setZ(i,v*Math.cos(a)+u*Math.sin(a));
    }
    patch.computeVertexNormals();
    solid(patch,centre,sandHeight(centre,z+1.22)+.097,z+1.22,1,1,1,k%2?white:0xee3730);
  }

  // One low wire-backed timber run under the trees, three rails at
  // the far end. The walk along Oliver Lodge stays open past the return.
  function rails(a,b,count,wire){
    along(a,b,w=>{
      const top=1.139;
      for(let i=0;i<=count;i++){
        const u=w*i/count;
        box(u,.634,0,.114,1.181,.114,wood,mat.fence);
        box(u,1.23,0,.106,.013,.109,0xd2c3ab);
        for(const y of wire?[top,.226]:[top,.715,.301])
          box(u,y,.092,.017,.018,.012,0x6e6a5a);
      }
      if(wire){
        const mesh=new T.PlaneGeometry(w,.91);
        const uv=mesh.attributes.uv;
        for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w*3.7,uv.getY(i)*2.25);
        solid(mesh,w/2,.629,.059,1,1,1,0x343835,mat.catchMesh);
        for(const y of [.298,.659,.99])box(w/2,y,.06,w,.008,.009,0x45473f);
      }
      for(const y of wire?[top]:[.301,.715,top])
        box(w/2,y,.064,w+.101,.092,.043,wood,mat.fence);
      box(w/2,.145,.059,w,.197,.052,0xb3ab96,mat.fence);
      obstacle(w/2,0,w,.149,1.24);
    });
  }
  rails([rail.start,rail.end],[rail.east,rail.end],7,false);
  rails([rail.east,rail.end],[rail.east,rail.front],14,true);

  // A bank of posts across the street, with one bay turning back on
  // each side. The playing net and the catch net have different heights.
  const {poles,front,back}=catchLine;
  const vertices=[[poles[0],back],...poles.map(u=>[u,front]),[poles.at(-1),back]];
  vertices.forEach(([u,v],i)=>{
    const corner=i===1||i===vertices.length-2;
    const r=corner?.066:.052;
    post(u,2.019,v,r,3.966,green);
    post(u,4.014,v,r+.006,.04,0x223e35);
    post(u,.077,v,.132,.091,0xbab5a3);
    for(const y of [.215,1.09,2.07,3.04,3.84])post(u,y,v,r+.007,.029,0x1d3429);
    if(i===0||i===vertices.length-1){
      box(u,1.87,v+.05,.05,.139,.017,white);
      box(u,1.71,v+.05,.05,.066,.017,0xbbc3bd);
    }else{
      box(u+.069,1.126,v,.062,.158,.061,0x162a24);
      rod(u+.107,1.126,v,u+.103,.887,v+.034,.011,black);
    }
    if(i===0)return;
    along(vertices[i-1],[u,v],w=>{
      mesh(w,.116,3.858,0x447858,.143,w*.049);
      // A tension line at the bottom keeps the loose mesh off the grass.
      rod(0,.12,0,w,.12,0,.011,green);
      obstacle(w/2,0,w,.123,4.034);
    });
  });
  m.finish('Beach volleyball · sand, ropes and catch nets',206);
}
