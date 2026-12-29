import * as T from 'three';

const carbon=0x141a23,ivory=0xfff1ce,silver=0xd8e3ea,white=0xf6f9ff,yellow=0xffca18;

export const sportFleet=[
  {name:'rally hatch',sport:true,drift:true,colours:[0x184acb,0xd42a24,0xffa41b,0x0b9b79],length:1.94,height:1.514,
    speed:20.8,acceleration:7.9,turnRadius:3.78,radius:.339,spokes:8,
    belt:.904,tail:-1.794,rear:-1.49,front:.625,hip:.532,roof:white,
    leather:[0x192335,0x30518c,0xffce42],decorate:rally},
  {name:'classic GT',sport:true,colours:[0x005344,0x821934],length:2.21,height:1.379,
    speed:19.6,acceleration:6.65,turnRadius:4.42,radius:.335,spokes:14,
    belt:.821,tail:-1.665,rear:-.944,front:.397,hip:.461,roof:ivory,
    leather:[0x45271a,0xc77f47,ivory],decorate:classic},
  {name:'track car',sport:true,colours:[0xb6ed16,0x8a48e5],length:2.21,height:1.319,
    speed:24.5,acceleration:9.2,turnRadius:4.34,radius:.34,spokes:6,
    belt:.798,tail:-1.309,rear:-.584,front:.322,hip:.442,roof:carbon,
    leather:[0x141923,0x383e49,0xff563a],decorate:track},
  {name:'speedster',sport:true,open:true,colours:[0x22bebd,0xf46347],length:1.94,height:1.309,
    speed:21.2,acceleration:8.15,turnRadius:3.84,radius:.32,spokes:4,
    belt:.783,tail:-.488,front:.415,hip:.442,roof:silver,
    leather:[0x6d3425,0xf8d6a0,ivory],decorate:speedster}
];

// Lay a strip on the same break lines as its painted panel. The last
// point on the deck profile is the underside and isn't part of the livery.
function stripe(m,points,z,width,colour){
  const g=new T.BufferGeometry(),vertices=[],indices=[];
  for(const [x,y] of points){
    const i=vertices.length/3;
    vertices.push(x,y+.005,z-width/2,x,y+.005,z+width/2);
    if(i)indices.push(i-2,i-1,i,i,i-1,i+1);
  }
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setIndex(indices);
  g.computeVertexNormals();
  m.solid(g,0,0,0,1,1,1,colour);
}

// Round lamp bezels sit inside the animated light strips. A shallow
// housing extends back into the sloping bonnet behind the glass.
function lamps(m,L,far,side=1){
  const casing=new T.CylinderGeometry(1,1,1,far?8:16).rotateZ(Math.PI/2);
  const glass=new T.CircleGeometry(1,far?8:16).rotateY(side*Math.PI/2);
  const face=L+(side===1?.033:.04);
  return (y,z,width,height,rim,lens)=>{
    m.solid(casing,side*(face-.076),y,z,.152,height,width,rim);
    m.solid(glass,side*(face+.004),y,z,1,height*.81,width*.81,lens);
  };
}

