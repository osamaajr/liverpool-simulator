import {clearGlass} from './glazing.js';
import {operatorSeat,workControls,passengerCabin} from '../work-cab.js';
import {grip} from '../driver.js';

const iron=0x606b72,gold=0xf0bd31,ink=0x151c20,light=0xf7f5e2,alloy=0xa5a9a8,
  dark=0x1c3647,cloth=0x24748a,trim=0x445463,cream=0xe3e2d7;
const axles=[-3.31,3.17];
export const singleDecker={name:'bus',length:6.04,width:1.31,height:3.34,axle:3.24,radius:.471,
  speed:11,turnRadius:9.3,lights:[1.041,.78,5.945]};

// +X points east along the route. Leave the boarding doors on the left and
// the driving position on the right, with an open sight line down the aisle.
export function londonBus(T,m,art,barrier){
  const {box,solid,face,rod,local,profile,finish}=m;
  const sheet=new T.PlaneGeometry(),panes=clearGlass(T,.233,1.5);
  const glass=(x,y,z,w,h)=>solid(sheet,x,y,z,w,h,1,0xbcd6df,panes);
  const lamps=new T.MeshBasicMaterial({vertexColors:true});
  const cab={x:4.79,driver:.674,hip:.897,top:2.331,floor:.416,wheelX:.486,wheelY:1.321};
  box(0,.313,0,11.726,.206,1.774,iron);
  box(-.055,2.798,0,11.67,.205,2.489,ink);
  box(-.072,2.929,0,11.62,.111,2.416,gold);
  box(-2.44,3.098,0,6.55,.293,2.13,0xe5dbbf);
  box(-4.52,3.273,0,2.014,.124,1.317,alloy);
  // Separate engine bulkhead, floor and wheel boxes. No solid core behind the glass.
  box(-5.824,1.539,0,.134,2.451,2.477,gold);
  box(-5.486,.937,0,.61,1.161,2.358,trim);
  for(const k of [-1,1]){
    const end=k<0?3.851:5.828;
    const skirt=[[-5.866,.307]];
    for(const x of axles){
      skirt.push([x-.535,.307]);
      for(let j=0;j<=12;j++)skirt.push([x-.535*Math.cos(j*Math.PI/12),.471+.535*Math.sin(j*Math.PI/12)]);
      skirt.push([x+.535,.307]);
      box(x,.728,k*.9,1.106,.651,.064,trim);
      box(x,1.033,k*1.051,1.122,.066,.311,trim);
    }
    skirt.push([end,.307],[end,1.201],[-5.866,1.201]);
    profile(skirt,k*1.183-.067,.134,gold);
    for(const [a,b] of [[-5.781,-3.845],[-2.775,2.635],[3.705,5.803]])
      box((a+b)/2,.359,k*1.041,b-a,.114,.331,iron);
    local(0,k*1.251,k<0?Math.PI:0,()=>{
      const x=t=>k*t;
      box(x(-.027),2.69,0,11.58,.086,.062,ink);
      box(x((end-5.864)/2),1.206,0,end+5.864,.086,.056,ink);
      box(x(-5.716),1.951,0,.209,1.461,.064,ink);
      for(let i=0;i<6;i++){
        const u=x(-4.879+1.55*i);
        glass(u,1.948,0,1.465,1.417);
        box(u,2.433,.011,1.451,.042,.041,ink);
        box(u+k*.775,1.945,0,.094,1.464,.073,ink);
      }
      box(x(-4.946),.718,.016,1.669,.741,.023,0xdad8d0);
      for(let j=0;j<6;j++)box(x(-5.087),.614+.067*j,.043,1.181,.035,.041,iron);
      box(0,.883,.019,4.986,.447,.041,gold);
      face(0,.861,.063,3.759,.258,art.text('Liverpool City Region'),ink);
      if(k<0){
        box(x(3.763),1.956,0,.209,1.479,.062,ink);
        for(const u of [4.271,5.102]){
          for(const s of [-1,1])box(x(u)+s*.377,1.511,0,.078,2.424,.083,ink);
          for(const y of [.388,1.39,2.617])box(x(u),y,0,.708,.121,.084,ink);
          glass(x(u),.89,0,.68,.887);
          glass(x(u),2.003,0,.68,1.118);
          box(x(u)-.236,1.391,-.062,.032,1.638,.046,gold);
        }
        box(x(5.673),1.519,0,.311,2.41,.089,gold);
        box(x(4.68),.418,-.149,1.656,.026,.148,gold);
      }else{
        glass(4.702,1.948,0,2.071,1.417);
        box(5.79,1.93,0,.118,1.47,.071,ink);
      }
    });
  }
  local(5.812,0,Math.PI/2,()=>{
    profile([[-1.243,.51],[-.98,.264],[.98,.264],[1.243,.51],[1.243,.955],[-1.243,.955]],-.089,.247,gold);
    box(0,.904,.165,2.397,.092,.079,ink);
    box(0,1.027,-.032,2.293,.075,.191,trim);
    glass(0,1.645,.167,2.171,1.398);
    profile([[-1.243,2.326],[1.243,2.326],[1.243,2.691],[1.06,2.902],[-1.06,2.902],[-1.243,2.691]],-.099,.278,ink);
    face(-.302,2.587,.19,1.364,.27,art.text('St Helens'),0xffc856);
    face(.713,2.587,.19,.538,.311,art.text('10A'),0xffc856);
    box(0,.441,.169,.492,.119,.048,light);
    for(const k of [-1,1]){
      box(k*1.16,1.643,.052,.165,1.416,.257,ink);
      box(k*.837,.734,.177,.321,.127,.061,light);
      box(k*1.073,.895,.213,.071,.102,.047,gold);
      rod(k*.29,.948,.201,k*.863,1.217,.201,.014,ink);
      rod(k*.376,1.117,.204,k*.952,1.238,.204,.015,ink);
      rod(k*1.077,2.501,.17,k*1.272,2.429,.219,.03,ink);
      box(k*1.272,2.264,.18,.151,.352,.081,ink);
      box(k*1.272,2.264,.135,.128,.306,.013,alloy);
    }
  });
  local(-5.869,0,-Math.PI/2,()=>{
    box(0,2.166,.053,2.024,.948,.053,ink);
    face(0,2.194,.088,.614,.343,art.text('10A'),gold);
    box(0,.613,.049,.569,.143,.057,gold);
    for(const k of [-1,1])box(k*1.041,.776,.047,.148,.429,.054,0xab3b27);
  });
  if(barrier)saloon(m,cab,lamps);
  else passengerCabin(T,m.root,inside=>saloon(inside,cab,lamps));
  barrier?.(.05,0,11.82,2.533,3.31);
  finish('London Road · eastbound 10A',188);
  const cylinder=new T.CylinderGeometry(1,1,1,20).rotateX(Math.PI/2);
  const wheels=[];
  for(const side of [-1,1])for(const axle of axles){
    const x=barrier?axle:0,y=barrier ? .471 : 0,z=barrier?side*1.107:0;
    const hub=(r,d,w,c)=>solid(cylinder,x,y,z+side*d,r,r,w,c);
    hub(.471,0,.346,0x252526);
    hub(.29,.171,.039,alloy);
    hub(.176,.193,.018,iron);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4;
      solid(cylinder,x+.224*Math.cos(a),y+.224*Math.sin(a),z+side*.193,.026,.026,.018,ink);
    }
    if(!barrier){
      finish('10A wheel');
      const wheel=m.root.children.at(-1);
      wheel.position.set(axle,.471,side*1.107);
      wheel.rotation.order='YXZ';
      wheels.push(wheel);
    }
  }
  if(barrier){
    solid(new T.TorusGeometry(grip,.019,6,24).rotateY(Math.PI/2),cab.x+cab.wheelX,cab.wheelY,cab.driver,1,1,1,ink);
    finish('London Road · market bus',188);
    return;
  }
  const controls=workControls(T,m,cab,singleDecker.speed,[{name:'Passenger',x:-3.933,y:1.82,z:0,pitch:-.123}]);
  m.root.userData.setLights=on=>{lamps.visible=on};
  lamps.visible=false;
  return state=>{
    controls(state);
    for(const wheel of wheels){
      wheel.rotation.z=-state.roll;
      if(wheel.position.x>0)wheel.rotation.y=.1*state.steer;
    }
  };
}

