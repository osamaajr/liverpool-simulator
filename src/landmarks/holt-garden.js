import {rng} from '../geom.js';

// Local metres along the Johnston frontage. The arch is the fixed reference
// for both the diagonal steel plate and the opening between the two beds.
const gate=16.66,pi=Math.PI;
export function holtGarden(T,model,materials,turf){
  const {local,arc,box,solid,obstacle,contact}=model;
  const mound=new T.IcosahedronGeometry(1,0);
  const r=rng(1977),radius=39,apex=6.46,start=2.75,end=12.86;
  local(gate,2.61,.49,()=>redBetween(T,model));

  // Measured along the arc, positive towards the Ashton passage. Align the
  // benches and their interaction points with the tangent at each seat.
  function along(d,draw){
    const a=d/radius;
    local(gate+radius*Math.sin(a),apex+radius*(1-Math.cos(a)),-a,draw);
  }
  // Shade the centre crease and the sheltered leaf bases without adding
  // a separate mesh per blade. The same ramp picks out the flower edges.
  const ramp=new T.DataTexture(new Uint8Array([
    111,118,99,255, 144,146,126,255, 100,105,85,255,
    193,197,179,255, 252,251,219,255, 138,151,132,255,
    245,248,238,255, 255,255,246,255, 200,207,192,255
  ]),3,3);
  ramp.magFilter=ramp.minFilter=T.LinearFilter;
  ramp.needsUpdate=true;
  const leaves=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,map:ramp});
  leaves.userData.uv=true;
  const grass=turf.clone();
  grass.color.set(0xb6c292);
  const half=(end-start)/2,mid=(start+end)/2;
  for(const side of [-1,1]){
    along(side*mid,()=>{
      const angle=(half-.09)/radius;
      local(0,radius,pi,()=>{
        arc(0,0,radius+.69,half/radius,.012,.135,1.38,0xd4cabb);
        arc(0,0,radius+.586,angle,.134,.146,1.172,0x6b8635);
        arc(0,0,radius+.562,2.36/radius,.145,.158,1.124,0x503628);
      });
      // Project the lawn texture across the small wings of turf at either end.
      for(const s of [-1,1]){
        const strip=new T.RingGeometry(radius-.58,radius+.58,12,1,
          pi/2+(s<0?-angle:2.36/radius),angle-2.36/radius).rotateX(-pi/2);
        solid(strip,0,.15,radius,1,1,1,0xffffff,grass,[0,0,2*radius,2*radius]);
      }
    });
    for(let i=0;i<10;i++){
      const d=start+(i+.5)*(end-start)/10;
      along(side*d,()=>{
        obstacle(0,0,(end-start)/10,1.38,Math.abs(d-mid)<2.4?.37:.15);
        contact(0,.025,.675,.999,.157);
      });
    }
    // Both beds have a low ribbon of bedding plants and a pair of crowns.
    for(let i=-6;i<=6;i++)along(side*mid+i*.337,()=>{
      bedding(T,model,materials.shrub,leaves,mound,r);
    });
    for(const s of [-1,1])along(side*mid+s*1.87,()=>{
      cordyline(T,model,leaves,r,(side<0?1.13:1.44)+r()*.19);
    });
    along(side*mid-.99,()=>bench(model));
  }
  along(mid+1.22,()=>bench(model));

  // Two small timber growing boxes flank the Johnston planting.
  for(const d of [-11.34,-4.15])along(d,()=>{
    box(0,.28,0,1.15,.27,.95,0xfff2d6,materials.timber);
    box(0,.42,0,1.06,.024,.87,0x554036);
    for(const x of [-.519,.519])for(const z of [-.431,.431])
      box(x,.29,z,.104,.31,.106,0xd8b98b);
    const sprays=ribbons(T,model,leaves);
    for(let j=0;j<23;j++){
      const x=.84*(r()-.5),z=.71*(r()-.5),h=.087+.14*r();
      solid(mound,x,.44,z,.145,h,.127,0xb3b985,materials.shrub);
      for(let k=0;k<9;k++){
        const a=2.4*k+r(),c=Math.cos(a),b=Math.sin(a),height=h*(.93+.74*r());
        sprays.strip([0x758844,0x869453,0x638453][k%3],4,(p,t)=>{
          const u=t*.16,v=.032*Math.sin(t*pi);
          for(const side of [-1,0,1])
            p.push(x+c*u-side*b*v,.469+height*(1-(1-t)**2)+(side?0:v*.55),z+b*u+side*c*v);
        });
      }
    }
    sprays.draw();
    obstacle(0,0,1.15,.95,.55);
    contact(0,.154,.47,1.15,.105);
  });
}

