import {rng} from '../geom.js';
import {loop,loopPath,baskets,tables,beds,gymPads,freeThrowLine} from './sports-plan.js';

const pi=Math.PI;
function paint(canvas){
  const g=canvas.getContext('2d');
  function fill(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function disc(c,x,y,r){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()}
  function path(c,points,w=0){
    g.beginPath();for(const [x,y] of points)g.lineTo(x,y);
    if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
    else{g.fillStyle=c;g.fill()}
  }
  return {g,fill,disc,path};
}
function texture(T,c){
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  return map;
}

// A single flush skin for the keys, lane edges, sprint loop, turf and slabs.
// This keeps the outer lane across the join with the brick walk.
export function sportsSurface(T,m){
  const canvas=document.createElement('canvas'),rnd=rng(277);
  canvas.width=4096;canvas.height=768;
  const {g,fill,disc,path}=paint(canvas),white='#fbf5df';
  g.scale(4096/86.4,768/16.2);
  fill('#92887a',0,0,86.4,16.2);
  for(let j=0;j<36;j++)for(let i=0;i<144;i++){
    const v=Math.floor(rnd()*14);
    fill('rgb('+(190+v)+','+(178+v)+','+(158+v)+')',i*.6,j*.45,.588,.439);
  }
  fill('#716255',0,13.65,86.4,3);
  for(let j=0;j<22;j++)for(let i=0;i<362;i++)
    fill(['#ae9480','#a9917d','#b19883','#a18a78','#a78f7c'][Math.floor(rnd()*5)],i*.24-j%2*.12,13.65+j*.12,.226,.111);
  fill('#b9ad99',0,13.59,86.4,.116);
  fill('#5b4938',0,0,16.5,11.84);
  fill('#cbb382',26.88,1.17,22.06,12.48);
  for(const [x,y,w,h,col] of gymPads)fill(col,x,y,w,h);
  const [matX,matZ,matW,matD]=gymPads[0];
  for(let j=0;j<matW;j++)fill('#20212753',matX+j,matZ,.019,matD);
  fill('#4b5158',48.9,0,1.7,13.65);
  const {a,b,z,r,lane}=loop;
  fill('#4d555e',a,z-r+lane,b-a,(r-lane)*2);
  for(const x of [a,b])disc('#4d555e',x,z,r-lane);
  fill('#695342',a+2.32,z-r+lane,b-a-4.33,(r-lane)*2);
  for(const rad of [r-lane,r,r+lane]){
    const pts=loopPath(rad,46);path(white,[...pts,pts[0]],.066);
  }
  for(let j=0;j<3;j++)path(white,[[26.98,7.8+j*.91],[27.5,8.4+j*.91],[28.02,7.8+j*.91]],.12);
  for(const {x,z,angle,width,length} of baskets){
    g.save();g.translate(x,z);g.rotate(-angle);
    const w=width/2,d=length,line=freeThrowLine;
    fill('#424855',-w,0,width,d);
    // Tapered dark key and wraparound silver arc seen from above.
    g.save();g.beginPath();g.rect(-w,0,width,d);g.clip();
    disc('#b8b8ad',0,.82,7.82);
    path('#525965',[[-2.67,0],[2.67,0],[1.79,line],[-1.79,line]]);
    disc('#ceaa6a',0,line,1.8);
    for(const s of [-1,1])path(white,[[s*2.67,0],[s*1.79,line]],.054);
    g.strokeStyle=white;g.lineWidth=.055;
    for(const [y,radius] of [[line,1.8],[.82,7.82]]){
      g.beginPath();g.arc(0,y,radius,0,pi*2);g.stroke();
    }
    path(white,[[-1.8,line],[1.8,line]],.059);
    g.strokeRect(-w+.07,.07,width-.14,d-.14);
    g.restore();g.restore();
  }
  function shade(x,z,w,h){
    g.save();g.translate(x,z);g.scale(w,h);
    const fade=g.createRadialGradient(0,0,0,0,0,1);
    fade.addColorStop(0,'#11101788');fade.addColorStop(1,'#11101700');
    fill(fade,-1,-1,2,2);g.restore();
  }
  for(const [x,z] of tables)shade(x+.06,z+.09,2.42,1.31);
  for(const {x,z} of baskets)shade(x,z,.68,.65);
  for(const [a,b,c,d] of beds)shade((a+b)/2,(c+d)/2,(b-a)*.79,d-c);
  shade(30.97,3.8,5.43,2.1);
  for(const [x,z] of [[61,7.3],[70.2,5.03],[76.8,9.64],[37.12,14.7],[53.6,11.76],[83,3.2]]){
    fill('#544e43',x,z,.44,.44);fill('#726b62',x+.022,z+.022,.396,.396);
    for(let i=0;i<7;i++)fill('#383733',x+.043+i*.053,z+.042,.018,.356);
  }
  const image=g.getImageData(0,0,canvas.width,canvas.height),v=image.data;
  for(let i=0;i<v.length;i+=4){
    const q=(rnd()-.5)*(v[i]<v[i+1]?34:17);
    v[i]+=q;v[i+1]+=q;v[i+2]+=q;
  }
  g.putImageData(image,0,0);
  m.solid(new T.PlaneGeometry().rotateX(-pi/2),43.2,.023,8.1,86.4,1,16.2,0xffffff,
    new T.MeshLambertMaterial({map:texture(T,canvas)}),[0,0,1,1]);
}

// Draw the wayfinding and three fabric graphics locally, including original
// sports illustrations. No photographs or remote textures are loaded in-game.
export function sportsArt(T){
  const c=document.createElement('canvas');c.width=2048;c.height=2048;
  const {g,fill,path,disc}=paint(c),ivory='#fffdf6',gold='#f6c542',ink='#12255e';
  const tiles={};
  function tile(name,x,y,w,h,draw){
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();draw();g.restore();
    tiles[name]=[x/2048,1-(y+h)/2048,w/2048,h/2048];
  }
  function text(str,x,y,w,size,col=ivory,font='bold Arial'){
    g.font=font.replace(' ', ' '+size+'px ');g.textAlign='left';g.textBaseline='middle';
    g.fillStyle=col;g.save();g.translate(x,y);g.scale(w/g.measureText(str).width,1);g.fillText(str,0,0);g.restore();
  }
  function shield(x,y,size){
    g.save();g.translate(x,y);g.scale(size/160,size/160);
    path('#182973',[[0,0],[127,0],[125,71],[119,97],[106,119],[86,139],[64,151],[42,139],[21,118],[8,93],[2,60]]);
    for(const [a,b] of [[33,33],[94,33],[64,113]]){
      path(ivory,[[a-19,b-13],[a-2,b-1],[a+8,b-9],[a+21,b-10],[a+12,b-3],[a+9,b+11],[a-3,b+8],[a-18,b+17],[a-10,b+3]]);
      fill(ivory,a+1,b+5,3,14);
    }
    path(ivory,[[20,63],[41,61],[64,67],[86,61],[107,63],[107,85],[88,82],[64,89],[40,82],[20,85]]);
    fill(ink,62,67,4,19);g.restore();
  }
  tile('name',5,4,1510,228,()=>{
    shield(8,16,206);text('U N I V E R S I T Y   O F',245,50,1165,70,'#54606d','bold Georgia');
    fill('#3e5172',201,98,1290,5);text('LIVERPOOL',207,166,1264,151,ink,'bold Georgia');
  });
  tile('centre',5,244,1640,123,()=>text('SPORTS & FITNESS CENTRE',12,66,1612,126,'#182334','bold Georgia'));
  tile('entrance',6,384,862,130,()=>text('ENTRANCE',9,71,842,136,'#152335'));
  tile('poster',900,388,384,132,()=>{
    fill(ink,0,0,384,132);shield(7,15,109);
    text('UNIVERSITY OF',109,42,237,21);text('LIVERPOOL',105,79,250,42,ivory,'bold Georgia');
  });
  tile('hours',1300,389,192,246,()=>{
    fill(ivory,0,0,192,246);fill(ink,0,0,192,53);text('OPENING TIMES',8,28,176,19);
    for(let j=0;j<7;j++){
      text(['MON','TUE','WED','THU','FRI','SAT','SUN'][j],9,77+j*24,42,14,ink);
      fill('#535b6b',77,75+j*24,101,3);
    }
  });
  function sport(x,y,s,col){
    g.save();g.translate(x,y);g.scale(s,s);
    g.fillStyle=col;g.fill(new Path2D('M 151 12 C116 2 66 20 54 38 C37 61 192 55 214 91 C232 129 145 151 89 156 L81 150 C169 133 245 105 167 85 C131 75 3 72 32 34 Q75 -7 151 12'));
    text('SPORT',8,122,179,55,col);text('LIVERPOOL',10,160,175,29,col);g.restore();
  }
  // Screen printed runner in the navy and gold varsity colours.
  function runner(x,y,s,vest,skin,shade){
    g.save();g.translate(x,y);g.scale(s,s);g.lineCap=g.lineJoin='round';
    disc('#141e29',-4,-66,34);disc('#20232b',21,-91,19);
    path(shade,[[-12,-53],[3,-55],[11,-13],[-18,-9]]);
    path(skin,[[-28,-69],[-16,-83],[3,-66],[10,-60],[-8,-34],[-21,-35],[-28,-52],[-34,-55]]);
    path('#23232a',[[-25,-63],[-18,-64]],2.7);
    for(const [col,w,pts] of [[shade,21,[[-31,3],[-69,43],[-117,17]]],[shade,15,[[-114,20],[-128,9]]],
      [skin,25,[[31,4],[78,37],[82,-20]]],[skin,17,[[82,-19],[74,-42]]],
      [shade,40,[[-17,126],[-73,199],[-140,140]]],[skin,40,[[16,124],[72,194],[46,290]]],
      ['#212b46',55,[[-18,112],[-54,167]]],['#192442',57,[[15,114],[52,163]]]])path(col,pts,w);
    path(vest,[[-19,-21],[-34,-13],[-38,17],[-51,48],[-28,77],[-37,117],[38,129],[25,74],[42,8],[24,-17],[9,-21],[-4,-7]]);
    path('#1622386b',[[14,-14],[7,37],[-14,75],[16,61],[7,123],[39,130],[24,73],[41,4]]);
    path(gold,[[-33,13],[-8,30],[28,18],[26,28],[-9,42],[-41,26]]);
    text('LIVERPOOL',-30,54,53,9,ivory);g.restore();
  }
  tile('varsity',5,655,1014,565,()=>{
    fill('#21292b',0,0,1014,565);
    for(let j=0;j<31;j++)path('#41513a',[[608,548],[548+j*15,270+Math.sin(j*93)*104]],8);
    runner(773,216,2.04,'#f6f1e6','#b8744c','#804738');
    sport(46,41,1,ivory);
    ['ACTIVE','HEALTHY','SPORT LIVERPOOL'].forEach((str,i)=>{
      g.save();g.transform(1,0,-.15,1,54,282+i*76);
      text('BE',0,0,90,72,ivory);text(str,102,0,[239,314,501][i],i===2?57:72,gold);g.restore();
    });
    text('WWW.LIV.AC.UK/SPORTS      @SPORTLIVERPOOL',43,526,544,19);
  });
  tile('active',1028,655,1014,565,()=>{
    fill('#e5ebe7',0,0,1014,565);
    for(let j=0;j<8;j++)path('#f2bb41',[[0,473+j*17],[1014,182+j*23]],6);
    runner(766,235,1.76,'#273961','#e3a179','#9d5848');
    sport(48,43,.98,ink);text('GET ACTIVE',54,294,503,92,'#bf3540');
    text('ON CAMPUS',54,386,401,68,ink);text('UNIVERSITY OF LIVERPOOL',54,491,364,24,ink);
  });
  tile('team',4,1231,1016,564,()=>{
    fill('#142949',0,0,1016,564);
    for(let j=0;j<7;j++)path(j%2?'#8d253c':'#b93241',[[j*166+8,0],[j*166+163,0],[j*166-75,564],[j*166-224,564]]);
    runner(245,169,1.72,'#203660','#e8af87','#a87354');
    runner(577,258,1.48,'#edf1f1','#9a533a','#63382b');
    runner(823,190,2.04,'#242e5a','#db9876','#995439');
    path('#121f39de',[[0,366],[659,307],[568,529],[0,563]]);
    text('TEAM LIVERPOOL',32,434,520,57);text('SPORT LIVERPOOL',33,495,385,31,gold);
  });
  tile('brick',1032,1234,1008,540,()=>{
    const rand=rng(142);
    fill('#a49380',0,0,1008,540);
    for(let j=0;j<16;j++)for(let i=-1;i<10;i++){
      const v=Math.floor(rand()*30);
      fill('rgb('+(184+v)+','+(135+v)+','+(88+v)+')',(i+j%2*.5)*100.8,33.75*j,97,30.5);
    }
  });
  tile('question',8,1810,1900,76,()=>{
    text('ARE YOU OPTIMISTIC ABOUT THE FUTURE?',8,40,1884,60,'#474441');
  });
  tile('flag',1711,4,310,612,()=>{
    fill('#152952',0,0,310,612);sport(42,68,1.05,ivory);fill('#2f6993',0,334,310,278);
    shield(18,412,97);text('LIVERPOOL',103,462,200,31,ivory,'bold Georgia');
  });
  return {tiles,decals:new T.MeshLambertMaterial({map:texture(T,c),vertexColors:true,alphaTest:.36})};
}

export function netMaterial(T,holes=false,wire=3.7){
  const c=document.createElement('canvas');c.width=c.height=64;
  const {g,fill}=paint(c);
  if(holes){
    fill('#edf1ed',0,0,64,64);g.globalCompositeOperation='destination-out';
    for(const [x,y] of [[16,16],[48,48],[48,-16],[16,80],[-16,48],[80,16]]){
      g.beginPath();
      for(let i=0;i<6;i++)g.lineTo(x+15*Math.sin(pi*i/3),y+18*Math.cos(pi*i/3));
      g.fill();
    }
  }else{
    fill('#182129',0,0,wire,64);fill('#182129',0,0,64,wire);
  }
  const map=texture(T,c);map.wrapS=map.wrapT=T.RepeatWrapping;
  return new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.33});
}
