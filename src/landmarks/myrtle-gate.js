import {gateStreet} from './myrtle-returns.js';
import {line,exterior} from './exterior.js';
import {crossingArt} from './crossing-art.js';
import {bicycle} from './bicycle.js';
import {lot,carRows,gateway,paths,planting,drive,strip,upper,lower,aisles,crossing,footWidth} from './myrtle-gate-plan.js';
import {bedfordGround} from './bedford-ground.js';
import {studyGarden} from './eleanor-garden.js';
import {roxbyCourt} from './roxby-court.js';
import {terrace} from './chatham-terrace.js';

const white=0xeae7d9,navy=0x162f56,iron=0x353c40,steel=0x9aa2a3,kerb=0xb8b3a6,amber=0xedbb40,pi=Math.PI;

function signs(T,mat){
  const g=mat.canvas(1024,512),tiles={};
  function tile(name,x,y,w,h,fn){
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();fn(w,h);g.restore();
    tiles[name]=[(x+1)/1024,1-(y+h-1)/512,(w-2)/1024,(h-2)/512];
  }
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function type(s,y,h,w,c='#fff',x=160){
    g.fillStyle=c;g.textBaseline='middle';g.textAlign='center';g.font='bold '+h+'px Arial';g.fillText(s,x,y,w);
  }
  const blue='#172f61',milk='#f7f5ed';
  tile('parking',0,0,320,438,()=>{
    rect(0,0,320,438,milk);rect(8,8,304,422,blue);
    type('UNIVERSITY OF',39,17,255);type('LIVERPOOL',70,33,259);
    rect(8,104,304,3,'#c8ad6d');type('Chatham Street',150,32,285);type('CAR PARK',195,34,267);
    rect(50,230,220,4,milk);type('Permit holders',271,27,245);type('only',305,27,245);
    rect(8,342,304,88,milk);type('Please keep the',368,25,273,blue);type('entrance clear',400,25,280,blue);
  });
  tile('permit',324,0,240,292,()=>{
    rect(0,0,240,292,milk);rect(10,10,220,132,'#28519b');type('P',75,131,190,milk,120);
    type('Blue Badge',180,31,218,blue,120);type('holders',218,30,218,blue,120);type('only',255,31,218,blue,120);
  });
  tile('ticket',568,0,240,292,()=>{
    rect(0,0,240,292,blue);type('P',74,132,185,milk,120);rect(6,151,228,135,milk);
    type('Pay here',190,37,208,blue,120);type('Myrtle Parade',244,27,205,blue,120);
  });
  tile('street',324,300,693,122,()=>{
    rect(0,0,693,122,milk);type('CHATHAM STREET',64,72,646,'#20242b',346);
  });
  tile('access',816,0,204,226,()=>{
    g.strokeStyle='#ffda64';g.lineWidth=14;g.beginPath();g.arc(88,143,64,-.3,4.45);g.stroke();
    g.beginPath();g.arc(76,23,18,0,2*pi);g.fillStyle=g.strokeStyle;g.fill();
    g.beginPath();g.moveTo(78,51);g.lineTo(88,121);g.lineTo(143,121);g.lineTo(172,178);g.lineTo(193,168);
    g.moveTo(84,83);g.lineTo(134,83);g.stroke();
  });
  tile('kerb',2,442,170,68,()=>{
    rect(0,0,170,68,milk);rect(3,2,164,64,blue);rect(55,4,111,60,milk);
    type('P',34,52,43,milk,28);type('Pay at',20,16,106,blue,109);type('machine',48,16,104,blue,109);
  });
  tile('campus',810,232,206,66,()=>{
    rect(0,0,206,66,blue);type('UNIVERSITY OF',18,13,191,milk,103);
    type('LIVERPOOL',43,21,193,milk,103);
  });
  return {tiles,decals:new T.MeshLambertMaterial({map:mat.texture(g),alphaTest:.46,vertexColors:true})};
}

