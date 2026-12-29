import {exterior} from './landmarks/exterior.js';
import {clearGlass} from './landmarks/glazing.js';
import {grip,tilt,steeringAngle} from './driver.js';

const navy=0x123561,ice=0xf2f5eb,aqua=0x32bec9,cream=0xefdfb9,amber=0xffae20,
  tyre=0x141a21,steel=0x3d4b54,alloy=0xb9c5cb,red=0xb62127;

export const campusCart={name:'campus cart',colours:[navy,0x127973],length:1.45,width:.67,height:1.82,
  axle:.965,radius:.212,speed:8.6,turnRadius:2.26,acceleration:4,electric:true};

// The cab sits behind the front wheel wells. The driver's hand targets
// are relative to the seat, all other measurements use the chassis centre.
const cabin={x:-.235,driver:.26,hip:.778,top:1.72,wheelX:.484,wheelY:1.167};

function chassis(m,colour){
  const {box,rod,profile}=m,{axle,radius}=campusCart;
  box(0,.207,0,2.692,.116,.536,tyre);
  box(-.909,.372,0,.821,.276,.623,steel);
  box(.983,.367,0,.53,.253,.485,steel);
  for(const x of [-axle,axle])rod(x,radius,-.488,x,radius,.488,.049,steel);
  box(.075,.244,0,1.302,.068,1.114,steel);
  box(.395,.28,0,.625,.018,1.025,tyre);
  for(const z of [.155,.365])m.piece(.591,.306,z,.186,.029,.105,steel,-.27);
  // Projecting nose above the tyres, with a wraparound bumper.
  profile([[.512,.797],[.566,.935],[.782,.935],[1.26,.771],[1.381,.654],
    [1.381,.483],[.72,.483],[.68,.66]],-.559,1.118,colour);
  box(1.304,.408,0,.154,.188,1.101,colour);
  box(1.36,.335,0,.152,.109,1.183,tyre);
  box(1.39,.56,0,.041,.157,1.026,tyre);
  box(1.412,.561,0,.009,.032,.456,aqua);
  // A block U set flush against the sloping bonnet.
  const slope=Math.atan2(-.164,.478);
  function mark(x,z,w,d){
    m.piece(x,.938+(x-.782)*Math.tan(slope),z,w,.01,d,ice,slope);
  }
  for(const s of [-1,1])mark(1.012,s*.088,.208,.044);
  mark(1.089,0,.046,.132);
  box(-1.352,.329,0,.148,.111,1.164,tyre);
  box(-1.316,.42,0,.18,.132,1.078,steel);
  for(const s of [-1,1]){
    box(1.412,.56,s*.356,.025,.097,.204,ice);
    box(1.412,.56,s*.485,.025,.097,.033,amber);
    box(-1.404,.44,s*.417,.051,.109,.215,tyre);
    box(-1.422,.44,s*.417,.028,.072,.165,red);
    box(.074,.202,s*.562,1.25,.059,.107,tyre);
    box(.074,.216,s*.615,1.155,.021,.01,alloy);
    for(const x of [-axle,axle]){
      const arch=[];
      for(const [r,reverse] of [[radius+.025,false],[radius+.082,true]]){
        for(let i=0;i<=10;i++){
          const a=(reverse?10-i:i)*Math.PI/10;
          arch.push([x+r*Math.cos(a),radius+r*Math.sin(a)]);
        }
      }
      profile(arch,s*.486-.117,.234,tyre);
    }
    profile([[.691,.482],[1.374,.482],[1.374,.638],[1.266,.744],[.728,.792]],s*.56-.009,.018,colour);
    m.piece(1.025,.655,s*.571,.602,.035,.013,ice,-.135);
    m.piece(1.025,.626,s*.571,.602,.014,.013,aqua,-.135);
  }
}

