import {rng} from '../geom.js';
import {bicycle} from './bicycle.js';
import {section,coffeeRow,coffeeLane,coffeeBays,coffeeTrees} from './myrtle-plan.js';

// Between Chatham and Vine there are three distinct parallel surfaces.
// The through footway and the shop drive join only at the dropped kerbs.
export function coffeeFront(T,m,mat,{patch,run,strip,stripe}){
  const {local,solid,box,obstacle,post,rod}=m;
  const r=rng(22963),ash=0xb2aba1,iron=0x394447,white=0xe8e5d9;
  const point=(x,d)=>[x,section(x)[1]+d];
  const quad=(x,X,d,D)=>[point(x,d),point(X,d),point(X,D),point(x,D)];
  const plane=new T.PlaneGeometry().rotateX(-Math.PI/2);
  patch(quad(198.9,243.42,4.02,7.46),.046,mat.asphalt,0xe0dfda);
  strip(point(199,4.94),point(243.39,4.94),.63,.049,mat.flags,0xd9d5d1);
  patch(coffeeLane,.051,mat.flags,0xb2b2b4);
  for(let i=2;i<coffeeLane.length-1;i++)stripe(coffeeLane[i],coffeeLane[i+1],.137,ash,.061);
  for(const x of [coffeeBays[0]-2.08,...coffeeBays.map(x=>x+2.08)]){
    local(x,coffeeRow(x),.592,()=>{
      for(let j=-2;j<=2;j++)box(j*.89,.057,0,.397,.006,.078,0xbcb6ab);
    });
  }
  const bed=[point(204.52,6.53),point(205.03,5.93),point(240.98,5.93),
    point(241.88,6.36),point(241.78,6.88),point(241.2,7.26),point(205.05,7.26)];
  patch(bed,.067,mat.chip,0x856c4c);
  for(let i=0;i<bed.length;i++)stripe(bed[i],bed[(i+1)%bed.length],.14,ash,.088);
  run(point(204.9,6.58),point(241.58,6.58),len=>obstacle(0,0,len,1.19,.61));
  const leaf=new T.IcosahedronGeometry(1,0);
  for(let x=205.21;x<241.46;x+=.29){
    const h=.42+.171*Math.sin(x*2.16)+r()*.23;
    for(const side of [-1,1]){
      const z=section(x)[1]+6.58+side*(.14+r()*.14);
      solid(leaf,x,.074+h*.46,z,.26+r()*.19,h*.62,.338,side<0?0x77934d:0x618044,mat.shrub);
    }
  }
  for(const [x,z] of coffeeTrees){
    for(let i=0;i<72;i++){
      const u=x+r()*6-3,v=z-.76-r()*.49;
      local(u,v,r()*Math.PI,()=>solid(plane,0,.054,0,.049+r()*.09,1,.034+r()*.05,
        [0x92603b,0xa57948,0x776d3e][i%3]));
    }
  }

  // Split the long lay-by outside the Subway end of the halls.
  const paint=mat.canvas(1024,128);
  paint.font='bold 110px Arial';paint.fillStyle='#ece7d8';
  paint.textAlign='center';paint.textBaseline='middle';
  paint.fillText('LOADING    ONLY',261,66,488);paint.fillText('DISABLED',769,66,414);
  const ink=new T.MeshLambertMaterial({map:mat.texture(paint),alphaTest:.46,vertexColors:true});
  for(const [i,x] of [198.91,209.97].entries()){
    local(...point(x,-3.11),-.057,()=>solid(plane,0,.039,0,i?4.68:6.9,1,.62,white,ink,[i*.5,0,.5,1]));
  }
  for(const x of [194.36,203.6,216.27])for(const z of [-5.36,-4.32])
    stripe(point(x,z),point(x-.038,z+.628),.084,white,.035);
  // Mint bikes face along the kerb, with front baskets and rear guards.
  const bike=bicycle(T,m);
  for(const [i,x] of [220.32,222.36,224.53,227.11].entries()){
    local(...point(x,-4.212),[-.22,.02,-.17,.06][i],()=>{
      bike(0x30cf90,({box,rod})=>{
        rod(0,.318,0,.4,.761,0,.058,0x54db9f);
        box(.591,.89,0,.338,.24,.36,iron);
        box(.591,1.021,0,.352,.045,.38,0x25282a);
        box(-.537,.639,0,.477,.166,.104,0x49d093);
        box(-.53,.631,.06,.186,.066,.015,white);
        for(const y of [.853,.921])box(.596,y,.183,.288,.018,.019,0x62797a);
      });
      obstacle(0,0,1.79,.54,1.09);
    });
  }
  local(...point(218.81,-4.18),-.054,()=>{
    post(0,1.32,0,.041,2.61,iron);
    box(0,2.42,0,.352,.483,.037,0x239267);
    for(const h of [2.37,2.5])box(0,h,.026,.23,.033,.017,white);
    obstacle(0,0,.113,.113,2.7);
  });
}
