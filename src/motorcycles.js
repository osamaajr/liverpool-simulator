import {exterior} from './landmarks/exterior.js';
import {loft} from './avatar-geometry.js';

// +X points towards the front wheel. Length, width and axle are half
// extents. The saddle top, sole and palm contacts also drive the rider rig.
// Support is the left ankle's (x, |z|) position with a foot on the road.
export const motorcycles=[
  {name:'motorbike',length:1.04,width:.35,height:1.14,axle:.705,radius:.316,
    speed:23,turnRadius:3.32,acceleration:9.4,colours:[0x1657dc,0xea2739],
    forkX:.435,seat:[-.18,.835],peg:[-.10,.31,.225],grip:[.35,.97,.27],lean:.46,support:[-.062,.429]},
  {name:'moped',length:1,width:.35,height:1.21,axle:.635,radius:.248,
    speed:12.5,turnRadius:2.34,acceleration:4.6,colours:[0x53cabc,0xf17463],
    forkX:.39,seat:[-.205,.765],peg:[.16,.24,.12],grip:[.315,1.03,.265],lean:.12,support:[.074,.356]},
  {name:'scrambler',length:1.1,width:.4,height:1.19,axle:.727,radius:.352,
    speed:18.5,turnRadius:2.85,acceleration:7.3,colours:[0xff7422,0x98db2a],
    forkX:.46,seat:[-.17,.895],peg:[.005,.33,.215],grip:[.352,1.096,.313],lean:.26,support:[-.072,.38]}
];

const black=0x131922,tyre=0x20242b,iron=0x414957,steel=0x88969f,chrome=0xcdd8de,
  white=0xf6f5ed,cream=0xffedca,amber=0xff921e,red=0xd81926,gold=0xe6a03c;
const sides=[-1,1],pi=Math.PI;

// Loft sections along the wheelbase. Each row gives x, lower and upper
// edges and half width. A low exponent gives a squarer cross section.
function shell(m,colour,rows,exponent=.55,z=0){
  const g=loft(rows.map(([x,b,t,w])=>[x,w,(t-b)/2,(b+t)/2]),exponent,exponent>.65?12:8);
  g.rotateZ(-pi/2).rotateX(-pi/2);
  g.computeVertexNormals();
  m.solid(g,0,0,z,1,1,1,colour);
}

function wheel(T,m,{name,radius:r,axle},front,colour){
  const trail=name==='scrambler',step=name==='moped';
  const width=step?.054:trail?.062:front?.065:.09;
  const rim=r*(step?.61:trail?.735:.701),edge=trail?r-.014:r;
  // Revolve adjoining bands so the whitewalls and coloured rim lips meet
  // the tyre profile at their edges, including the wide rear sports tyre.
  function band(rows,c){
    const g=new T.LatheGeometry(rows.map(([x,y])=>new T.Vector2(x,y)),28);
    m.solid(g.rotateX(pi/2),0,0,0,1,1,1,c);
  }
  const half=width*.59,lip=rim-.02,shoulder=rim+(step?.056:.042);
  band([[lip,half],[lip,-half]],step?steel:black);
  band([[shoulder,-width],[edge-.012,-width*.69],[edge,0],[edge-.012,width*.69],[shoulder,width]],tyre);
  if(trail){
    // The outside corners of the tread blocks describe the rolling circle.
    const d=Math.sqrt(r*r-.03**2)-.012;
    for(let i=0;i<24;i++){
      const a=pi*i/12+Math.asin(.03/r);
      m.piece(d*Math.cos(a),d*Math.sin(a),0,.024,.06,.119,black,a);
    }
  }
  for(const s of sides){
    function side(rows,c){
      band(s>0?rows.reverse():rows.map(([x,y])=>[x,-y]),c);
    }
    side([[lip,half],[rim-.01,half]],name==='motorbike'?colour:chrome);
    side([[rim-.01,half],[rim,half],[rim+.019,width*.94]],step?iron:tyre);
    side([[rim+.019,width*.94],[shoulder,width]],step?cream:tyre);
    if(!step){
      const rotor=front?.139:.111;
      side([[rotor-.029,half+.01],[rotor,half+.01]],steel);
      for(let i=0;i<5;i++){
        const a=2*pi*i/5,d=rotor-.063;
        m.piece(d*Math.cos(a),d*Math.sin(a),s*(half+.006),.092,.014,.01,steel,a);
      }
    }
  }
  const count=step?6:trail?18:5;
  for(let i=0;i<count;i++){
    const a=2*pi*i/count,c=Math.cos(a),s=Math.sin(a);
    if(trail)m.rod(.035*c,.035*s,i%2?.024:-.024,
      (lip+.003)*Math.cos(a+.21),(lip+.003)*Math.sin(a+.21),0,.004,chrome);
    else if(step)m.piece(rim*.64*c,rim*.64*s,0,rim*.8,.03,.049,chrome,a);
    else for(const k of sides)m.piece(rim*.57*c,rim*.57*s,0,rim*.96,.019,.041,iron,a+k*.19);
  }
  const hub=step?.086:.046;
  m.rod(0,0,-half-.016,0,0,half+.016,hub,step?cream:trail?colour:iron);
  for(const s of sides)m.rod(0,0,s*(half+.016),0,0,s*(half+.023),hub*.67,chrome);
  m.finish(front?'frontWheel':'rearWheel');
  const mesh=m.root.children.at(-1);
  mesh.position.set(front?axle:-axle,r,0);
  return mesh;
}

