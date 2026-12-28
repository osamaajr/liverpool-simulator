// Abercromby Wing entrance, in the same east/south frame as Chatham Street.
// The sloping paving and the flat plaza meet along ONE diagonal wall.
// The other side of the approach is flush with the planted bank.
import {deck} from './library-steps.js';
import {rng} from '../geom.js';

export const entry={west:8.6,centre:11.44,head:8.9,rise:.17,tread:.42,count:4,
  topX:14.86,toeX:12.92,toe:20.1,link:25.45,wing:21.28,returnZ:15.76};
const {west,centre,head,rise,tread,count,topX,toeX,toe,link,wing,returnZ}=entry;
const foot=head+(count-1)*tread;
export const lower=deck-rise*count;
const fraction=z=>Math.max(0,Math.min(1,(z-head)/(toe-head)));
export const divider=z=>topX+(toeX-topX)*fraction(z);
export const rampHeight=z=>deck-(deck-lower)*fraction(z);
export const verge=z=>z<head?22.34-(z-2.2)*1.63/(head-2.2):Math.max(15.26,20.71-.22*(z-head));
export const fade=z=>Math.min(1,Math.max(0,(60-z)/8));
const stairs=z=>deck-rise*Math.max(0,Math.min(count,Math.ceil((z-head)/tread)));
export function entranceLevel(x,z){
  if(x>(z<returnZ?link:wing))return 0;
  if(z<=head)return deck;
  if(z>=toe)return lower*fade(z);
  return x>=divider(z)?rampHeight(z):stairs(z);
}
// The OSM route extends beyond the inclined surface at both ends.
export const rampApproach=[[8.92,30.13],[14.83,22.08],[17.87,9.33],[18.35,.46],[12.83,.53],[12.89,.12]];
export const rampStop=rampApproach[1];

function pavingMaterial(T,materials){
  const c=materials.canvas(512,512),r=rng(1593117784);
  c.fillStyle='#918d83';c.fillRect(0,0,512,512);
  for(let j=0;j<12;j++)for(let i=0;i<8;i++){
    const start=i*64-(j%2)*32,y=Math.round(j*512/12),h=Math.round((j+1)*512/12)-y;
    const v=194+Math.round(17*r());
    for(const x of start<0?[start,start+512]:[start]){
      c.fillStyle='rgb('+(v+9)+','+(v+3)+','+(v-9)+')';
      c.fillRect(x,y,63,h-1);
      c.fillStyle='#fffbea73';c.fillRect(x,y,63,1);
    }
  }
  const pixels=c.getImageData(0,0,512,512);
  for(let i=0;i<pixels.data.length;i+=4){
    const noise=28*(r()-.5);
    for(let j=0;j<3;j++)pixels.data[i+j]+=noise;
  }
  c.putImageData(pixels,0,0);
  const flags=new T.MeshLambertMaterial({map:materials.texture(c),vertexColors:true});
  flags.userData.uv=true;
  return flags;
}

