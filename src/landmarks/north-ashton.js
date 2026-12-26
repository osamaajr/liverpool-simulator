import {brownlowStreet} from './brownlow-street.js';
import {cornerTree} from './boiler-plan.js';
import {courtTrees} from './waterhouse-plan.js';
// Follows the two mapped bends in Ashton Street from the top of the
// pedestrian precinct to Pembroke Place. Distances are in world metres.
import {line,exterior} from './exterior.js';
import {ashtonRoad} from './ashton-plan.js';
import {energyTrees} from './ashton-planting.js';
import {ashtonSurface} from './ashton-road.js';
import {street,fleet} from './ashton-street-plan.js';
import {doverStreet} from './dover-street.js';
import {trees} from './dover-plan.js';
import {surfaces} from './surfaces.js';

export const roadsideTrees=[
  ...trees.flat(),...courtTrees.flat(),
  ...energyTrees,...cornerTree,
  42.81,-154.36,41.96,-170.93,54.3,-215.72
];

const steel=0xadb5b6,stone=0xb8afa2,black=0x202932,grey=0x4e5864,white=0xeee9da,yellow=0xe3b744;
export default function ashtonNorth(T,data,buildings,heightAt){
  const mat=surfaces(T),m=exterior(T,buildings,mat);
  const {root,matrix,box,local,post,rod,solid,profile,obstacle,finish}=m;
  const pi=Math.PI,angle=ashtonRoad.angle-pi/2,sphere=new T.SphereGeometry(1,10,6);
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
  const main=ashtonRoad;
  root.add(doverStreet(T,buildings,heightAt));
  root.add(brownlowStreet(T,buildings,heightAt));
  ashtonSurface(T,m,mat,heightAt);
  // A few occupied bays, with the wheels on the same plane as the
  // markings. Roof length distinguishes the saloons from the hatchbacks.
  const wheel=new T.CylinderGeometry(1,1,1,16).rotateX(pi/2);
  function parked(x,z,yaw,tint,hatch,lift=.027){
    model(x,z,yaw,y=>{
      matrix.elements[13]+=lift;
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
  for(const [x,z,yaw,i,hatch] of fleet)parked(x,z,yaw,cars[i],hatch);
  parked(...street(123.29,4.58),main.angle-Math.PI,cars[0],true);
  finish('Ashton Street · parked cars',108);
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
        parked(...bay(j+.5,4.98),lane.angle+facing*pi/2,cars[(row*11+j+s+2)%cars.length],j%2===1,0);
      }
    }
  }
  finish('Sherrington · inner court',87);

  // Swan-neck lamps on Dover, flat projecting heads on Ashton Street.
  function lamp(x,z,a,swan=false){
    model(x,z,a,y=>{
      const h=swan?5.33:6.28;
      rod(0,-.1,0,0,h,0,.084,black);
      post(0,.643,0,.127,1.36,black);
      if(swan){
        for(const side of [-1,1]){
          const y=h+(side>0?-.851:0);
          const pt=j=>[side*.54*(1-Math.cos(pi*j/10)),y+.621*Math.sin(pi*j/10),0];
          for(let j=0;j<10;j++)rod(...pt(j),...pt(j+1),.034,black);
          rod(0,y-.342,0,side*.318,y+.56,0,.022,black);
          solid(new T.CylinderGeometry(.134,.377,.22,12),1.08*side,y-.056,0,1,1,1,black);
          post(1.08*side,y-.171,0,.391,.044,black);
          solid(sphere,1.08*side,y-.194,0,.22,.166,.22,0xfff6d7);
        }
      }else{
        rod(0,h-.16,0,.8,h,0,.056,black);
        box(1.05,h,0,.67,.125,.37,black);
        box(1.05,h-.073,0,.62,.04,.31,0xfff6d7);
      }
      block(0,0,.18,.18,h,y);
    });
  }
  for(const u of [26.8,54.58,81.7,118.5])lamp(...main.xy(u,-3.99),angle);
  for(const z of [-113,-144,-162])lamp(121.72+.067*z,z,pi);
  lamp(...main.xy(117.16,4.1),pi);lamp(61.03,-86.91,pi);
  // Paired swan necks run along Dover at two different heights.
  for(const x of [-87.3,-69.6,-54.8,-28,1.2,19,36.72])lamp(x,-87.22+.089*x,-.089,true);
  // Mesh panels either side of the clear approach to the glazed doors.
  for(const u of [19.14,22.31,27.23]){
    model(...main.xy(u,-13.25),main.angle,y=>{
      for(const s of [-1,1]){
        box(s*.779,.528,0,.062,1.154,.096,steel);
        box(s*.779,.064,0,.17,.072,.25,grey);
      }
      for(const h of [.162,1.084])box(0,h,0,1.58,.056,.097,steel);
      for(let k=-9;k<=9;k++)box(.077*k,.623,0,.014,.891,.014,0x939d9d);
      for(let k=1;k<9;k++)box(0,.162+.102*k,0,1.522,.012,.021,steel);
      block(0,0,1.61,.17,1.12,y);
    });
  }
  // The entry controls stand on a narrow island just downhill of the
  // crossing. The raised arm leaves the uphill lane and both walks clear.
  const sign=mat.canvas(192,272);
  sign.fillStyle='#f8f8f2';sign.fillRect(0,0,192,272);
  sign.fillStyle='#224e87';sign.fillRect(0,0,192,18);sign.fillRect(37,36,118,118);
  sign.fillStyle='white';sign.font='bold 105px sans-serif';sign.textAlign='center';sign.fillText('P',96,134);
  sign.fillStyle='#445d74';
  for(const [i,w] of [144,125,106].entries())sign.fillRect(96-w/2,183+i*21,w,8);
  const badge=new T.MeshLambertMaterial({map:mat.texture(sign)});
  const plaque=new T.PlaneGeometry();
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
      local(x,side*.211,i?pi:0,()=>{
        box(0,.691,.01,.471,.687,.042,grey);
        solid(plaque,0,.691,.033,.441,.643,1,white,badge,m.full);
        box(0,1.266,.009,.21,.043,.029,i?0x85c87c:0xf55941);
      });
      const arm=(t,w,h,d,col)=>m.piece(x+side*t*Math.cos(tilt),1.158+side*t*Math.sin(tilt),side*.259,w,h,d,col,tilt);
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
  for(const [x,z] of [[41.78,-208.8],[49.97,-208.8],[43.54,-189.39]]){
    model(x,z,0,y=>{
      post(0,.478,0,.093,1.013,black);
      for(let j=0;j<3;j++)post(0,.83+j*.052,0,.096,.028,steel);
      block(0,0,.201,.201,1.02,y);
    });
  }
  finish('Ashton Street · crossings and street furniture',164);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(paint,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colours,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const surface=new T.Mesh(geometry,mat.paint);
  surface.name='Sherrington · inner parking bays';surface.userData.limit=154;root.add(surface);
  return root;
}
