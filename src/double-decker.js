import {exterior} from './landmarks/exterior.js';
import {clearGlass} from './landmarks/glazing.js';
import {workControls,passengerCabin} from './work-cab.js';

export const doubleDecker={name:'double-decker',length:5.42,width:1.28,height:4.33,
  axle:3.04,radius:.478,speed:12.8,acceleration:2.55,turnRadius:7.88,lights:[1.035,.663,5.404]};

const teal=0x008781,deep=0x074650,cream=0xffefce,gold=0xfcb53b,ink=0x111c24,
  tyre=0x191f26,chrome=0xbac6cc,red=0xe43739,light=0xfff8e4;

// One dot matrix for both ends and the boarding side. Keep the destination
// readable offline, independent of the system fonts or a canvas.
function destination(T){
  const rows={
    7:[31,1,2,4,8,8,8],9:[14,17,17,15,1,2,12],L:[16,16,16,16,16,16,31],
    I:[14,4,4,4,4,4,14],V:[17,17,17,17,17,10,4],E:[31,16,16,30,16,16,31],
    R:[30,17,17,30,20,18,17],P:[30,17,17,30,16,16,16],O:[14,17,17,17,17,17,14],
    N:[17,25,25,21,19,19,17],C:[14,17,16,16,16,17,14],T:[31,4,4,4,4,4,4],
    Y:[17,17,10,4,4,4,4]
  };
  const w=108,h=22,pitch=4,data=new Uint8Array(w*h*pitch*pitch*4);
  function write(str,x,y,size,colour){
    for(const letter of str){
      const glyph=rows[letter];
      if(glyph)for(let v=0;v<7*size;v++)for(let u=0;u<5*size;u++){
        if(!(glyph[Math.floor(v/size)]&(16>>Math.floor(u/size))))continue;
        for(let j=0;j<pitch-1;j++)for(let i=0;i<pitch-1;i++){
          const p=((h-y-v)*pitch-1-j)*w*pitch+(x+u)*pitch+i;
          data.set(colour,p*4);
        }
      }
      x+=6*size;
    }
  }
  write('79',4,4,2,[255,217,129,255]);
  write('LIVERPOOL ONE',29,3,1,[255,198,82,255]);
  write('CITY CENTRE',35,12,1,[255,179,57,255]);
  const map=new T.DataTexture(data,w*pitch,h*pitch);
  map.colorSpace=T.SRGBColorSpace;
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  const sign=new T.MeshBasicMaterial({map,toneMapped:false});
  sign.userData.uv=true;
  return sign;
}