export function libraryEntrance(T,m,materials,aggregate,turf,tactile){
  const {box,rod,post,solid,local,obstacle}=m;
  const silver=0xb8bdbe,steel=0x747b7f,trim=0x797d81;
  const flags=pavingMaterial(T,materials);
  // Four actual corners, including the two different widths at the top
  // and bottom of the slope. World-aligned bond continues across seams.
  const quad=new T.PlaneGeometry(),{position,uv}=quad.attributes;
  function patch(points,colour,mat=flags,side=false){
    for(let i=0;i<4;i++){
      const [x,y,z]=points[i];
      position.setXYZ(i,x,y,z);
      if(side)uv.setXY(i,x+z,y);
      else if(mat===flags)uv.setXY(i,x/4.56,z/4.56);
      else uv.setXY(i,x,z);
    }
    quad.computeVertexNormals();
    solid(quad,0,0,0,1,1,1,colour,mat);
  }
  function strip(z,Z,x,X,u,U,h,H,col=0xfffdf8,mat=flags){
    patch([[x,h+.005,z],[X,h+.005,z],[u,H+.005,Z],[U,H+.005,Z]],col,mat);
  }
  // The café and entrance share the same upper landing. The slate edge
  // turns the corner of the link, then runs down beside the tree bed.
  strip(-1.55,2.2,2.94,link,2.94,link,deck,deck);
  strip(head,10.2,2.94,west,2.94,west,deck,deck);
  const breaks=[2.2,head,returnZ,toe,head+(20.71-15.26)/.22,52,60];
  for(let i=1;i<breaks.length;i++){
    const z=breaks[i-1],Z=breaks[i],top=Z<=head,low=z>=toe;
    const x=top?2.94:low?west:divider(z),u=top?2.94:low?west:divider(Z);
    const X=verge(z),U=verge(Z),wall=z>=returnZ?wing:link;
    const h=rampHeight(z)*fade(z),H=rampHeight(Z)*fade(Z);
    const edge=top||low?0:.58;
    strip(z,Z,x+edge,X-.39,u+edge,U-.39,h,H);
    if(edge)strip(z,Z,x,x+edge,u,u+edge,h,H,trim,aggregate);
    strip(z,Z,X-.39,X,U-.39,U,h,H,trim,aggregate);
    strip(z,Z,X,wall,U,wall,h,H,0xc8daac,turf);
    if(!top&&!low)strip(z,Z,west,x,west,u,lower,lower);
  }
  strip(1.81,2.2,22.34,link,22.34,link,deck+.003,deck+.003,trim,aggregate);

  // The four treads terminate at the angled cheek. Its exposed depth
  // decreases from the height of the steps to nothing at the lower end.
  for(let i=0;i<count;i++){
    const z=head+i*tread,Z=i===count-1?toe:z+tread,x=divider(z),X=divider(Z);
    const y=deck-i*rise;
    if(i<count-1)strip(z,Z,west,x,west,X,y-rise,y-rise);
    patch([[west,y+.005,z],[x,y+.005,z],[west,y-rise+.004,z],[x,y-rise+.004,z]],
      0xd5cdbf,aggregate,true);
    box((west+x)/2,y+.009,z-.029,x-west,.009,.058,0x646264);
    for(let j=1;j<12;j++)box(west+(x-west)*j/12,y-rise/2,z+.004,.008,rise,.009,0x91887c);
    patch([[x,rampHeight(z)+.006,z],[X,rampHeight(Z)+.006,Z],[x,y-rise,z],[X,y-rise,Z]],
      0x88878a,aggregate,true);
  }
  tactile(west+.025,head-.61,topX-west-.15,0,deck);
  tactile(west+.025,foot+.61,divider(foot+.99)-west-.11,0,lower);

  // One polished rail separates the two routes. It follows the whole
  // slope, including a short level return above the first step.
  const dividerAngle=Math.atan2(toeX-topX,toe-head);
  const run=Math.hypot(toeX-topX,toe-head);
  const offset=.122,topRail=.962;
  local(topX+offset,head,dividerAngle,()=>{
    for(let i=0;i<=9;i++){
      const z=run*i/9,h=rampHeight(head+(toe-head)*i/9);
      post(0,h+topRail/2,z,.028,topRail,silver);
      post(0,h+.024,z,.067,.037,steel);
    }
    rod(0,deck+topRail,0,0,lower+topRail,run,.037,silver);
    rod(0,deck+topRail,-.58,0,deck+topRail,0,.037,silver);
    post(0,deck+topRail/2,-.58,.029,topRail,silver);
    obstacle(0,(run-.58)/2,.075,run+.58,deck+topRail);
  });

  // At each end the grip runs level past the nosing. The central pair
  // is carried by shared standards, with single rails on the two sides.
  for(const [x,dx] of [[west+.117,0],[centre,0],[topX-.137,divider(foot)-topX]]){
    const middle=x===centre;
    for(const gap of middle?[-.082,.082]:[0]){
      const a=x+gap,b=a+dx;
      rod(a,deck+.92,head-.42,a,deck+.92,head,.032,silver);
      rod(a,deck+.92,head,b,lower+.92,foot,.032,silver);
      rod(b,lower+.92,foot,b,lower+.92,foot+.413,.032,silver);
    }
    for(const [u,z,h] of [[x,head-.24,deck],[x+dx,foot+.23,lower]]){
      post(u,h+.456,z,.024,.912,silver);
      post(u,h+.023,z,.057,.032,steel);
      if(middle)rod(u-.095,h+.898,z,u+.095,h+.898,z,.019,steel);
    }
    local(x+dx/2,(head+foot)/2,Math.atan2(dx,foot-head),()=>{
      obstacle(0,0,middle?.205:.076,foot-head+.84,deck+.94);
    });
  }
}
