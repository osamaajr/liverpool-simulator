// Recessed entrance and the shopfront of Chapters, in metres above the
// entrance deck. AccessAble measures the outer clear opening at 162 cm.
import {surfaces} from './surfaces.js';

export const entranceX=12.89,clearWidth=1.62,glazingZ=-.58,returnX=4.02;
const alloy=0xc2c6c5,stone=0xbdb3a1,grey=0x767978,dark=0x232729;

// Draw the small glass markings and notices at the same resolution as the
// other signs. No photographs or third-party logos are used as textures.
function markings(T,m){
  const {canvas,texture}=surfaces(T),c=canvas(1024,512);
  const sheet=new T.PlaneGeometry();
  c.textAlign='center';c.lineJoin='round';c.lineCap='round';
  c.strokeStyle=c.fillStyle='#f6f3e8';c.lineWidth=8;
  c.beginPath();c.moveTo(80,99);c.lineTo(164,99);c.lineTo(164,159);
  c.quadraticCurveTo(164,203,122,203);c.quadraticCurveTo(80,203,80,159);
  c.closePath();c.fill();
  c.beginPath();c.arc(164,128,22,-Math.PI/2,Math.PI/2);c.stroke();
  for(const x of [110,134]){
    c.beginPath();c.moveTo(x,88);c.bezierCurveTo(x+22,66,x-25,59,x,35);c.stroke();
  }
  c.font='bold 33px Arial';c.fillText('CHAPTERS',128,245,236);
  c.fillStyle='#233760';c.fillRect(280,10,352,230);
  c.fillStyle='#f6f5ef';c.font='bold 29px Arial';c.fillText('Sydney Jones Library',456,72,321);
  c.fillRect(304,94,304,3);
  c.font='bold 26px Arial';c.fillText('Library entrance',456,149);
  c.font='25px Arial';c.fillText('Automatic doors',456,195);
  c.fillStyle='#f3f0e9';c.fillRect(659,10,126,128);
  c.fillStyle='#354362';c.font='bold 23px Arial';c.fillText('Automatic',722,66,113);c.fillText('door',722,96);
  c.fillStyle='#266651';c.fillRect(816,10,155,164);
  c.strokeStyle='#fff';c.lineWidth=6;
  c.beginPath();c.arc(893,71,31,0,2*Math.PI);c.stroke();
  c.beginPath();c.moveTo(893,86);c.lineTo(893,56);c.moveTo(878,71);c.lineTo(893,56);c.lineTo(908,71);c.stroke();
  c.fillStyle='#fff';c.font='bold 26px Arial';c.fillText('Entrance',893,146);
  // A fine line of buildings and trees runs across the lower café glass.
  c.lineWidth=5;c.beginPath();c.moveTo(0,484);c.lineTo(1024,484);c.stroke();
  for(let i=0;i<16;i++){
    const x=4+i*64,h=[69,97,46,63,132,56,32,84][i%8];
    if(i%6===2){
      c.beginPath();c.arc(x+24,429,21,0,Math.PI*2);c.stroke();c.fillRect(x+22,450,4,34);
      continue;
    }
    c.strokeRect(x,484-h,49,h);
    for(let k=0;k<h-25;k+=21)for(const u of [10,30])c.fillRect(x+u,463-k,9,10);
    if(i%4===1){c.beginPath();c.moveTo(x,484-h);c.lineTo(x+24,456-h);c.lineTo(x+49,484-h);c.stroke()}
  }
  const mat=new T.MeshLambertMaterial({map:texture(c),vertexColors:true,alphaTest:.33});
  return (x,y,z,w,h,u,v,W,H)=>m.solid(sheet,x,y,z,w,h,1,0xffffff,mat,[u/1024,1-(v+H)/512,W/1024,H/512]);
}