// An uninterrupted view through both decks. Narrow sloping corner panes
// connect the flat side glass to the bowed front and rear windscreens.
function glazing(T,m){
  const glass=clearGlass(T,.245,1.5),plane=new T.PlaneGeometry();
  function pane(a,b,c,d){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...d],3));
    g.setIndex([0,1,2,0,2,3]);
    g.computeVertexNormals();
    m.solid(g,0,0,0,1,1,1,0xb9d5e0,glass);
  }
  const {box,rod,solid}=m;
  for(const upper of [false,true]){
    const y=upper?2.63:1.033,h=upper?4.063:2.091;
    const front=upper?5.287:5.342,cap=upper?5.059:5.298;
    const base=upper?2.63:.884;
    pane([front,base,1.052],[front,base,-1.052],[cap,h,-1.052],[cap,h,1.052]);
    pane([-5.346,y,-1.069],[-5.346,y,1.069],[-5.346,h,1.069],[-5.346,h,-1.069]);
    for(const s of [-1,1]){
      const rear=upper?-5.148:-3.666,edge=upper?4.838:5.055;
      const z=s*1.224;
      pane([rear,y,z],[5.055,y,z],[edge,h,z],[rear,h,z]);
      pane([front,base,s*1.052],[5.055,y,z],[edge,h,z],[cap,h,s*1.052]);
      rod(front,base,s*1.052,cap,h,s*1.052,.042,ink);
      rod(5.055,y,z,edge,h,z,.039,ink);
      if(upper){
        pane([-5.346,y,s*1.069],[-5.148,y,z],[-5.148,h,z],[-5.346,h,s*1.069]);
        box(-5.145,3.337,z,.072,1.435,.065,ink);
      }else{
        box(-4.416,1.556,z,1.504,1.074,.056,deep);
        m.slab([[-5.349,s*1.063],[-5.15,s*1.247],[-5.094,s*1.203],[-5.328,s*.996]],2.076,1.051,deep);
      }
      const end=upper?4.832:3.681;
      box((rear+end)/2,h-.268,z,end-rear,.026,.036,ink);
      for(const x of [-3.661,-2.155,-.646,.861,2.371,3.684]){
        box(x,(y+h)/2,z,.073,h-y+.04,.062,ink);
      }
      if(!upper&&s<0){
        // Lower door glass continues the forward bay down to the first step.
        solid(plane,4.369,.673,z,1.366,.748,1,0xb9d5e0,glass);
        box(4.369,.702,z,1.41,.057,.069,ink);
        box(4.369,1.195,z,.053,1.796,.074,ink);
        for(const x of [3.681,5.046])box(x,.667,z,.079,.772,.061,ink);
        for(const x of [3.894,4.828])box(x,1.159,-1.171,.04,1.589,.043,gold);
      }
    }
  }
}

