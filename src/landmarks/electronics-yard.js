import {rng} from '../geom.js';
import {surfaces} from './surfaces.js';
import {doverSurfaces} from './dover-surfaces.js';
import {frontage,width,compound,posters,plant,bays} from './electronics-plan.js';

// A small shared sheet for the seven portrait billboards, the delivery
// notice and the painted letters at the inner end of the service lane.
export function notices(T,{canvas,texture}){
  const g=canvas(1024,512),rand=rng(200);
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  function word(s,x,y,h,w,c){
    g.textAlign='center';g.textBaseline='middle';g.font='900 '+h+'px Arial';g.fillStyle=c;g.fillText(s,x,y,w);
  }
  const ink='#131629',paper='#faf2ce',coral='#f24f47',lemon='#f9d34b';
  const designs=[
    ['HOUSE','NIGHTS','#952735',paper],['AFTER','DARK','#ee956c',ink],
    ['mUmU','LIVERPOOL',ink,paper],['BLACK CAT','BENTWOOD','#daea69',ink],
    ['DISCO','SOCIAL','#733376',lemon],['FREE','PIZZA',coral,paper],['CITY','SOUNDS',ink,coral]
  ];
  const prints=designs.map(([a,b,c,d],i)=>{
    const x=i*146;
    g.save();g.translate(x,0);
    rect(0,0,144,224,paper);rect(4,4,136,216,c);
    for(let k=0;k<8;k++){
      g.strokeStyle=i%2?'#14193e55':'#ffcd8159';g.lineWidth=3;
      g.beginPath();g.arc(72,113,9+k*6,0,Math.PI*2);g.stroke();
    }
    g.save();g.translate(72,i%2?56:74);g.rotate(i===3||i===4?-.111:0);
    word(a,0,-16,36,126,d);word(b,0,15,32,128,d);g.restore();
    for(let j=0;j<7;j++){
      const w=41+rand()*75;rect(72-w/2,144+j*6,w,2.42,d);
    }
    word(i===5?'BROWNLOW HILL':'LIVERPOOL',72,202,12,121,d);g.restore();
    return [(x+1)/1024,289/512,142/1024,222/512];
  });
  rect(0,229,1024,136,'#193467');
  word('Electrical Engineering & Electronics',512,267,54,973,'#ffffff');
  word('Facilities Management   •   Store Deliveries',512,328,49,966,'#ffffff');
  word('KEEP CLEAR',512,442,131,988,'#fff0ac');
  const material=new T.MeshLambertMaterial({map:texture(g),vertexColors:true,alphaTest:.35});
  return {material,prints,store:[0,149/512,1,132/512],clear:[0,0,1,143/512]};
}