function rally(m,{length:L,axle,radius:r,rear,height,belt,top,tail},colour,far,{bonnet}){
  const {box,profile}=m,lamp=lamps(m,L,far);
  // Cantilevered roof spoiler, black over-fenders and mud flaps.
  m.piece(rear-.147,height-.04,0,.401,.048,1.578,carbon,-.071);
  box(-L-.009,belt-.139,0,.026,.125,1.705,carbon);
  if(!far){
    box(-L-.024,.755,0,.021,.038,.258,silver);
    box(-1.141,belt+.002,0,1.24,.019,1.497,carbon);
    m.rod(tail-.016,belt-.005,0,tail+.021,belt+.076,.327,.015,carbon);
    m.rod(tail+.021,belt+.076,.124,tail+.021,belt+.076,.571,.012,carbon);
  }
  const arch=[],segments=far?6:10;
  for(const [radius,reverse] of [[r+.032,false],[r+.099,true]]){
    for(let i=0;i<=segments;i++){
      const a=(reverse?segments-i:i)*Math.PI/segments;
      arch.push([radius*Math.cos(a),r+radius*Math.sin(a)]);
    }
  }
  for(const s of [-1,1]){
    box(rear-.058,height-.084,s*.627,.089,.12,.053,carbon);
    for(const x of [-axle,axle]){
      profile(arch.map(([u,y])=>[x+u,y]),s*.914-.031,.062,carbon);
      if(!far)box(x-r-.067,.207,s*.817,.026,.235,.228,0xd31a25);
    }
    lamp(.627,s*.102,.097,.097,carbon,ivory);
    lamp(.627,s*.306,.097,.097,carbon,yellow);
    stripe(m,bonnet,s*.287,.142,white);
    profile([[-.886,.249],[.863,.249],[.823,.331],[-.405,.433],[-.786,.731],
      [-.982,.731],[-.886,.527]],s*.896-.006,.012,white);
    // Mirror the shape on the nearside so the seven reads from the street.
    const disc=new T.CircleGeometry(.181,far?10:20);
    if(s<0)disc.rotateY(Math.PI);
    m.solid(disc,.208,.54,s*.908,1,1,1,white);
    box(.208,.633,s*.912,.17,.043,.005,carbon);
    m.piece(.216,.522,s*.912,.049,.22,.005,carbon,-s*.43);
    if(far)continue;
    m.rod(-1.513,belt,s*.687,-.853,top,-s*.644,.026,white);
    box(.8,1.019,s*.977,.14,.038,.157,yellow);
    box(0,.2,s*.91,1.774,.031,.022,yellow);
    for(let j=0;j<3;j++)m.piece(-.758+j*.108,.359,s*.906,.051,.168,.006,colour,-.393);
  }
}

function classic(m,{length:L,axle,radius:r,belt,tail,cowl,top,rear,leather},colour,far){
  const {box,profile}=m,lamp=lamps(m,L,far),ruby=lamps(m,L,far,-1);
  // Long raised power bulge, quad lamps, polished grille and bumpers.
  profile([[1.287,belt-.019],[2.107,.648],[1.702,.839],[1.366,.874]],-.219,.438,colour);
  box(L+.013,.565,0,.044,.118,.807,silver);
  box(L+.033,.566,0,.014,.09,.765,carbon);
  if(!far)box(-1.058,belt+.002,0,1.109,.018,1.491,leather[0]);
  for(const s of [-1,1]){
    for(const z of [.536,.744])lamp(.56,s*z,.101,.101,silver,ivory);
    for(const z of [.511,.736])ruby(belt-.139,s*z,.095,.084,silver,0xc4192c);
    box(s*(L+.015),.37,0,.059,.063,1.751,silver);
    box((tail+cowl)/2,belt+.005,s*.818,cowl-tail,.026,.02,silver);
    box(.007,.259,s*.901,2.328,.029,.022,silver);
    m.rod(tail,belt+.01,.841*s,rear,top,.732*s,.013,silver);
    if(far)continue;
    const whitewall=new T.RingGeometry(.262,.291,24);
    if(s<0)whitewall.rotateY(Math.PI);
    for(const x of [-axle,axle])m.solid(whitewall,x,r,s*.914,1,1,1,ivory);
    for(const end of [-1,1]){
      box(end*(L-.073),.37,.886*s,.198,.054,.029,silver);
      box(end*(L+.028),.368,s*.381,.048,.134,.047,carbon);
    }
    for(let j=0;j<3;j++)m.piece(.995+j*.08,.581,s*.897,.037,.141,.019,carbon,-.266);
    box(.16,belt-.102,s*.906,.155,.019,.013,silver);
  }
  if(!far)for(let j=-6;j<=6;j++)box(L+.042,.568,j*.058,.008,.085,.011,silver);
}