export function entranceFront(T,m,glass,aggregate){
  const {box,obstacle,local,post}=m,print=markings(T,m);
  const w=clearWidth/2,frame=1.34,axis=entranceX;
  const notices=[280,10,352,230];
  const sticker=(x,y,z,width)=>print(x,y,z,width,width*.654,...notices);
  // The covered walk turns at the west jamb. Close the short return
  // behind the glazing so map travel cannot enter the unmodelled library.
  const width=returnX-1.92;
  local(1.92,-1.55,0,()=>{
    glass(width/2,2.04,0,width,4.08);
    box(width/2,2.347,.044,width,.058,.13,alloy);
    box(width/2,2.04,.046,.059,4.08,.142,alloy);
  });
  local(returnX,-1.55,-Math.PI/2,()=>glass(.485,2.04,0,.97,4.08));
  obstacle((returnX+25.46)/2,-1.055,25.46-returnX,1.07,5.85);
  local(0,glazingZ,0,()=>{
    // The glazing is split into bays by exposed concrete piers. A taller
    // pane sits over the café sign and another above the study windows.
    for(const [a,b,high] of [[returnX,6.38,false],[6.38,7.74,false],[7.74,10.04,true],[10.04,11.55,false],
      [14.23,15.61,false],[15.61,18.14,true],[18.14,19.35,false],[19.35,21,false],[21,23.71,true],[23.71,25.46,false]]){
      const x=(a+b)/2,d=b-a;
      glass(x,1.957,0,d,3.914,high?0x9eb3c3:0xc6d1d6);
      for(const u of [a,b])box(u,1.964,.046,.059,3.93,.142,alloy);
      box(x,.067,.044,d,.134,.14,alloy);
      box(x,2.347,.044,d,.058,.13,alloy);
      if(!high)box(x,3.717,.085,d,.365,.21,stone,aggregate);
      if(a>=14.23){
        box(x,.297,.063,d-.135,.208,.082,0x838f91);
        for(const y of [.26,.31,.36])box(x,y,.11,d-.16,.008,.009,0x626d72);
      }
      if(a<11.55){
        if(high)print(x,3.09,.125,.933,1.084,0,0,256,256);
        print(x,.881,.126,d-.062,.396,0,312,1024,200);
      }
    }
    for(const x of [returnX,6.38,11.34,14.44,19.35,23.71]){
      box(x,1.988,.063,.397,3.976,.426,stone,aggregate);
      obstacle(x,.064,.395,.422,5.76);
    }
    // The entrance has fixed sidelights, slim moving leaves and no
    // handles. Keep a solid threshold and backed glass in the simulator.
    obstacle(axis,.153,2*frame,.085,5.65);
    const height=2.82;
    // The slim upper strip is shaded below a precast lintel.
    box(axis,3.792,.072,2.697,.564,.318,stone,aggregate);
    box(axis,3.344,.076,2.685,.338,.144,0x4e5251);
    for(let n=0;n<7;n++)box(axis,3.199+.048*n,.157,2.673,.016,.037,grey);
    box(axis,height+.18,.056,2.678,.338,.195,alloy);
    box(axis,height+.003,.149,2.682,.023,.048,dark);
    box(axis,height+.096,.195,.285,.066,.113,dark);
    box(axis,height+.115,.253,.196,.012,.011,grey);
    box(axis,height+.25,.17,.233,.128,.089,0xe4e1d5);
    box(axis,.018,.162,2.705,.036,.27,grey);
    for(const s of [-1,1]){
      const leaf=axis+s*w/2,side=axis+s*(frame+w)/2;
      glass(side,height/2,.014,frame-w,height,0xb5bec3);
      glass(leaf,height/2,.125,w,height,0x9eaab3);
      box(leaf,.055,.164,w,.106,.077,alloy);
      box(side,.055,.051,frame-w,.106,.087,alloy);
      box(axis+s*frame,height/2,.078,.057,height,.19,alloy);
      box(axis+s*w,height/2,.147,.036,height,.092,alloy);
      box(axis+s*.013,height/2,.167,.023,height,.078,alloy);
      for(let j=1;j<=10;j++){
        const x=axis+s*j*.116;
        box(x,1.41,j<7?.203:.083,.039,.039,.009,0xaaaead);
      }
      print(axis+s*.096,1.415,.213,.142,.14,659,10,126,128);
      sticker(axis+s*1.964,1.406,.13,.456);
    }
    print(axis+1.095,1.534,.096,.182,.191,816,10,155,164);
    sticker(axis-.481,1.268,.214,.342);
    box(11.341,1.459,.29,.295,.442,.032,0x23375b);
    sticker(11.341,1.502,.309,.278);
    box(11.341,1.695,.29,.295,.077,.032,0xf0eee5);
    // Smooth underside with dark joints and small recessed fittings.
    box(13.684,4.012,.478,23.64,.182,1.131,0x999088);
    for(let j=0;j<19;j++)box(2.08+j*1.257,3.915,.474,.014,.016,1.12,0x524f4d);
    for(const x of [4.66,9.53,16.88,21.43]){
      post(x,3.901,.582,.092,.034,dark);post(x,3.881,.582,.075,.01,0xf8f4e7);
    }
  });
}
