// UK response vehicles share the parking and articulated cabin of the road cars.
const blue=0x075098,green=0x02775c,lemon=0xe2f02d,ink=0x172230,red=0xf03229;
const cloth=[0x222b35,0x465563,0x7d8b9b];
export const responseCars=[
  {name:'police car',response:true,colours:[0xf3f6f4],length:2.21,height:1.602,
    speed:21.8,acceleration:7.8,turnRadius:4.38,radius:.347,spokes:6,
    belt:.903,tail:-1.724,rear:-1.09,front:.53,hip:.54,top:1.428,
    leather:cloth,decorate:markings},
  {name:'paramedic SUV',response:true,suv:true,colours:[0xe5e541],length:2.21,height:1.858,
    speed:17.9,acceleration:6.1,turnRadius:4.8,radius:.373,spokes:5,
    belt:1.047,tail:-2.074,rear:-1.837,front:.69,hip:.741,top:1.684,
    leather:cloth,decorate:markings}
];

// Small stencil on the bonnet, readable from the front. Fit the lettering
// to the bonnet slope instead of laying a horizontal sign over the car.
const type={
  P:[7,5,7,4,4],O:[7,5,5,5,7],L:[4,4,4,4,7],I:[7,2,2,2,7],C:[7,4,4,4,7],
  E:[7,4,7,4,7],M:[17,27,21,17,17],D:[6,5,5,5,6]
};
function stencil(m,text,colour,bonnet){
  const [[a,h],[b,k]]=bonnet;
  const pitch=Math.atan2(k-h,b-a),size=.031;
  let z=-(text.length*4+(text.includes('M')?2:0)-1)*size/2;
  for(const letter of text){
    const width=letter==='M'?5:3;
    for(let row=0;row<5;row++){
      const x=(a+b)/2+(row-2)*size*Math.cos(pitch);
      for(let c=0;c<width;c++)if(type[letter][row]&(1<<(width-1-c))){
        m.piece(x,h+(x-a)*Math.tan(pitch)+.006,-z-(c+.5)*size,size,.005,size,colour,pitch);
      }
    }
    z+=(width+1)*size;
  }
}

function markings(m,l,colour,far,{bonnet}){
  const {box}=m,{belt,top,length:L,suv}=l;
  const check=suv?green:blue;
  for(const side of [-1,1]){
    // Leave wheel arches, the sills and the door handles exposed.
    for(let row=0;row<2;row++)for(let i=0;i<6;i++){
      box((i-2.5)*.371,belt-.247-row*.211,side*.901,.371,.211,.012,(row+i)%2?lemon:check);
    }
    for(const sign of [-1,1]){
      box(sign*1.59,belt-.069,side*.901,.756,.074,.013,sign>0?check:lemon);
      if(!far)box(sign*1.56,belt-.155,side*.901,.69,.04,.012,sign>0?lemon:check);
    }
    box(0,top+.081,side*.402,.127,.047,.12,ink);
    box(0,top+.142,side*.41,.147,.056,.38,0x177ddb);
    if(!far){
      box(.077,top+.142,side*.408,.011,.036,.226,0x5cbce6);
      box(-.077,top+.142,side*.408,.011,.036,.226,0x5cbce6);
      m.rod(-.65,top+.06,side*.46,-.736,top+.171,side*.46,.009,ink);
    }
  }
  box(0,top+.111,0,.157,.027,1.205,ink);
  box(0,top+.143,0,.149,.055,.44,0xc3d7e0);
  // Reflective chevrons below the tail lights on both sides of the plate.
  m.local(-L-.008,0,-Math.PI/2,()=>{
    for(const s of [-1,1])for(let i=0;i<4;i++){
      const x=.312+i*.128;
      m.profile([[x*s,.38],[(x+.127)*s,.445],[(x+.127)*s,.593],[x*s,.528]],0,.011,i%2?red:lemon);
    }
  });
  if(!far)stencil(m,suv?'MEDIC':'POLICE',check,bonnet);
}

// Only one roof lightbar can be active, irrespective of the number of
// parked cars. The two banks fade alternately with no world point lights.
export function beacons(T,car){
  const lamps=[],lens=new T.BoxGeometry(.188,.071,.404);
  for(const s of [-1,1]){
    const mat=new T.MeshBasicMaterial({color:0x65ddff,transparent:true,depthWrite:false});
    const lamp=new T.Mesh(lens,mat);
    lamp.position.z=s*.41;
    lamp.visible=false;
    lamps.push(lamp);
    car.add(lamp);
  }
  return (top,time)=>{
    for(const [i,lamp] of lamps.entries()){
      lamp.visible=!!top;
      if(top){
        lamp.position.y=top+.143;
        lamp.material.opacity=.53+(i?1:-1)*.465*Math.cos(time*2*Math.PI*1.4);
      }
    }
  };
}
