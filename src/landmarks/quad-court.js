import {cycleGreen} from './bicycle.js';
// Courtyard furniture follows the axes of the four surrounding façades.
// Local +z points into the court. Keep the approaches to the two vaults free.
import {exterior,line} from './exterior.js';
import {campusArt} from './campus-art.js';
import {broadleafTrees} from '../planting.js';
import {rng} from '../geom.js';

export function quadCourt(T,buildings){
  const materials=campusArt(T),{shrub}=materials;
  const {sit,root,local,orient,box,post,solid,arc,slab,obstacle,profile,rod,finish}=exterior(T,buildings,materials);
  const r=rng(1973),pi=Math.PI,iron=0x292930,silver=0x909490,stone=0xc5b399,earth=0x574236;
  const ball=new T.IcosahedronGeometry(1,1);
  function fence(x,z,w){
    for(const y of [.22,.967])box(x,y,z,w,.05,.061,iron);
    const n=Math.ceil(w/.148);
    for(let j=0;j<=n;j++){
      const X=x+(j/n-.5)*w;
      box(X,.585,z,.029,1.04,.029,iron);
      if(j%6===0)post(X,.586,z,.037,1.17,iron);
    }
    obstacle(x,z,w,.092,1.13);
  }
  function cycles(x,z,n,bike=false){
    const tyre=new T.TorusGeometry(.326,.024,5,22);
    for(let i=0;i<n;i++)local(x+i*.951,z,pi/2,()=>{
      for(const s of [-1,1]){
        post(.38*s,.407,0,.027,.791,silver);
        post(.38*s,.042,0,.069,.056,iron);
      }
      box(0,.797,0,.79,.053,.053,silver);
      obstacle(0,0,.84,.09,.83);
      if(!bike||i!==n-1)return;
      local(.05,.157,.08,()=>{
        for(const u of [-.543,.543]){
          solid(tyre,u,.369,0,1,1,1,iron);
          for(let j=0;j<9;j++){
            const a=j*pi/9,dx=.313*Math.cos(a),dy=.313*Math.sin(a);
            rod(u-dx,.369-dy,0,u+dx,.369+dy,0,.004,silver);
          }
        }
        const frame=[[-.543,.369],[-.074,.347],[.409,.878],[-.229,.858],[-.543,.369]];
        for(let j=1;j<frame.length;j++)rod(...frame[j-1],0,...frame[j],0,.022,cycleGreen);
        rod(-.074,.347,0,-.255,1.013,0,.024,iron);
        rod(.543,.369,0,.376,1.131,0,.021,silver);
        box(-.239,1.022,0,.236,.072,.129,iron);
        box(.376,1.121,0,.047,.048,.491,iron);
        obstacle(0,0,1.76,.32,1.14);
      });
    });
  }
  function grate(x,z){
    box(x,.017,z,.416,.03,.416,iron);
    for(let k=-3;k<=3;k++)box(x+.051*k,.034,z,.022,.008,.38,0x716961);
  }
  function palm(x){
    post(x,1.09,0,.067,1.78,earth);
    const leaf=new T.ConeGeometry(1,1,4);
    for(let i=0;i<48;i++){
      const a=i*2.4,h=.78*r()-.26,b=.32+.29*r(),dx=b*Math.cos(a),dz=b*Math.sin(a);
      const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(dx,h,dz).normalize());
      solid(leaf,x+dx/2,1.971+h/2,dz/2,.048,Math.hypot(b,h),.035,[0x63782d,0x395431,0x284229][i%3],undefined,null,q);
    }
  }
  function planter(x,z,w,a){
    local(x,z,a,()=>{
      box(0,.103,0,w,.182,1.19,stone);
      box(0,.198,0,w-.187,.046,.99,earth);
      for(let j=.23;j<w-.22;j+=.17){
        const u=j-w/2;
        if(Math.abs(u)>2.27)solid(ball,u,.229,(r()-.5)*.44,.14,.065+r()*.09,.254,0x99a267,shrub);
      }
      box(0,.376,0,4.41,.364,1.16,0x684638);
      for(const s of [-1,1]){
        box(0,.55,s*.574,4.59,.091,.095,stone);
        palm(s*1.778);
        for(const u of [-1.89,-.87,.87,1.89])box(u,.362,s*.602,.059,.689,.079,silver);
      }
      for(let j=0;j<13;j++)solid(ball,(j-6)*.336,.603,0,.398,.27,.461,0xb2bf90,shrub);
      for(let j=0;j<144;j++){
        const u=(r()-.5)*4.37,v=(r()-.5)*.851;
        solid(ball,u,.867-.588*v*v+.083*r(),v,.064,.067,.062,[0xbb2037,0xfa4850,0x952139,0xffede1][j%4]);
      }
      obstacle(0,0,w,1.17,.47);
      obstacle(0,0,4.46,1.19,1.06);
      for(const s of [-1,1])obstacle(s*1.778,0,.19,.19,2.1);
    });
  }
  orient(line([-1.3,-31.8],[18.3,-33.8]));
  fence(6.91,1.18,12.84);fence(20.49,1.39,4.52);
  for(const x of [.49,13.33,18.23,22.75])local(x,.71,pi/2,()=>fence(0,0,.97));
  cycles(24.09,1.76,5,true);
  // Red Between. Thin folded plates stand proud of the scarlet base.
  local(16.67,2.74,-.54,()=>{
    const red=0xdf1b27,light=0xff3334,deep=0x9f1421;
    slab([[-1.57,-1.41],[1.56,-1.41],[1.56,1.54],[-1.57,1.54]],.057,.05,red);
    for(const s of [-1,1])local(-.32*s,0,s*.38,()=>{
      profile([[-1.21,.08],[-.37,2.92],[-.12,3.11],[.08,2.36],[-.64,.11]],s*.32,.076,s>0?red:deep);
      profile([[-.64,.42],[-.15,2.66],[.13,2.31],[.03,1.17]],s*.31,.39,light);
      rod(-.078,2.947,s*.34,.31,.081,s*1.69,.044,red);
    });
    local(.76,-.29,-.38,()=>{
      profile([[-.49,1.03],[-.16,2.48],[.13,1.39],[.57,2.33],[.71,1.33],[.48,.94]],0,.153,deep);
      solid(new T.CylinderGeometry(.724,.601,.16,15),0,1.084,0,1,1,1,red);
      for(const x of [-.37,.4])rod(x,.083,0,x,1.939,.28,.066,red);
    });
    obstacle(0,0,2.88,2.89,2.93);
  });
  planter(8.78,4.37,10.7,.112);planter(24.88,4.57,10.87,-.103);
  for(const x of [2.6,12.9,19.3,30.2])grate(x,7.44);

  // Low parapets curl back to meet the Ashton doorway.
  orient(line([29.4,-22.5],[31.7,8.5]));
  const mid=15.542;
  for(const s of [-1,1]){
    const x=mid+9.61*s;
    box(x,.339,2.218,10.92,.647,.338,0x947361);
    box(x,.691,2.218,11.07,.117,.421,stone);
    box(x,.048,1.24,10.91,.073,1.602,earth);
    obstacle(x,1.38,10.92,2.01,.79);
    box(mid+15*s,.424,1.217,.43,.814,2.41,stone);
    for(let j=0;j<17;j++)solid(ball,x+.606*(j-8),.399,1.26,.51,.339+r()*.222,.686,0x9faf7b,shrub);
    local(mid+4.15*s,1.051,-s*pi/4,()=>{
      arc(0,0,1.33,pi/4,.015,.658,.341,0x947361);
      arc(0,0,1.379,pi/4,.65,.755,.444,stone);
      for(let i=-2;i<=2;i++)local(0,0,i*pi/10,()=>obstacle(0,1.15,.396,.416,.76));
    });
    grate(mid+s*6.3,4.14);
  }
  // West court, beyond the entrance of Harrison Hughes.
  const west=line([-16.2,22.4],[-20.5,-5.7]);
  orient(west);
  cycles(15.28,1.35,1,true);
  cycles(24.19,1.56,4,true);
  for(const x of [2.16,17.8,23.5])grate(x,3.93);
  orient(line([-35.4,-22.8],[-.6,-25.9]));
  cycles(22.4,1.93,4);fence(30.61,1.21,6.91);
  // Keep the arches clear. The young trees line the north return.
  const north=line([-35.4,-22.8],[-.6,-25.9]);
  for(const [axis,trees] of [
    [west,[[31.05,1.9,.68],[35.26,1.92,.66]]],
    [north,[15.55,19.42,23.31,27.19,31.07].map(x=>[x,3.32,.65])]
  ]){
    orient(axis);
    root.add(broadleafTrees(buildings,trees.map(([x,z,k])=>[...axis.xy(x,z),k,true,true])));
    for(const [x,z] of trees){
      box(x,.031,z,1.45,.05,1.46,earth);
      for(let i=-7;i<=7;i++)box(x+i*.1,.065,z,.055,.022,1.42,iron);
    }
  }
  // Terminate the two diagonal bands at iron drain covers.
  orient(line([0,0],[1,0]));
  for(const [x,z] of [[-22,-19],[-4,-21],[-10,30],[12,24],[37,-29.8],[-37,-12]])grate(x,z);
  // Curved timber seat and two sweeps of box beside the Victoria Building.
  orient(line([34.1,26.7],[-6.19,31.64]));
  local(21.17,4.98,0,()=>{
    for(let i=0;i<6;i++)arc(0,-4.12,4.4-i*.103,.333,.469,.55,.091,0x8d5036);
    for(const a of [-.295,0,.295])local(0,-4.12,a,()=>{
      box(0,.246,4.09,.166,.46,.617,stone);
      obstacle(0,4.09,1.06,.61,.55);
      sit(0,.55,4.11,.95);
    });
  });
  for(const s of [-1,1])local(21.17,-39,0,()=>{
    const radius=s<0?43.31:45.22;
    local(0,0,s*.213,()=>{
      arc(0,0,radius,.154,.018,.221,1.39,stone);
      arc(0,0,radius-.086,.152,.212,.254,1.21,earth);
      for(let i=-10;i<=10;i++)local(0,0,i*.01452,()=>{
        solid(ball,0,.481,radius-.693,.606,.372+r()*.213,.635,0x9bb07f,shrub);
        obstacle(0,radius-.687,.655,1.32,.891);
      });
    });
  });
  for(const x of [1.39,15.23,20.49,33])grate(x,5.63);
  finish('Quadrangle · Red Between, gardens and street furniture');
  return root;
}
