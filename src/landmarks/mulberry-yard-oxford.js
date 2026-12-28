import {toPts} from '../geom.js';
import {line} from './exterior.js';
import {oxfordFront as front} from './mulberry-plan.js';

const pi=Math.PI,ink=0x292e33,aluminium=0xbab8b0,sill=0x847a71,brickTone=0x995f53;


// The long range is three storeys on Oxford Street. The narrow roof lights
// above the stepped garden bays sit in the roof pitch, facing the halls.
export function oxfordYard(T,m,mat,parts,pane){
  const {orient,matrix,local,solid,box,slab,overhang,face,label,obstacle,finish}=m;
  const {art,brick}=mat;
  const cube=new T.BoxGeometry(),ax=new T.Vector3(1,0,0),q=new T.Quaternion();
  function roof(w,d,eave,rise,ridge,lights=[]){
    for(const x of [0,w])local(x,0,x===0?-pi/2:pi/2,()=>{
      const a=x===0?-1:1;
      m.profile([[0,eave-.09],[ridge*a,eave+rise],[d*a,eave-.09]],-.14,.182,0x874f41);
    });
    for(const s of [-1,1]){
      const run=s===1?ridge:d-ridge,angle=Math.atan2(rise,run);
      const cos=Math.cos(angle),sin=Math.sin(angle),length=Math.hypot(run,rise);
      q.setFromAxisAngle(ax,s*angle);
      function strip(x,r,h,width,depth,thick,c){
        solid(cube,x,eave+rise-r*sin+h*cos,-ridge+s*(r*cos+h*sin),
          width,thick,depth,c,mat.paint,null,q);
      }
      strip(w/2,length/2,0,w+.28,length+.27,.153,s>0?0x48484a:0x575959);
      strip(w/2,length+.075,.045,w+.33,.17,.09,ink);
      for(const x of [-.081,w+.081])strip(x,length/2,.09,.135,length+.27,.115,aluminium);
      for(let r=.29;r<length;r+=.31)strip(w/2,r,.079,w,.031,.016,0x434346);
      if(s<0)for(const x of lights){
        const r=length*.52;
        strip(x,r,.1,3.19,1.98,.163,sill);
        strip(x,r,.187,3.08,1.88,.031,ink);
        for(let i=-2;i<=2;i++)strip(x+i*.604,r,.206,.542,1.76,.028,i%2?0x344453:0x3f535e);
        strip(x,r,.237,3.08,.047,.045,ink);
      }
    }
    box(w/2,eave+rise+.082,-ridge,w+.31,.114,.213,0x716e6a);
  }
  function sash(x,y,triple,seed){
    const w=triple?1.91:1.07;
    box(x,y,.102,w+.127,2.031,.104,0x583d38);
    pane(x,y,.184,w,1.9,seed);
    box(x,y,.294,w+.046,.061,.065,ink);
    if(triple)for(const s of [-1,1])box(x+.53*s,y,.296,.054,1.897,.067,ink);
    box(x,y-1.006,.195,w+.17,.083,.296,sill);
  }
  function gallery(w,i){
    // The lower connecting range follows the chamfer at the lawn.
    const n=Math.max(1,Math.round(w/1.366)),step=w/n;
    box(w/2,1.539,.078,w,2.847,.138,ink);
    for(let j=0;j<n;j++){
      const x=(j+.5)*step,door=(i===2||i===6||i===8)&&j===Math.floor(n/2);
      pane(x,1.53,.187,step-.119,2.54,i+j);
      box(x,2.28,.299,step,.068,.055,ink);
      if(door){
        box(x,.252,.28,step-.112,.305,.108,ink);
        box(x+step*.32,1.163,.348,.048,.506,.083,aluminium);
        box(x,1.47,.291,step-.142,.045,.037,0xe1dcce);
      }else box(x,.22,.198,step,.287,.234,0x6d5147);
    }
    box(w/2,3.157,.146,w,.521,.63,0x856454);
    box(w/2,3.453,.2,w+.056,.104,.658,aluminium);
    overhang(w/2,2.891,.337,w,.507);
    for(let j=0;j<=n;j+=3)box(j*step,3.161,.475,.04,.465,.043,0x513e3b);
  }
  for(const [id,h] of [[264339715,11.17],[1509755887,9.53],[1509755890,3.43]]){
    const r=toPts(parts[id]);
    matrix.identity();
    slab(r,h-.153,h+.04,0x794634);
    slab(r,h,.162,0x777470);
    r.forEach((a,i)=>{
      const f=line(r[(i+1)%r.length],a),w=f.len;
      orient(f);
      const shops=id===264339715&&i===1,service=id===1509755890;
      box(w/2,h/2,-.03,w+.05,h,.18,brickTone,brick);
      box(w/2,h-.041,0,w+.079,.166,.239,0x615650);
      if(w<2.13||shops)return;
      if(service){
        if(i<10)gallery(w,i);
        return;
      }
      if(i===0&&id===264339715)return;
      const n=Math.max(1,Math.round(w/2.56));
      const lodge=id===1509755887;
      for(let j=0;j<n;j++){
        const x=(j+.5)*w/n;
        for(let t=lodge?0:1;t<3;t++)sash(x,lodge?1.87+3.057*t:2.057+t*3.222,n===3&&j===1,i+j+t);
      }
      const base=lodge?0:3.43;
      box(.124,(base+h)/2,.146,.099,h-base,.093,ink);
      for(let y=base+.5;y<h;y+=2.77)box(.124,y,.146,.142,.064,.136,sill);
    });
  }
  orient(front);
  const w=front.len;
  // Short return between the former bank and the shops. The narrow
  // windows sit in a precast bay over the recessed white service door.
  const white=0xecece6;
  box(-2.248,6.246,-4.951,4.528,12.59,3.058,0x784940,brick);
  box(-2.248,8.024,-2.335,4.533,9.024,2.218,0xbfb4a4);
  box(-2.248,12.57,-3.987,4.677,.169,5.627,sill);
  for(let i=0;i<7;i++)
    face(-2.248+(i-3)*.636,8.01,-1.217,.631,8.969,art.concrete,0xcbbfae);
  for(const y of [5.337,8.596])for(const x of [-2.879,-1.613])
    pane(x,y,-1.131,.59,1.937,2);
  box(-2.249,3.506,-2.343,4.587,.193,2.354,aluminium);
  box(-2.249,1.22,-3.369,1.235,2.415,.153,ink);
  box(-2.249,1.216,-3.276,1.123,2.332,.066,white);
  box(-1.824,1.138,-3.188,.066,.421,.123,sill);
  box(-2.249,.047,-1.728,4.512,.074,3.399,sill);
  roof(w,10.8,11.224,2.998,4.901,[6.29,18.56,30.99,43.25]);
  // Projecting brick bays have their own short copings below the eaves.
  for(const x of [6.29,18.56,30.99,43.25]){
    box(x,11.198,-11.31,7.73,.139,1.033,0x6f6967);
    box(x,11.284,-11.755,7.78,.055,.183,aluminium);
  }
  local(48.206,-16.257,pi/2,()=>roof(10.42,8.503,9.534,2.047,4.205));
  // Low felt roofs beside the garden sit well below both gables.
  for(let j=0;j<9;j++)box(4.319+2.62*j,3.447,-14.248,.049,.035,4.827,0x655f5a);
  for(let j=0;j<9;j++)box(-.763,3.447,-18.74-2.568*j,6.747,.034,.044,0x655f5a);
  for(let j=0;j<4;j++){
    const x=(j+.5)*w/4;
    for(let k=0;k<4;k++)for(const y of [5.31,8.625])
      sash(x+(k-1.5)*w/16,y,k===1||k===2,j+k+(y>6?1:0));
    box(x-w/8+.189,7.374,.121,.105,7.392,.116,ink);
  }

  // AccessAble measured a 1.34 m pair of outer doors and a second,
  // narrower automatic entrance at Liverpool Student Homes.
  const pitch=w/10,blue=0x1f366c;
  for(let j=0;j<10;j++){
    const x=(j+.5)*pitch,c=j<3?white:j<6?ink:blue;
    box(x,1.818,.108,pitch-.136,3.636,.226,c);
    if(j<3){
      if(j===1){
        for(const s of [-1,1]){
          pane(x+s*1.429,1.465,.257,1.272,2.589,j);
          pane(x+s*.241,1.169,.244,.429,2.139,3);
          box(x+s*.701,1.171,.591,.062,2.203,.743,c);
          box(x+s*.632,1.051,.687,.032,.456,.055,aluminium);
        }
        box(x,2.319,.59,1.465,.16,.74,c);
        box(x,.071,.561,1.405,.036,.743,sill);
      }else for(const s of [-1,1]){
        pane(x+s*1.11,1.465,.256,2.121,2.577,j);
        box(x+s*1.11,1.501,.353,2.103,.072,.048,aluminium);
      }
      box(x,3.146,.35,pitch-.41,.652,.293,white);
      if(j===1)label('LSH',x,3.138,.537,.867,.432,blue,false);
      else label('LIVERPOOLSTUDENTHOMES.ORG',x,3.14,.536,4.214,.196,0x513d39,false);
    }else if(j===6||j===9){
      face(x,1.536,.254,pitch-.441,2.903,art.rib);
      box(x,3.118,.29,pitch-.43,.247,.243,blue);
    }else for(let k=-1;k<=1;k++){
      const u=x+k*1.46;
      face(u,1.502,.249,1.39,2.687,art.blind,0xf0eeea);
      m.glass(u,1.502,.271,1.39,2.687,0xc4c7cb);
      box(u,2.32,.291,1.417,.084,.068,c);
    }
    box(x-pitch/2,1.874,.492,.387,3.75,1.106,brickTone,brick);
    obstacle(x-pitch/2,.492,.387,1.106,3.75);
    box(x,3.57,.652,1.421,.084,.179,aluminium);
  }
  box(w/2,3.746,.359,w,.29,1.419,brickTone,brick);
  box(w/2,3.916,1.03,w,.087,.162,sill);
  overhang(w/2,3.598,.432,w,1.94);
  finish('Oxford Street · Mulberry Court and former bank',198);
}
