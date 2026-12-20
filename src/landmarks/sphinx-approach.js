import {pub,terrace,shopWalk,bridgeHeight,gardenHeight,streetApproach,ramp} from './mount-pleasant.js';
import {rng} from '../geom.js';

const steel=0xa9b1b3,iron=0x2a3031,sand=0xc4b7a1,brick=0x775b53;

// Lay the joints in the same metre grid across the sloping and level bays.
// One tile includes several courses so the joints fade into the distance.
function setts(T,{canvas,texture}){
  const c=canvas(1024,1024),rand=rng(502);
  c.fillStyle='#958e84';
  c.fillRect(0,0,1024,1024);
  for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
    const x=128*i+64*(j%2),y=j*64,v=211+rand()*29;
    c.fillStyle='rgb('+[v+6,v+1,v-5]+')';
    c.fillRect(x+1,y+1,126,62);
    c.fillStyle='#fff9ea48';
    c.fillRect(x+1,y+1,126,2);
    c.fillStyle='#68523e28';
    c.fillRect(x+1,y+61,126,2);
  }
  const pixels=c.getImageData(0,0,1024,1024);
  for(let i=0;i<pixels.data.length;i+=4){
    const n=(rand()-.5)*26;
    for(let j=0;j<3;j++)pixels.data[i+j]+=n;
  }
  c.putImageData(pixels,0,0);
  return new T.MeshLambertMaterial({map:texture(c),vertexColors:true});
}