function chassis(T,m,night){
  const {box,slab,profile,solid,rod,local}=m;
  const {axle,radius}=doubleDecker;
  // Bevelled plan at each deck. The lower deck is open on the nearside
  // between the front axle and the entry doors.
  function outline(rear,front,w){
    return [[rear,-1.063],[rear+.198,-w],[front-.27,-w],[front,-1.052],
      [front,1.052],[front-.27,w],[rear+.198,w],[rear,1.063]];
  }
  function wheelWells(s){
    const edge=[[-5.147,s*1.228]];
    for(const x of [-axle,axle]){
      edge.push([x-.54,s*1.228],[x-.54,s*.914],[x+.54,s*.914],[x+.54,s*1.228]);
    }
    return [...edge,[5.064,s*1.228]];
  }
  slab([[-5.345,-1.063],...wheelWells(-1),[5.334,-1.052],[5.334,1.052],
    ...wheelWells(1).reverse(),[-5.345,1.063]],.318,.096,ink);
  const landing=outline(-5.348,5.337,1.239);
  landing.splice(6,0,[3.697,1.239],[3.697,.31],[1.49,.31],[1.49,1.239]);
  slab(landing,2.265,.201,ink);
  slab([[-5.348,-1.063],[-5.15,-1.246],[-5.07,-1.246],[-5.07,1.246],[-5.15,1.246],
    [-5.348,1.063]],2.646,.384,ink);
  slab([[5.012,-1.246],[5.337,-1.052],[5.337,1.052],[5.012,1.246]],2.646,.384,ink);
  slab(outline(-5.348,5.102,1.25),4.16,.122,teal);
  slab(outline(-5.29,5.034,1.206),4.253,.103,cream);
  box(-2.888,4.274,0,3.115,.066,1.893,chrome);
  for(const x of [-3.755,-2.061]){
    box(x,4.309,0,1.234,.012,1.512,ink);
    for(let j=-4;j<=4;j++)box(x+j*.125,4.322,0,.025,.016,1.494,deep);
  }
  box(1.969,4.272,0,.866,.055,.843,chrome);
  box(1.969,4.305,0,.771,.03,.749,0xe8decb);
  // Lower front fascia and engine housing are both clear of the wheel wells.
  slab(outline(-5.348,-3.671,1.233),1.045,.74,deep);
  slab([[5.03,-1.228],[5.35,-1.052],[5.35,1.052],[5.03,1.228],
    [5.03,1.161],[5.215,1.036],[5.215,.189],[5.03,.189]],.904,.598,teal);
  box(4.37,.319,-.789,1.344,.046,.929,gold);
  box(4.362,.669,1.183,1.432,.734,.104,teal);
  box(-4.539,1.227,0,1.519,.414,2.421,deep);
  for(const s of [-1,1]){
    const end=s>0?5.071:3.688;
    const skirt=[[-5.155,.244]];
    for(const x of [-axle,axle]){
      const r=radius+.037;
      skirt.push([x-r,.244]);
      for(let i=0;i<=12;i++)skirt.push([x-r*Math.cos(i*Math.PI/12),radius+r*Math.sin(i*Math.PI/12)]);
      skirt.push([x+r,.244]);
      box(x,.665,s*.907,1.067,.709,.067,ink);
      box(x,1.001,s*1.062,1.071,.052,.301,ink);
      const rim=new T.RingGeometry(r-.003,r+.041,16,1,0,Math.PI);
      if(s<0)rim.rotateY(Math.PI);
      solid(rim,x,radius,s*1.244,1,1,1,ink);
    }
    skirt.push([end,.244],[end,1.049],[-5.155,1.049]);
    profile(skirt,s*1.207-.031,.062,teal);
    box(-4.159,1.552,s*1.248,.992,.796,.024,deep);
    for(let j=0;j<7;j++)box(-4.374,1.192+j*.097,s*1.261,1.101,.046,.016,ink);
    box(0,.33,s*1.24,4.979,.143,.018,deep);
    box(0,.421,s*1.241,4.966,.036,.02,gold);
    box(-.05,2.355,s*1.246,10.18,.542,.024,cream);
    box(-.05,2.117,s*1.262,10.171,.045,.012,gold);
    box(-.05,2.619,s*1.251,10.172,.065,.033,deep);
    // Swept gold and turquoise ribbons wrap the rear engine vents.
    profile([[-5.13,.539],[-4.765,.613],[-4.138,.927],[-3.71,1.372],[-3.34,1.932],
      [-3.056,2.209],[-2.513,2.408],[-2.107,2.437],[-2.723,2.483],[-3.209,2.394],
      [-3.606,2.103],[-4.006,1.483],[-4.409,1.079],[-4.91,.843],[-5.13,.829]],s*1.27-.006,.012,teal);
    profile([[-5.13,.532],[-4.765,.605],[-4.138,.921],[-3.71,1.366],[-3.34,1.926],
      [-3.056,2.203],[-2.749,2.322],[-3.13,2.113],[-3.592,1.427],[-4.056,.91],
      [-4.691,.568],[-5.13,.471]],s*1.268-.006,.012,gold);
    waterfront(T,m,s);
    // Sunlit strip lights behind the saloon ceiling rails.
    for(const h of [2.047,4.024])box(-.22,h,s*.761,9.469,.048,.062,light,night);
  }

  // Full-width destination boards and a smaller repeat over the entrance.
  const display=destination(T),plane=new T.PlaneGeometry();
  for(const [x,z,a,w] of [[5.354,0,Math.PI/2,2.126],[-5.363,0,-Math.PI/2,1.978],[4.268,-1.273,Math.PI,1.477]]){
    local(x,z,a,()=>solid(plane,0,2.357,0,w,w*.204,1,0xffffff,display));
  }
  // Front and rear lamp panels. Brake lights share the ride's moving frame.
  box(-5.354,1.081,0,.019,.39,1.754,ink);
  for(let j=0;j<5;j++)box(-5.369,.943+j*.069,0,.017,.022,1.689,teal);
  box(-5.366,.521,0,.045,.133,.522,0xffc642);
  box(-5.353,.388,0,.026,.043,1.799,gold);
  box(-5.357,.766,0,.022,.073,1.836,teal);
  box(5.361,.392,0,.032,.132,.522,cream);
  box(5.341,.779,0,.041,.05,2.144,gold);
  for(const s of [-1,1]){
    box(-5.344,.677,s*1.035,.077,.491,.225,ink);
    box(-5.381,.667,s*1.035,.021,.221,.173,red);
    box(-5.383,.846,s*1.035,.018,.066,.167,gold);
    box(-5.382,.493,s*1.035,.022,.058,.167,cream);
    box(5.348,.608,s*.844,.062,.205,.476,ink);
    box(5.378,.625,s*.846,.017,.095,.394,cream);
    box(5.391,.625,s*.846,.012,.094,.394,light,night);
    box(5.274,1.793,s*1.222,.153,.361,.098,ink);
    rod(5.301,1.994,s*1.052,5.281,1.972,s*1.232,.034,ink);
    rod(5.366,.928,s*.778,5.346,1.495,s*.317,.016,ink);
    box(-5.343,4.093,s*.898,.047,.059,.16,red);
  }
}