function cab(T,m,colour){
  const {box,rod,slab,profile}=m;
  // Vinyl bench and a battery box carrying the electric fleet marking.
  box(-.218,.438,0,.605,.332,1.035,colour);
  profile([[-.505,.608],[.062,.608],[.086,.688],[.024,.721],[-.505,.721]],-.534,1.068,cream);
  profile([[-.491,.76],[-.35,.76],[-.409,1.117],[-.443,1.148],[-.543,1.126]],-.514,1.028,cream);
  box(-.539,.942,0,.048,.361,.994,steel);
  for(const s of [-1,1]){
    const z=s*.555;
    rod(-.451,.664,s*.332,-.548,1.087,s*.332,.022,steel);
    rod(-.524,.67,z,-.452,.854,z,.022,steel);
    rod(-.452,.854,z,-.082,.854,z,.025,tyre);
    rod(-.082,.854,z,.041,.596,s*.505,.022,steel);
    box(-.227,.45,s*.521,.229,.117,.019,ice);
    box(-.1,.45,s*.521,.035,.05,.017,ice);
    for(let i=0;i<3;i++)box(-.296+i*.071,.45,s*.533,.054,.085,.011,0x18a572);
    rod(-.566,.529,s*.538,-.553,1.739,s*.538,.028,tyre);
    rod(.715,.913,s*.526,.512,1.742,s*.526,.025,tyre);
    box(.703,.974,s*.597,.086,.124,.134,tyre);
    box(.658,.975,s*.597,.01,.094,.112,alloy);
  }
  // Folding windscreen between the two inside faces of the uprights.
  const screen=new T.PlaneGeometry(1.052,Math.hypot(.203,.829))
    .rotateY(Math.PI/2).rotateZ(Math.atan2(.203,.829));
  m.solid(screen,.6135,1.3275,0,1,1,1,0xd3e7f0,clearGlass(T,.19));
  box(.648,1.188,0,.028,.026,1.072,steel);
  const brim=[[-.743,-.54],[-.65,-.647],[.669,-.647],[.799,-.538],
    [.799,.538],[.669,.647],[-.65,.647],[-.743,.54]];
  slab(brim,1.744,.029,tyre);
  slab(brim,1.79,.046,ice);
  for(const z of [-.382,0,.382])box(.021,1.797,z,1.196,.029,.051,ice);
  box(.592,.823,0,.122,.142,1.048,tyre);
  box(.508,.854,-.264,.084,.122,.385,steel);
  box(.462,.854,-.264,.013,.082,.342,tyre);
  box(.578,.963,.26,.19,.139,.32,steel);
  box(.478,.98,.26,.023,.071,.262,tyre);
  for(let j=0;j<4;j++)box(.464,.983,.189+j*.042,.011,.027,.03,0x34dfab);
  rod(.658,1.032,.26,cabin.x+cabin.wheelX,cabin.wheelY,cabin.driver,.033,tyre);
}

function utilityBed(T,m,colour){
  const {box,rod,post,solid}=m;
  box(-1.002,.53,0,.819,.059,1.155,steel);
  box(-.624,.677,0,.052,.26,1.124,colour);
  box(-1.386,.677,0,.051,.26,1.124,colour);
  box(-1.392,.813,0,.056,.032,1.162,alloy);
  box(-1.418,.699,0,.027,.061,.154,tyre);
  for(const s of [-1,1]){
    box(-1.004,.676,s*.547,.735,.258,.056,colour);
    box(-1.004,.683,s*.579,.717,.048,.014,ice);
    box(-1.004,.644,s*.579,.717,.017,.014,aqua);
    box(-1.004,.813,s*.549,.761,.036,.083,alloy);
    box(-1.42,.565,s*.369,.037,.034,.121,alloy);
    m.local(-1.418,0,Math.PI/2,()=>{
      for(let i=0;i<3;i++)m.piece(s*(.153+i*.135),.683,0,.077,.177,.023,amber,-s*.515);
    });
  }
  // Stacked cones, a watering can and two long tools clipped to the rack.
  const orange=0xf26722,green=0x168157,wood=0xc78b4a;
  for(const y of [.581,.62])box(-1.124,y,.262,.348,.04,.348,orange);
  solid(new T.CylinderGeometry(.028,.14,.403,12),-1.124,.84,.262,1,1,1,orange);
  solid(new T.CylinderGeometry(.067,.093,.093,12),-1.124,.86,.262,1,1,1,ice);
  post(-1.072,.705,-.248,.159,.296,green);
  rod(-1.16,.695,-.248,-1.32,.959,-.248,.039,green);
  rod(-1.315,.954,-.248,-1.343,1.003,-.248,.067,steel);
  for(const x of [-1.187,-.957])rod(x,.833,-.248,x,.968,-.248,.019,green);
  rod(-1.187,.968,-.248,-.957,.968,-.248,.019,green);
  for(const s of [-1,1]){
    const z=s*.235;
    rod(-.735,.563,z,-.793,1.32,z,.018,wood);
    box(-.699,.829,z,.144,.055,.065,steel);
  }
  box(-.793,1.329,.235,.059,.045,.39,steel);
  for(let i=-3;i<=3;i++)rod(-.793,1.329,.235+i*.056,-.886,1.262,.235+i*.056,.009,steel);
  box(-.752,.704,-.235,.061,.227,.198,alloy);
  for(const s of [-1,1])rod(-.793,1.303,-.235,-.793,1.406,-.235+s*.071,.016,orange);
  rod(-.793,1.406,-.306,-.793,1.406,-.164,.02,tyre);
}

