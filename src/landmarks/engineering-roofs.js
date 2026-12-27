import {tower,walkerStart} from './brownlow-plan.js';

const lead=0x74797a,aluminium=0xbfc3bf,pale=0xd6d7ce,dark=0x353b3e,slate=0x43474c;

// Levels follow the roof steps in the 1 m surface grid. The openings,
// rail curves and pipe routes are estimates from the aerial views.
export function engineeringRoofs(T,m,mat){
  const {box,solid,rod,post,local,piece}=m;
  const surface=new T.PlaneGeometry().rotateX(-Math.PI/2);
  function cover(a,b,l,r,h,tint){
    solid(surface,(a+b)/2,h,(l+r)/2,b-a,1,r-l,tint,mat.gravel,[a/8,-r/8,(b-a)/8,(r-l)/8]);
  }
  function hatch(x,y,z,w=1.38,d=1.41){
    box(x,y+.086,z,w+.23,.19,d+.23,lead);
    box(x,y+.214,z,w,.093,d,0xe6e8e3);
    box(x,y+.271,z,w-.19,.074,d-.19,0xc0ceca);
    box(x,y+.312,z,w-.39,.042,d-.39,0xdce4dd);
  }
  function fan(x,y,z){
    box(x,y+.34,z,1.78,.705,1.78,0x929b9a);
    box(x,y+.702,z,1.825,.071,1.825,pale);
    post(x,y+.761,z,.784,.058,dark);
    for(let i=0;i<8;i++)local(x,z,i*Math.PI/4,()=>box(.415,y+.798,0,.551,.018,.081,lead));
    for(let j=-5;j<=5;j++)box(x+.132*j,y+.832,z,.022,.038,2*Math.sqrt(.578-(.132*j)**2),aluminium);
    post(x,y+.842,z,.156,.049,lead);
  }
  // The shallow recess in the top of the glass cube is open to the sky.
  const {west,east,front,back,top}=tower,y=top-.238;
  for(const [a,b,l,r] of [[west+.32,40,back+.32,front-.32],[46.4,east-.32,back+.32,front-.32],
    [40,46.4,back+.32,-13.11],[40,46.4,-7.36,front-.32]])cover(a,b,l,r,y,0xb8ac95);
  for(const s of [-1,1]){
    box(43.2+s*3.2,y+.099,-10.235,.164,.21,5.93,lead);
    box(43.2,y+.099,-10.235+s*2.875,6.4,.21,.166,lead);
    box(43.2+s*3.074,24.28,-10.235,.083,2.29,5.65,dark);
    for(let j=0;j<17;j++)box(43.2+s*3.013,23.28+j*.123,-10.235,.088,.048,5.64,lead);
  }
  for(const x of [42.08,44.39])fan(x,23.15,-10.63);
  for(const z of [-3.04,-8.52,-14.04,-19.54])hatch(31.36,y,z,1.57,1.49);
  for(const z of [-7.71,-13.91])hatch(50.92,y,z);
  for(const [x,z,w,d] of [[39.34,-11.97,.83,13.14],[42.65,-5.79,5.82,.794],[45.06,-6.91,1.01,1.52]]){
    box(x,y+.426,z,w,.682,d,aluminium);
    for(let j=-Math.floor(Math.max(w,d)/2);j<=Math.floor(Math.max(w,d)/2);j++)
      box(x+(w>d?j:0),y+.42,z+(w>d?0:j),w>d?.056:w+.053,.731,d>w?.056:d+.053,lead);
  }
  // A pair of low maintenance rails with radiused corners, on metal shoes.
  for(const inset of [1.12,1.61]){
    const track=[],r=2.34-inset;
    for(const [i,[x,z]] of [[east-2.34,front-2.34],[west+2.34,front-2.34],
      [west+2.34,back+2.34],[east-2.34,back+2.34]].entries()){
      for(let j=0;j<=5;j++){
        const a=(i+j/5)*Math.PI/2;
        track.push([x+r*Math.cos(a),z+r*Math.sin(a)]);
      }
    }
    for(const [i,[x,z]] of track.entries()){
      const [u,v]=track[(i+1)%track.length];
      rod(x,y+.249,z,u,y+.249,v,.054,aluminium);
      const count=Math.ceil(Math.hypot(x-u,z-v)/2.93);
      if(count>1)for(let j=0;j<=count;j++)box(x+(u-x)*j/count,y+.112,z+(v-z)*j/count,.183,.237,.183,lead);
    }
  }
  // The west block has smaller lights around the existing stair enclosure.
  cover(3.19,22.91,-23.55,-.18,11.055,0xc8bdab);
  for(const z of [-.12,-23.64])box(12.98,11.129,z,19.75,.228,.2,aluminium);
  box(3.07,11.129,-11.88,.203,.228,23.72,aluminium);
  for(let i=0;i<6;i++)hatch(5.18,11.055,-3.22-i*3.62,.991,1.117);
  for(let i=0;i<3;i++)for(const z of [-1.99,-4.26])hatch(8.41+i*3.11,11.055,z,1.13,1.08);
  for(const x of [11.82,17.93])hatch(x,11.055,-20.72,1.34,1.79);
  // Sedum strip and insulated services above the two-storey workshops.
  cover(56.02,64.67,-23.5,-.28,11.059,0x889451);
  cover(64.968,107.47,-11.28,-4.08,10.594,0xbec0bd);
  cover(64.97,107.49,-4.01,-.15,9.809,0xb0aba3);
  cover(107.59,114.7,-12.78,-.145,9.813,0xb7b7b4);
  box(64.777,11.135,-11.9,.165,.205,23.72,aluminium);
  box(60.31,11.135,-.145,8.986,.205,.169,aluminium);
  box(60.31,11.135,-23.61,8.986,.205,.169,aluminium);
  box(85.77,10.647,-11.299,41.73,.189,.172,lead);
  for(const x of [70.33,79.8,92.38,101.42])hatch(x,10.594,-9.68,1.62,1.335);
  for(let i=0;i<4;i++){
    const a=56.2+i*.512,z=-4.78-i*.59,b=109.39-i*1.99,r=i<2?.194:.127;
    const route=[[a,11.51,-12.64],[a,11.51,z],[64.84,11.51,z],[66.28,11.07,z],
      [b,11.07,z],[b,11.07,-8.21-i*.424],[b,10.57,-8.21-i*.424]];
    for(let j=1;j<route.length;j++)rod(...route[j-1],...route[j],r,aluminium);
    for(let x=58.88;x<b;x+=3.06){
      const h=x<65?11.51:11.07;
      rod(x-.058,h,z,x+.058,h,z,r+.025,lead);
      if(!i)box(x,h-.297,z-.852,.124,.226,2.611,dark);
    }
  }
  for(const x of [108.76,111.26])fan(x,9.823,-3.32);
  box(111.13,10.53,-9.42,5.31,1.433,3.48,lead);
  for(let i=0;i<3;i++)fan(109.31+1.824*i,11.246,-9.42);
  for(const x of [109.41,112.48])rod(x,10.31,-4.15,x,10.31,-7.67,.195,aluminium);

  // Walker surrounds a lower roof lantern. The two narrow slate ridges
  // meet a higher transverse range behind the dormers facing the street.
  const width=135-walkerStart;
  local(walkerStart,0,0,()=>{
    box(width/2,13.245,-15.88,width-.19,.42,17.91,slate);
    function pitch(x,z,w,d,eave,rise,col){
      const h=eave+rise/2,hyp=Math.hypot(w/2,rise),a=Math.atan2(rise,w/2);
      for(const s of [-1,1]){
        piece(x+s*w/4,h,z,hyp+.11,.128,d,col,-s*a);
        const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-s*a);
        solid(surface,x+s*w/4,h+.151,z,hyp+.08,1,d,0xffffff,mat.slates,[0,0,hyp/5.4,d/7.15],q);
      }
      box(x,eave+rise,z,.178,.161,d+.06,lead);
      m.profile([[x-w/2,eave],[x,eave+rise],[x+w/2,eave]],z-d/2,d,0x624c47);
    }
    for(const x of [3.47,width-3.47])pitch(x,-13.428,6.86,13.21,13.14,4.88,slate);
    local(width/2,-22.53,Math.PI/2,()=>pitch(0,0,9.01,width-.32,15.506,5.582,slate));
    box(width/2,14.246,-22.51,width-.24,2.58,8.428,0x7a4335,mat.walkerBrick);
    local(width/2,-4.91,Math.PI/2,()=>pitch(0,0,9.68,width-6.89,13.136,4.13,slate));
    for(const s of [-1,1]){
      const z=-12.55+s*2.19;
      const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),s*.395);
      solid(new T.BoxGeometry(),width/2,15.04,z,7.71,.117,4.71,0x98b5b9,mat.glazing,null,q);
      box(width/2,13.739,z,7.64,.873,4.456,dark);
      for(let i=-4;i<=4;i++){
        const x=width/2+i*.93;
        rod(x,16.012,-12.55,x,14.183,-12.55+s*4.38,.061,pale);
      }
      for(let i=1;i<=4;i++)box(width/2,16.024-i*.448,-12.55+s*1.084*i,7.68,.081,.076,pale);
    }
    box(width/2,16.035,-12.55,7.72,.177,.233,lead);
  });
  m.finish('Engineering · roof lanterns, green roof and maintenance rails',325);
}