// A small waterfront panorama in the cream band between decks.
function waterfront(T,m,s){
  const {box,profile,solid}=m,z=s*1.263;
  box(.424,2.211,z,4.224,.026,.013,teal);
  const skyline=[[-1.54,2.217],[-1.54,2.322],[-1.311,2.322],[-1.311,2.409],[-1.106,2.409],
    [-1.106,2.286],[-.939,2.286],[-.939,2.449],[-.887,2.534],[-.835,2.449],[-.835,2.371],
    [-.542,2.371],[-.542,2.449],[-.49,2.534],[-.438,2.449],[-.438,2.302],[-.219,2.302],
    [-.219,2.388],[-.083,2.452],[.055,2.388],[.055,2.277],[.258,2.277],[.258,2.347],
    [.561,2.347],[.561,2.296],[.817,2.296],[.817,2.398],[.966,2.443],[.966,2.217]];
  profile(skyline,z-.006,.012,deep);
  for(const x of [-.887,-.49])box(x,2.414,s*1.271,.059,.053,.009,gold);
  const ring=new T.RingGeometry(.135,.158,24);
  if(s<0)ring.rotateY(Math.PI);
  solid(ring,1.211,2.361,s*1.272,1,1,1,teal);
  for(let i=0;i<4;i++)m.piece(1.211,2.361,z,.294,.014,.014,teal,i*Math.PI/4);
  for(let i=0;i<4;i++)box(1.525+.224*i,2.261,z,.161,.093,.016,deep);
}

