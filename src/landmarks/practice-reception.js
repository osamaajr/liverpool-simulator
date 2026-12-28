import {clearGlass} from './glazing.js';
import {line} from './exterior.js';
import {practiceDoors} from './grove-court-plan.js';

const slate=0x414a50,aluminium=0x9ca2a2,white=0xf5f4ee,oak=0xb78557;
export const lobbyEnd=8.57,returnWidth=4.31;

// Positions on the two adjoining faces, in metres. Keep the waiting room,
// desk and inner doors in the same coordinate frame as the entrance.
export function practiceReception(T,m,art,p){
  const {orient,box,rod,solid,obstacle,slab,contact,finish}=m;
  const face=line(p[8],p[7]),west=line(p[9],p[8]),pane=new T.PlaneGeometry();
  const glass=clearGlass(T,.19,1.02);
  const draw=(x,y,z,w,h,tile,tint=0xffffff)=>solid(pane,x,y,z,w,h,1,tint,art.material,tile);
  const clear=(x,y,z,w,h)=>solid(pane,x,y,z,w,h,1,0xffffff,glass,m.full);
  const door=Math.hypot(practiceDoors[0]-p[8][0],practiceDoors[1]-p[8][1]);
  const corner=west.xy(west.len-returnWidth,0);
  orient(line([0,0],[1,0]));
  const plan=[p[8],corner,face.xy(-.88,-5.13),face.xy(12.6,-5.13),face.xy(12.6,-.08)];
  slab(plan,.096,.104,0xc49564);
  slab(plan,3.89,.11,0xf7f4de);
  orient(face);
  box(5.77,1.95,-5.03,13.61,3.78,.16,0xedeadc);
  box(12.47,1.95,-2.53,.14,3.78,5.03,0xedeadc);
  box(5.77,.17,-4.936,13.61,.16,.03,slate);
  box(10.53,1.95,-.21,3.94,3.78,.09,0xe8e5d7);
  for(let j=0;j<24;j++)box(5.99,.097,-.209*j-.11,12,.002,.009,0xab815a);
  for(const x of [1.7,5.56,8.41,11.41]){
    box(x,3.741,-2.63,1.51,.082,.56,aluminium);
    box(x,3.694,-2.63,1.43,.023,.47,0xfffee8);
  }
  for(const x of [1.36,4.67,11.48]){
    box(x,1.23,-4.893,1.124,2.34,.117,0x537974);
    box(x,1.203,-4.811,.98,2.196,.069,0xd9ad7c);
    box(x+.34,1.129,-4.759,.186,.036,.085,slate);
    box(x,1.77,-4.764,.383,.204,.041,white);
  }
  // Linked waiting seats run along the window. The seat backs and the
  // depth of the reveals stay visible when passing the glazed corner.
  for(let row=0;row<2;row++){
    const x0=.55+2.81*row;
    box(x0+.923,.456,-.72,2.42,.094,.087,slate);
    for(const x of [x0+.163,x0+1.69]){
      box(x,.272,-.72,.079,.362,.082,slate);
      box(x,.127,-.74,.129,.054,.521,slate);
    }
    for(let j=0;j<4;j++){
      const x=x0+j*.61;
      box(x,.561,-.73,.561,.077,.495,0x9d9891);
      box(x,.864,-.471,.561,.554,.074,0xb4aca1);
      for(let k=0;k<4;k++)box(x,.73+k*.092,-.429,.429,.016,.014,0x858785);
    }
  }
  box(2.65,.58,-4.21,.86,.079,.55,oak);
  for(const s of [-1,1])box(2.65+s*.39,.334,-4.21,.049,.47,.55,slate);
  // Full and lowered sections of the blue counter, beyond the inner set.
  for(const [x,w,h] of [[8.34,1.15,.75],[10.28,2.73,1.11]]){
    box(x,.096+h/2,-3.22,w,h,.69,0x85aec2);
    box(x,.096+h,-3.22,w+.049,.064,.806,oak);
    box(x,.166,-2.857,w,.128,.057,slate);
    for(const s of [-1,1])box(x+s*(w/2-.032),.096+h/2,-2.85,.064,h,.071,oak);
  }
  draw(10.28,.727,-2.845,1.67,.426,art.welcome);
  draw(9.13,2.433,-4.909,1.82,.394,art.desk);
  box(9.86,1.351,-3.26,.066,.268,.067,slate);
  box(9.86,1.568,-3.26,.646,.388,.075,0x202632);
  box(8.46,.975,-3.21,.25,.214,.261,slate);
  function screen(start,w,n,h){
    box(start+w/2,.49,0,w,.852,.149,0x535d63);
    clear(start+w/2,(h+.913)/2,0,w,h-.913);
    for(let i=0;i<=n;i++)box(start+i*w/n,h/2,0,.071,h,.177,slate);
    for(const y of [.911,2.336,h-.069])box(start+w/2,y,0,w,.076,.151,slate);
  }
  screen(0,door-.95,6,3.79);
  orient(west);screen(west.len-returnWidth,returnWidth,5,3.79);
  orient(face);
  // A short recessed lobby, not a pair of display doors on an opaque wall.
  box(door,2.807,-.091,2.179,.805,.214,slate);
  box(door,3.524,-.072,2.137,.653,.163,0x586467);
  for(const s of [-1,1]){
    const x=door+s*.92;
    box(x,1.257,-.122,.15,2.44,.408,slate);
    // Glazed sidelights separate the lobby from the chairs.
    box(x,.44,-1.083,.106,.705,1.67,slate);
    m.local(x,-1.083,s*Math.PI/2,()=>{
      clear(0,1.589,0,1.667,1.607);
      for(const u of [-.826,.826])box(u,1.267,0,.069,2.367,.103,slate);
      box(0,1.067,0,1.651,.063,.074,aluminium);
    });
    box(x,3.076,-1.066,.104,1.349,1.63,0xeae9dc);
  }
  box(door,2.522,-1.087,1.79,.119,1.719,white);
  box(door,.101,-1.076,1.778,.011,1.63,0x575953);
  for(const z of [-.216,-1.908]){
    box(door,.098,z,1.77,.019,.216,aluminium);
    for(const s of [-1,1]){
      const x=door+s*.422;
      clear(x,1.253,z,.781,2.124);
      for(const a of [-1,1])box(x+a*.401,1.249,z,.051,2.299,.122,slate);
      for(const y of [.175,2.354])box(x,y,z,.82,.116,.109,slate);
      box(x,1.039,z+.061,.791,.092,.015,0x96a6a6);
      for(let j=-2;j<=2;j++)box(x+j*.142,1.028,z+.077,.041,.041,.007,white);
      rod(door+s*.116,.936,z+.153,door+s*.116,1.365,z+.153,.023,aluminium);
      for(const y of [.954,1.35])rod(door+s*.116,y,z+.062,door+s*.116,y,z+.158,.02,slate);
      if(z>-.5)draw(x,1.603,z+.074,.475,.085,art.automatic);
    }
  }
  box(door,2.397,-.067,1.768,.121,.144,0x20292e);
  draw(door,2.747,.024,1.102,.258,art.entrance);
  box(door-.938,1.26,.096,.104,.129,.061,0x1c2226);
  box(door+.925,1.48,.096,.149,.247,.066,aluminium);
  box(door+.925,1.49,.132,.105,.128,.012,slate);
  box(door+1.19,.646,.827,.167,1.153,.167,aluminium);
  box(door+1.19,1.088,.919,.123,.166,.044,slate);
  obstacle(door+1.19,.827,.17,.17,1.223);
  box(door,3.231,.641,2.49,.132,1.47,slate);
  box(door,3.148,.713,.668,.045,.132,white);
  contact(door,.084,.047,2.79,1.51);
  orient(line([0,0],[1,0]));
  finish('Veterinary Practice · corner waiting room and double entrance lobby',154);
}