const navy=0x153060,iron=0x2a3034,steel=0x81888b,silver=0xb4baba,concrete=0x958e80;
export function serviceYard(T,m,materials,signs){
  const {box,post,rod,solid,obstacle,contact,local,orient,finish}=m;
  const {shrub}=materials,pi=Math.PI,r=rng(1905);
  const sheet=new T.PlaneGeometry(),flat=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-pi/2);
  orient(frontage);
  // This part of the campus is flat. Work in frontage metres so paving
  // joints, drainage, walls and the car park share a single orientation.
  const {fill,strip,edge,mark,tar,pavers,flags,setts}=doverSurfaces(T,m,surfaces(T),()=>0);
  const patch=(x,z,X,Z,mat,y,tint)=>fill([[x,z],[X,z],[X,Z],[x,Z]],mat,y,tint,0);
  patch(-6.43,-46.7,2.16,4.48,flags,.042,0xcac7c0);
  patch(-.02,0,65.07,4.44,tar,.046,0xafa99f);
  patch(-6.44,4.16,83.11,8.33,tar,.051,0xe3ded8);
  patch(80.94,2.3,108.27,7.92,flags,.046,0xdad7d1);
  patch(width,-46.59,83.75,2.33,flags,.041,0xb1a89f);
  patch(1.33,-48.06,58.84,-46.49,flags,.046,0xcfcfc8);
  patch(58.84,-45.64,64.68,-10.61,tar,.047,0xebebea);
  patch(65.04,-5.77,80.99,4.32,tar,.052,0x91865c);
  patch(77.03,-37.92,82.86,-6.33,setts,.047,0xe5d8ca);
  patch(-4.9,-57.62,80.47,-48.11,tar,.033,0xd2d2da);
  patch(58.79,-48.2,83.84,-36.67,tar,.052,0xcdc9bc);
  edge([[1.9,-47.96],[17.64,-47.96]]);
  edge([[20.82,-47.96],[58.84,-47.96],[58.84,-11.44]],.192,.061);
  edge([[64.65,-37.88],[64.65,-11.44]],.17,.06);
  edge([[.39,.31],[.39,3.82],[57.92,3.82],[57.92,.31]],.147,.064);
  for(const [x,z] of [[8.77,5.39],[21.33,5.57],[52.29,5.202],[60.73,-21.46],[61.37,-34.7],
    [-3.87,-10.2],[19.31,-50.87],[65.98,-42.4],[80.29,-14.66]]){
    box(x,.065,z,.593,.029,.49,iron);
    for(let k=-3;k<=3;k++)box(x+k*.075,.083,z,.031,.018,.449,steel);
  }
  for(const [x,z] of bays){
    for(const s of [-1,1])mark([x+s*1.27,z-2.39],[x+s*1.27,z+2.39],.062,0xdddace,.062);
    mark([x-1.27,z+2.39],[x+1.27,z+2.39],.068,0xdddace,.062);
  }
  for(const [x,z] of [[3.16,-50.42],[56.29,-52.28],[81.65,-44.87],[88.08,-46.68],[94.3,-46.04]]){
    box(x,.041,z,2.067,.05,2.16,0x66584b);
    for(const s of [-1,1]){
      box(x+s*1.061,.081,z,.111,.104,2.234,concrete);
      box(x,.081,z+s*1.079,2.133,.104,.115,concrete);
    }
  }
  // Yellow crosshatch clipped to the narrow turning bay.
  const yellow=0xe9cb65;
  for(const s of [-1,1]){
    const X=61.84,Z=-14.67,a=2.629,b=3.811;
    mark([X-a,Z+s*b],[X+a,Z+s*b],.097,yellow,.069);
    mark([X+s*a,Z-b],[X+s*a,Z+b],.097,yellow,.069);
    for(let j=-5.13;j<6;j+=2.58){
      const l=Math.max(-a,j-b),h=Math.min(a,j+b);
      mark([X+l,Z+s*(l-j)],[X+h,Z+s*(h-j)],.087,yellow,.071);
    }
  }
  solid(sheet,61.82,.081,-19.492,4.052,.843,1,0xffffff,signs.material,signs.clear,flat);
  finish('Electrical Engineering · paving, parking and delivery lane',223);

  // Parapet in front of the ground-floor windows. The exposed opening
  // at the west end follows the passage under the glazed link.
  const railZ=4.14,end=64.91,step=end/22;
  for(let j=0;j<22;j++){
    const u=(j+.5)*step;
    for(const s of [-1,1]){
      const x=u+s*(step/2-.174);
      box(x,.465,railZ,.218,.817,.254,0x635e57);
      rod(x,.823,railZ,x,1.16,railZ,.022,iron);
    }
    box(u,.692,railZ,step-.136,.369,.259,j%3?0x645f59:0x595550);
    box(u,.869,railZ,step-.126,.054,.272,0x847d73);
  }
  box(end/2,1.15,railZ,end,.056,.056,iron);
  box(end/2,.107,railZ,end,.156,.235,0x595a55);
  obstacle(end/2,railZ,end,.27,1.17);
  for(const x of [.08,64.83]){
    box(x,.683,2.09,.222,.364,4.05,0x625e58);
    box(x,1.15,2.09,.052,.052,4.05,iron);
    for(const z of [.24,2.12]){
      box(x,.454,z,.207,.826,.226,0x605952);
      rod(x,.8,z,x,1.15,z,.025,iron);
    }
    obstacle(x,2.09,.25,4.05,1.17);
  }
  // Telecommunications monopole, metering boxes and concrete bases.
  const mastX=34.56;
  post(mastX,5.99,5.23,.183,11.91,0xd3d3cc);
  post(mastX,12.443,5.23,.233,2.45,0xe0e0da);
  for(const y of [.21,1.21,8.7,11.24,13.65])post(mastX,y,5.23,y>11?.243:.197,.072,silver);
  obstacle(mastX,5.23,.414,.414,13.68);
  for(const [x,w,h] of [[32.82,1.34,1.07],[36.73,.91,1.68],[38.61,2.43,1.48],[41.1,.91,1.29]]){
    const d=.805,n=Math.round(w/.86);
    box(x,.076,5.294,w+.39,.152,d+.37,0xbcb7ab);
    box(x,h/2+.108,5.29,w,h,d,0xc9caca);
    box(x,h+.107,5.29,w+.05,.069,d+.04,0xe0dfd5);
    for(let i=0;i<n;i++){
      const u=x+w*((i+.5)/n-.5);
      box(u,h/2+.124,5.71,w/n-.046,h-.14,.036,0xddded9);
      box(u+w/n*.36,.67,5.747,.04,.128,.043,0x737875);
      for(let j=0;j<5;j++)box(u,h-.1-.028*j,5.734,w/n*.62,.012,.013,steel);
    }
    obstacle(x,5.29,w+.025,d,h+.153);contact(x,.066,5.65,w+.23,.29);
  }

  function fence(x,z,X,Z,h,colour,closed=false){
    const w=Math.hypot(X-x,Z-z),n=Math.ceil(w/2.33);
    local(x,z,Math.atan2(z-Z,X-x),()=>{
      for(let j=0;j<=n;j++){
        box(w*j/n,h/2,0,.106,h+.219,.115,colour);
        box(w*j/n,.163,0,.221,.264,.221,0x605e5c);
      }
      for(const y of [.239,h-.16])box(w/2,y,0,w,.056,.083,colour);
      if(closed){
        box(w/2,h/2+.045,0,w,h,.104,colour);
        for(let j=.16;j<w;j+=.298)box(j,h/2+.039,.064,.037,h-.032,.052,0x213c74);
      }else{
        for(let j=.05;j<w;j+=.139)box(j,h/2+.043,0,.025,h,.027,colour);
      }
      obstacle(w/2,0,w,.139,h+.1);
    });
  }
  const [a,b,c,d]=compound;
  const [x1,x2,z]=posters;
  fence(x1,z,x2,z,2.37,navy,true);
  for(const [j,uv] of signs.prints.entries()){
    const x=x1+2.529+j*1.712;
    box(x,1.355,z+.111,1.576,2.066,.084,0x15191e);
    solid(sheet,x,1.355,z+.162,1.489,1.99,1,0xffffff,signs.material,uv);
  }
  for(const y of [.52,1.04])box((x1+x2)/2,y,z+.433,x2-x1,.049,.042,iron);
  for(let j=0;j<8;j++)post(x1+j*(x2-x1)/7,.557,z+.433,.034,1.073,iron);
  obstacle((x1+x2)/2,z+.433,x2-x1,.08,1.09);
  fence(x2,z,82.81,4.92,1.054,iron);
  fence(x2,z,x2,-5.95,1.89,navy);
  fence(a,z,a,b,2.29,navy);
  fence(c,b,c,d,2.12,iron);
  fence(c,b,a,b,2.39,navy,true);
  fence(a,d,c,d,2.03,iron);
  for(const [x,v,len] of [[66.01,2.99,11.73],[66.19,-4.19,9.25],[76.66,-1.65,1.54]]){
    for(let j=0;j<len;j+=.62){
      const h=.54+r()*.64;
      box(x+j,h/2+.114,v,.854,h,.93,0x728542,shrub);
    }
    obstacle(x+len/2-.21,v,len,.953,.96);
  }
  for(const [x,v] of [[79.72,-19.68],[80.02,-34.38],[61.39,-9.83],[65.7,-39.36]]){
    post(x,1.02,v,.081,2.04,iron);
    for(const y of [1.67,1.906])post(x,y,v,.087,.138,0xdcc68a);
    obstacle(x,v,.165,.165,2.04);
  }
  works(m,materials,patch,tar,fence);
  finish('Electrical Engineering · Brownlow Hill posters and fenced compound',204);
}