export function sphinxApproach(T,m,materials,rail){
  const {box,solid,rod,post,obstacle,profile,face,contact,local}=m;
  const {north,south,gradeStart,gradeEnd,inner,outer,landing,base,stair,run,rise,toe,merge}=terrace;
  const {start,left,right,end,door}=pub;
  const tile=setts(T,materials),warm=0xd9c9ad;
  // Each rectangle falls in only one direction. Its corner heights and the
  // player use the very same break points, including the two flat ends.
  function pave(a,b,z,Z,y,Y=y,colour=warm,pitch=2.88){
    const g=new T.PlaneGeometry(b-a,Z-z).rotateX(-Math.PI/2);
    const {position:p}=g.attributes;
    for(let i=0;i<p.count;i++)p.setY(i,p.getX(i)<0?y:Y);
    g.computeVertexNormals();
    solid(g,(a+b)/2,0,(z+Z)/2,1,1,1,colour,tile,[a/pitch,-Z/pitch,(b-a)/pitch,(Z-z)/pitch]);
  }
  function guard(a,b,z,y,Y,glazed=false){
    rail(a,z,b,z,y,Y,.966,steel,1.42,.026);
    // Glazed panels sit in clips just inside the lightwell guard.
    if(!glazed)return;
    const n=Math.ceil((b-a)/1.42),w=(b-a)/n;
    for(let i=0;i<n;i++){
      const x=a+w*(i+.5),h=bridgeHeight(x);
      const panel=new T.PlaneGeometry(w-.085,.77),p=panel.attributes.position;
      for(let j=0;j<p.count;j++)p.setY(j,p.getY(j)+p.getX(j)*(Y-y)/(b-a));
      solid(panel,x,h+.487,z-.03,1,1,1,0xe1eeee,materials.panes);
      for(const side of [-1,1])for(const k of [.22,.72]){
        const u=x+side*(w/2-.042);
        box(u,bridgeHeight(u)+k,z-.03,.071,.043,.046,steel);
      }
    }
  }
  function coping(a,b,z,y,Y=y){
    const n=Math.round((b-a)/.111),step=(b-a)/n;
    for(let i=0;i<n;i++)
      box(a+step*(i+.5),y+(Y-y)*(i+.5)/n-.05,z,step-.004,.1,.235,i%3?0x79625c:0x715852);
  }

  // The recessed shop frontage climbs gradually to the ATM. A planted
  // strip, then open pavement, separates it from the higher street.
  pave(gradeStart,gradeEnd,-.42,ramp.outer,shopWalk(gradeStart),base);
  pave(gradeEnd,north,-.42,ramp.outer,base);
  pave(gradeStart,gradeEnd,ramp.outer,8.75,streetApproach(gradeStart),base);
  pave(gradeEnd,north,ramp.outer,8.75,base);
  // The hedge and the planted strip retain the higher street paving.
  box((gradeStart+49.98)/2,-.222,8.79,49.98-gradeStart,.543,.16,brick,materials.brick);
  obstacle((gradeStart+49.98)/2,8.79,49.98-gradeStart,.16,.05,base);

  pave(north,start,-.42,inner,base);
  pave(end,south,-.42,inner,landing);
  profile([[gradeStart,-.61],[gradeEnd,-.61],[gradeEnd,base],[gradeStart,0]],6,.08,brick);
  // Photograph looking north from the garden shows the bin tucked
  // against the end of the planting bed, clear of the through walk.
  local(38.05,6.82,0,()=>{
    box(0,base+.49,0,.55,.98,.55,0x777a77);
    box(0,base+.99,0,.58,.045,.58,steel);
    for(const s of [-1,1]){
      box(0,base+.803,s*.278,.39,.168,.014,iron);
      box(0,base+.902,s*.297,.432,.03,.068,steel);
    }
    box(.278,base+.59,0,.014,.282,.22,iron);
    obstacle(0,0,.57,.57,base+1.02,base);
  });
  // The dark low guard belongs against the vinyl windows. Leave the
  // machine clear of both the guard and the start of the ramp.
  const bars=(a,b)=>{
    const h=shopWalk(a),H=shopWalk(b),n=Math.ceil((b-a)/.131);
    for(const y of [.09,.59])rod(a,h+y,.386,b,H+y,.386,.022,iron);
    for(let i=0;i<=n;i++){
      const x=a+(b-a)*i/n;
      post(x,shopWalk(x)+.327,.386,i%9?.011:.023,.625,iron);
    }
    obstacle((a+b)/2,.386,b-a,.063,H+.62,h);
  };
  bars(24.16,gradeStart);bars(gradeStart,gradeEnd);
  // A continuous slot drain runs up the shop side of the approach.
  const d=gradeEnd-gradeStart,dy=base-shopWalk(gradeStart);
  m.piece((gradeStart+gradeEnd)/2,base-dy/2+.002,.58,Math.hypot(d,dy),.006,.066,iron,Math.atan2(dy,d));

  // The shop approach reaches the doors once. The paving by the glass
  // carries straight on to 502. Outside the rail the lower paving catches
  // up beyond the gate, leaving the last tables flush on both sides.
  for(const [a,b,jamb,s] of [[north,left,left,-1],[right,south,right,1]]){
    const y=bridgeHeight(a),Y=bridgeHeight(b);
    pave(a,b,inner,outer,y,Y,warm,2.88);
    const x=(a+b)/2,w=b-a;
    profile([[a,-1.39],[b,-1.39],[b,Y-.003],[a,y-.003]],inner,.125,brick);
    const stop=Math.min(b,end);
    guard(a,stop,inner+.05,y,bridgeHeight(stop),true);
    guard(a,b,outer-.066,y,Y);
    const exit=s<0?a:b,h=bridgeHeight(exit),v=outer-.066;
    const loop=t=>[exit+s*.19*Math.sin(t),h+.7245+.2415*Math.cos(t),v];
    for(let j=0;j<10;j++)rod(...loop(j*Math.PI/10),...loop((j+1)*Math.PI/10),.025,steel);
    // The retaining wall follows the back edge of the charcoal table pads.
    const cap=landing+.035;
    if(s<0){
      profile([[a,base-.02],[b,base-.02],[b,cap-.099],[a,base+.035]],outer-.043,.213,brick);
      coping(a,b,outer+.063,base+.135,cap);
    }else{
      box(x,(cap+base-.1)/2,outer+.063,w,cap-base-.1,.213,brick,materials.brick);
      coping(a,b,outer+.063,cap);
    }
    obstacle(x,outer+.063,w,.215,cap,base);
    if(s<0)pave(a,b,outer,8.75,base);
    else {
      pave(a,merge,outer,8.75,base);
      pave(merge,b,outer,8.75,base,gardenHeight(b));
    }
    // Brick returns flank the stairs. The handrails project past both
    // end risers with a rounded return to the lower rail.
    const u=jamb+s*.1;
    box(u,(cap+base-.1)/2,outer+1.19,.213,cap-base-.1,2.19,brick,materials.brick);
    local(u,outer+.17,-Math.PI/2,()=>coping(0,2.12,0,cap));
    obstacle(u,outer+1.19,.233,2.19,cap,base);
    const t=jamb-s*.094;
    for(const k of [.49,.96])
      rod(jamb,landing+k,outer-.066,t,landing+k,stair,.025,steel);
    contact((a+Math.min(merge,b))/2,base+.003,outer+.17,Math.min(merge,b)-a,.19);
    for(const [z,Z,h,H] of [[stair-.5,stair,landing,landing],[stair,toe,landing,base],[toe,toe+.46,base,base]]){
      for(const k of [.49,.96])rod(t,h+k,z,t,H+k,Z,.026,steel);
      obstacle(t,(z+Z)/2,.067,Z-z,landing+1);
    }
    for(const [z,y] of [[stair-.35,landing],[stair,landing],[toe,base],[toe+.24,base]])
      post(t,y+.48,z,.025,.96,steel);
    for(const [z,y,sign] of [[toe+.46,base,1],[stair-.5,landing,-1]]){
      const bend=p=>[t,y+.725+.235*Math.cos(p),z+sign*.235*Math.sin(p)];
      for(let j=0;j<10;j++)rod(...bend(j*Math.PI/10),...bend((j+1)*Math.PI/10),.026,steel);
    }
  }

  // At the projected lobby the deck runs straight out to the three
  // nosings. The bottom strip continues to the garden at grade.
  pave(left,right,-.42,stair,landing,landing,warm,2.88);
  box(door,landing/2-.48,inner/2,right-left,landing+.95,inner+.02,brick,materials.brick);
  pave(left,right,toe,8.75,base);
  // Each tread stops at the back of its riser to avoid coincident faces.
  for(let i=0;i<3;i++){
    const z=stair+run*i,y=landing-i*rise;
    box(door,y-(rise+.009)/2,z-.023,right-left,rise-.009,.046,0xaba095);
    if(i>0)box(door,y-.051,z-(run+.046)/2,right-left,.102,run-.046,sand);
    box(door,y-.003,z-.036,right-left,.012,.071,0xdfd6c7);
    for(let j=-1;j<=1;j++)box(door+j*.65,y+.002,z-run/2,.006,.005,run,0x968b7e);
  }
  for(const [z,y] of [[stair-.55,landing],[toe+.21,base]]){
    box(door,y+.003,z,right-left-.28,.008,.39,0xb5a78f);
    for(let j=-3;j<=3;j++)box(door,y+.012,z+.055*j,right-left-.33,.013,.026,0xe2c997);
  }
  // Retain the narrow basement voids only alongside the glazing.
  for(const [a,b] of [[start,left],[right,end]]){
    box((a+b)/2,-1.43,.59,b-a,.1,2.13,0x776a5b);
    box((a+b)/2,-.684,-.157,b-a,1.42,.314,brick,materials.brick);
    for(let i=0;i<4;i++)face(a+(i+.5)*(b-a)/4,-.814,.014,(b-a)/4-.13,.88,materials.art.glass);
    for(const u of [a,b]){
      const h=bridgeHeight(u);
      box(u,(h-1.4)/2,inner/2,.112,h+1.4,inner,brick,materials.brick);
    }
    const x=a===start?a:b;
    rail(x,.05,x,inner+.05,x===start?base:landing,bridgeHeight(x),.964,steel,1.3,.029);
  }
  contact(door,landing+.004,.52,2.84,.26);
  contact(door,base+.005,toe,right-left,.19);
}
