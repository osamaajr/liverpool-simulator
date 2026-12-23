import {reflectPanes} from './glazing.js';
// The two entrances share a single sheet. All artwork is drawn locally.
import {atlas,surfaces} from './surfaces.js';
import {rng} from '../geom.js';
import {campusArt} from './campus-art.js';

export function mathsArt(T){
  const {art,a,rect,tile,word,decals}=atlas(T,6),rand=rng(206);
  const text=(s,x,y,h,w,c,font='bold @px Arial')=>word(s,x,y,h,w,c,font,'center');
  const polygon=(pts,c)=>{
    a.beginPath();for(const [x,y] of pts)a.lineTo(x,y);
    a.closePath();a.fillStyle=c;a.fill();
  };
  const dot=(x,y,r,c)=>{a.beginPath();a.arc(x,y,r,0,2*Math.PI);a.fillStyle=c;a.fill()};
  const layer=document.createElement('canvas');
  function noise(w,h,amount){
    const img=a.createImageData(w,h);
    for(let i=0;i<img.data.length;i+=4){
      const k=rand();
      img.data[i]=img.data[i+1]=img.data[i+2]=k>.5?255:0;
      img.data[i+3]=Math.abs(k-.5)*amount*2;
    }
    layer.width=w;layer.height=h;
    layer.getContext('2d').putImageData(img,0,0);
    a.drawImage(layer,0,0);
  }
  art.direction=tile(0,0,1520,300,(w,h)=>{
    const navy='#152859',berry='#a01058';
    rect(0,0,w,h,'#f8f5ee');rect(0,0,307,h,'#193d76');
    for(let i=0;i<21;i++){
      const x=i%2?306:1284;
      dot(x+rand()*137-67,rand()*h,rand()*12+4,[berry,navy,'#f5bd52','#479f99'][i%4]);
    }
    dot(161,150,111,berry);
    for(const y of [82,145])polygon([[94,y+39],[161,y],[228,y+39],[228,y+70],[161,y+33],[94,y+70]],'white');
    for(const [i,s] of ['Mathematical','Sciences Building'].entries())
      word(s,457,81+i*69,81,790,navy,'bold @px Georgia');
    word('Through to Central Teaching Hub',457,237,44,734,'#22283a');
    dot(1406,108,71,'#df6035');text('46',1406,115,79,116,'white','@px Georgia');
    text('CAMPUS MAP',1405,219,20,140,navy);
    for(const y of [18,282])for(const x of [12,w-12])dot(x,y,7,'#65676a');
  });
  art.crest=tile(1536,0,502,167,(w,h)=>{
    rect(0,0,w,h,'#d5c9ac');
    for(let i=0;i<12;i++){
      a.save();a.translate(80,85);a.rotate(i*Math.PI/6);
      polygon([[-14,-52],[0,-91],[15,-50]],i%2?'#c48732':'#eabc53');
      a.restore();
    }
    dot(80,85,59,'#807963');dot(80,85,54,'#b8ab91');
    polygon([[43,54],[117,54],[111,101],[80,125],[49,102]],'#695f4e');
    polygon([[47,58],[113,58],[107,99],[80,119],[53,99]],'#beb9ac');
    for(const x of [61,78,95])rect(x,69,5,25,'#85755a');
    rect(165,0,337,h,'#d7d2bf');
    for(const [i,s] of ['M A T H E M A T I C S','&','O C E A N O G R A P H Y'].entries()){
      text(s,333,45+40*i,24,308,'#fff8e8','@px Georgia');
      text(s,332,43+40*i,24,308,'#5d574a','@px Georgia');
    }
    noise(w,h,24);
  });
  art.entrance=tile(1536,180,502,92,(w,h)=>{
    rect(0,0,w,h,'#21252b');text('Entrance',250,50,65,430,'#f6f5ea','@px Arial');
  });
  art.windows=Array.from({length:8},(_,i)=>tile(i<6?i*338:1347+(i-6)*344,i<6?311:1265,331,413,(w,h)=>{
    const c=a.createLinearGradient(0,0,0,h);
    c.addColorStop(0,'#394558');c.addColorStop(.52,'#94a5b0');c.addColorStop(1,'#33424a');
    rect(0,0,w,h,c);
    if(i===0||i===7)polygon([[88,270],[161,224],[197,224],[121,270]],'#fee5b8');
    const count=[0,7,18,18,16,11,0,0][i];
    for(let j=0;j<count;j++){
      const x=i===5?w-(j+1)*18.5:j*18.5;
      rect(x,0,18.5,h,'#575949');
      rect(x+1,0,i===3?13:17,h,['','#c1ae88','#c9cfbf','#a3b2bb','#dbccb3','#bac4c5'][i]);
      rect(x+2,0,4,h,'#ffffff4a');rect(x+13,0,4,h,'#2d231c24');
    }
    rect(0,312,w,101,'#25221b47');
    polygon([[0,0],[166,0],[w,266],[w,337],[0,139]],'#add6fb22');
    for(let j=0;j<50;j++)rect(0,j,w,1,'rgba(21,18,14,'+(.46-j*.009)+')');
    noise(w,h,9);
  }));
  // Small alternating planes on the precast panels below the windows.
  art.relief=tile(0,738,512,320,(w,h)=>{
    rect(0,0,w,h,'#b4aa9a');
    for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=32){
      const X=x+30,Y=y+30;
      polygon([[x,y],[X,y],[x+21,y+12]],'#f8f3dc');
      polygon([[X,y],[X,Y],[x+21,y+12]],'#c6bca5');
      polygon([[X,Y],[x,Y],[x+21,y+12]],'#968971');
      polygon([[x,y],[x,Y],[x+21,y+12]],'#ded8c9');
      rect(x,y,1.5,30,'#ffffee');
    }
    noise(w,h,18);
  });
  art.stone=tile(527,738,496,749,(w,h)=>{
    const k=(x,y)=>Math.sin(x*.054+Math.sin(y*.013)+Math.cos((x+y)*.036))*2+
      Math.sin((y+x)*.048+Math.cos(x*.029))+Math.cos(x*.013-y*.025)*2;
    const img=a.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const t=k(x,y)+.24*k(x*4,y*4)+.094*k(x*9,y*11)+rand()*.27;
      const v=rand()*33-16+7*t,vein=Math.abs(t%2.3)<.175;
      img.data.set(vein?[209+v,192+v,155+v,255]:[140+v,153+v,155+v,255],(x+y*w)*4);
    }
    a.putImageData(img,527,738);
    for(const y of [160,319,478,637])rect(0,y,w,2,'#47352980');
    rect(251,0,2,h,'#342a2882');
  });
  art.render=tile(0,1070,512,418,(w,h)=>{
    rect(0,0,w,h,'#d7cbb3');
    for(let x=0;x<w;x+=3){
      rect(x,0,2,h,'rgba(62,51,38,'+rand()*.14+')');
      for(let i=0;i<13;i++)rect(x,rand()*h,2,rand()*70,'#48331e1a');
    }
    noise(w,h,54);
  });
  art.vestibule=tile(1038,738,1000,516,(w,h)=>{
    rect(0,0,w,h,'#515a5b');
    polygon([[0,0],[w,0],[724,117],[276,117]],'#87877f');
    polygon([[0,h],[w,h],[726,388],[274,388]],'#686867');
    rect(237,107,526,286,'#262e35');
    for(let i=0;i<4;i++){
      rect(248+i*129,119,119,264,'#859493');
      rect(248+i*129,243,120,78,'#62745c');
      rect(248+i*129,314,121,6,'#30353b');
    }
    for(let i=0;i<3;i++){
      rect(204+i*200,27,150,10,'#fefae4');
      rect(26+i*63,157,55,99,['#d7ba74','#7f9eaa','#cdc9ab'][i]);
      rect(798+i*71,153,65,65,'#223853');
    }
  });
  art.notice=tile(1050,1272,142,197,(w,h)=>{
    rect(0,0,w,h,'#f9f8ec');dot(71,70,50,'#28639a');text('↔',71,69,76,97,'white');
    text('Automatic',71,149,22,128,'#224477');text('door',71,173,22,129,'#224477');
  });
  // Split-face masonry on the stair tower, facing Peach Street.
  art.core=tile(1197,1260,146,225,(w,h)=>{
    rect(0,0,w,h,'#dad8d2');
    for(let j=0;j<10;j++)for(let i=0;i<4;i++){
      const v=191+rand()*21;
      rect(i*w/4,j*h/10,w/4-1,h/10-1,'rgb('+[v,v-1,v-4]+')');
    }
    for(let j=0;j<5400;j++){
      const x=rand()*w,y=rand()*h;
      rect(x,y,1.6,2.4,'#faf9f33a');rect(x+1,y+1,1.5,2,'#554f4726');
    }
    for(let i=0;i<2000;i++){
      const x=rand()*w,y=rand()*h,k=1+rand()*3;
      rect(x,y,1,k,'#fffefa88');rect(x+1.2,y+.4,1.12,k,'#403b3959');
    }
    noise(w,h,87);
  });
  // The joints line up across repeated strips of threshold paving.
  art.flags=tile(0,1730,2000,312,(w,h)=>{
    rect(0,0,w,h,'#776559');
    a.save();a.rotate(Math.PI/4);
    const unit=h/20/Math.SQRT2;
    for(let i=-2;i<153;i++)for(let j=-132;j<23;j++){
      if((i+j)%2)continue;
      const x=i*unit,y=j*unit,along=(i+j)%4===0;
      const width=(along?2:1)*unit-1,height=(along?1:2)*unit-1;
      rect(x,y,width,height,'hsl('+(16+rand()*15)+',19%,'+(50+rand()*14)+'%)');
      rect(x,y,width,.9,'#fff6da75');
    }
    a.restore();
    noise(w,h,26);
  });
  // The middle five bays carry vertical blinds. Keep their warm and cool
  // slats distinct from the clearer windows at either end of the sheet.
  reflectPanes(decals,[[0,311,331,413],[338,311,1683,413,.52],[1347,1265,685,413]],.33,1.75);
  return {...surfaces(T),art,decals,shrub:campusArt(T).shrub};
}
