import {derby,yaw,busBays,signal as C} from './west-derby-plan.js';

const pi=Math.PI,black=0x24272b,grey=0x56595c,aluminium=0xa1a3a3,gold=0xf3c545,ivory=0xf3eee0;

function information(T){
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=512;
  const g=canvas.getContext('2d');
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  function text(s,x,y,size,w,c='#202125'){
    g.fillStyle=c;g.textAlign='center';g.font='bold '+size+'px Arial';g.fillText(s,x,y,w);
  }
  const yellow='#f8cc3f',ink='#212731';
  rect(0,0,512,512,'#f4f2ea');
  // One street diagram and one timetable case. Keep their orientation
  // relative to a passenger facing the shelter on either side of the road.
  rect(0,0,256,42,ink);text('Local map',128,29,23,220,'#fff');
  rect(6,46,243,261,'#d8d5cd');
  function path(col,w,...points){
    g.beginPath();g.strokeStyle=col;g.lineWidth=w;
    for(const [x,y] of points)g.lineTo(x,y);
    g.stroke();
  }
  rect(53,63,117,57,'#cfddca');rect(75,245,36,26,'#b5cda2');
  for(const points of [[[19,49],[9,238]],[[69,140],[58,291]],[[33,128],[24,198]],
    [[89,151],[100,202],[132,282]],[[112,161],[143,217],[166,300]],[[214,202],[206,303]],
    [[9,191],[82,200],[239,230]],[[7,236],[69,244],[203,271]],[[78,120],[163,125],[216,152]]])
    path('#fff',6,...points);
  path('#f6c451',9,[7,123],[89,148],[223,196],[247,201]);
  path('#f6c451',8,[234,49],[223,196],[216,305]);
  path('#f6c451',7,[8,267],[173,289],[247,296]);
  path('#2274bc',3,[7,123],[89,148],[223,196],[247,201]);
  rect(115,131,61,21,'#c2cbd9');rect(139,125,19,19,'#1a61a3');
  text('H',148,140,15,17,'white');
  g.beginPath();g.arc(183,181,7,0,2*pi);g.fillStyle='#c32a35';g.fill();
  text('Royal Liverpool',136,108,13,115);text('University',80,231,14,98);
  text('You are here',180,167,11,76);text('Brownlow Hill',113,299,11,93);
  rect(256,0,256,74,yellow);
  text('Merseytravel',384,26,24,208);
  text('Royal Liverpool',384,50,20,215);
  text('University Hospital',384,68,17,225);
  for(let i=0;i<3;i++){
    const y=82+i*77;
    rect(264,y,240,12,ink);rect(264,y,28,12,yellow);
    for(let r=0;r<6;r++){
      if(r%2===1)rect(265,y+14+r*10,239,10,'#c0cfe1');
      for(let k=0;k<12;k++)rect(270+k*20,y+16+r*10,k===0?15:8+3*((k+r)%3),4,'#727477');
    }
  }
  rect(0,322,256,188,'#fcfcf5');rect(6,331,87,97,yellow);
  rect(16,342,67,67,ink);rect(22,353,55,30,'white');
  for(const x of [24,64]){rect(x,405,12,10,ink);rect(x,391,10,7,yellow)}
  text('Bus stop',176,368,31,145);text('Merseytravel',176,404,21,144);
  rect(0,432,256,6,ink);
  text('West Derby Street',128,464,23,239);text('Royal Liverpool',128,491,21,233);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  return new T.MeshLambertMaterial({map,vertexColors:true});
}