function saloon(m,cab,lamps){
  const {box,piece,rod,post}=m;
  box(-.014,2.683,0,11.5,.026,2.415,cream);
  box(-4.004,.738,0,2.344,.644,1.786,trim);
  for(let i=0;i<3;i++){
    const x=-2.705+.254*i,h=.161*(3-i);
    box(x,.416+h/2,0,.254,h,.637,iron);
    box(x+.112,.416+h,0,.033,.022,.638,gold);
  }
  for(const k of [-1,1]){
    for(const [start,rows,floor] of [[-4.592,2,1.066],[-2.411,k<0?4:6,.416]]){
      for(let i=0;i<rows;i++){
        const x=start+i*.818,z=k*.769;
        box(x,floor+.193,z,.146,.386,.421,trim);
        box(x,floor+.387,z,.415,.064,.863,dark);
        for(const s of [-1,1]){
          const u=z+s*.217;
          box(x,floor+.442,u,.408,.079,.409,cloth);
          piece(x-.21,floor+.721,u,.064,.655,.414,dark,.127);
          piece(x-.169,floor+.725,u,.046,.562,.395,cloth,.127);
          box(x-.244,floor+.992,u,.085,.101,.389,0x2e91a4);
          rod(x-.261,floor+1.046,u-.141,x-.261,floor+1.046,u+.141,.018,gold);
        }
      }
    }
    // High-level rails and suspended loops follow each side of the aisle.
    const z=k*.344;
    rod(-4.977,2.372,z,3.93,2.372,z,.019,gold);
    for(const x of [-4.862,-2.32,.14,2.589,3.896]){
      const bottom=x<-3?1.06:.416;
      rod(x,bottom,z,x,2.697,z,.018,gold);
      if(x> -3){
        box(x,1.301,z,.067,.131,.061,ink);
        box(x,1.306,z-k*.037,.042,.06,.022,0xdc3632);
      }
    }
    for(let i=0;i<7;i++){
      const x=-2.004+i*.812;
      rod(x,2.376,z,x,2.186,z,.012,ink);
      for(const s of [-1,1])rod(x,2.189,z,x+s*.069,2.058,z,.013,gold);
      rod(x-.069,2.058,z,x+.069,2.058,z,.014,gold);
    }
    for(let j=0;j<5;j++){
      const x=-4.197+j*2.061;
      box(x,2.664,k*.63,1.879,.068,.132,cream);
      box(x,2.626,k*.63,1.789,.012,.097,light,lamps);
    }
    box(3.178,.861,k*.753,1.148,.899,.281,trim);
    box(3.178,1.306,k*.908,1.167,.051,.601,iron);
    rod(2.635,1.336,k*.635,3.721,1.336,k*.635,.025,gold);
  }
  // Fold-up seats along the accessible bay by the entrance.
  for(const x of [.842,1.397,1.952]){
    box(x,1.058,-1.077,.506,.628,.109,dark);
    box(x,.954,-.987,.457,.381,.091,cloth);
    box(x,.695,-1.046,.459,.063,.212,trim);
  }
  rod(.537,1.433,-1.168,2.313,1.433,-1.168,.021,gold);
  operatorSeat(m,cab,dark);
  box(5.693,1.135,.587,.432,.198,1.189,ink);
  box(5.845,.788,.632,.122,.776,1.102,trim);
  box(4.721,.803,.224,1.552,.773,.056,dark);
  box(4.721,1.183,.224,1.556,.056,.082,alloy);
  box(4.137,1.075,.719,.11,1.334,.941,trim);
  rod(4.131,1.783,.27,4.131,1.783,1.196,.023,gold);
  post(5.092,1.246,.198,.051,.277,iron);
  box(5.092,1.392,.161,.241,.244,.28,ink);
  box(4.969,1.397,.161,.009,.183,.217,0x417d86);
  box(5.093,1.414,.014,.116,.112,.023,gold);
  box(5.093,1.414,-.003,.078,.078,.015,ink);
  box(5.787,2.224,.139,.052,.155,.43,ink);
  box(5.756,2.224,.139,.018,.126,.395,alloy);
  post(5.787,2.285,.139,.012,.146,iron);
}
