// Follows the two mapped bends in Ashton Street from the top of the
// pedestrian precinct to Pembroke Place. Distances are in world metres.
import {line,exterior} from './exterior.js';
import {ashtonRoad,westKerb,cedarTangent,cedarBend} from './ashton-plan.js';
import {energyFrontage,energyTrees} from './ashton-planting.js';
import {campusArt} from './campus-art.js';
import {surfaces} from './surfaces.js';

export const roadsideTrees=[
  53.4,-64.3,61.61,-69.31,48.1,-74.17,41.3,-87.1,33.75,-86.58,26.04,-87.66,
  ...energyTrees,41.24,-127.14,
  42.81,-154.36,41.96,-170.93,54.3,-215.72,73.15,-215.31,90.65,-209.85
];

const axis=z=>45.9+.084*Math.max(z+209.2,0);
const steel=0xadb5b6,stone=0xb8afa2,black=0x202932,grey=0x4e5864,white=0xeee9da,yellow=0xe3b744;
export default function ashtonNorth(T,data,buildings,heightAt){
  const mat=surfaces(T),m=exterior(T,buildings,mat);
  const {root,matrix,box,local,post,rod,solid,glass,profile,obstacle,finish}=m;
  const pi=Math.PI,angle=.0838,sphere=new T.SphereGeometry(1,10,6);
  const model=(x,z,a,fn)=>{
    matrix.makeRotationY(a).setPosition(x,heightAt(x,z),z);
    fn(heightAt(x,z));
  };
  const block=(x,z,w,d,h,y)=>obstacle(x,z,w,d,h+y,y-.18);
  // Paint at the height of each corner. Sampling through the centre of a
  // long marking would leave its ends sticking up at a grade change.
  const paint=[],colours=[],indices=[],colour=new T.Color();
  function stripe(A,B,w,tint,h=.022){
    const segment=line(A,B),n=Math.ceil(segment.len/1.25);
    colour.set(tint);
    for(let i=0;i<=n;i++){
      const k=paint.length/3;
      for(const s of [-1,1]){
        const [x,z]=segment.xy(i*segment.len/n,s*w/2);
        paint.push(x,heightAt(x,z)+h,z);colours.push(...colour.toArray());
      }
      if(i)indices.push(k-2,k-1,k,k,k-1,k+1);
    }
  }
  function kerb(edge,a,b,side,lines=true){
    const path=(u,d)=>edge.xy(u,side*d);
    stripe(path(a,3.57),path(b,3.57),.49,0x645e57,.013);
    stripe(path(a,westKerb-.11),path(b,westKerb-.11),.22,stone,.033);
    if(lines)for(const d of [3.02,3.19])stripe(path(a,d),path(b,d),.093,yellow);
    for(let t=a+.7;t<b;t+=.94)stripe(path(t,3.44),path(t,3.625),.012,grey,.039);
  }
  const main=ashtonRoad,end=line([45.9,-209.2],[46.6,-230.5]);
  for(const [side,runs] of [[-1,[[4,46.2],[52,97.24],[106.04,main.len]]],[1,[[0,7],[72,101],[107,main.len]]]]){
    for(const [a,b] of runs)kerb(main,a,b,side);
    kerb(end,0,15.52,side);
  }
  // Turn the kerb around the corner at Cedar. Leave the crossing flush.
  kerb(main,cedarTangent,102.8,-1);
  kerb(main,102.8,106.04,-1,false);
  for(const [d,width,col,h] of [[westKerb-.11,.22,stone,.033],[3.02,.093,yellow,.022],[3.19,.093,yellow,.022]]){
    const arc=cedarBend(d);
    for(let i=1;i<arc.length;i++)stripe(arc[i-1],arc[i],width,col,h);
  }
  // A zebra across the end of Dover Street and another between 360
  // and the two lecture rooms. The raised paving stops at the kerbs.
  for(const [x,z,yaw,d] of [[51.42,-82.74,-1.14,5.74],[47.8,-186.95,angle,7.04]]){
    const lane=(u,v)=>[x+Math.cos(yaw)*u+Math.sin(yaw)*v,z-Math.sin(yaw)*u+Math.cos(yaw)*v];
    for(let j=-3;j<=3;j++)stripe(lane(j*d/7,-1.57),lane(j*d/7,1.57),d/14,white,.036);
    for(const s of [-1,1]){
      if(s===1&&z===-186.95)continue; // Sherrington has its own sloping tactile strip.
      if(s===-1&&z===-186.95){
        // Pale tactile flags sit inside the west kerb, above the brickwork.
        const uv=(a,b)=>main.xy(104.41+a,-westKerb-b);
        stripe(uv(-1.52,.54),uv(1.52,.54),1.06,0xcab18e,.047);
        for(let k=-3;k<=3;k++)stripe(uv(k*.38,.01),uv(k*.38,1.07),.016,0x93836e,.054);
        for(let k=0;k<6;k++)stripe(uv(-1.51,.12+k*.163),uv(1.51,.12+k*.163),.025,0xb39977,.054);
        continue;
      }
      const u=s*(d/2+.56);
      stripe(lane(u,-1.52),lane(u,1.52),1.02,0xb7846e,.027);
      for(let k=0;k<8;k++)stripe(lane(u-.37,k*.37-1.31),lane(u+.37,k*.37-1.31),.035,0x91634d,.033);
    }
  }
  // Diagonal parking alongside the laboratory windows. Keep the spaces
  // at the end clear for access to the entrance and cycle rails.
  const bay=(i,d)=>main.xy(9.56+i*3.04+d*.61,3.31+d);
  for(let i=0;i<=19;i++)stripe(bay(i,0),bay(i,4.02),.084,i>17?yellow:white);
  stripe(bay(0,4.02),bay(19,4.02),.163,stone);
  for(let i=0;i<6;i++)stripe(bay(17.7+i*.207,0),bay(17.01+i*.207,4),.089,yellow);
  // A few occupied bays, with the wheels on the same plane as the
  // markings. Roof length distinguishes the saloons from the hatchbacks.
  const wheel=new T.CylinderGeometry(1,1,1,16).rotateX(pi/2);
  function parked(x,z,yaw,tint,hatch){
    model(x,z,yaw,y=>{
      const dx=Math.cos(yaw),dz=-Math.sin(yaw);
      matrix.elements[1]=(heightAt(x+dx,z+dz)-heightAt(x-dx,z-dz))*.5;
      matrix.elements[9]=(heightAt(x-dz,z+dx)-heightAt(x+dz,z-dx))*.5;
      const back=hatch?-1.54:-1.03,top=hatch?1.529:1.414;
      const tail=hatch?-1.962:-1.771;
      box(0,.245,0,3.72,.164,1.573,black);
      profile([[-2.053,.322],[-1.895,.24],[1.83,.24],[2.11,.36],[2.063,.687],[1.763,.792],
        [1.058,.892],[-.133,.966],[-1.862,.989],[-2.053,.835]],-.869,1.738,tint);
      profile([[tail,.953],[back,top-.069],[back+.3,top],[.25,top-.023],[1.127,.881]],-.765,1.53,0x253341);
      box((back+.26)/2,top-.021,0,.26-back,.094,1.554,tint);
      box(-2.06,.521,0,.048,.171,.513,yellow);
      box(2.091,.495,0,.026,.234,1.11,black);
      box(2.113,.501,0,.047,.123,.532,white);
      for(const s of [-1,1]){
        const v=s*.781;
        rod(tail,.938,v,back,top-.01,v,.057,tint);
        rod(.213,top-.056,v,1.167,.88,v,.043,tint);
        rod(-.432,.95,v,-.503,top,v,.061,black);
        rod(-1.771,.98,v,1.123,.889,v,.022,steel);
        box(.91,.986,s*.905,.207,.112,.217,tint);
        box(-2.027,.786,s*.614,.085,.16,.467,0xb51d25);
        box(-2.077,.802,s*.614,.016,.028,.339,0xf07a56);
        box(2.048,.668,s*.613,.074,.127,.439,0xfffada);
        box(0,.354,s*.868,1.949,.054,.022,black);
        for(const xx of [-1.181,-.296])box(xx,.804,s*.882,.156,.041,.031,steel);
        for(const xx of [-1.342,1.327]){
          solid(wheel,xx,.312,s*.816,.324,.324,.211,0x171a1d);
          solid(wheel,xx,.312,s*.923,.204,.204,.015,steel);
          solid(wheel,xx,.312,s*.935,.135,.135,.015,grey);
          for(let j=0;j<3;j++)m.piece(xx,.312,s*.95,.336,.027,.019,steel,j*1.047);
        }
      }
      block(0,0,4.111,1.836,top,y);
    });
  }
  const cars=[0x334456,0xaeb2b5,0x9e2525,0xecece7,0x293537,0x85827c,0x164b76,0xc3c8cc];
  [1,3,4,7,10,12,13,16].forEach((i,j)=>{
    const pos=bay(i+.5,2.016);
    parked(...pos,angle+Math.atan(.61)+(j%3===1?pi:0),cars[j],j%3!==2);
  });
  finish('Ashton Street · parked cars',108);
  for(const [j,x] of [-76,-73,-67,-64,-60].entries())
    parked(x,-78.67+.088*x,-pi/2-.088+(j%2)*pi,cars[j+1],j%2===0);
  for(let i=0;i<8;i++){
    const x=-77.55+3*i,z=-78.67+.088*x;
    stripe([x+.21,z-2.34],[x-.21,z+2.34],.078,white);
  }
  finish('Dover Street · parked cars',102);

  // Sherrington's inner court. Leave the eastern access road and the
  // turning heads at the end of the four mapped aisles unobstructed.
  const aisles=[[[81.3,-104.5],[110.2,-106.1]],[[80.6,-120.2],[109.2,-121.4]],
    [[78.5,-135.1],[108.2,-136.8]],[[77.8,-151.9],[107.1,-153.4]]];
  for(const [row,ends] of aisles.entries()){
    const lane=line(...ends);
    for(const s of [-1,1]){
      const bay=(i,d)=>lane.xy(i*2.56,s*d);
      stripe(bay(0,7.29),bay(10,7.29),.105,white);
      for(let j=0;j<=10;j++){
        stripe(bay(j,2.59),bay(j,7.29),.079,white);
        if(j===10||(j*7+s+row*11+2)%9>2)continue;
        const facing=(row+j)%2?1:-1;
        parked(...bay(j+.5,4.98),lane.angle+facing*pi/2,cars[(row*11+j+s+2)%cars.length],j%2===1);
      }
    }
  }
  finish('Sherrington · inner court',87);

  energyFrontage(T,m,campusArt(T),heightAt,stripe);
  stripe(main.xy(56,-6.04),main.xy(94,-6.04),3.57,0xaf9989,.014);
  for(const d of [-7.825,-4.255])stripe(main.xy(56,d),main.xy(94,d),.158,stone,.028);
  // Swan-neck lamps on Dover, flat projecting heads on Ashton Street.
  function lamp(x,z,a,swan=false){
    model(x,z,a,y=>{
      const h=swan?5.33:6.28;
      rod(0,-.1,0,0,h,0,.084,black);
      post(0,.643,0,.127,1.36,black);
      if(swan){
        const pt=j=>[.65-.65*Math.cos(pi*j/10),h+.65*Math.sin(pi*j/10),0];
        for(let j=0;j<10;j++)rod(...pt(j),...pt(j+1),.034,black);
        solid(new T.CylinderGeometry(.134,.393,.22,12),1.3,h-.056,0,1,1,1,black);
        solid(sphere,1.3,h-.18,0,.22,.23,.22,0xfff6d7);
      }else{
        rod(0,h-.16,0,.8,h,0,.056,black);
        box(1.05,h,0,.67,.125,.37,black);
        box(1.05,h-.073,0,.62,.04,.31,0xfff6d7);
      }
      block(0,0,.18,.18,h,y);
    });
  }
  for(const z of [-90,-112,-136,-165,-202,-213])lamp(axis(z)-3.82,z,angle);
  for(const z of [-113,-144,-162])lamp(121.72+.067*z,z,pi);
  lamp(...main.xy(117.16,4.1),pi);lamp(61.03,-86.91,pi);
  for(const x of [-101,-79,-56,-28,-2,19])lamp(x,-85.2+.087*x,pi/2,true);
  // The entry controls stand on a narrow island just downhill of the
  // crossing. The raised arm leaves the uphill lane and both walks clear.
  for(const [i,u] of [107.54,110.68].entries()){
    const side=i?-1:1;
    model(...main.xy(u,.805),angle,y=>{
      const x=side*.108,tilt=i?-1.41:0;
      matrix.elements[9]=(heightAt(...main.xy(u-1,.805))-heightAt(...main.xy(u+1,.805)))/2;
      box(0,.042,-side*.785,.794,.129,1.57,stone);
      post(0,.042,0,.397,.129,stone);
      box(0,.111,-side*.785,.676,.015,1.57,0x8d8981);
      post(0,.111,0,.338,.015,0x8d8981);
      box(x,.713,0,.374,1.19,.405,0x33415b);
      box(x,1.317,0,.389,.073,.417,0x263247);
      box(x,1.058,.211,.169,.081,.031,0xbabcbf);
      const arm=(t,w,h,d,col)=>m.piece(x+side*t*Math.cos(tilt),1.158+side*t*Math.sin(tilt),.259,w,h,d,col,tilt);
      const length=i?3.72:2.316;
      arm(length/2,length,.109,.084,white);
      for(let j=0;j<5;j++)arm((j+.5)*length/5,length*.124,.069,.091,0xa62d35);
      post(-x,.744,-side*.881,.058,1.255,black);
      box(-x,1.232,-side*.881,.216,.342,.201,0x252e3f);
      box(-x,1.235,-side*.776,.164,.249,.024,0x495164);
      box(-x,1.298,-side*.757,.078,.022,.012,0x9ec6a5);
      block(0,-side*.652,.785,2.084,1.45,y);
      if(!i)block(x+length/2,.259,length,.093,1.21,y);
    });
  }
  for(const d of [3.51,-3.51]){
    const grate=(u,v)=>main.xy(u,d+v);
    stripe(grate(106.35,0),grate(106.93,0),.292,black,.041);
    for(let i=0;i<9;i++)stripe(grate(106.39+i*.063,-.145),grate(106.39+i*.063,.145),.026,grey,.047);
  }
  for(const [x,z] of [[41.78,-208.8],[49.97,-208.8],[43.54,-189.39],[54.8,-77.1],[62.51,-75.5],[41.14,-86.14],[49.54,-75.23]]){
    model(x,z,0,y=>{
      post(0,.478,0,.093,1.013,black);
      for(let j=0;j<3;j++)post(0,.83+j*.052,0,.096,.028,steel);
      block(0,0,.201,.201,1.02,y);
    });
  }
  // Pembroke Place crossing at the School of Dentistry, with opposite
  // signal heads, tactile slabs and a bus shelter to the west.
  const pembroke=line([7.7,-234.8],[46.6,-230.5]);
  for(const s of [-1,1]){
    const at=(u,v)=>pembroke.xy(18.83+u,v);
    for(let j=0;j<19;j++)stripe(at(1.71*s,j*.56-5.17),at(1.71*s,j*.56-4.95),.116,white,.047);
    stripe(at(-1.6,6.22*s),at(1.6,6.22*s),1.07,0xc98267,.038);
    model(...at(-2.06*s,6.02*s),pembroke.angle+(s<0?pi:0),y=>{
      post(0,1.974,0,.083,4.05,grey);
      box(0,3.038,0,.49,1.395,.29,black);
      for(let j=0;j<3;j++){
        solid(sphere,0,3.462-j*.417,.155,.154,.151,.039,[0xe53e37,0x5b4523,0x24483c][j]);
        box(0,3.625-j*.417,.236,.372,.047,.236,black);
      }
      box(0,1.138,-.07,.244,.364,.24,yellow);
      box(0,1.138,-.199,.216,.32,.021,black);
      block(0,0,.26,.26,3.98,y);
    });
  }
  model(10.91,-243.23,pembroke.angle,y=>{
    for(const x of [-2.56,0,2.56]){
      box(x,1.166,0,.098,2.588,.096,grey);
      box(x,2.331,.67,.093,.116,1.705,grey);
    }
    for(const s of [-1,1]){
      glass(s*1.28,1.33,0,2.48,1.979);
      box(s*2.54,1.25,.71,.038,.043,1.32,yellow);
      local(s*2.53,.68,s*pi/2,()=>glass(0,1.327,0,1.363,1.992));
      box(s*1.255,1.25,0,2.51,.043,.032,yellow);
      block(s*2.54,.67,.089,1.43,2.51,y);
    }
    for(const h of [.312,2.35])box(0,h,0,5.18,.059,.063,grey);
    box(0,2.508,.66,5.42,.119,1.87,grey);
    box(0,2.473,1.61,5.44,.188,.087,yellow);
    box(0,.511,.45,3.891,.11,.39,0xbe773e);
    for(const s of [-1,1])box(s*1.65,.26,.461,.062,.561,.218,black);
    block(0,0,5.18,.138,2.52,y);block(0,.45,3.92,.423,.565,y);
  });
  finish('Ashton Street · crossings and street furniture',164);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(paint,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colours,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const surface=new T.Mesh(geometry,mat.paint);
  surface.name='Ashton Street · kerbs and bays';surface.userData.limit=154;root.add(surface);
  return root;
}