// The bars, headstock, callipers and mudguard steer as one assembly.
// Only the wheel spins around the axle inside it.
function controls(T,m,spec,neck,colour,headlamp){
  const {axle:x,radius:y,grip:[gx,gy,gz],name}=spec;
  const step=name==='moped',trail=name==='scrambler';
  const {box,rod,solid}=m;
  const top=gy-.033,span=step?.094:.103;
  rod(neck,top,-span,neck,top,span,.032,iron);
  for(const s of sides){
    const z=span*s;
    const mid=x+(neck-x)*.44,h=y+(top-y)*.44;
    rod(x,y,z,neck,top,z,.023,chrome);
    rod(mid,h,z,neck,top,z,.032,step?cream:gold);
    rod(x+.009,y-.021,z,x+(neck-x)*.23,y+(top-y)*.23,z,.035,step?colour:iron);
    rod(x,y,0,x,y,z+s*.034,.019,chrome);
    if(!step)m.piece(x-.083,y+.082,z*.76,.06,.093,.065,trail?iron:red,-.73);
    rod(neck,top,z,gx+.015,gy,s*(gz-.057),.017,step?chrome:iron);
    rod(gx+.015,gy,s*(gz-.067),gx-.015,gy,s*(gz+.065),.021,black);
    rod(gx+.015,gy,s*(gz-.081),gx+.015,gy,s*(gz-.049),.029,iron);
    rod(gx+.017,gy,s*(gz-.071),gx+.069,gy-.01,s*(gz+.041),.007,chrome);
    if(trail){
      rod(gx-.015,gy,s*(gz+.057),gx+.064,gy,s*(gz+.068),.011,iron);
      box(gx+.073,gy,s*gz,.031,.07,.143,colour);
      box(gx+.09,gy+.007,s*gz,.006,.017,.121,white);
    }else{
      const mx=gx+.073,my=step?1.16:1.092;
      rod(gx+.017,gy,s*(gz-.075),mx,my,s*.294,.009,step?chrome:black);
      const mirror=new T.SphereGeometry(1,10,6);
      solid(mirror,mx,my,s*.294,.022,.038,.054,step?chrome:black);
      solid(mirror,mx-.011,my,s*.294,.014,.031,.046,0x8eacbe);
    }
  }
  if(trail){
    shell(m,colour,[[.48,.736,.807,.086],[.691,.825,.877,.093],[.881,.852,.896,.086],[1.071,.813,.838,.069]]);
    shell(m,white,[[.471,.851,1.064,.103],[.573,.843,1.036,.119],[.631,.885,.997,.087]],.35);
    box(.627,.945,0,.035,.101,.159,black);
    box(.646,.948,0,.01,.054,.133,white,headlamp);
    rod(.46,1.077,-.117,.46,1.077,.117,.035,black);
    box(.483,1.089,0,.042,.047,.16,colour);
  }else{
    // Stop the guard short of the leg shield at full lock.
    const r=y+(step?.043:.031),d=step?.027:.014;
    shell(m,colour,Array.from({length:12},(_,i)=>{
      const a=2.22-i*.15,t=y+r*Math.sin(a);
      return [x+r*Math.cos(a),t-d,t+d,step?.089:.084];
    }));
    if(step){
      shell(m,colour,[[.307,.976,1.058,.05],[.391,.944,1.106,.166],[.48,.944,1.1,.101],[.511,.963,1.078,.072]],.76);
      const disc=new T.CylinderGeometry(1,1,1,20).rotateZ(-pi/2);
      solid(disc,.504,1.021,0,.046,.091,.091,chrome);
      solid(disc,.53,1.021,0,.012,.073,.073,cream,headlamp);
    }
  }
}

