// The tiled bands wrap around the corner without an end pier. Model the
// projecting storeys separately from the recessed ground-floor vinyl.
import {line} from './exterior.js';
import {rng} from '../geom.js';

export function engineeringFront(T,model,{art,ceramic,decals},ring){
  const {orient,local,face,box,solid,overhang,obstacle,rod,glass}=model;
  const red=0x803931,ivory=0xf0ece6,dark=0x32282a,rail=0x252b30;
  const r=rng(235),west=line(ring[0],ring[3]),south=line(ring[3],ring[2]);
  const pane=new T.PlaneGeometry(),frame=new T.BoxGeometry();
  function ribbons(side,count,entrance){
    orient(side);
    const w=side.len,bay=w/count;
    box(w/2,14.203,.061,w+.122,19.116,.126,ivory,ceramic);
    box(w/2,23.82,.001,w+.25,.135,.37,0x9a9b99);
    for(let j=0;j<count;j++){
      const x0=j*bay+(j===0&&!entrance?0:.476);
      const x1=(j+1)*bay-(j===count-1&&entrance?0:.476);
      const k=entrance?5:7,b=(x1-x0)/k;
      for(let row=0;row<5;row++){
        const y=7.404+3.441*row;
        box((x0+x1)/2,y,.186,x1-x0,1.974,.122,red);
        box((x0+x1)/2,y+1.037,.236,x1-x0,.119,.23,dark);
        box((x0+x1)/2,y-1.024,.247,x1-x0,.085,.19,0x755049);
        for(let i=0;i<k;i++){
          const u=x0+(i+.5)*b,tex=art.lights[Math.floor(r()*4)],open=r()<.1&&row<4;
          face(u,y,.261,b-.137,1.811,tex);
          box(u,y+.442,.276,b-.112,.061,.091,red);
          if(open){
            const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.193);
            solid(frame,u,y-.25,.405,b-.093,1.353,.073,red,undefined,null,q);
            const crop=[tex[0],tex[1],tex[2],tex[3]*.707];
            solid(pane,u,y-.241,.449,b-.186,1.254,1,0xb6cacf,decals,crop,q);
          }
        }
      }
    }
  }
  ribbons(west,3,true);ribbons(south,4,false);
  // The return meets the last west-facing window at the corner column.
  box(.292,2.316,-.852,.509,4.551,1.114,ivory,ceramic);
  box(south.len/2,4.62,-.463,south.len,.162,1.825,0x88857c);
  const span=south.len/4;
  for(let i=0;i<=4;i++){
    const x=.35+i*(south.len-.7)/4;
    box(x,2.303,-.202,.738,4.606,.811,ivory);
    box(x,.14,-.209,.76,.28,.83,0x817e77);
  }
  const widths=[.5,.5,1,.5,.5];
  box(south.len/2,2.267,-1.22,south.len,4.54,.138,0x492724);
  box(south.len/2,.555,-1.057,south.len,1.133,.171,ivory,ceramic);
  let left=0;
  for(let j=0;j<5;j++){
    const signW=span*widths[j];
    face(left+signW/2,2.508,-1.076,signW-.029,2.94,art.vinyl[j]);
    const count=j===2?4:2;
    for(let k=0;k<count;k++){
      const x=left+k*signW/count;
      box(x,2.84,-1.012,.111,3.481,.121,red);
      face(x+signW/(2*count),4.259,-1.101,signW/count-.103,.434,art.lights[1]);
    }
    left+=signW;
  }
  for(let i=0;i<5;i++){
    const x=3*span+(i+.5)*span/5;
    face(x,2.889,-1.08,span/5-.12,3.169,art.lights[2]);
    box(x,2.03,-1.022,span/5,.416,.12,0xba5038);
    box(x,3.98,-1.018,span/5,.104,.13,red);
  }
  for(const y of [1.062,3.98])box(span*1.5,y,-1.028,span*3,.108,.13,red);
  overhang(south.len/2,4.52,-.922,south.len,1.486);

  // The two transom rows meet at the projecting corner column.
  for(const x of [.315,south.len-.328]){
    box(x,4.404,.202,.196,.129,.142,0x8f9693);
    box(x,4.339,.244,.172,.032,.134,0xffeac8);
  }

  // Continuous exposed aggregate parapet and rail round the light well.
  // The west end is flush with the outer stringer of the Ashton bridge.
  const start=-8.31,end=south.len,depth=3.816;
  box((start+end)/2,.021,1.338,end-start,.039,4.757,0x595651);
  box(-4.15,.617,-.214,8.31,1.199,.287,0xe1dedb,ceramic);
  box(-4.15,1.244,-.214,8.366,.081,.308,ivory);
  for(let i=0;i<7;i++){
    const x=-8.285+i*1.376;
    rod(x,1.23,-.226,x,2.15,-.226,.035,rail);
    if(i<6)glass(x+.684,1.713,-.219,1.327,.868,0x87ac9a);
  }
  rod(-8.28,2.159,-.216,0,2.159,-.216,.039,0xabb0ab);
  function parapet(x,z,w,angle,n){
    local(x,z,angle,()=>{
      const s=w/n;
      box(w/2,.09,0,w,.18,.227,0x585451);
      box(w/2,.721,0,w,.311,.247,0x5c5a55);
      for(let i=0;i<=n;i++){
        const u=s*i;
        box(u,.348,0,.234,.685,.213,0x635e57);
        rod(u,.861,0,u,1.119,0,.024,rail);
        if(i<n)box(u+s/2,.716,.12,s-.017,.306,.031,i%3?0x64615c:0x595752);
      }
      rod(0,1.111,0,w,1.111,0,.038,rail);
      obstacle(w/2,0,w,.239,1.169);
    });
  }
  parapet(start,depth,end-start,0,24);
  parapet(start,-.224,depth+.224,-Math.PI/2,2);
  parapet(end,depth,depth+1.027,Math.PI/2,2);
  face(-4.091,.724,depth+.164,6.733,.144,art.text('ELECTRICAL ENGINEERING AND ELECTRONICS'),0x211f20);
}