export function rathboneWalk(T,data,buildings){
  const mat=crossingArt(T),s=signs(T,mat),m=exterior(T,buildings,{...mat,...s});
  const {box,solid,rod,post,local,obstacle,finish,face}=m;
  const plane=new T.PlaneGeometry().rotateX(-pi/2);
  function patch(p,h,material=mat.flags,col=0xffffff){
    const shape=new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)));
    solid(new T.ShapeGeometry(shape).rotateX(-pi/2),0,h,0,1,1,1,col,material);
  }
  function run(a,b,fn){
    const f=line(a,b);
    local((a[0]+b[0])/2,(a[1]+b[1])/2,f.angle,()=>fn(f.len));
  }
  function edge(a,b,w=.155,c=kerb,y=.052){
    run(a,b,l=>box(0,y,0,l,.024,w,c));
  }
  function bollard(x,z){
    post(x,.479,z,.086,.934,iron);post(x,.962,z,.097,.058,iron);
    for(const h of [.784,.849])post(x,h,z,.087,.042,white);
    obstacle(x,z,.18,.18,.99);
  }
  const cap=new T.CylinderGeometry(.29,.097,.415,10);
  function lamp(x,z){
    post(x,2.28,z,.058,4.53,iron);post(x,.54,z,.092,1.08,iron);
    solid(cap,x,4.63,z,1,1,1,0xe0dfce);post(x,4.86,z,.332,.078,iron);
    for(const t of [-1,1])rod(x+t*.1,4.43,z,x+t*.29,4.84,z,.014,iron);
    obstacle(x,z,.179,.179,4.9);
  }
  function bin(x,z){
    post(x,.5,z,.279,.94,iron);post(x,.98,z,.303,.08,iron);
    for(const h of [.13,.82])post(x,h,z,.282,.023,steel);
    box(x,.91,z,.33,.131,.483,0x161a20);
    obstacle(x,z,.575,.575,1.02);
  }
  const cycle=bicycle(T,m);
  function racks(x,z,n,yaw){
    local(x,z,yaw,()=>{
      for(let i=0;i<n;i++){
        const u=(i-(n-1)/2)*.97;
        for(const d of [-1,1]){
          post(u,.413,d*.4,.028,.794,steel);
          rod(u,.808,d*.4,u,.902,d*.31,.028,steel);
        }
        rod(u,.902,-.31,u,.902,.31,.028,steel);
        if(i===0||i===n-2)local(u+.14,0,pi/2-.095,()=>cycle(i?0x265672:0x373943));
      }
      obstacle(0,0,n*.97-.43,1.46,1);
    });
  }
  // Keep the dark Rathbone route distinct from the pale pedestrian spine.
  // The small playing area is warm aggregate, continuous with its two links.
  patch(drive,.035,mat.asphalt,0xe1e0db);
  patch([[173,585.8],[178.8,586.3],[178,594],[166.9,593.8],[167.8,589.5],[173,589.8]],.029);
  patch([[175.5,587.6],[180.6,588.1],[177.45,622.6],[173.36,622.11],[174.4,606.6],[167.3,605],[167.8,596.6],[175,597.4]],.024,mat.asphalt,0xfaf8f4);
  const slab=mat.canvas(512,512);
  slab.fillStyle='#8b887f';slab.fillRect(0,0,512,512);
  for(let j=0;j<10;j++)for(let i=-1;i<6;i++){
    const x=(i+j%2*.5)*512/6,y=j*51.2,v=191+Math.sin(((i+6)%6)*19+j*593)*8;
    slab.fillStyle='rgb('+[v+4,v+2,v-6]+')';
    slab.fillRect(x+.5,y+.5,84.45,50.4);
  }
  const paving=new T.MeshLambertMaterial({map:mat.texture(slab),vertexColors:true});
  paving.map.repeat.setScalar(.185);
  paving.map.rotation=-lot.angle;
  paving.map.userData.paving=true;
  paving.userData.uv=true;
  const surfaces={
    flag:[.038,mat.flags,0xeee8df],tar:[.04,mat.asphalt,0xfaf9f4],
    apron:[.049,mat.asphalt,0xfbfaf4],terrace:[.052,paving,0xffdfb6],
    walk:[.058,paving,0xf0f0ec]
  };
  for(const [p,t] of paths)patch(p,...surfaces[t]);
  // Shallow tread bands between Roxby and the cycleway. The central
  // walking surface stays flush at both landings.
  run([117.58,565.76],[117.91,561.93],()=>{
    for(const d of [-1,1]){
      for(const u of [-1.69,0,1.69])post(u,.518,.71*d,.033,.98,iron);
      rod(-1.79,1,.71*d,1.79,1,.71*d,.038,iron);
      obstacle(0,.71*d,3.59,.08,1.05);
    }
    box(0,.052,0,3.82,.027,1.46,0xaea99f);
    for(let j=0;j<9;j++)box((j-4)*.382,.068,0,.051,.012,1.37,0x625e56);
  });
  local(...lot.xy(0,0),lot.angle,()=>{
    for(const [a,b] of [[[0,0],[0,26.44]],[[0,0],[17.08,0]],[[20.72,0],[46.8,0]],
      [[0,26.44],[17.08,26.44]],[[20.72,26.44],[46.8,26.44]],[[46.8,0],upper[0]],
      [[46.8,26.44],lower[0]],[[67.09,-3.4],[67.09,26.3]]])edge(a,b);
    for(const [path,dir] of [[upper,1],[lower,-1]])for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i];
      edge(a,b);
      run(a,b,L=>{
        for(const d of [.25,.43])box(0,.046,d*dir,L+.16,.005,.072,amber);
      });
    }
    // Two adjacent Blue Badge bays with a shared transfer strip and
    // cross-hatching around the entire outer end of the row.
    function hatch(x,z,w,d){
      for(const sign of [-1,1]){
        edge([x,z+sign*d/2],[x+w,z+sign*d/2],.063,amber,.04);
        for(let j=-w+.6;j<d;j+=.6){
          const a=Math.max(0,-j),b=Math.min(w,d-j);
          if(b>a)edge([x+a,z+sign*(j+a-d/2)],[x+b,z+sign*(j+b-d/2)],.053,amber,.04);
        }
      }
      for(const u of [x,x+w])edge([u,z-d/2],[u,z+d/2],.065,amber,.04);
    }
    for(const [a,z,n,pitch,,badge] of carRows){
      if(badge){
        for(const x of [a,a+3.23,a+6.47])hatch(x,2.475,1.13,4.77);
        hatch(a,5.39,7.6,1.02);
        for(const x of [a+2.18,a+5.42]){
          solid(plane,x,.059,3.96,1.11,1,1.29,0xffffff,s.decals,s.tiles.access);
          post(x,1,-.24,.035,2,steel);box(x,1.73,-.24,.48,.595,.055,iron);
          face(x,1.73,-.206,.47,.58,s.tiles.permit);obstacle(x,-.24,.105,.1,2);
        }
      }else{
        for(let i=0;i<=n;i++)box(a+pitch*i,.045,z,.079,.005,z>10&&z<16?4.79:4.94,white);
        if(z<10||z>20)box(a+n*pitch/2,.046,z+(z>20?2.42:-2.42),pitch*n,.004,.078,white);
      }
    }
    for(const [x,z,a] of [[9.9,7.88,0],[33.2,7.88,0],[10.14,18.5,pi],[34.1,18.5,pi],
      [2.06,13.1,pi/2],[45.1,13.1,-pi/2]])local(x,z,a,()=>{
      box(-.44,.049,0,2.96,.007,.154,white);
      patch([[.62,-.34],[2.04,0],[.62,.34]],.056,mat.paint,white);
    });
    for(const x of [4.7,16.6,31.32,38.72])for(const z of [.5,25.93])
      solid(plane,x,.051,z,.52,1,.32,0xffffff,mat.decals,mat.art.drain);
    for(const [a,b] of aisles){
      const d=(b-a)/5;
      for(let j=0;j<5;j++)patch([[crossing-footWidth/2,a+j*d],[crossing+footWidth/2,a+j*d],
        [crossing+footWidth/2,a+(j+1)*d],[crossing-footWidth/2,a+(j+1)*d]],.059,
        j%2?paving:mat.asphalt,j%2?0xfbf8ed:0xf4f2f0);
      for(const z of [a-.36,b+.36])for(const x of [-.91,.91])
        solid(plane,crossing+x,.065,z,1.82,1,.72,0xffe8c3,mat.decals,mat.art.tactile);
    }
    for(const x of [crossing-1.54,crossing+1.54])bollard(x,27.6);
    post(crossing,.674,27.59,.051,1.26,steel);
    post(crossing,1.15,27.59,.053,.098,white);
    obstacle(crossing,27.59,.13,.13,1.32);
  });
  finish('Chatham Street · access loop, pavements and marked bays',285);
  roxbyCourt(T,m,mat,{patch,edge,run});
  // Central reader island. Left lane enters campus. The right lane
  // returns to Myrtle and has its own give-way triangle.
  local(...gateway.xy(0,0),gateway.angle,()=>{
    box(0,.114,0,1.04,.156,4.26,kerb);
    for(const d of [-1,1]){
      post(0,.114,d*2.13,.518,.156,kerb);
      const z=d*.94;
      box(0,.713,z,.532,1.067,.518,0x536371);
      box(0,1.266,z,.563,.063,.549,steel);
      box(-d*.27,.95,z,.042,.326,.302,0x202a31);
      box(-d*.299,.97,z,.021,.051,.178,0x85d5cf);
      post(0,1.37,z,.075,.129,0xf6ac32);
      local(d*.21,z,d>0?0:pi,()=>m.barrierArm(1.138,3.44,0,box=>{
        box(1.72,0,0,3.44,.107,.082,white);
        for(let j=0;j<6;j++)box(.44+.545*j,.001,0,.17,.109,.086,0xd86754);
      }));
      post(0,.733,d*2.17,.103,1.1,navy);
      for(const y of [.44,1.14])post(0,y,d*2.17,.109,.094,white);
    }
    obstacle(0,0,1.04,5.24,1.42);
    for(const x of [1.27,2.92])edge([x,3.11],[2.089,5.37],.147,white,.055);
    edge([1.21,3.11],[2.98,3.11],.147,white,.055);
    edge([0,2.72],[0,8.11],.117,white,.053);
    for(const x of [-5.77,-4.83])post(x,.93,-.42,.038,1.86,steel);
    box(-5.3,1.239,-.42,1.161,1.58,.091,navy);
    face(-5.3,1.239,-.368,1.14,1.552,s.tiles.parking);obstacle(-5.3,-.42,1.16,.134,2.06);
  });
  for(const [x,z] of [[173.47,617.61],[186,586.7],[169.2,647.1]])bin(x,z);
  for(const [x,z] of [[119.02,560.52],[115.69,585],[114.46,605.1],[129.45,583.7],[160.3,614.6],
    [174.1,595],[176.47,611.97],[142.98,574.5]])lamp(x,z);
  racks(180.83,582.1,3,pi/2-.08);
  racks(170.45,651.6,2,pi/2-.09);
  for(const [x,z] of planting)obstacle(x,z,.377,.377,3.5);
  finish('Chatham Street · gate, signs and bicycle stands',158);
  const api={patch,edge,run,strip,bin,bollard,lamp,racks,tiles:s.tiles,signs:s.decals};
  bedfordGround(T,m,mat,api);
  studyGarden(T,m,mat,api);
  gateStreet(T,m,mat,api);
  terrace(T,m,mat,api);
  return m.root;
}
