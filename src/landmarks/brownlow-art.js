// The wall graphics are drawn locally. Faces, copy and shelter adverts are
// illustrations, so the offline game has no dependency on the panoramas.
import {atlas,surfaces} from './surfaces.js';
import {rng} from '../geom.js';
import {reflectPanes} from './glazing.js';

export function brownlowArt(T){
  const {a,art,tile,rect,word,decals}=atlas(T,0),r=rng(234);
  const navy='#122957',white='#fffdf6',ink='#13192b';
  const fill=(d,c)=>{a.fillStyle=c;a.fill(new Path2D(d))};
  const stroke=(d,c,w)=>{a.lineWidth=w;a.strokeStyle=c;a.lineCap='round';a.stroke(new Path2D(d))};
  const oval=(x,y,w,h,c)=>{
    a.fillStyle=c;a.beginPath();a.ellipse(x,y,w,h,0,0,Math.PI*2);a.fill();
  };
  const block=(lines,x,y,size,width,c=white,font='bold @px Arial',lead=1)=>
    lines.forEach((s,i)=>word(s,x,y+i*size*lead,size,width,c,font));
  function fade(u,v,stops){
    const g=a.createLinearGradient(0,0,u,v);
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));
    return g;
  }
  function mark(x,y,s){
    a.save();a.translate(x,y);a.scale(s,s);
    fill('M0 0H40V14Q40 39 20 49Q0 39 0 14Z',white);
    for(const [u,v] of [[11,10],[28,10],[20,28]]){
      oval(u,v,6,3,navy);stroke('M'+u+' '+v+'l4 -4m-5 5l-2 5',navy,2);
    }
    word('UNIVERSITY OF',48,9,15,169,white,'@px Georgia');
    word('LIVERPOOL',47,32,29,178,white,'@px Georgia');a.restore();
  }
  // Four illustrated portraits, with a separate backdrop and silhouette
  // for each of the research themes visible from the cathedral steps.
  function portrait(i){
    const man=i===1,scarf=i===4,library=i===3;
    const skin=[null,'#d49b71','#a96e53','#edb98e','#cb8e69'][i];
    const lit=[null,'#f2c29b','#e6a984','#ffe2be','#efbf91'][i];
    const shade=[null,'#975d48','#713d34','#bf8061','#97564c'][i];
    const hair=man?'#372b2a':library?'#26222a':'#1f1e24';
    const coat=[null,'#174572','#1f3049','#235ab4','#232133'][i];
    a.save();a.translate(i===4?647:667,0);
    a.beginPath();a.rect(-229,0,458,400);a.clip();
    rect(-230,0,460,400,fade(130,410,man?['#9f846e','#bcad85','#427050']:
      library?['#382b28','#8c623e','#3a2820']:['#7796ba','#90abd1','#dae2ed']));
    if(man||library){
      for(let j=0;j<13;j++){
        rect(j*43-250,-2,32,401,man?'#673d2d91':'#28201fc0');
        if(library)for(let k=0;k<6;k++)rect(j*43-249+k*5,85+r()*23,4,60,['#976351','#caaa88','#66918a'][k%3]);
      }
      if(library)for(let j=0;j<3;j++)rect(-229,152+j*86,458,11,'#c99d77');
      for(let j=0;j<75;j++)oval(r()*458-229,r()*399,21,21,man?'#dfd38924':'#ffce9421');
    }
    a.translate(0,5);a.rotate(man?.094:library?-.115:-.052);
    if(i===2)oval(6,52,37,32,hair);
    if(!man)fill('M-72 98Q-53 22 4 42Q78 31 82 126L114 258L-107 267Z',hair);
    fill('M-191 428Q-172 288 -150 267L-46 204L47 208L137 254Q176 273 188 416Z',coat);
    fill('M-31 146L-42 215L4 261L49 215L37 148Z',shade);
    fill('M-181 413L-139 271L-71 235L-26 414Z','#ffffff12');
    if(man){
      fill('M-66 228L0 264L53 217L26 398H-18Z','#e9ebe7');
      fill('M-138 254L-80 199L-17 402L-112 301L-79 282Z','#12365b');
      stroke('M52 219L25 402M-62 221L-21 400','#90a8b3',3);
    }else if(library){
      fill('M-141 265L-70 231L18 258L-85 414H-203Z','#427ddb');
      stroke('M-94 301Q-54 271 -9 318M-38 271L-44 397','#6695dc',4);
      fill('M-53 194Q-92 278 -108 369Q-40 310 -23 198Z',hair);
    }else if(!scarf){
      fill('M-127 263L-82 192L7 269L66 188L129 248L-3 361Z','#833635');
      for(let j=0;j<9;j++)stroke('M-116 '+(229+j*5)+'L0 '+(300+j*6)+'L106 '+(209+j*5),j%3?'#222534':'#d69363',3);
      stroke('M-127 257L-4 366L126 239M-4 366L-6 417','#dccfba',4);
    }
    for(const s of [-1,1])oval(s*64,134,10,18,skin);
    fill('M-66 107Q-65 48 -9 51Q64 43 65 106L57 159Q48 197 2 211Q-35 206 -58 164Z',skin);
    fill('M-53 105L-12 74Q48 68 59 106L51 146Q41 179 7 195L-12 168L-44 144Z',lit);
    fill('M-46 108Q-9 103 2 115L27 101L55 109L51 128L11 135L-20 144L-47 130Z',skin);
    if(man){
      fill('M-73 127Q-100 20 -10 33Q64 16 72 85L63 121L46 77L-34 85L-61 113Z',hair);
      fill('M-65 131Q-31 185 -25 161Q-3 149 21 162Q41 176 60 131L50 187Q27 226 0 226Q-44 222 -59 175Z',hair);
      for(let j=0;j<23;j++)oval(54*Math.cos(j*.16),170+Math.sin(j*.16)*45,6,9,hair);
    }else{
      fill('M-70 129Q-87 42 0 39Q77 28 73 132Q51 117 29 76Q-43 119 -53 96Z',hair);
      stroke('M-62 96Q-50 51 18 57M32 66Q64 87 66 112','#584340',3);
    }
    for(const s of [-1,1]){
      a.save();a.scale(s,1);
      stroke('M13 114Q27 104 46 113',hair,man?6:4);
      oval(29,125,13,4,'#f5e1d0');oval(27,125,5,5,ink);oval(25,124,1.5,1.5,white);
      stroke('M15 124Q28 114 43 125',ink,3);
      a.restore();
    }
    fill('M2 123L-9 150L6 153L12 149L2 147Z',shade);
    fill('M-24 167Q-3 171 24 164Q0 197 -24 167Z',man?'#76504a':'#a03c48');
    fill('M-18 169Q0 172 19 167Q1 181 -18 169Z',white);
    if(scarf){
      fill('M-149 261Q-107 190 -96 82Q-79 8 12 16Q94 22 98 116L148 332L59 389L-95 420L-132 355L-35 270L64 165L61 105L17 62L-59 101L-56 157L-14 214L-80 273Z','#201d29');
      for(let j=0;j<6;j++)stroke('M-106 '+(290+j*12)+'Q35 '+(281+j*18)+' 80 '+(120+j*18),j%2?'#464050':'#302c3a',7);
    }
    a.restore();
  }
  const themes=[
    null,
    ['#228bd1',['UNLOCKING','SUSTAINABLE','ENERGY','RESOURCES.'],['How can we use the heat','beneath our feet to power','homes and cities?','Explore geothermal energy.']],
    ['#e17854',['CHAMPIONING','IMPROVED','MENTAL','HEALTH','CARE.'],['Working with people who','use mental health services','can change the way we','design and deliver care.']],
    ['#73b335',['CREATING','MORE','TECHNOLOGY','TO REACH','MORE PEOPLE.'],['Technology can make a','difference when more','people have a say in','how it works.']],
    ['#d44c6a',['DEVELOPING SAFER','HEALTH AND BEAUTY','PRODUCTS.'],['Studying how chemicals interact with our','bodies and our environment can help us','make everyday products safer.']]
  ];
  art.boards=Array.from({length:5},(_,i)=>tile(0,408*i,1200,400,(w,h)=>{
    if(!i){
      rect(0,0,w,h,navy);mark(51,39,.94);rect(759,0,441,400,white);
      a.lineWidth=3;a.strokeStyle=white;a.strokeRect(45,154,663,139);
      block(['WELCOME TO THE HOME','OF ORIGINAL THINKING.'],66,194,49,615,white,'bold @px Arial',1.17);
      word('Explore our research and meet the people behind it.',47,333,20,654);
      block(['Here at Liverpool we ask new questions.','Discover what happens when ideas','leave the laboratory.'],803,168,19,369,navy,'@px Arial',1.2);
      word('liverpool.ac.uk/discover-research',804,309,19,354,navy);return;
    }
    const [col,title,lines]=themes[i];
    rect(0,0,w,h,col);portrait(i);
    rect(394,0,98,h,col+'55');rect(840,0,116,h,col+'60');
    if(i===4){
      rect(770,0,430,h,navy);
      a.strokeStyle=white;a.lineWidth=2;a.strokeRect(796,30,365,246);
      block(['WE ARE','THE ORIGINAL','THINKERS,','AND THESE ARE','OUR STORIES.'],815,63,38,330,white,'bold @px Arial',1.18);
      word('liverpool.ac.uk/discover-research',797,309,19,354);
      block(title,45,254,33,405);
    }else block(title,925,186,32,250);
    block(lines,67,i===4?69:104,20,i===4?435:335,white,'@px Arial',1.23);
    rect(66,i===4?158:223,67,3,ink);word('RESEARCH AT LIVERPOOL',66,i===4?182:248,13,264,ink);
    for(let j=1;j<12;j++)rect(j*100,0,.9,h,'#192b440e');
  }));
  art.cases=['THE ORIGINAL REDBRICK','THE LIVERPOOL ENGINEER','INSPIRING ENGINEERS',
    'INNOVATIVE ENGINEERS','PIONEERING ENGINEERS'].map((s,i)=>tile(1212+158*i,0,152,488,(w,h)=>{
    rect(0,0,w,h,'#10141c');mark(16,18,.53);
    for(let j=0;j<40;j++){
      a.strokeStyle=['#e73f6e','#f5bd79','#e64661','#82d3ff','#a8ced9'][i]+'6a';
      a.lineWidth=2;a.beginPath();a.ellipse(123,162,15+j*2.6,62+j%6,Math.sin(j*.1),0,6.29);a.stroke();
    }
    a.translate(45,447);a.rotate(-Math.PI/2);
    const p=s.lastIndexOf(' ');block([s.slice(0,p),s.slice(p+1)],0,0,41,269);
  }));
  art.ads=['STACKED','GIVE BLOOD','TAKE A BREAK','YOUR CITY'].map((s,i)=>tile(1212+i*202,500,196,302,()=>{
    rect(0,0,196,302,['#e5f0e4','#1e5b95','#c5362e','#e9e3d4'][i]);
    const col=i===0?'#b65c29':i===3?navy:white;
    word(s,13,43,25,170,col);rect(13,64,49,3,col);
    if(!i){
      for(const [j,c] of ['#d49042','#67a747','#934928','#ffc858','#91422c','#eeb249'].entries())oval(98,206-j*15,79,21,c);
      oval(98,117,75,32,'#eda947');
      for(let n=0;n<49;n++)oval(42+r()*112,101+r()*26,2,1,'#fff6d0');
    }else if(i===1)fill('M98 89Q68 138 50 167A52 52 0 1 0 146 167Z','#ed3849');
    else if(i===2)for(let j=0;j<3;j++)oval(99,116+j*48,61,19,j===1?'#ffe1a0':'#e5a03f');
    else{
      for(let j=0;j<12;j++)rect(j*18,120+r()*66,16,215,navy);
      oval(133,102,23,23,'#e39a35');
    }
    word('L I V E R P O O L',16,279,14,164,i===3?white:col);
  }));
  art.flags=[['Metropolitan','Cathedral'],['Mount','Pleasant']].map((name,i)=>tile(1212,820+92*i,810,88,()=>{
    a.scale(1,.5);
    rect(0,0,810,175,white);rect(11,12,144,151,'#f2ce2a');oval(83,86,61,61,'#171926');
    word('M',39,92,94,93);rect(168,11,270,152,'#273648');
    block(name,187,57,41,234);word('Brownlow Hill',465,63,48,306,ink);
    word('Bus stop',465,123,34,305,ink);
  }));
  art.lettering=tile(1212,1009,828,94,(w,h)=>{
    for(const [x,y,c] of [[3,54,'#e5ac83'],[0,48,'#412722']])
      word('WALKER ENGINEERING LABORATORIES   UNIVERSITY COLLEGE',x,y,82,w-6,c,'bold @px Georgia');
  });
  art.plaque=tile(1212,1116,181,287,(w,h)=>{
    rect(0,0,w,h,white);mark(12,14,.64);rect(0,94,w,193,'#12368a');
    word('University of Liverpool',11,114,15,159);word('The Quadrangle',11,164,19,158);
    word('BROWNLOW HILL',11,257,13,158);
  });
  art.labLabel=tile(1402,1116,636,143,(w,h)=>{
    rect(0,0,w,h,'#1a413f');a.strokeStyle=white;a.lineWidth=3;a.strokeRect(7,7,w-14,h-14);
    block(['SCHOOL OF ENGINEERING','UNIVERSITY OF LIVERPOOL'],31,49,38,575,white,'@px Georgia',1.14);
  });
  art.bus=tile(1402,1272,396,734,()=>{
    for(const [j,s] of ['BUS','STOP'].entries())word(s,198,170+j*365,203,377,white,'bold @px Arial','center');
  });
  art.window=tile(1212,1420,176,326,(w,h)=>{
    rect(0,0,w,h,fade(0,h,['#253339','#617681','#35444d']));
    for(let i=1;i<6;i++)rect(0,h*i/6,w,3,'#b2b1a6');
    for(let i=1;i<4;i++)rect(w*i/4,0,2,h,'#aaa99e');
    rect(0,h/3,w,5,'#504e4b');rect(0,h*.67,w,5,'#504e4b');
  });
  // Thin cold-grey vertical joints in the ceramic band are only 10 cm apart.
  const {canvas,texture}=surfaces(T),g=canvas(512,512);
  g.fillStyle='#837973';g.fillRect(0,0,512,512);
  for(let i=0;i<32;i++)for(let j=0;j<16;j++){
    const l=70+r()*8;
    g.fillStyle='hsl(32,13%,'+l+'%)';g.fillRect(i*16,j*32,14.9,30.6);
    g.fillStyle='#ffffff52';g.fillRect(i*16,j*32,1,30);
  }
  const ceramic=new T.MeshLambertMaterial({map:texture(g),vertexColors:true});
  ceramic.userData.tileSize=[3.2,3.2];
  // Dark fired brick contrasts with the red dressings on the old labs.
  const courses=canvas(768,384);
  courses.fillStyle='#a68170';courses.fillRect(0,0,768,384);
  for(let j=0;j<32;j++)for(let i=-1;i<20;i++){
    const v=r()*49-22,w=r()*17;
    courses.fillStyle='rgb('+(110+v+w)+','+(70+v)+','+(58+v)+')';
    const x=38.4*(i+.5*(j%2));
    courses.fillRect(x,j*12,37.3,11.26);
    courses.fillStyle='#2716175c';courses.fillRect(x,j*12,37.3,1.7);
  }
  const walkerBrick=new T.MeshLambertMaterial({map:texture(courses),vertexColors:true});
  walkerBrick.userData.tileSize=[4.72,2.56];
  const glazing=reflectPanes(new T.MeshLambertMaterial({vertexColors:true}),[],.34,2.7);
  return {...surfaces(T),art,decals,ceramic,walkerBrick,glazing};
}