// Keep the temporary equipment light. The compound outline and the two
// fixed banks of fans are more legible from above than individual tools.
function works(m,{timber},patch,tar,fence){
  const {box,post,rod,local,obstacle}=m;
  const [x,z,X,Z]=plant,rand=rng(1985);
  fence(x,Z,X,Z,2.42,navy);
  fence(X,Z,X,z,2.42,navy);
  fence(x,z,X,z,2.42,navy);
  patch(x,z,X,Z,tar,.067,0xadaeae);
  for(const [cx,cz,cols,rows] of [[62.32,-4.83,2,3],[61.95,-.516,3,1]]){
    const w=cols*1.38,d=rows*1.38;
    box(cx,.241,cz,w+.35,.31,d+.36,concrete);
    box(cx,1.142,cz,w,1.54,d,0x545d63);
    for(const s of [-1,1]){
      for(let j=0;j<12;j++)box(cx+s*w*.5,.501+.116*j,cz,.11,.059,d,s>0?steel:0x4b5860);
      for(let j=0;j<=cols;j++)box(cx+(j/cols-.5)*w,1.12,cz+s*d*.5,.076,1.559,.1,silver);
    }
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const u=cx+1.38*(i-(cols-1)/2),v=cz+1.38*(j-(rows-1)/2);
      box(u,1.936,v,1.34,.126,1.34,silver);
      post(u,2.051,v,.556,.129,iron);
      for(let k=-4;k<=4;k++)box(u,2.127,v+.11*k,Math.sqrt(1.158-.046*k*k),.033,.034,steel);
    }
  }
  for(const v of [-6.32,-5.17,-4.02]){
    rod(x,1.26,v,60.76,1.26,v,.141,silver);
    rod(59.59,1.26,v,59.59,2.71,v,.126,silver);
    rod(x,2.71,v,59.59,2.71,v,.126,silver);
  }
  // Distribution board and overhead duct across the back of the pen.
  box(60.61,1.18,-9.32,2.61,2.35,1.26,steel);
  box(61.81,3.39,-8.68,6.78,.542,.729,0xa2aaa8);
  for(const u of [59.3,64.19])box(u,1.66,-8.68,.146,3.32,.176,iron);
  obstacle((x+X)/2,(z+Z)/2,X-x,Z-z,2.39);

  const [a,b,c,d]=compound;
  patch(a,b,c,d,tar,.064,0xffd9a6);
  for(const u of [68.78,71.54])patch(u,b+1,u+.43,d-2.26,tar,.076,0xe6c095);
  for(let j=0;j<42;j++){
    const u=a+.9+rand()*9.2,v=b+1.62+rand()*28.76;
    box(u,.077,v,.26+rand()*.96,.009,.18+rand()*.548,j%2?0xb49578:0xd1b696);
  }
  // Steel stores and a narrow cabin between the wire fence and IT.
  function store(cx,cz,w,depth,h,colour){
    box(cx,h*.5+.08,cz,w,h,depth,colour);
    for(let j=.14;j<w;j+=.237)box(cx-w/2+j,h/2+.036,cz+depth/2,.056,h,.074,colour);
    for(const s of [-1,1]){
      box(cx+w*s/2,h/2+.075,cz,.083,h+.11,depth+.08,steel);
      box(cx+w*.395*s,h*.49,cz+depth/2+.086,.052,h*.91,.053,silver);
    }
    box(cx,h+.078,cz,w+.11,.121,depth+.14,colour);
    for(let j=.16;j<w;j+=.274)box(cx-w/2+j,h+.152,cz,.089,.048,depth,colour);
    obstacle(cx,cz,w,depth,h+.13);
  }
  store(73.84,-7.41,5.47,2.45,2.461,0xb89462);
  store(78.67,-30.04,2.42,6.21,2.44,0xd4cbbb);
  for(const v of [-31.82,-30.15,-28.48]){
    box(79.932,1.386,v,.149,1.123,1.448,0x444340);
    box(80.017,1.386,v,.057,.965,1.273,0x667a87);
    box(80.064,1.386,v,.051,.968,.057,0xdad6cc);
  }
  // Bundled lengths, sheeted pallets, skips and stacked timber.
  for(const [u,v,col] of [[74.84,-20.03,0x245249],[74.97,-28.96,0x49535b],[66.71,-34.91,0x99402a]]){
    box(u,.346,v,1.79,.56,3.56,col);
    for(const s of [-1,1]){
      box(u+s*.878,.871,v,.081,.849,3.68,col);
      box(u,.871,v+s*1.77,1.823,.841,.098,col);
    }
    for(let j=0;j<18;j++)local(u+rand()-.48,v+rand()*2.4-1.2,rand()*.49,()=>{
      box(0,.77+rand()*.24,0,.28+rand()*.29,.386,.559,j%3?0x917c64:concrete);
    });
  }
  for(const [u,v,k,col] of [[67,-9.44,2,0x2257ac],[75.47,-13.63,1,0x407751],[75.32,-24.07,2,0x436096],[67.35,-30.89,1,0x715c4f]]){
    for(let j=0;j<6;j++)box(u,.16,v+.29*(j-2.5),1.981,.226,.242,0xc0a27b,timber);
    box(u,.324+k*.32,v,1.838,k*.646,1.717,col);
    for(const s of [-1,1])box(u+s*.539,.337+k*.33,v,.076,k*.679,1.74,iron);
  }
  for(let j=0;j<9;j++)for(let k=0;k<3;k++)
    box(75.11+k*.248,.15+j*.115,-33.01,.225,.098,4.07,0xd3b183,timber);
  for(let j=0;j<6;j++)rod(66.29+.231*j,.177,-23.04,66.29+.231*j,.177,-16.32,.106,steel);
  obstacle((a+c)/2,(b+d)/2,c-a,d-b,1.38);
}