function interior(T,m,cab){
  const {box,rod,profile}=m;
  for(const [floor,ceiling] of [[.318,2.063],[2.265,4.038]]){
    box(.269,floor+.005,0,7.823,.011,.494,0x56616a);
    box(-.113,ceiling-.011,-.476,9.967,.022,1.534,0xe4e0d4);
    // Preserve the stair opening through the lower deck ceiling.
    for(const [a,b] of floor<1?[[-5.096,1.489],[3.698,4.87]]:[[-5.096,4.87]])
      box((a+b)/2,ceiling-.011,.756,b-a,.022,.926,0xe4e0d4);
  }
  for(const s of [-1,1]){
    for(const upper of [false,true]){
      const floor=upper?2.265:.318;
      const n=upper?12:6;
      for(let i=0;i<n;i++){
        const x=upper?-4.742+i*.815:-2.287+i*.813;
        if(s>0&&(upper?x>1.36&&x<3.881:x>1.256))continue;
        const z=s*.736;
        box(x+.133,floor+.184,z,.216,.378,.324,deep);
        box(x+.139,floor+.376,z,.451,.113,.839,0x26637b);
        m.piece(x-.045,floor+.687,z,.106,.659,.831,0x225272,.124);
        for(const t of [-1,1])box(x-.08,floor+1,z+t*.208,.125,.086,.364,teal);
        box(x-.081,floor+1.046,s*.976,.056,.041,.311,gold);
      }
      const ceiling=upper?4.054:2.087;
      for(const x of [-3.278,-1.426,.169,1.841,3.617]){
        if(x===1.841&&s>0)continue;
        box(x,(ceiling+floor)/2,s*.272,.036,ceiling-floor,.036,gold);
      }
      box(-.169,ceiling-.148,s*.271,8.266,.04,.04,gold);
    }
  }
  // Stairs rise over the driver's-side wheel tub into the upper saloon.
  for(let i=0;i<10;i++){
    const y=.318+(2.265-.318)*(i+1)/10;
    const x=1.631+i*.2175;
    box(x,y-.0995,.761,.224,.199,.803,deep);
    box(x-.108,y-.016,.761,.024,.032,.806,gold);
  }
  rod(1.522,1.176,.334,3.68,3.123,.334,.025,gold);
  for(const [x,y] of [[1.54,.51],[3.676,2.265]])box(x,y+.348,.334,.046,.974,.046,gold);
  // UK driver's seat and dashboard. Driver coordinates stay relative to
  // the front seat so the avatar can use the standard steering grip.
  const {x,hip,driver:z}=cab;
  box(x+.08,.468,z,.364,.304,.367,ink);
  box(x+.088,hip-.138,z,.561,.18,.578,deep);
  m.piece(x-.183,hip+.251,z,.141,.802,.546,ink,.178);
  box(x-.26,hip+.685,z,.154,.232,.311,deep);
  profile([[5.217,.308],[5.269,.308],[5.327,.927],[4.923,1.097],[4.791,.954],[5.189,.723]],.189,.945,ink);
  box(4.95,1.091,z,.257,.219,.573,deep);
  box(3.872,.883,.749,.069,1.143,.912,deep);
  box(4.561,.794,.242,1.439,.961,.052,teal);
  for(const u of [3.862,4.758])box(u,1.361,.244,.05,1.431,.047,gold);
}

function runningGear(T,paint,model,controls){
  const rim=exterior(T,null,{paint}),{radius:r,axle}=doubleDecker;
  const tube=new T.CylinderGeometry(1,1,1,24).rotateX(Math.PI/2);
  const disc=(z,r,w,c)=>rim.solid(tube,0,0,z,r,r,w,c);
  disc(0,r,.231,tyre);
  disc(.122,.314,.017,chrome);
  disc(.131,.267,.012,deep);
  disc(.138,.167,.016,chrome);
  disc(.151,.098,.017,teal);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    rim.piece(.216*Math.cos(a),.216*Math.sin(a),.138,.123,.054,.014,chrome,a);
  }
  rim.finish('Bus wheel');
  const wheels=[];
  for(const s of [-1,1])for(const x of [-axle,axle]){
    const wheel=rim.root.children[0].clone();
    wheel.position.set(x,r,s*1.105);
    wheel.scale.z=s;
    wheel.rotation.order='YXZ';
    wheels.push(wheel);
    model.add(wheel);
  }
  model.userData.animate=state=>{
    const {roll=0,steer=0}=state;
    for(const wheel of wheels){
      wheel.rotation.z=-roll;
      if(wheel.position.x>0)wheel.rotation.y=steer*.093;
    }
    controls(state);
  };
  model.userData.animate({});
}

export function buildDoubleDecker(T,paint){
  const m=exterior(T,null,{paint}),model=m.root;
  const night=new T.MeshBasicMaterial({color:0xfff1cd,toneMapped:false});
  const cab={x:4.204,driver:.681,hip:.842,floor:.318,top:2.061,wheelX:.484,wheelY:1.266};
  chassis(T,m,night);
  glazing(T,m);
  m.finish('79 · Liverpool ONE');
  passengerCabin(T,model,inside=>interior(T,inside,cab));
  const controls=workControls(T,m,cab,doubleDecker.speed,[
    {name:'Lower deck',x:-2.948,y:1.675,z:0,pitch:-.134},
    {name:'Upper deck',x:-2.897,y:3.589,z:0,pitch:-.141}
  ]);
  runningGear(T,paint,model,controls);
  model.userData.setLights=on=>{night.visible=on};
  model.userData.setLights(false);
  return model;
}
