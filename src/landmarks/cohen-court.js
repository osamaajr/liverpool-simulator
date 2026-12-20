import {bicycle} from './bicycle.js';
import {line} from './exterior.js';
import {rng} from '../geom.js';

// Cycle stands by the two projecting wings, with the covered store on the
// strip of grass between the library and Electrical Engineering.
export function cohenCourt(T,model,materials,ring){
  const {local,orient,box,post,rod,solid,contact,obstacle}=model;
  const {panes}=materials;
  const rand=rng(121),pi=Math.PI,steel=0x616f78,black=0x21282c,silver=0xbcc2bf;
  const cycle=bicycle(T,model);
  const hoop=new T.TorusGeometry(.363,.028,5,14,pi).rotateY(pi/2);
  function stands(n){
    for(let i=0;i<n;i++){
      const x=i-(n-1)/2;
      for(const s of [-1,1])post(x,.296,s*.363,.028,.59,steel);
      solid(hoop,x,.587,0,1,1,1,steel);
      if(i===n-2)continue;
      local(x+.166,rand()*.22-.11,(i%2?1:-1)*pi/2+.1*rand()-.05,()=>{
        cycle();
      });
    }
    contact(0,.048,-.92,n+.21,1.84);
    obstacle(.06,0,n-.11,1.61,1.052);
  }
  for(const i of [0,4]){
    const end=line(ring[i+1],ring[i]);
    orient(end);
    local(end.len/2,1.41,0,()=>stands(i?4:6));
  }
  orient(line(ring[1],ring[0]));
  local(9.17,.806,0,()=>{
    box(0,.555,0,.847,1.098,.532,0x343c40);
    box(0,1.153,0,.902,.117,.614,black);
    for(const s of [-1,1]){
      box(s*.21,.952,.267,.331,.117,.025,0x101315);
      box(s*.21,.735,.269,.138,.123,.019,s<0?0x418256:0x478fb2);
      for(let j=0;j<3;j++)box(s*.21,.605-j*.036,.27,.152,.015,.014,silver);
    }
    obstacle(0,0,.846,.563,1.22);
  });
  orient(line(ring[0],ring[11]));
  const grass=materials.canvas(256,256);
  grass.fillStyle='#799143';grass.fillRect(0,0,256,256);
  for(let i=0;i<16000;i++){
    grass.fillStyle=i%2?'#30411960':'#b4ce764d';grass.fillRect(rand()*256,rand()*256,2,3);
  }
  const turf=new T.MeshLambertMaterial({map:materials.texture(grass),vertexColors:true});
  turf.userData.tileSize=[4,4];
  // The path ends at the west gate. Dimensions estimated from the 5 m
  // scale on the aerial view, relative to the library's south-west corner.
  const gate=13.05,axis=5.12,length=8.4,width=6.06;
  const half=length/2,side=width/2;
  solid(new T.PlaneGeometry(34.32,9.04).rotateX(-pi/2),17.45,.024,4.76,1,1,1,0xffffff,turf,[0,0,8,2]);
  const step=(gate-.29)/16;
  for(let i=0;i<16;i++){
    box(.29+(i+.5)*step,.021,axis,step-.009,.046,2.04,i%3?0xc5bfb3:0xbcb7ab);
  }
  for(const s of [-1,1])box((gate+.29)/2,.025,axis+s*1.066,gate-.29,.052,.092,0xb1aca0);
  for(const x of [2.12,7.18,11.36]){
    post(x,.427,axis-1.38,.094,.817,0x424b51);
    post(x,.857,axis-1.38,.087,.105,0xfff8dc);
    post(x,.941,axis-1.38,.122,.068,steel);
    obstacle(x,axis-1.38,.19,.19,.98);
  }
  local(gate+half,axis,0,()=>{
    const frame=0x425666,trim=0x84939e;
    box(0,.027,0,length,.052,width,0xaaa79d);
    // Two banks of Sheffield stands flank a clear central aisle.
    for(const s of [-1,1])local(0,s*1.91,s>0?pi:0,()=>stands(8));

    // Ribbed translucent roof with a shallow crown and metal perimeter.
    const radius=9.4,angle=Math.asin(side/radius),top=2.86;
    const roof=new T.CylinderGeometry(radius,radius,length,24,1,true,-angle,angle)
      .rotateX(-pi/2).rotateY(-pi/2);
    solid(roof,0,top-radius,0,1,1,1,0x9ebacc,panes);
    const height=z=>top-radius+Math.sqrt(radius*radius-z*z);
    const eave=height(side);
    for(let i=0;i<=20;i++){
      const x=(i/20-.5)*(length-.08);
      for(let j=-6;j<6;j++){
        const z=j*side/6,Z=(j+1)*side/6;
        rod(x,height(z),z,x,height(Z),Z,i%5?.015:.043,i%5?trim:frame);
      }
      if(i%5===0)for(const s of [-1,1]){
        box(x,eave/2,s*(side-.04),.085,eave,.08,frame);
        box(x,.08,s*(side-.04),.159,.07,.16,steel);
      }
    }
    for(const s of [-1,1]){
      box(0,eave,s*side,length,.115,.106,frame);
      box(0,height(1.02),s*1.02,length,.061,.067,frame);
      for(const y of [.16,1.19])box(0,y,s*(side-.04),length,.067,.068,frame);
      for(let i=0;i<4;i++)box((i-1.5)*length/4,eave/2+.055,s*(side-.04),
        length/4-.08,eave-.19,.018,0xabc3ce,panes);
    }

    // Both ends share the roof curve. The entrance faces Ashton Street.
    for(const s of [-1,1])local(s*(half-.04),0,s*pi/2,()=>{
      box(0,eave,0,width,.084,.08,frame);
      for(let j=-12;j<=12;j++){
        const u=j*.24,h=height(u)-eave;
        box(u,eave+h/2,0,.023,h,.03,steel);
      }
      for(const t of [-1,1]){
        box(t*1.01,eave/2,0,.084,eave,.083,frame);
        box(t*2,eave/2+.055,0,1.89,eave-.19,.022,0xa8c2d0,panes);
        for(const y of [.16,1.19])box(t*2,y,0,1.95,.07,.07,frame);
      }
      if(s>0){
        box(0,eave/2+.055,0,1.94,eave-.19,.023,0xa8c2d0,panes);
        for(const y of [.16,1.19])box(0,y,0,2,.07,.07,frame);
        return;
      }
      for(const x of [-.91,.91])box(x,1.21,0,.075,2.24,.068,frame);
      for(const y of [.137,1.164,2.307])box(0,y,0,1.84,.083,.068,frame);
      for(let j=-8;j<=8;j++)box(j*.102,1.21,0,.021,2.16,.023,trim);
      for(const y of [.48,.93,1.56,1.98])box(-.96,y,.044,.133,.087,.066,silver);
      box(.831,1.13,.064,.128,.32,.083,black);
      box(.831,1.211,.107,.069,.015,.008,0x6dd9bc);
      rod(.735,.94,.116,.735,1.24,.116,.022,silver);
      for(const y of [.94,1.24])rod(.735,y,.116,.83,y,.092,.018,silver);
      // White cycle symbol on the gate.
      box(0,1.73,.038,.61,.414,.034,0x1e4168);
      const wheel=new T.TorusGeometry(.082,.009,5,18);
      for(const u of [-.151,.151])solid(wheel,u,1.688,.06,1,1,1,0xffffff);
      for(const [a,b,c,d] of [[-.151,0,-.06,.105],[-.06,.105,.086,.105],[.086,.105,.151,0],
        [.086,.105,0,0],[0,0,-.151,0],[0,0,-.083,.15],[-.12,.15,-.056,.15],[.086,.105,.065,.176],[.065,.176,.108,.176]])
        rod(a,1.688+b,.06,c,1.688+d,.06,.009,0xffffff);
    });
    obstacle(0,0,length,width,top);
  });
  model.finish('Harold Cohen Library · cycle parking',107);
}