// The little yellow plate, indicators and brake strip stay with the tail.
function tail(m,x,y,brake){
  const {box,rod}=m;
  box(x,y,0,.048,.071,.205,black);
  box(x-.026,y,0,.012,.047,.181,red,brake);
  rod(x+.021,y-.009,0,x-.066,y-.125,0,.018,iron);
  box(x-.068,y-.131,0,.015,.122,.17,black);
  box(x-.078,y-.13,0,.007,.106,.154,0xf9bc2e);
  for(const s of sides){
    rod(x,y-.031,0,x,y-.037,s*.15,.009,black);
    box(x,y-.037,s*.15,.033,.027,.047,amber);
  }
}

function chassis(m,spec,colour){
  const {axle:x,radius:y,peg:[px,py,pz]}=spec;
  const trail=spec.name==='scrambler';
  const {rod,box,piece}=m;
  for(const s of sides){
    const side=s*.124;
    m.profile([[-x-.025,y+.016],[-x+.004,y-.027],[-.083,.377],[-.084,.459],[-x+.025,y+.037]],side-.026,.052,iron);
    rod(-x,y,0,-x,y,side+s*.042,.019,chrome);
    rod(-.091,.418,s*.109,px,py-.024,s*.128,.015,steel);
    rod(px,py-.02,.123*s,px,py-.02,(pz+.047)*s,.019,iron);
    box(px,py-.011,pz*s,.078,.022,.097,black);
    rod(-.14,.421,s*.084,.408,.815,s*.085,.027,trail?colour:iron);
    rod(-.598,.785,s*.074,-.14,.421,s*.084,.019,trail?iron:steel);
    rod(-.14,.422,s*.081,-.221,.734,s*.074,.022,iron);
    rod(-.598,.785,s*.074,.327,.735,s*.078,.024,iron);
  }
  // Drive chain and a braced swingarm on the opposite side.
  rod(-x,y,-.149,-x,y,-.139,.087,steel);
  rod(-x,y,-.154,-x,y,-.149,.061,iron);
  for(const s of sides)rod(-x,y+s*.08,-.147,-.108,.417+s*.056,-.147,.009,black);
  rod(-.465,y+.044,.119,-.216,.54,.111,.023,iron);
  box(.008,.412,0,.395,.265,.218,black);
  piece(.151,.563,0,.156,.215,.194,iron,-.28);
  piece(.184,.687,0,.173,.062,.188,black,-.28);
  for(const s of sides){
    rod(-.034,.419,0,-.034,.419,s*.12,.114,iron);
    rod(-.034,.419,s*.117,-.034,.419,s*.13,.083,steel);
    rod(-.034,.419,s*.128,-.034,.419,s*.134,.044,iron);
  }
  for(let i=0;i<6;i++)piece(.121+i*.011,.483+i*.035,0,.198,.016,.234,steel,-.28);
  rod(.239,.601,.054,.326,.365,.08,.024,0x997045);
  rod(.326,.365,.08,.219,.243,.103,.025,0x997045);
  rod(.22,.243,.103,-.25,.266,.163,.026,iron);
  rod(-.25,.266,.163,-.423,trail?.597:.36,.181,.027,steel);
  const a=trail?.597:.36,b=trail?.744:.515;
  rod(-.404,a,.181,-.858,b,.181,.067,trail?black:iron);
  rod(-.457,a+.018,.181,-.812,b-.014,.181,.072,trail?steel:chrome);
  rod(-.855,b,.181,-.884,b+.009,.181,.05,steel);
  rod(-.884,b+.009,.181,-.89,b+.011,.181,.036,black);
}

