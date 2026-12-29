import * as T from 'three';
import {windows} from './performance-cars.js';

const rubber=0x171d23,steel=0x39434c,silver=0xb6c5cc,cream=0xfff0d4,red=0xc92323;

// Height covers the complete vehicle. The driver and the glazing use the
// lower cabin roof, even with equipment mounted on top.
export const adventureFleet=[
  {name:'pickup',suv:true,bed:true,colours:[0xd85824,0x376390],length:2.21,width:.91,height:1.774,
    speed:15,acceleration:4.6,turnRadius:5.21,radius:.373,spokes:6,
    belt:1.059,tail:-.546,rear:-.481,front:.81,top:1.704,hip:.736,rearSeat:null,
    leather:[0x322f2b,0x98704d,0xe5ad74],windows:pickupWindows,decorate:pickup},
  {name:'off-roader',suv:true,colours:[0x586a46,0xc29149],length:2.21,width:.91,height:2.024,
    speed:14,acceleration:4.2,turnRadius:4.73,radius:.394,spokes:5,
    belt:1.067,tail:-1.917,rear:-1.867,front:.972,top:1.772,hip:.784,roof:cream,
    leather:[0x39382e,0x867f5b,0xcdb985],decorate:offRoader},
  {name:'camper van',suv:true,colours:[0x23a99e,0xe8735e],length:2.21,width:.91,height:2.356,
    speed:12,acceleration:3.3,turnRadius:5.45,radius:.352,spokes:8,
    belt:1.092,tail:-2.079,rear:-2.022,cowl:1.553,front:1.114,top:1.836,hip:.798,roof:cream,
    leather:[0x57443a,0xd2ae7a,0xffefd0],decorate:camper},
  {name:'estate',colours:[0x76213f,0x247997],length:2.21,width:.91,height:1.895,
    speed:17,acceleration:5.2,turnRadius:4.8,radius:.338,spokes:10,
    belt:.89,tail:-2.079,rear:-1.79,front:.522,top:1.448,hip:.536,
    leather:[0x303643,0x827d79,0xd0ceca],decorate:estate}
];

function steps({box},l,far){
  const rise=l.hip-.54;
  for(const s of [-1,1]){
    box(0,.269,s*.914,2.168,.074,.166,rubber);
    if(!far){
      box(0,.294,s*.993,1.957,.026,.016,silver);
      box(.149,.353+rise/2,s*.385,.422,rise,.384,steel);
    }
  }
  if(!far&&l.rearSeat!=null)box(l.rearSeat+.116,.353+rise/2,0,.453,rise,1.227,steel);
}

// The two-door cab needs the short roof without the SUV's cargo rails.
function pickupWindows(m,l,far){
  return windows(m,{...l,suv:false,roof:l.colour},far);
}

function pickup(m,l,colour,far){
  const {box,profile,rod}=m,{length:L,tail,belt}=l;
  steps(m,l,far);
  // Real recessed load floor and tailgate between the existing rear wings.
  profile([[-L,.345],[-L,belt-.052],[-L+.133,belt],[-L+.142,belt],
    [-L+.142,.577],[tail-.095,.577],[tail-.095,belt],[tail,belt],[tail,.327]],-.79,1.58,colour);
  box(-1.35,.584,0,1.439,.042,1.582,rubber);
  box(-L+.134,.802,0,.024,.424,1.58,steel);
  box(tail-.094,.803,0,.026,.432,1.58,steel);
  box(-L+.103,belt-.009,0,.123,.039,1.766,rubber);
  box(L+.003,.469,0,.055,.167,1.777,rubber);
  for(const s of [-1,1]){
    // Protect the tyres with a pair of wheel tubs inside the bed liner.
    profile([[-1.99,.59],[-1.838,.786],[-1.33,.786],[-1.198,.59]],s*.693-.1,.2,steel);
    box(-1.66,belt-.033,s*.838,1.077,.047,.105,colour);
    box(-1.348,belt+.003,s*.817,1.554,.039,.156,rubber);
    rod(-.689,belt,s*.784,-.689,1.598,s*.715,.044,steel);
    rod(-.689,1.505,s*.715,-1.293,belt,s*.809,.042,steel);
    if(!far){
      box(-.548,.72,s*.893,.017,.641,.015,steel);
      box(L+.033,.472,s*.697,.011,.029,.217,silver);
      box(-L-.013,.716,s*.768,.029,.3,.156,rubber);
      box(-L-.031,.74,s*.768,.015,.218,.112,red);
      box(-L-.04,.689,s*.768,.006,.055,.105,cream);
    }
  }
  rod(-.689,1.597,-.736,-.689,1.597,.736,.044,steel);
  if(!far){
    for(let j=-4;j<=4;j++)box(-1.351,.61,j*.122,1.347,.017,.044,steel);
    box(-.731,1.595,0,.021,.047,.403,red);
    box(-L-.017,.805,0,.037,.075,.301,rubber);
    box(-L-.04,.815,0,.011,.022,.244,silver);
  }
}