export function derbyStreet(T,m,mat,heightAt){
  const {box,local,rod,post,obstacle,face,glass,matrix,solid,sit}=m;
  const roofSheet=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,12,8),poster=information(T),sheet=new T.PlaneGeometry();
  function place(u,d,a=0){
    const [x,z]=derby(u,d);
    matrix.makeRotationY(yaw(u)+a).setPosition(x,heightAt(x,z)+.036,z);
  }
  function block(x,z,w,d,h){
    const y=matrix.elements[13];obstacle(x,z,w,d,y+h,y-.18);
  }
  // Silver framed shelters. The timetable boards hang from the back
  // glazing and the bench is open at both ends, leaving a through path.
  for(const {u,side:s} of busBays){
    place(u,s*8.27,s>0?pi:0);
    for(const x of [-2.7,-.91,.91,2.7]){
      post(x,1.26,0,.056,2.57,aluminium);
      post(x,.064,0,.081,.149,grey);
      rod(x,2.31,0,x,2.37,1.29,.045,aluminium);
      rod(x,2.14,0,x,2.33,.71,.033,grey);
    }
    for(const x of [-1.805,0,1.805]){
      glass(x,1.33,0,1.73,1.97,0xb1c7c1);
      for(const y of [.42,1.014,2.258])box(x,y,.027,1.801,.058,.054,aluminium);
    }
    for(const k of [-1,1]){
      const x=k*1.89;
      box(x,1.52,.073,1.07,1.353,.094,grey);
      box(x,1.52,.126,1.014,1.308,.041,k<0?aluminium:gold);
      solid(sheet,x,1.52,.152,.94,1.235,1,0xffffff,poster,[k<0?.007:.507,.388,.486,.607]);
    }
    for(const y of [.5,.555,.803,.9])box(0,y,y>.6?.17:.411,4.37,.067,y>.6?.072:.349,0xf1dfa5);
    for(const x of [-1.84,-.61,.61,1.84]){
      box(x,.22,.431,.092,.463,.13,grey);box(x,.529,.48,.061,.145,.41,aluminium);
    }
    // Shallow barrel roof with a fascia at each end.
    const roof=z=>2.422+.113*(1-((z-.49)/.96)**2);
    for(let i=0;i<6;i++){
      const z=-.47+.32*i;
      const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.atan((roof(z+.32)-roof(z))/.32));
      solid(roofSheet,0,roof(z+.16),z+.16,5.92,.081,.344,0x555958,mat.paint,null,q);
      for(const x of [-2.94,-.91,.91,2.94])rod(x,roof(z)+.036,z,x,roof(z+.32)+.036,z+.32,.041,aluminium);
    }
    for(const z of [-.463,1.444])box(0,2.401,z,5.95,.157,.073,grey);
    sit(0,.605,.426,4.22);block(0,0,5.47,.075,2.4);block(0,.37,4.39,.481,.888);
    local(2.63,.07,-pi/2,()=>{
      post(0,2.775,0,.047,.91,grey);
      for(const k of [-1,1])local(0,0,k>0?pi:0,()=>{
        box(.344*k,2.941,0,.703,.522,.052,grey);
        solid(sheet,.344*k,2.941,.032,.683,.501,1,0xffffff,poster,[.007,.008,.486,.361]);
      });
    });
  }
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      place(C+t*2.18,5.977*s);
      post(0,2.035,0,.075,4.211,black);post(0,.438,0,.108,.926,black);
      block(0,0,.219,.219,4.16);
      local(0,0,s*pi/2,()=>{
        box(0,3.2,0,.459,1.29,.354,black);
        for(const k of [-1,1])box(k*.255,3.2,.131,.054,1.367,.064,ivory);
        for(const [i,col] of [0x622727,0x573f2e,0x4ae79e].entries()){
          const y=3.602-i*.403;
          solid(sphere,0,y,.176,.147,.147,.057,col);
          box(0,y+.159,.276,.331,.042,.216,black);
          for(const k of [-1,1])box(k*.15,y+.06,.25,.033,.215,.18,black);
        }
        box(0,3.986,0,.172,.177,.251,grey);
      });
      local(0,0,s>0?0:pi,()=>{
        box(0,1.084,.139,.257,.455,.19,gold);
        face(0,1.084,.238,.223,.405,mat.art.signal);
        box(0,1.829,.146,.28,.439,.18,black);
        solid(sphere,0,1.939,.245,.047,.047,.018,0xff4335);
        box(0,1.844,.243,.079,.102,.012,0xff4335);
        for(const k of [-1,1])m.piece(k*.032,1.744,.245,.031,.116,.014,0xff4335,.25*k);
      });
    }
  }
  // Street lamps have short single arms at the junction, longer
  // outriggers across the eastern bus lanes.
  for(const [u,s] of [[21.6,-1],[32.86,1],[45,-1],[55.31,1],[69.32,-1],[89.16,1],
    [112.45,-1],[129.3,1],[143.07,-1],[161.84,1],[178.27,-1]]){
    place(u,6.07*s,s===1?pi:0);
    post(0,4.782,0,.078,9.66,grey);post(0,.812,0,.131,1.663,grey);
    const arm=u<135?1.093:1.632;
    rod(0,9.42,0,0,9.64,arm,.061,grey);
    box(0,9.586,arm,.389,.142,.823,grey);box(0,9.513,arm,.33,.048,.712,ivory);
    block(0,0,.228,.228,9.76);
  }
  for(const [u,s] of [[19,-1],[48.25,1],[106.87,-1],[155.62,1],[160.36,-1]]){
    place(u,8.33*s);
    post(0,.387,0,.328,.8,black);
    post(0,.97,0,.379,.112,black);
    for(const y of [.71,1.011])post(0,y,0,.382,.023,0xb7954e);
    for(const k of [-1,1])box(k*.29,.861,0,.061,.215,.45,black);
    block(0,0,.66,.66,1.04);
  }
  // Line of slim stainless steel posts outside the glazed hospital base.
  for(let i=0;i<11;i++){
    place(170.55+i*1.36,-8.08+.131*i);
    post(0,.496,0,.068,1.034,aluminium);
    post(0,.85,0,.071,.16,0x34363a);
    block(0,0,.154,.154,1.04);
  }
  m.finish('West Derby Street · shelters and signals at the Royal',181);
}
