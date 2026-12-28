// The two Chavasse memorials are on different sides of the gardens.
export function squareMemorials(T,m,materials){
  const {box,local,solid,obstacle,finish}=m,pi=Math.PI;
  const plaque=materials.canvas(512,640);
  function lettering(str,y,size){
    plaque.font='bold '+size+'px Georgia';plaque.fillText(str,256,y,383);
  }
  plaque.fillStyle='#bfb9ac';plaque.fillRect(0,0,512,512);
  plaque.textAlign='center';plaque.fillStyle=plaque.strokeStyle='#5b554d';
  plaque.lineWidth=3;plaque.beginPath();plaque.arc(256,256,231,0,pi*2);plaque.stroke();
  for(const s of [-1,1]){
    plaque.save();plaque.translate(256+s*37,135);
    for(let i=0;i<4;i++){
      plaque.beginPath();plaque.moveTo(-8,0);plaque.lineTo(-16,-27);
      plaque.lineTo(16,-27);plaque.lineTo(8,0);plaque.fill();plaque.rotate(pi/2);
    }
    plaque.restore();
  }
  lettering('CAPTAIN',203,21);lettering('NOEL CHAVASSE',243,37);
  lettering('ROYAL ARMY MEDICAL CORPS',275,21);
  lettering('9TH AUGUST 1916 AND',305,21);lettering('1ST JULY – 2ND AUGUST 1917',335,21);
  plaque.fillStyle='#484340';plaque.fillRect(0,512,512,128);
  plaque.fillStyle='#d2bb8c';
  lettering('LIVERPOOL HEROES',565,28);lettering('CAPTAIN NOEL CHAVASSE   VC & BAR   MC',606,18);
  const bronze=new T.MeshLambertMaterial({map:materials.texture(plaque),vertexColors:true});
  box(44.24,.025,-29.56,1.04,.04,1.04,0x77797b);
  solid(new T.PlaneGeometry().rotateX(-pi/2),44.24,.049,-29.56,.821,.821,1,0xffffff,bronze,[0,.202,1,.795]);
  const bud=new T.OctahedronGeometry(1);
  for(let j=0;j<21;j++){
    const x=44.24+.166*Math.sin(j*pi*2/21),z=-29.13+.165*Math.cos(j*pi*2/21);
    solid(bud,x,.079,z,.055,.042,.059,0xb01d23);
    solid(bud,x,.116,z,.014,.01,.014,0x241c1b);
  }

  // Bronze group outside the northwest corner. Coordinates are in the
  // elevation looking south from Oxford Street. The bodies share a base.
  local(-57.97,-31.18,pi,()=>{
    const c=0x4f4c48,edge=0x776957,boot=0x343332;
    const sphere=new T.SphereGeometry(1,12,9),limb=new T.CylinderGeometry(.79,1,1,10);
    const up=new T.Vector3(0,1,0),q=new T.Quaternion();
    const oval=(x,y,z,w,h,d,col=c,tilt=0)=>
      solid(sphere,x,y,z,w,h,d,col,materials.paint,null,q.setFromAxisAngle(new T.Vector3(0,0,1),tilt));
    function taper(a,b,r,col=c,depth=r){
      const dir=new T.Vector3(...b).sub(new T.Vector3(...a)),len=dir.length();
      solid(limb,...a.map((p,i)=>(p+b[i])/2),r,len,depth,col,materials.paint,null,q.setFromUnitVectors(up,dir.normalize()));
    }
    function bend(a,b,end,r,col=c){
      taper(a,b,r,col);oval(...b,r*.91,r*.95,r*.87,col);taper(b,end,r*.93,col);
    }
    // Splayed stone plinth with inset dedicatory panel.
    const base=new T.BoxGeometry(3.04,.34,1.41),v=base.attributes.position;
    for(let i=0;i<v.count;i++)if(v.getY(i)>0){
      v.setX(i,v.getX(i)*.87);v.setZ(i,v.getZ(i)*.82);
    }
    base.computeVertexNormals();
    solid(base,0,.216,0,1,1,1,0x474443);
    solid(new T.PlaneGeometry().rotateX(-.356),0,.218,.656,1.42,.288,1,0xffffff,bronze,[.004,.003,.992,.194]);
    box(0,.403,0,2.621,.078,1.167,boot);
    oval(0,.432,0,1.308,.055,.569,boot);
    function head(x,y,z,hat,tilt){
      oval(x,y,z,.129,.159,.122,c,tilt);
      oval(x-.109,y-.013,z+.057,.039,.046,.036,edge);
      oval(x+.029,y-.013,z+.119,.034,.049,.018,edge);
      if(hat){
        oval(x,y+.112,z,.154,.063,.142,boot,tilt);
        oval(x-.013,y+.15,z,.183,.052,.166,c,tilt);
        if(hat===1)oval(x-.126,y+.089,z,.099,.018,.112,boot,tilt);
        else oval(x-.054,y+.217,z,.049,.038,.052,edge);
      }else oval(x+.043,y+.072,z-.005,.128,.099,.126,boot,tilt);
    }
    function arm(a,b,d){bend(a,b,d,.088);oval(...d,.059,.082,.056,edge)}
    function leg(hip,knee,ankle){
      bend(hip,knee,ankle,.124);
      taper(knee.map((v,i)=>v*.58+ankle[i]*.42),ankle,.096,boot);
      oval(ankle[0]+.031,ankle[1]+.048,ankle[2],.079,.159,.087,boot,.59);
    }
    // Wounded soldier, with a trailing leg and an arm over the rescuer.
    leg([.137,.783,.035],[.435,.522,.063],[1.055,.507,.108]);
    leg([.124,.759,-.12],[-.214,.52,-.176],[.234,.519,-.206]);
    oval(1.094,.507,.128,.186,.081,.119,boot);
    taper([.219,.728,-.07],[-.612,1.203,.021],.231,c,.248);
    oval(-.574,1.201,.034,.237,.18,.25);
    taper([-.683,1.218,.057],[-.863,1.275,.129],.105);
    head(-.903,1.251,.143,0,1.06);
    arm([-.513,1.282,.012],[-.389,1.777,.164],[-.634,1.801,.329]);
    arm([-.674,1.194,.041],[-.971,.832,.106],[-.623,.659,.157]);

    // Kneeling bearer and satchel behind the casualty.
    leg([.568,.912,-.199],[.626,.544,-.246],[1.119,.565,-.262]);
    leg([.354,.934,-.374],[.068,.565,-.382],[.597,.504,-.411]);
    taper([.524,.773,-.274],[.383,1.472,-.287],.231,c,.222);
    oval(.365,1.416,-.266,.193,.188,.235);
    head(.334,1.678,-.242,2,.29);
    arm([.495,1.454,-.103],[.782,1.228,.006],[1.015,.914,.037]);
    arm([.212,1.451,-.325],[.021,1.187,-.19],[-.278,1.053,-.186]);
    taper([.187,1.486,-.097],[.644,.945,-.024],.047,edge);
    oval(.618,.965,-.038,.137,.105,.06,boot,-.36);
    for(let j=0;j<3;j++)oval(.382+.037*j,1.432-.105*j,-.031,.016,.016,.018,edge);

    // The foreground coat flares over the knees, one hand on the ground.
    leg([-.238,1.074,.337],[-.393,.534,.364],[.23,.542,.352]);
    leg([-.102,1.018,.229],[.046,.596,.16],[.592,.506,.235]);
    taper([-.087,.941,.316],[-.55,1.703,.298],.281,c,.253);
    oval(-.548,1.663,.282,.199,.209,.221);
    taper([-.598,1.718,.274],[-.711,1.861,.279],.101);
    head(-.749,1.895,.29,1,.12);
    arm([-.555,1.588,.349],[-.671,1.043,.338],[-.762,.536,.392]);
    oval(-.773,.496,.396,.117,.061,.079,edge);
    arm([-.573,1.694,.441],[-.396,1.396,.509],[-.324,1.158,.561]);
    oval(-.548,1.648,.451,.148,.166,.094);
    taper([-.745,1.74,.419],[-.441,1.807,.467],.032,edge);
    taper([-.342,1.156,.568],[-.425,1.342,.548],.068,boot);
    for(let i=0;i<4;i++)oval(-.373+.028*i,1.105,.591,.014,.053,.019,edge,.21);
    obstacle(0,0,3.04,1.41,2.16);
  });
  finish('Abercromby Square · Chavasse memorials',151);
}