function sport(m,colour,headlamp,brake){
  const {profile,box,rod}=m;
  // Upswept pillion pad, narrow waist and the hump of the fuel tank.
  shell(m,colour,[[-.873,.884,.935,.079],[-.68,.787,.936,.145],[-.422,.735,.842,.121],
    [-.175,.675,.785,.091],[.12,.661,.807,.104]]);
  shell(m,black,[[-.744,.926,.962,.088],[-.585,.867,.948,.122],[-.382,.782,.868,.124],
    [-.267,.774,.835,.115],[-.102,.766,.835,.101],[-.037,.78,.857,.079]]);
  shell(m,colour,[[-.075,.748,.823,.069],[.031,.692,.94,.098],[.195,.715,.984,.123],
    [.303,.73,.954,.116],[.405,.809,.888,.062]],.73);
  m.piece(.207,.981,0,.083,.012,.077,steel,-.14);
  shell(m,colour,[[-.301,.184,.221,.109],[.113,.156,.26,.16],[.293,.201,.428,.153],[.366,.365,.497,.117]]);
  shell(m,black,[[-.269,.206,.223,.081],[-.15,.215,.338,.12],[.163,.231,.366,.119]]);
  shell(m,iron,[[-.442,.713,.774,.07],[-.196,.463,.777,.091],[.019,.517,.755,.092]]);
  shell(m,black,[[.267,.427,.77,.086],[.352,.513,.81,.131],[.485,.687,.855,.104]]);
  // A dark cowl wraps the instruments between the two fairing shoulders.
  shell(m,colour,[[.391,.785,.893,.157],[.504,.687,.96,.185],[.708,.733,.93,.2],[.848,.81,.854,.134]],.36);
  shell(m,0x28445c,[[.403,1.098,1.127,.126],[.484,.969,1.085,.149],
    [.578,.902,1.028,.167],[.735,.887,.925,.145]],.36);
  for(const s of sides){
    const panel=(path,z,d,c)=>profile(path,s*z-d/2,d,c);
    panel([[.097,.25],[.358,.343],[.453,.63],[.638,.814],[.383,.89],[.247,.741],[.195,.476]],.106,.045,colour);
    panel([[.19,.418],[.351,.461],[.537,.751],[.32,.635]],.131,.011,black);
    panel([[.231,.471],[.345,.485],[.454,.629],[.303,.548]],.138,.006,iron);
    panel([[.26,.657],[.503,.866],[.631,.834],[.425,.713]],.132,.007,white);
    panel([[.208,.342],[.376,.409],[.34,.36]],.133,.012,0xe6ff40);
    panel([[-.389,.739],[-.112,.746],[-.216,.636]],.094,.02,black);
    panel([[-.351,.727],[-.18,.725],[-.241,.695]],.105,.007,0xe6ff40);
    rod(-.721,.9,s*.131,-.42,.812,s*.118,.012,white);
    m.local(.808,.107*s,-s*.49,()=>{
      box(0,.837,0,.091,.075,.152,black);
      box(.048,.847,0,.01,.028,.131,white,headlamp);
      box(.047,.824,s*.053,.01,.021,.027,white,headlamp);
    });
  }
  tail(m,-.858,.899,brake);
}

