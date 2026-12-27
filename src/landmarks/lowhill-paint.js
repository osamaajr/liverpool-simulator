// Reusable, locally drawn road symbols and wayfinding panels.
export function junctionPaint(T,material){
  const g=material.canvas(1024,512),tiles={};
  function tile(name,x,y,w,h,fn){
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();
    g.fillStyle=g.strokeStyle='#f8f7ee';fn(w,h);g.restore();
    tiles[name]=[(x+.5)/1024,1-(y+h-.5)/512,(w-1)/1024,(h-1)/512];
  }
  function stroke(points,w){
    g.lineWidth=w;g.beginPath();
    for(const [x,y] of points)g.lineTo(x,y);
    g.stroke();
  }
  function head(x,y){
    g.beginPath();g.moveTo(x,y);g.lineTo(x-15,y+53);g.lineTo(x+15,y+53);g.fill();
  }
  tile('cycle',0,0,205,195,()=>{
    for(const x of [46,158]){
      g.lineWidth=9;g.beginPath();g.ellipse(x,131,39,53,0,0,2*Math.PI);g.stroke();
    }
    stroke([[46,131],[79,51],[135,51],[100,131],[46,131]],8);
    stroke([[100,131],[68,33]],9);stroke([[51,33],[84,33]],10);
    stroke([[105,12],[126,12],[158,131]],9);
  });
  for(const [k,name] of ['ahead','left','right'].entries())tile(name,210+k*100,0,98,196,()=>{
    const x=k===2?23:k===1?72:49;
    if(k!==2){head(x,8);stroke([[x,42],[x,182]],10)}
    if(k){
      if(k===2)stroke([[x,101],[x,182]],10);
      const dir=k===2?1:-1;
      stroke([[x,116],[x+dir*32,84]],9);
      g.translate(x+dir*56,60);g.rotate(dir*.785);head(0,0);
    }
  });
  function type(text,x,y,size,max){
    g.font='bold '+size+'px Arial';g.textAlign='center';g.fillText(text,x,y,max);
  }
  for(const [i,name] of ['CITY','SOUTH'].entries())
    tile(name,198*i,202,197,93,()=>type(name,99,76,85,185));
  for(const [i,name] of ['A580','A5047','A5048'].entries())
    tile(name,0,300+i*69,188,67,()=>type(name,94,57,64,178));
  tile('zoneEnd',200,302,147,198,()=>{
    g.fillStyle='#f8f8ef';g.fillRect(0,0,147,198);
    g.strokeStyle=g.fillStyle='#303435';g.lineWidth=7;
    g.beginPath();g.arc(73,62,52,0,2*Math.PI);g.stroke();
    type('20',73,84,60,78);
    stroke([[39,99],[108,24]],8);
    type('ZONE',73,152,40,133);type('ENDS',73,188,38,131);
  });
  tile('directions',371,302,136,198,(w,h)=>{
    g.fillStyle='#f8f8f2';g.fillRect(0,0,w,h);g.fillStyle='#16296c';
    type('LIVERPOOL',68,33,20,116);type('Biosciences',68,74,19,113);
    g.fillRect(0,94,w,h-94);g.fillStyle='#eeeef0';type('216',69,164,58,105);
  });
  // Southbound approach to Brownlow Hill. Local destinations are
  // simplified to keep the lettering legible at walking distance.
  tile('brownlow',518,6,500,362,(w,h)=>{
    const green='#085642',white='#f9f7ea',blue='#164385';
    g.fillStyle=green;g.fillRect(0,0,w,h);
    g.strokeStyle=white;g.lineWidth=4;g.strokeRect(6,6,w-12,h-12);
    function arrow(x,y,a){
      g.save();g.translate(x,y);g.rotate(a);g.fillStyle=white;
      g.fillRect(-7,-13,14,53);
      g.beginPath();g.moveTo(0,-39);g.lineTo(24,-7);g.lineTo(-24,-7);g.fill();
      g.restore();
    }
    arrow(55,60,0);arrow(56,173,-Math.PI/2);arrow(446,282,Math.PI/2);
    for(const y of [113,230])stroke([[6,y],[494,y]],4);
    g.fillStyle=white;type('Grove Street',224,75,40,239);
    g.fillStyle='#f9d154';type('A5048',414,75,38,122);
    g.fillStyle=white;g.fillRect(107,126,366,91);
    g.fillStyle=blue;g.fillRect(118,139,61,65);
    g.fillStyle=white;type('P',148,192,54,49);
    g.fillStyle='#24262b';type('Paddington',318,165,34,249);
    type('Village',318,201,34,200);
    g.fillStyle=white;type('City centre',195,278,39,291);
    g.fillRect(24,290,352,52);g.fillStyle='#24262b';
    type('University of Liverpool',201,328,31,324);
  });
  tile('KENSINGTON',521,373,248,62,()=>type('KENSINGTON',124,53,57,237));
  tile('IRVINE',521,442,248,62,()=>type('IRVINE',124,53,57,213));
  const map=material.texture(g);
  map.wrapS=map.wrapT=T.ClampToEdgeWrapping;
  const paint=new T.MeshLambertMaterial({vertexColors:true,map,alphaTest:.35});
  return {paint,tiles};
}
