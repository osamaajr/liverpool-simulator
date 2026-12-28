import {itWalk,itFront} from './life-plan.js';

// Boundary details are in the same metre grid as the service drive and
// the two dropped kerbs. The car approach runs behind the long fence.
export function hillYard(T,m,{segment,patch,mark,obstacle}){
  const {local,box,post,rod,solid,mat}=m;
  const iron=0x2a2e30,cream=0xd8d0bb,grey=0x888d91,white=0xedeadf;
  const plane=new T.PlaneGeometry();
  const enamel=mat.canvas(512,256);
  const navy='#142c59';
  function fill(x,y,w,h,c){enamel.fillStyle=c;enamel.fillRect(x,y,w,h)}
  function title(s,x,y,h,w,c=navy,face='Arial'){
    enamel.fillStyle=c;enamel.font='bold '+h+'px '+face;enamel.fillText(s,x,y,w);
  }
  fill(0,0,512,256,'#d6d6d1');
  fill(20,17,72,69,navy);
  enamel.fillStyle=navy;enamel.beginPath();enamel.arc(56,81,36,0,Math.PI);enamel.fill();
  for(let j=0;j<3;j++)fill(32+j*18,39,11,30,'#f1eee5');
  fill(29,64,53,5,'#f1eee5');fill(37,82,39,5,'#f1eee5');
  title('UNIVERSITY OF',112,55,42,373,navy,'Georgia');
  title('LIVERPOOL',111,111,56,371,navy,'Georgia');
  fill(12,131,488,3,navy);
  title('MAGNETIC RESONANCE',22,179,37,466);
  title('CENTRE FOR STRUCTURAL BIOLOGY',22,224,31,466);
  const sign=new T.MeshLambertMaterial({map:mat.texture(enamel),vertexColors:true});
  function wall(a,b,plaque=false){
    segment(a,b,w=>{
      box(0,1.245,0,w,2.49,.294,cream);
      box(0,2.491,0,w+.092,.113,.374,0xb8b5ab);
      box(0,.149,0,w,.29,.32,0x9d998c);
      for(let k=-w/2+.96;k<w/2;k+=.96)box(k,2.495,0,.018,.118,.385,0x969389);
      for(const s of [-1,1])box(s*(w/2-.052),1.317,.141,.083,2.273,.038,0xc2bcab);
      if(plaque){
        box(0,1.534,.17,2.7,1.34,.089,grey);
        solid(plane,0,1.535,.221,2.67,1.309,1,0xffffff,sign,[0,0,1,1]);
        for(const x of [-1.27,1.27])for(const y of [.951,2.12])box(x,y,.231,.029,.029,.015,iron);
      }
      obstacle(0,0,w,.32,2.54);
    });
  }
  function fence(a,b,col){
    segment(a,b,w=>{
      box(0,.186,0,w,.37,.232,0xa09b8b);
      box(0,.369,0,w,.077,.27,cream);
      const n=Math.ceil(w/2.41);
      for(let j=0;j<=n;j++)box(w*(j/n-.5),1.441,0,.088,2.182,.092,col);
      for(const y of [.561,2.176])box(0,y,-.013,w,.063,.092,col);
      for(let u=.07;u<w;u+=.14){
        const x=u-w/2;
        box(x,1.414,.04,.039,2.012,.049,col);
        rod(x,2.42,.04,x,2.509,.081,.019,col);
      }
      obstacle(0,0,w,.23,2.49);
    });
  }
  wall([297.37,-4.18],[303.37,-3.58]);
  fence([303.37,-3.58],[321.88,.99],iron);
  wall([321.88,.99],[325.75,-.77],true);
  wall([325.75,-.77],[329.17,-2.29]);
  fence([297.37,-4.18],[297.9,-6.16],grey);
  // The substation is screened separately behind the outer boundary.
  segment([298.39,-5.11],[302.26,-4.76],w=>{
    box(0,1.083,-.67,w,2.113,1.31,0x545d60);
    box(0,2.183,-.66,w+.11,.093,1.39,0x888d8c);
    for(let i=0;i<3;i++){
      const x=w*(i-1)/3;
      box(x,1.139,.02,w/3-.067,1.836,.08,0x6d7779);
      for(let j=0;j<9;j++)box(x,.463+.113*j,.066,w/3-.186,.042,.058,0x41494b);
    }
    obstacle(0,-.67,w,1.37,2.24);
  });
  // Delivery box with diagonals clipped to its four sides. Keep clear
  // of the turning lane. The two parked vehicles sit along the east wall.
  local(285,-2.696,.54,()=>{
    const a=2.94,b=3.011;
    for(const s of [-1,1]){
      mark([-a,s*b],[a,s*b],.096,white,.073);
      mark([s*a,-b],[s*a,b],.096,white,.073);
      for(let i=.991;i<2*(a+b);i+=.991){
        const lo=Math.max(0,i-2*b),hi=Math.min(2*a,i);
        mark([lo-a,s*(i-lo-b)],[hi-a,s*(i-hi-b)],.074,0xe7d698,.074);
      }
    }
  });
  post(281.55,.492,-.29,.112,.971,0x76624f);
  post(281.55,.951,-.29,.116,.11,0xefd25e);
  obstacle(281.55,-.29,.23,.23,1.02);
  for(const [x,z] of [[311.2,-18.79],[310.36,-18.99],[312.17,-28.86]]){
    box(x,.083,z,.384,.086,.384,iron);
    for(let i=0;i<7;i++)post(x,.166+i*.081,z,.151-.017*i,.082,i===3||i===4?white:0xe4571e);
  }
  for(const [x,z] of [[289,-8.4],[269.16,-2.41],[314.28,-13.39],[315.88,-27.48]]){
    box(x,.056,z,.701,.023,.682,0x464746);
    for(let j=0;j<8;j++)box(x-.284+j*.081,.071,z,.038,.014,.571,0x747471);
  }
  // Mesh screens beside the west loading approach.
  segment([259.63,-6.72],[271.33,-13.25],w=>{
    for(let j=0;j<5;j++){
      const x=w*((j+.5)/5-.5);
      box(x,1.218,0,w/5-.024,1.976,.077,0x648464,mat.campus.shrub);
      box(x-w/10,1.14,0,.062,2.21,.132,grey);
      box(x-w/10,.12,0,.263,.166,.683,iron);
      if(j===2||j===4){
        box(x,1.32,.068,.694,.893,.025,white);
        box(x,1.573,.091,.646,.266,.026,j===4?0xbc3d32:0x244984);
        for(let k=0;k<4;k++)box(x,1.288-.081*k,.09,.486,.024,.02,iron);
      }
    }
    box(0,2.224,0,w,.051,.12,grey);
    obstacle(0,0,w,.163,2.245);
  });
  // The notice on the IT entrance faces a paved break in the two rails.
  patch(itWalk,.047,0xe4e1da,.217);
  function rail(a,b){
    segment(a,b,w=>{
      const n=Math.ceil(w/1.96);
      for(let i=0;i<=n;i++){
        const x=w*(i/n-.5);
        rod(x,.013,0,x,.86,0,.038,iron);
        post(x,.061,0,.078,.113,iron);
      }
      for(const y of [.4,.852])rod(-w*.5,y,0,w*.5,y,0,.036,iron);
      obstacle(0,0,w,.081,.89);
    });
  }
  for(const [u,v] of [[10.11,.25],[15.1,25.01]]){
    rail(itFront.xy(u,.71),itFront.xy(u,3.52));
    rail(itFront.xy(u,3.52),itFront.xy(v,3.52));
  }
  rail([241.01,19.12],[253.81,17.93]);
  rail([253.81,17.93],[248.1,7.27]);
  rail([248.1,7.27],[240.41,8.28]);
  for(const x of [246.06,247.53]){
    box(x,.628,6.26,1.26,1.048,.786,x>247?0x405c82:0x958e80);
    box(x,1.187,6.26,1.32,.124,.812,iron);
    box(x,.783,6.661,.43,.271,.04,white);
    for(const s of [-1,1])rod(x+s*.526,.153,5.967,x+s*.526,.153,6.53,.097,iron);
    obstacle(x,6.26,1.27,.81,1.25);
  }
}