function bench({local,rod,box,contact,obstacle,sit}){
  local(0,1.045,0,()=>{
    const iron=0x726e60;
    for(const x of [-.755,.755]){
      rod(x,.026,.206,x,.434,-.025,.033,iron);
      rod(x,.415,.236,x,.415,-.237,.028,iron);
      rod(x,.415,-.237,x,.907,-.34,.029,iron);
      rod(x,.433,.151,x,.649,.18,.024,iron);
      rod(x,.649,.18,x,.653,-.269,.026,iron);
      box(x,.028,.206,.123,.028,.157,iron);
    }
    for(let i=0;i<5;i++)box(0,.462,.201-i*.103,1.81,.051,.092,i%2?0x9a5737:0xab6746);
    for(let i=0;i<4;i++)box(0,.573+i*.097,-.227-i*.02,1.81,.079,.05,i%2?0xaf7352:0x9e6040);
    contact(0,.026,-.254,1.77,.72);
    obstacle(0,.021,1.81,.48,.489);
    obstacle(0,-.276,1.81,.14,.916);
    sit(0,.489,.03,1.66);
  });
}

// A folded ribbon follows each leaf from the upright bud to the drooping
// older tips. Share one double-sided batch with the petals and border foliage.
function ribbons(T,model,material){
  const groups=new Map();
  function strip(col,steps,section){
    if(!groups.has(col))groups.set(col,{p:[],uv:[],indices:[]});
    const {p,uv,indices}=groups.get(col);
    for(let i=0;i<=steps;i++){
      const n=p.length/3;
      section(p,i/steps);
      uv.push(.17,i/steps,.5,i/steps,.83,i/steps);
      if(i)for(const j of [n,n+1])indices.push(j-3,j-2,j,j,j-2,j+1);
    }
  }
  function draw(){
    for(const [col,{p,uv,indices}] of groups){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      g.setIndex(indices);
      g.computeVertexNormals();
      model.solid(g,0,0,0,1,1,1,col,material);
    }
  }
  return {strip,draw};
}

function cordyline(T,model,material,r,h){
  const {strip,draw}=ribbons(T,model,material);
  const {rod,obstacle}=model;
  const lean=.26*(r()-.5),phase=r()*pi*2;
  rod(0,.15,0,lean,h,0,.067,0x71533a);
  for(let j=.39;j<h;j+=.073)
    rod(lean*j/h,j,0,lean*j/h,j+.019,0,.071,0x886344);
  obstacle(0,0,.23,.23,h+.2);
  const colours=[0xb2c66a,0x92a956,0x889849,0x819852,0x667944,0x546333,0x8c733b];
  for(let i=0;i<108;i++){
    const age=(i/108)**.81,a=i*2.4+phase+(r()-.5)*.37;
    const length=(.72+.41*r())*(.67+.39*Math.sin(age*2.2))*(1+.09*Math.cos(a-phase));
    const width=.022+r()*.021,twist=(r()-.5)*.59;
    const lift=1.42-1.64*age+.29*(r()-.5)+.085*Math.sin(a+phase);
    const bend=.41+age*1.8+r()*.51;
    const colour=colours[Math.floor(age*5+r()*1.76)];
    strip(colour,8,(p,t)=>{
      // Integrate a continuously turning tangent. The outermost leaves
      // curl back under the crown while the centre stays upright.
      const b=lift-t*bend,dir=a+t*twist,c=Math.cos(dir),s=Math.sin(dir);
      const reach=.028+length*(Math.sin(lift)-Math.sin(b))/bend;
      const y=h+.12-.21*age+length*(Math.cos(b)-Math.cos(lift))/bend;
      const w=width*(.48+.72*Math.sin(pi*t))*(1-.97*t*t);
      for(const k of [-1,0,1]){
        const fold=k===0?.47*w:0;
        p.push(lean+c*(reach-Math.sin(b)*fold)-k*s*w,y+fold*Math.cos(b),s*(reach-Math.sin(b)*fold)+k*c*w);
      }
    });
  }
  draw();
}

