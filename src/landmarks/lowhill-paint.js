// Reusable, locally drawn road symbols and wayfinding panels.
export function junctionPaint(T,material){
  const g=material.canvas(512,512),tiles={};
  function tile(name,x,y,w,h,fn){
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();
    g.fillStyle=g.strokeStyle='#f8f7ee';fn(w,h);g.restore();
    tiles[name]=[(x+.5)/512,1-(y+h-.5)/512,(w-1)/512,(h-1)/512];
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
  tile('directions',371,302,136,198,(w,h)=>{
    g.fillStyle='#f8f8f2';g.fillRect(0,0,w,h);g.fillStyle='#16296c';
    type('LIVERPOOL',68,33,20,116);type('Biosciences',68,74,19,113);
    g.fillRect(0,94,w,h-94);g.fillStyle='#eeeef0';type('216',69,164,58,105);
  });
  const map=material.texture(g);
  map.wrapS=map.wrapT=T.ClampToEdgeWrapping;
  const paint=new T.MeshLambertMaterial({vertexColors:true,map,alphaTest:.35});
  return {paint,tiles};
}