function offRoader(m,l,colour,far){
  const {box,rod,solid}=m,{top,front,belt,tail}=l;
  steps(m,l,far);
  // The spare sits above the tailgate, inside the full-length parking bay.
  const tyre=new T.CylinderGeometry(1,1,1,far?12:24).rotateZ(Math.PI/2);
  const disc=(x,r,w,c)=>solid(tyre,x,1.427,0,w,r,r,c);
  box(tail-.06,belt+.167,0,.116,.37,.159,steel);
  disc(-2.116,.349,.243,rubber);
  disc(-2.243,.212,.019,silver);
  box(-.483,top+.061,0,3.02,.048,1.64,cream);
  // Rubber wheel-arch extensions and a dark grille with twin round spots.
  box(l.length+.036,.79,0,.012,.373,1.063,rubber);
  box(l.length+.005,.473,0,.055,.183,1.788,steel);
  for(const s of [-1,1]){
    const arch=new T.RingGeometry(l.radius+.034,l.radius+.111,far?8:16,1,0,Math.PI);
    if(s<0)arch.rotateY(Math.PI);
    for(const x of [-l.axle,l.axle])solid(arch,x,l.radius,s*.896,1,1,1,rubber);
    if(!far){
      solid(tyre,l.length+.044,.791,s*.349,.007,.123,.123,silver);
      solid(tyre,l.length+.051,.791,s*.349,.006,.093,.093,cream);
      for(const z of [.07,.145])box(l.length+.045,.791,s*z,.009,.268,.037,steel);
    }
  }
  // Safari rack with raised sides and a bank of driving lamps.
  for(const s of [-1,1]){
    box(-.537,1.923,s*.633,2.209,.095,.059,rubber);
    for(const z of [.189,.521]){
      box(.55,1.962,s*z,.105,.124,.153,rubber);
      box(.604,1.963,s*z,.009,.088,.116,cream);
    }
  }
  for(const x of [-1.606,.539])box(x,1.923,0,.068,.099,1.237,rubber);
  if(!far){
    disc(-2.254,.159,.012,steel);
    disc(-2.26,.074,.009,colour);
    for(const x of [-1.236,-.826,-.416,-.006,.341])box(x,1.902,0,.046,.038,1.26,steel);
    for(const s of [-1,1]){
      box(.164,.478,s*.902,1.828,.093,.031,rubber);
      for(const x of [-1.151,.971])box(x,.762,s*.898,.075,.103,.028,steel);
    }
    // Raised air intake along the passenger windscreen pillar.
    rod(1.359,belt-.062,-.908,1.278,belt+.128,-.91,.052,rubber);
    rod(1.278,belt+.128,-.91,front+.044,top-.058,-.836,.052,rubber);
    box(front+.083,top-.044,-.831,.201,.094,.107,rubber);
    box(front+.184,top-.042,-.831,.01,.072,.085,steel);
  }
}