function bedding(T,model,shrub,material,mound,r){
  const {strip,draw}=ribbons(T,model,material);
  const colours=[0xfcf3e3,0xff9eb3,0xcf203d,0xee3944,0xb80d36];
  for(const s of [-1,0,1]){
    const edge=s!==0,z=.417*s,x=.096*(r()-.5);
    const y=edge?.213:.303;
    model.solid(mound,x,y,z,.257,edge?.115:.205,edge?.195:.32,edge?0xd4e1cf:0x95b173,shrub);
    // Silver foliage along the kerb, broader green leaves under the flowers.
    for(let j=0;j<14;j++){
      const a=j*2.4+r()*.31,c=Math.cos(a),b=Math.sin(a);
      const length=.105+.12*r(),rise=.075+.096*r(),w=.029+.026*r();
      const tint=edge?(j%2?0xa4b5a2:0xc3ceba):(j%2?0x527833:0x779341);
      strip(tint,3,(p,t)=>{
        const u=t*length,v=w*Math.sin(t*pi);
        for(const k of [-1,0,1])
          p.push(x+u*c-k*b*v,y+rise*t+.046*Math.sin(t*pi)+(k?0:.014),z+u*b+k*c*v);
      });
    }
  }
  const main=colours[Math.floor(r()*colours.length)];
  for(let j=0;j<10;j++){
    const x=.32*(r()-.5),z=.567*(r()-.5),y=.491-.62*z*z+.114*r();
    const col=j%4?main:colours[Math.floor(r()*colours.length)];
    const size=.045+.036*r(),tilt=r()*.91,dir=r()*2*pi;
    const c=Math.cos(dir),s=Math.sin(dir);
    // Small cupped corollas, tilted away from the centre of the clump.
    const stem=y-.318;
    strip(j%2?0x5c8738:0x6f9635,3,(p,t)=>{
      const w=.033*Math.sin(t*pi);
      for(const k of [-1,0,1])p.push(x+c*.099*t-s*k*w,y-.104+.058*t+(k?0:w*.43),z+s*.099*t+c*k*w);
    });
    model.solid(mound,x,y-stem/2,z,.009,stem/2,.009,0x51722f);
    model.solid(mound,x,y+.007,z,.018,.014,.018,0xffcc56);
    for(let k=0;k<5;k++){
      const a=k*2*pi/5+dir,ca=Math.cos(a),sa=Math.sin(a);
      strip(col,3,(p,t)=>{
        for(const side of [-1,0,1]){
          const w=side*.58*Math.sin(t*2.87),u=(ca*t-sa*w)*size,v=(sa*t+ca*w)*size;
          const lift=size*(t*.33+Math.abs(w)*.22);
          const d=u*Math.cos(tilt)-lift*Math.sin(tilt);
          p.push(x+c*d-s*v,y+lift*Math.cos(tilt)+u*Math.sin(tilt),z+s*d+c*v);
        }
      });
    }
  }
  draw();
}