function moped(m,colour,brake){
  const {box,profile,rod,piece}=m;
  // Keep the floor clear between the engine cowling and curved leg shield.
  shell(m,colour,[[-.876,.49,.576,.087],[-.742,.527,.663,.173],[-.486,.527,.676,.178],
    [-.315,.389,.677,.164],[-.169,.186,.682,.133],[-.101,.179,.605,.118],[-.048,.175,.255,.098]]);
  box(.074,.197,0,.521,.063,.403,colour);
  box(.102,.233,0,.427,.014,.382,iron);
  rod(-.635,.248,-.123,-.635,.248,.123,.022,chrome);
  for(const s of sides){
    const z=.134*s;
    rod(-.635,.248,s*.102,-.272,.351,s*.102,.035,iron);
    shell(m,colour,[[-.883,.397,.482,.021],[-.787,.286,.574,.066],[-.646,.274,.599,.084],
      [-.394,.276,.613,.084],[-.31,.289,.579,.077],[-.142,.246,.443,.039]],.73,s*.152);
    profile([[-.744,.455],[-.578,.493],[-.357,.499],[-.395,.479]],s*.229-.011,.022,cream);
    for(let i=0;i<4;i++)piece(-.601+i*.052,.413,s*.233,.016,.084,.015,iron,-.37);
    for(const dz of [.066,.122,.178])box(.115,.24,s*dz,.36,.002,.009,steel);
    // Chrome grab rail and luggage carrier behind the rider.
    rod(-.612,.62,z,-.747,.751,z,.013,chrome);
    rod(-.819,.575,s*.101,-.885,.751,z,.011,chrome);
    rod(-.66,.751,z,-.913,.751,z,.014,chrome);
  }
  for(let i=0;i<4;i++)rod(-.744-i*.055,.751,-.135,-.744-i*.055,.751,.135,.011,chrome);
  rod(-.369,.302,.166,-.86,.266,.166,.054,iron);
  rod(-.462,.295,.166,-.792,.272,.166,.058,chrome);
  rod(-.86,.266,.166,-.893,.264,.166,.033,black);
  // Contrast piping below the stitched saddle.
  shell(m,cream,[[-.733,.652,.677,.097],[-.62,.636,.693,.17],[-.218,.643,.694,.154],[-.098,.618,.674,.092]]);
  shell(m,0x7a402b,[[-.74,.68,.728,.102],[-.634,.672,.79,.176],[-.379,.683,.777,.169],
    [-.239,.683,.765,.154],[-.159,.675,.765,.134],[-.094,.651,.729,.081]]);
  rod(-.423,.691,-.17,-.423,.783,-.14,.01,0x502e25);
  rod(-.423,.783,-.14,-.423,.783,.14,.01,0x502e25);
  rod(-.423,.783,.14,-.423,.691,.17,.01,0x502e25);

  const shield=[[.246,.181],[.34,.187],[.366,.429],[.478,.617],[.45,.811],[.393,.885],
    [.349,.853],[.379,.661],[.332,.436],[.311,.274],[.309,.223]];
  profile(shield,-.203,.406,colour);
  for(const s of sides){
    const z=.205*s;
    for(let i=1;i<6;i++)rod(...shield[i],z,...shield[i+1],z,.011,chrome);
    box(.459,.738,s*.157,.027,.096,.039,amber);
  }
  shell(m,cream,[[.392,.613,.975,.062],[.442,.566,.976,.114],[.514,.591,.829,.115],[.56,.619,.788,.073]]);
  for(let i=0;i<3;i++)box(.561,.667+.033*i,0,.013,.013,.089,iron);
  tail(m,-.867,.558,brake);
}