function camper(m,l,colour,far){
  const {profile,box,piece,rod}=m,{top,belt,tail,rear}=l;
  steps(m,l,far);
  // Cream moulding and a rear-hinged pop-top. The canvas and the vent
  // follow the same rising line as the roof lid.
  profile([[-2.11,top],[1.17,top],[1.096,1.947],[.983,1.971],[-2.007,1.971]],-.83,1.66,cream);
  profile([[-1.804,1.965],[.851,1.965],[.79,2.281],[-1.798,2.021]],-.71,1.42,0xc98b51);
  profile([[-1.98,1.97],[.973,2.267],[.91,2.356],[.666,2.353],[-1.89,2.08]],-.793,1.586,cream);
  box(-.429,1.912,-.859,2.947,.106,.118,silver);
  box(l.length+.002,.42,0,.055,.148,1.786,cream);
  for(const s of [-1,1]){
    // Two-tone belt and rising coachlines behind each door.
    box(-.045,belt-.068,s*.893,4.056,.127,.012,cream);
    profile([[-1.828,.981],[-1.548,.822],[.886,.822],[.886,.879],[-1.553,.879],[-1.76,.983]],
      s*.893-.008,.016,cream);
    profile([[-.501,2.019],[.653,2.019],[.63,2.209],[-.501,2.097]],s*.708-.008,.016,steel);
    if(!far){
      box(-.23,.767,s*.893,2.198,.035,.014,0xf9b642);
      box(-.423,.551,s*.887,.022,.415,.023,steel);
      box(l.length+.036,.41,s*.691,.018,.046,.156,0xf9b642);
      for(const x of [-1.93,-1.33,-1.047,-.348]){
        // Pinched pleated curtains inside the tinted rear panes.
        profile([[x-.115,belt],[x+.115,belt],[x+.047,1.437],[x+.115,top],
          [x-.115,top],[x-.047,1.437]],s*.697-.013,.026,cream);
        box(x,1.434,s*.708,.122,.052,.042,colour);
      }
    }
  }
  // Centre seam and rear-door glazing divider.
  box(-2.214,.756,0,.009,.322,.016,steel);
  rod(tail,belt,0,rear,top,0,.033,cream);
  if(!far){
    box(-2.056,1.918,-.5,.097,.052,.491,red);
    for(const s of [-1,1])box(-2.104,.696,s*.895,.128,.046,.016,0xf39e32);
    piece(-.624,2.221,0,1.071,.043,.862,silver,.106);
    piece(-.624,2.242,0,.979,.019,.766,steel,.106);
  }
}

function estate(m,l,colour,far){
  const {box,rod,profile}=m,{top,tail,rear,belt}=l;
  // Continuous rear quarter lights with a narrow post and a roof spoiler.
  box(-1.805,top+.039,0,.32,.048,1.451,colour);
  for(const s of [-1,1]){
    rod(-1.142,belt,s*.79,-1.205,top,s*.676,.029,rubber);
    rod(tail-.044,belt+.013,s*.809,rear-.094,top-.091,s*.723,.036,red);
    box(-2.129,belt-.037,s*.814,.178,.069,.066,red);
    box(-.628,1.551,s*.604,1.931,.045,.052,silver);
    for(const x of [-1.401,.187])box(x,1.531,s*.604,.198,.056,.076,rubber);
    if(!far){
      box(-.049,.407,s*.893,2.158,.032,.015,silver);
      box(-.776,belt-.079,s*.899,1.047,.012,.013,steel);
    }
  }
  // Low-profile touring box on two transverse carriers.
  for(const x of [-1.196,.035])box(x,1.586,0,.074,.04,1.42,rubber);
  profile([[-1.692,1.705],[-1.555,1.606],[.205,1.606],[.493,1.689],[.243,1.767],
    [-.362,1.868],[-1.063,1.895],[-1.54,1.834]],-.446,.892,steel);
  if(!far){
    for(const s of [-1,1])box(-.597,1.709,s*.449,2.132,.024,.012,silver);
    box(-1.958,top+.044,0,.037,.021,.487,red);
  }
}