// Red Between. Both halves stand on one square sheet. Keep the negative
// space through the right-hand cradle, and the slot and round cut-out below.
function redBetween(T,{solid,local,box,obstacle,contact}){
  const red=0xd30f1a;
  // The gate is in permanent shade. Paint a small studio reflection map
  // so the rolled sections catch a moving highlight as the camera orbits.
  const size=64,pixels=new Uint8Array(size*size*4);
  for(let i=0;i<size*size;i++){
    const u=(i%size+.5)/size,v=(Math.floor(i/size)+.5)/size;
    const sky=.5+.5*Math.cos(8*u-5*v+1.34);
    const glow=Math.exp(-68*((u-.275)**2+(v-.78)**2));
    pixels.set([Math.min(255,130+96*sky+71*glow),5+16*sky+64*glow,16+14*sky+62*glow,255],i*4);
  }
  const matcap=new T.DataTexture(pixels,size,size);
  matcap.colorSpace=T.SRGBColorSpace;
  matcap.magFilter=matcap.minFilter=T.LinearFilter;
  matcap.needsUpdate=true;
  const enamel=new T.MeshMatcapMaterial({matcap,side:T.DoubleSide});
  const steel=g=>solid(g,0,0,0,1,1,1,0xffffff,enamel);
  const plate=new T.Shape();
  plate.moveTo(-1.54,-1.54);plate.lineTo(1.54,-1.54);plate.lineTo(1.54,1.54);plate.lineTo(-1.54,1.54);
  const opening=new T.Path();
  opening.absarc(.28,-.66,.205,0,pi*2,true);
  const slot=new T.Path();
  slot.moveTo(-1.24,.04);slot.lineTo(-1.24,.21);slot.lineTo(-.73,.21);slot.lineTo(-.73,.04);
  plate.holes.push(opening,slot);
  steel(new T.ExtrudeGeometry(plate,{depth:.025,bevelEnabled:false}).rotateX(-pi/2).translate(0,.024,0));
  contact(0,.02,1.53,3.08,.13);
  // Four square uprights recede along the diagonal from the near corner.
  local(0,0,-pi/4,()=>{
    box(0,.127,1.07,.033,.155,2.15,red);
    for(let i=0;i<4;i++){
      const h=1.08+i*.337;
      steel(new T.BoxGeometry(.063,h,.062).translate(0,h/2+.042,2.125-i*.518));
    }
  });
  // Flat returns and sloping folds on the left, visible from both approaches.
  function panel(...vertices){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3));
    g.setAttribute('uv',new T.BufferAttribute(new Float32Array(vertices.length*2),2));
    g.setIndex(vertices.length===3?[0,1,2]:[0,1,2,0,2,3]);g.computeVertexNormals();
    steel(g);
  }
  box(-1,.391,-.152,.52,.699,.038,red);
  box(-.46,.797,-.84,.04,1.51,.39,red);
  const peak=[-.21,1.994,.18],back=[-.28,1.994,-1.07],fold=[-1.37,.733,.41];
  // The main sheet changes curvature where it meets the rear fold.
  function section(t,rear){
    const a=rear?[-1.4,.733,-.84]:fold,b=rear?back:peak;
    return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-.14*Math.sin(t*pi),a[2]+(b[2]-a[2])*t];
  }
  for(let j=0;j<8;j++){
    const t=j/8,b=(j+1)/8;
    panel(section(t,false),section(t,true),section(b,true),section(b,false));
  }
  panel(back,[-1.38,1.994,-.86],[-1.4,.733,-.84],[-.28,.735,-1.07]);
  panel(peak,fold,[-.71,.733,.83]);
  panel(peak,[-.71,.733,.83],[-.32,.733,.65]);
  panel(peak,[-.32,.733,.65],back);
  panel(fold,[-1.37,.052,.41],[-1.36,.053,.34],[-1.37,.733,.34]);
  panel(fold,[-1.4,.733,-.84],[-1.23,.733,-.84],[-1.19,.733,.46]);
  panel([-1.38,1.994,-.86],[-1.4,.733,-.84],[-1.16,.733,-1.11],[-1.16,1.994,-1.11]);
  // Curved foot rail, crossed tubular stays and rolled steel troughs.
  const rail=t=>[1.51*Math.sin(t),.129,-.76+1.49*Math.cos(t)];
  local(-.194,.56,-.72,()=>box(0,.129,0,.52,.16,.032,red));
  for(let i=0;i<19;i++){
    const [x,y,z]=rail(i*.072),[X,,Z]=rail((i+1)*.072);
    local((x+X)/2,(z+Z)/2,(i+.5)*.072,()=>box(0,y,0,.117,.163,.028,red));
  }
  for(const [x,z,X,Z] of [[.22,.71,.68,.24],[.35,.62,.95,-.26],[1.03,.32,.93,.06],
    [1.38,-.199,.762,-.731],[1.48,-.456,1.093,-.563],[.14,-1.06,.726,.21],
    [-.29,-1.1,.62,-.377],[.535,-1.19,.061,-.34],[.07,-1.04,.375,-.76]]){
    const axis=new T.Vector3(X-x,2.032,Z-z);
    const tube=new T.CylinderGeometry(.038,.038,axis.length(),12);
    tube.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()));
    steel(tube.translate((x+X)/2,1.048,(z+Z)/2));
  }
  local(.85,-.183,-.48,()=>{
    for(let j=-1;j<=1;j++){
      const width=.835-.068*Math.abs(j);
      const curve=new T.CylinderGeometry(.93,.93,.387,18,1,true,-width,2*width);
      curve.rotateX(pi/2).translate(.078*j,1.708+.045*j*j,.374*j);
      steel(curve);
      for(const s of [-1,1]){
        const x=.078*j+s*.93*Math.sin(width),y=1.708+.045*j*j-.93*Math.cos(width);
        panel([x,y,.374*j-.19],[x,y,.374*j+.19],[x-s*.193,y+.189,.374*j]);
      }
    }
  });
  obstacle(0,0,3.08,3.08,.049);
  obstacle(-.712,-.065,1.42,1.96,1.99);
  obstacle(.74,-.27,1.39,1.83,2.065);
  local(0,0,-pi/4,()=>obstacle(0,1.28,.086,1.78,1.71));
}