function track(m,{length:L,tail,belt},colour,far,{bonnet,deck}){
  const {box,profile}=m;
  const boot=[deck[0],deck[1],[tail,belt]];
  for(const panel of [bonnet,boot]){
    stripe(m,panel,-.099,.323,carbon);
    stripe(m,panel,.131,.051,white);
  }
  // A full-width foil with swept struts, endplates and a colour-keyed lip.
  m.piece(-2.024,1.124,0,.291,.045,1.866,carbon,-.103);
  m.piece(-2.152,1.149,0,.045,.039,1.853,colour,-.103);
  box(L-.035,.154,0,.171,.03,1.817,carbon);
  box(-L-.012,belt-.139,0,.024,.026,.877,0xc01a24);
  if(!far){
    box(-.884,belt+.001,0,.74,.016,1.488,carbon);
    for(let i=0;i<5;i++)m.piece(-.641-i*.124,belt+.022,0,.078,.029,.91,0x313a44,.116);
  }
  for(const s of [-1,1]){
    profile([[-1.94,.785],[-1.793,.785],[-2.003,1.121],[-2.067,1.121]],s*.486-.024,.048,carbon);
    profile([[-2.199,1.044],[-1.937,1.002],[-1.846,1.104],[-1.879,1.173],
      [-2.199,1.218]],s*.936-.012,.024,carbon);
    profile([[-1.147,.209],[-1.08,.72],[-.302,.597],[.49,.209]],s*.897-.009,.018,carbon);
    box(0,.172,s*.913,2.357,.074,.104,carbon);
    box(-L-.011,.455,s*.584,.036,.196,.463,carbon);
    profile([[1.999,.166],[2.2,.164],[2.193,.278],[2.077,.397]],s*.903-.021,.042,carbon);
    if(far)continue;
    m.piece(-2.047,1.139,s*.951,.19,.024,.012,colour,-.113);
    profile([[-1.062,.357],[-1.014,.628],[-.484,.573]],s*.908-.006,.012,0x323b49);
    box(-.012,.171,s*.965,2.27,.018,.01,colour);
    for(let j=0;j<3;j++){
      m.piece(.981+j*.083,.538,s*.897,.035,.203,.016,carbon,-.36);
      m.piece(-L+.053,.218,s*(.099+j*.153),.183,.136,.019,carbon,-.155);
      box(-L-.032,.405+j*.051,s*.584,.014,.015,.384,0x313a44);
    }
  }
}

function speedster(m,{length:L,belt,driver},colour,far,{bonnet}){
  const {box,profile}=m,lamp=lamps(m,L,far),ruby=lamps(m,L,far,-1);
  // Two tapered headrest fairings run into the boot just aft of the
  // chrome roll hoops. The lathe's axis points along the car.
  const contour=[[.005,-1.729],[.139,-1.257],[.243,-.789],[.25,-.644],[.186,-.535],[0,-.505]];
  const fairing=new T.LatheGeometry(contour.map(p=>new T.Vector2(...p)),far?6:14,Math.PI,Math.PI)
    .rotateZ(-Math.PI/2);
  for(const s of [-1,1]){
    m.solid(fairing,0,belt-.003,s*driver,1,1.28,1,colour);
    stripe(m,bonnet,s*driver,.17,ivory);
    lamp(.561,s*.638,.202,.11,silver,ivory);
    ruby(belt-.139,s*.627,.207,.071,silver,0xb41520);
    profile([[-.855,.559],[-.733,.642],[.733,.626],[.931,.577],[.79,.41],
      [.584,.371]],s*.896-.006,.012,ivory);
    if(far)continue;
    box(.754,.544,s*.907,.18,.061,.015,carbon);
    box(.708,.549,s*.918,.275,.018,.013,silver);
    m.rod(-.876,.214,s*.921,.89,.214,s*.921,.037,silver);
    box(-L-.02,.621,s*.348,.022,.027,.131,silver);
    box(-L-.018,.372,s*.581,.046,.051,.544,silver);
  }
  box(L+.012,.329,0,.047,.116,.837,silver);
  box(L+.035,.329,0,.01,.086,.796,carbon);
  if(!far){
    m.post(-1.308,belt+.013,0,.085,.04,silver);
    box(-1.308,belt+.036,0,.098,.015,.026,carbon);
  }
}
