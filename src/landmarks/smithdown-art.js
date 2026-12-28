// A single offline atlas for painted traffic markings, fingerboards and
// practice signs. Leave gutters around transparent stencils for mipmaps.
export function smithdownArt(T){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const g=canvas.getContext('2d'),cream='#fcf9ed',ink='#192126',green='#075d48',blue='#185398',navy='#152f5a';
  const art={};
  function tile(name,x,y,w,h,draw){
    g.save();g.translate(x,y);
    g.beginPath();g.rect(0,0,w,h);g.clip();draw(w,h);g.restore();
    art[name]=[x/1024,1-(y+h)/1024,w/1024,h/1024];
  }
  function rect(x,y,w,h,col=cream){g.fillStyle=col;g.fillRect(x,y,w,h)}
  function word(s,x,y,max,size,col=cream,align='left',font='Arial'){
    g.fillStyle=col;g.textAlign=align;g.textBaseline='middle';g.font='bold '+size+'px '+font;g.fillText(s,x,y,max);
  }
  function stroke(points,width=10,color=cream){
    g.beginPath();for(const [x,y] of points)g.lineTo(x,y);
    g.strokeStyle=color;g.lineWidth=width;g.stroke();
  }
  function arrow(x,y,angle,size=1,col=cream){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size);
    g.beginPath();g.moveTo(0,-33);g.lineTo(25,-2);g.lineTo(6,-10);
    g.lineTo(6,28);g.lineTo(-6,28);g.lineTo(-6,-10);g.lineTo(-25,-2);
    g.closePath();g.fillStyle=col;g.fill();g.restore();
  }
  function board(w,h){
    rect(0,0,w,h,green);rect(5,5,w-10,h-10);rect(10,10,w-20,h-20,green);
  }
  tile('kaplan',0,0,536,408,(w,h)=>{
    board(w,h);
    arrow(45,42,0,.73);word('University of Liverpool',88,44,414,34);
    rect(5,79,526,5);
    rect(70,93,413,141);
    arrow(39,139,-Math.PI/2,.74);
    for(const [j,s] of ['Toxteth','Liverpool Women’s Hospital','Liverpool Science Park','J.M. University (Mount Pleasant)'].entries())
      word(s,80,112+j*34,385,30,ink);
    rect(5,244,526,5);
    rect(20,259,145,43,blue);word('(M6, M62)',28,281,128,28);
    word('Manchester',176,281,178,30);word('A5047',356,281,104,30,'#ffd23c');
    word('Warrington',21,321,200,31);arrow(487,324,Math.PI/2,.79);
    rect(18,341,442,48);word('Royal Liverpool Hospital   •   Lime Street',25,365,424,25,ink);
  });
  tile('grove',546,0,478,312,(w,h)=>{
    board(w,h);
    rect(18,22,157,47,blue);word('(M62)',32,47,123,36);
    word('Manchester',189,46,201,34);arrow(430,45,0,.78);
    word('Royal Liverpool Hospital',20,96,372,29);
    rect(4,126,w-8,5);arrow(43,167,-Math.PI/2,.78);
    word('City Centre',88,167,311,41);
    rect(77,199,381,90);word('Birkenhead   •   Wallasey',85,224,364,30,ink);
    word('Mersey Tunnels',85,263,364,30,ink);
  });
  tile('lane',548,324,476,181,(w,h)=>{
    rect(0,0,w,h,ink);rect(6,6,w-12,h-12);
    word('SMITHDOWN',w/2,56,w-34,74,ink,'center');word('LANE',w/2,135,w-45,70,ink,'center');
  });
  tile('bus',0,417,206,282,()=>{
    g.scale(1,2.13);
    word('BUS',103,30,195,70,'white','center');word('STOP',103,102,196,68,'white','center');
  });
  tile('cycle',218,420,194,268,()=>{
    g.strokeStyle='white';g.lineWidth=11;
    for(const x of [49,145]){
      g.beginPath();g.ellipse(x,204,37,46,0,0,2*Math.PI);g.stroke();
    }
    g.lineJoin='round';g.lineCap='round';
    stroke([[49,204],[78,140],[84,130],[111,157],[49,204]],10);
    stroke([[145,204],[119,122],[100,119]],11);
    stroke([[76,120],[112,82],[129,115],[140,113]],16);
    stroke([[77,119],[116,148],[101,198]],18);
    g.fillStyle=cream;g.beginPath();g.arc(131,54,19,0,7);g.fill();
  });
  tile('merge',420,420,117,285,()=>{
    stroke([[89,278],[89,216],[84,181],[31,97],[31,54]],14);
    arrow(31,51,0,1.19);
  });
  tile('aheadLeft',4,714,189,303,()=>{
    stroke([[116,298],[116,63]],17);
    stroke([[116,197],[105,165],[76,148],[51,148]],17);
    arrow(116,55,0,1.58);arrow(51,148,-Math.PI/2,1.39);
  });
  tile('fork',208,713,205,305,()=>{
    stroke([[102,301],[102,153],[92,108],[65,81],[37,81]],17);
    stroke([[102,154],[112,108],[139,81],[165,81]],17);
    arrow(46,81,-Math.PI/2,1.3);arrow(159,81,Math.PI/2,1.3);
  });
  tile('practice',550,515,474,279,(w,h)=>{
    rect(0,0,w,h,navy);rect(0,0,w,81);rect(23,15,42,50,navy);
    word('L',44,42,36,39,cream,'center','Georgia');
    word('University of Liverpool',81,44,363,36,navy,'left','Georgia');
    word('University Veterinary Practice',16,126,w-32,41);
    word('School of Veterinary Science',17,181,w-40,29);
    rect(14,213,w-28,2);word('Reception and parking',21,247,w-104,29);
    arrow(w-41,247,-Math.PI/2,.71);
  });
  tile('gate',428,807,293,217,(w,h)=>{
    rect(0,0,w,h);word('MORGAN SINDALL',146,31,270,32,'#115e77','center');
    rect(7,61,w-14,97,blue);word('GATE 3',146,111,w-30,66,cream,'center');
    word('Site traffic only',146,185,w-16,27,ink,'center');
  });
  tile('times',734,803,281,213,(w,h)=>{
    rect(0,0,w,h);rect(0,0,w,35,'#f8bb33');word('Bus information',9,18,w-18,24,ink);
    for(let j=0;j<3;j++){
      rect(8+91*j,43,82,19,navy);
      for(let i=0;i<14;i++)rect(8+91*j,68+i*10,81-i%4*5,4,i%4?'#808a8a':'#2a3e4e');
    }
  });
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  art.material=new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.43});
  return art;
}