function scrambler(m,colour,brake){
  const {rod,profile,piece}=m;
  // Narrow flat saddle, beaked rear fender and high side number boards.
  shell(m,colour,[[-.997,.923,.957,.063],[-.776,.814,.941,.107],[-.47,.755,.85,.094],
    [-.111,.702,.847,.083],[.204,.707,.864,.084]],.38);
  shell(m,black,[[-.756,.899,.944,.08],[-.497,.809,.913,.103],[-.258,.816,.895,.096],
    [-.074,.811,.895,.091],[.149,.822,.968,.072]],.44);
  shell(m,colour,[[.036,.716,.902,.082],[.198,.724,1.005,.117],[.343,.77,.99,.111],[.47,.879,.971,.065]],.45);
  m.rod(.247,.963,0,.247,1.014,0,.042,black);
  piece(.037,.25,0,.439,.061,.245,steel,-.031);
  piece(.282,.309,0,.185,.048,.245,steel,.806);
  for(const s of sides){
    const panel=(path,z,c)=>profile(path,s*z-.009,.018,c);
    panel([[-.713,.856],[-.349,.82],[-.212,.798],[-.294,.626],[-.523,.682]],.103,white);
    panel([[-.671,.826],[-.403,.791],[-.475,.746]],.115,black);
    panel([[-.516,.71],[-.343,.77],[-.362,.708]],.115,colour);
    panel([[.177,.859],[.49,.94],[.354,.686],[.277,.606],[.29,.757]],.11,colour);
    panel([[.213,.852],[.453,.913],[.42,.858],[.277,.804]],.122,white);
    panel([[.313,.777],[.414,.829],[.304,.673]],.122,black);
  }
  rod(-.308,.451,0,-.071,.671,0,.046,iron);
  for(let i=0;i<6;i++){
    const a=-.281+i*.032,b=.475+i*.03;
    rod(a,b,0,a+.018,b+.017,0,.064,gold);
  }
  tail(m,-.943,.893,brake);
}

export function forkAngle({steer,speed=0}){
  return .19*steer/(1+.065*Math.abs(speed));
}

export function buildMotorcycle(T,paint,spec){
  const {name,colour=spec.colours[0]}=spec;
  const step=name==='moped',trail=name==='scrambler';
  const neck=spec.forkX;
  const body=exterior(T,null,{paint}),fork=exterior(T,null,{paint});
  const rear=wheel(T,body,spec,false,colour),front=wheel(T,fork,spec,true,colour);
  fork.root.name='Steering';
  fork.root.position.x=neck;
  front.position.x-=neck;
  fork.matrix.makeTranslation(-neck,0,0);
  const headlamp=new T.MeshBasicMaterial({color:step?0xffedce:0xf2fbff});
  const brake=new T.MeshBasicMaterial();
  controls(T,fork,spec,neck,colour,headlamp);
  fork.finish('Front fork');
  if(step)moped(body,colour,brake);
  else{
    chassis(body,spec,colour);
    if(trail)scrambler(body,colour,brake);
    else sport(body,colour,headlamp,brake);
  }
  body.finish('Frame');
  const model=body.root;
  model.name=name;
  model.add(fork.root);
  const lamps=step||trail?fork.root:model;
  const frontLens=lamps.children.find(o=>o.material===headlamp);
  const rearLens=model.children.find(o=>o.material===brake);
  frontLens.name='Headlamp';
  rearLens.name='Tail light';
  model.userData.setLights=(on,state={})=>{
    frontLens.material=on?headlamp:paint;
    brake.color.setHex(state.braking?0xff3221:0xcc1015);
    rearLens.material=on||state.braking?brake:paint;
  };
  model.userData.setLights(false);
  model.userData.animate=state=>{
    front.rotation.z=rear.rotation.z=-state.roll;
    fork.root.rotation.y=forkAngle(state);
  };
  return model;
}
