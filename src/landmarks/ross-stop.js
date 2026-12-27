import {line} from './exterior.js';

const pi=Math.PI,black=0x24272b,grey=0x56595c,aluminium=0xa1a3a3,gold=0xf3c545;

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
  {
    const x=0;
    rect(x,0,256,74,yellow);
    text('Merseytravel',x+128,26,24,208);
    text('Royal Liverpool',x+128,50,20,215);
    text('University Hospital',x+128,68,17,225);
    for(let i=0;i<3;i++){
      let y=82+i*77;
      rect(x+8,y,240,12,ink);rect(x+8,y,28,12,yellow);
      for(let r=0;r<6;r++){
        if(r%2===1)rect(x+9,y+14+r*10,239,10,'#c0cfe1');
        for(let k=0;k<12;k++)rect(x+14+k*20,y+16+r*10,k===0?15:8+3*((k+r)%3),4,'#727477');
      }
    }
    rect(x,319,256,193,yellow);
    rect(x,360,256,55,ink);
    text('BUS STOP',x+128,350,29,218);text('Merseytravel',x+128,397,35,230,'#fff');
    text('B',x+128,490,78,99);
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  return new T.MeshLambertMaterial({map,vertexColors:true});
}


// The West Derby Street shelter sits on the lower footway. Leave the
// paving along the lab wall open to the head of the step-free approach.
export function rossStop(T,m,heightAt){
  const {matrix,box,post,rod,obstacle,glass,solid,local,sit}=m;
  const road=line([251.4,-160.7],[293.3,-143.8]);
  const sheet=new T.PlaneGeometry(),poster=information(T);
  const shelter=road.xy(11.15,8.27);
  const h=heightAt(...shelter)+.041;
  matrix.makeRotationY(road.angle+pi).setPosition(shelter[0],h,shelter[1]);
  function block(x,z,w,d,H){
    obstacle(x,z,w,d,h+H,h-.18);
  }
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
    box(x,1.52,.126,1.014,1.308,.041,gold);
    solid(sheet,x,1.52,.152,.94,1.235,1,0xffffff,poster,[.007,.388,.486,.607]);
  }
  for(const y of [.5,.555,.86])box(0,y,y>.6?.17:.411,4.37,.067,y>.6?.072:.349,gold);
  for(const x of [-1.84,-.61,.61,1.84]){
    box(x,.22,.431,.092,.463,.13,grey);box(x,.529,.48,.061,.145,.41,aluminium);
  }
  box(0,2.45,.49,5.92,.096,1.908,0x646967);
  for(const z of [-.463,1.444])box(0,2.441,z,5.95,.157,.073,grey);
  for(let k=-6;k<=6;k++)box(k*.45,2.51,.49,.056,.047,1.86,0x909392);
  sit(0,.605,.426,4.22);block(0,0,5.47,.075,2.4);block(0,.37,4.39,.481,.888);
  local(2.13,0,-pi/2,()=>{
    post(0,2.775,0,.047,.798,grey);
    for(const k of [-1,1])local(0,0,k>0?pi:0,()=>{
      box(0,2.882,0,.74,.56,.052,black);
      solid(sheet,0,2.882,.032,.704,.522,1,0xffffff,poster,[.007,.003,.486,.367]);
    });
  });
  matrix.identity();
  // Follow the hill along the marked bus cage.
  function paint(u,d,len,w){
    const a=heightAt(...road.xy(u,d)),b=heightAt(...road.xy(u+len,d));
    local(...road.xy(u+len/2,d),road.angle,()=>{
      m.piece(0,(a+b)/2+.052,0,len,.009,w,gold,Math.atan2(b-a,len));
    });
  }
  for(let i=0;i<14;i++){
    paint(2.65+2.98*i,2.71,1.31,.103);
    paint(2.65+2.98*i,5.26,2.982,.234);
  }
  for(const u of [2.65,44.37])paint(u,3.99,.118,2.56);
  const [x,z]=road.xy(34.86,3.96);
  matrix.makeRotationY(road.angle+pi/2).setPosition(x,heightAt(x,z)+.071,z);
  solid(sheet.rotateX(-pi/2),0,0,0,6.43,1,1.63,gold,m.mat.decals,m.mat.art.text('BUS   STOP',false));
  matrix.identity();
  m.finish('West Derby Street · Ross bus shelter',176);
}