export function buildCampusCart(T,paint,colour=navy){
  const m=exterior(T,null,{paint}),{root,solid,box,finish}=m;
  const {axle,radius}=campusCart;
  chassis(m,colour);
  cab(T,m,colour);
  utilityBed(T,m,colour);
  finish('Campus cart');

  const disc=new T.CylinderGeometry(1,1,1,20).rotateX(Math.PI/2);
  const wheels=[];
  for(const s of [-1,1]){
    solid(disc,0,0,0,radius,radius,.16,tyre);
    solid(disc,0,0,s*.08,.128,.128,.019,alloy);
    solid(disc,0,0,s*.09,.09,.09,.016,steel);
    for(let j=0;j<3;j++)m.piece(0,0,s*.102,.205,.022,.015,alloy,j*Math.PI/3);
    solid(disc,0,0,s*.111,.038,.038,.015,tyre);
    finish('Rear wheel');
    const rear=root.children.at(-1),front=rear.clone();
    front.name='Front wheel';
    rear.position.set(-axle,radius,s*.481);
    front.position.set(axle,radius,s*.481);
    root.add(front);
    wheels.push({s,front,rear});
  }
  solid(new T.TorusGeometry(grip,.016,6,24).rotateY(Math.PI/2),0,0,0,1,1,1,tyre);
  box(0,0,0,.04,.035,grip*2,tyre);
  box(0,-.08,0,.032,.158,.028,steel);
  box(-.012,0,0,.058,.078,.108,steel);
  finish('Steering wheel');
  const wheel=root.children.at(-1);
  wheel.position.set(cabin.x+cabin.wheelX,cabin.wheelY,cabin.driver);
  root.userData.cabin=cabin;
  root.userData.animate=({roll=0,steer=0})=>{
    wheel.rotation.set(-steeringAngle(steer),0,-tilt,'ZXY');
    for(const {s,front,rear} of wheels){
      rear.rotation.z=front.rotation.z=-roll;
      front.rotation.y=steer*(.432-s*steer*.045);
    }
  };
  const heads=new T.MeshBasicMaterial({color:0xfff4d2}),brakes=new T.MeshBasicMaterial();
  for(const s of [-1,1]){
    box(1.425,.56,s*.356,.017,.092,.197,ice,heads);
    box(-1.433,.44,s*.417,.015,.067,.157,red,brakes);
  }
  finish('Cart lights');
  root.userData.setLights=(on,{braking,speed=0}={})=>{
    heads.visible=on;
    brakes.visible=on||braking||speed<-.02;
    brakes.color.setHex(braking?0xff251c:speed<-.02?0xfff7dd:0xc91b13);
  };
  root.userData.animate({});
  root.userData.setLights(false);
  return root;
}
