import {atlas} from './surfaces.js';

// All markings, vinyl and signs share one sheet. Keep clear glass between
// the coloured areas of the reception artwork and around the door lights.
export function tropicalArt(T){
  const {a,rect,word,tile,art,decals}=atlas(T);
  const red='#b11231',dark='#82132c',ink='#192432',green='#144c37',paper='#eee7d5';
  const middle=(s,x,y,h,w,c='white',f='bold @px Arial')=>word(s,x,y,h,w,c,f,'center');
  const poly=(col,...p)=>{
    a.beginPath();for(const [x,y] of p)a.lineTo(x,y);a.closePath();a.fillStyle=col;a.fill();
  };
  function sail(x,y,k,c){
    a.save();a.translate(x,y);a.scale(k,k);a.fillStyle=c;
    a.beginPath();a.moveTo(0,0);a.quadraticCurveTo(83,21,118,109);
    a.lineTo(68,175);a.quadraticCurveTo(83,85,0,0);a.fill();
    a.globalAlpha=.77;a.beginPath();a.moveTo(-6,23);a.quadraticCurveTo(51,67,56,128);
    a.lineTo(24,154);a.quadraticCurveTo(42,83,-6,23);a.fill();a.restore();
  }
  art.lobby=tile(0,0,1580,405,(w,h)=>{
    poly(red,[0,0],[227,0],[149,171],[0,171]);
    poly(red,[256,0],[492,0],[440,171],[181,171]);
    word('LIVERPOOL SCHOOL',61,102,33,362);
    word('OF TROPICAL MEDICINE',61,141,33,405);
    a.fillStyle=red;a.beginPath();a.moveTo(744,0);
    a.quadraticCurveTo(1170,73,1230,405);a.lineTo(1069,405);
    a.quadraticCurveTo(1042,99,744,0);a.fill();
    a.beginPath();a.moveTo(918,0);a.lineTo(1324,0);a.lineTo(w,148);
    a.lineTo(w,h);a.lineTo(1323,h);a.quadraticCurveTo(1264,100,918,0);a.fill();
    word('Dedicated to research',508,55,33,385);
    word('and education in global',508,96,33,401);
    word('health since 1898.',508,137,33,346);
    word('LSTM',477,288,305,765,'white','@px Arial');
  });
  art.door=tile(1634,958,192,273,()=>sail(-21,7,1.496,'#d7dedf'));
  art.directory=tile(1836,958,191,273,()=>{
    for(const [s,y] of [['WOLFSON',25],['BUILDING',49],['←  Clinics',118],['Reception',152],['↑  LSTM',219]]){
      word(s,16,y,26,159,ink);
    }
  });
  for(const [i,key] of ['wolf','crest','white','well'].entries()){
    art[key]=tile(1585,4+i*238,455,231,()=>{
      const c=i===1?ink:'white';
      word(i===3?'WELL':'LSTM',22,135,110,285,c);sail(286,9,1.13,i===1?red:c);
      if(!i||i===3)word(i?'TRAVELLED CLINICS':'WOLFSON BUILDING',25,206,39,403,c);
    });
  }
  art.vertical=tile(1013,1243,191,243,()=>{
    rect(0,0,191,243,'#e7dfd0');
    for(let i=0;i<4;i++)middle('MONK'[i],95,32+59*i,57,150,'#aea592','bold @px Georgia');
  });
  art.monk=tile(0,413,1006,230,(w,h)=>{
    rect(0,0,w,h,paper);
    for(const y of [6,215])rect(0,y,w,6,green);
    middle('JOHN E. MONK',443,87,105,766,green,'bold @px Georgia');
    middle('BESPOKE TAILOR & SUIT HIRE',443,173,47,754,green,'bold @px Georgia');
    for(const [s,y] of [['709',77],['9227',145]])middle(s,912,y,56,125,green);
    rect(841,32,3,170,green);
  });
  art.blind=tile(1011,415,556,228,(w,h)=>{
    rect(0,0,w,h,'#286745');
    for(let j=0;j<h;j+=8){rect(0,j,w,2,'#163f31');rect(0,j+2,w,1,'#87a07c')}
    for(const [y,k] of [[175,7],[193,3],[19,3]])rect(0,y,w,k,'#cfc99d');
  });
  art.shopSide=tile(0,652,658,320,(w,h)=>{
    rect(0,0,w,h,'#d2c4ee');
    poly('#203953',[496,298],[598,48],[650,298]);
    poly('#f4eef9',[503,291],[596,70],[533,290]);
    word('Join the best',36,84,57,456,ink);
    word('new bank',36,149,57,423,ink);
    word('LHV',37,265,49,149,ink);
  });
  art.hire=tile(665,652,536,318,(w,h)=>{
    rect(0,0,w,h,'#ede3c8');
    middle('John E. Monk',268,68,71,502,green,'bold @px Georgia');
    middle('FORMAL HIRE',268,153,58,495,green);
    rect(0,212,536,106,green);middle('PARKING   ↓',268,267,72,511);
  });
  art.suit=tile(1208,653,163,310,(w,h)=>{
    rect(0,0,w,h,'#5c584d');
    poly('#171d25',[3,298],[7,67],[78,25],[154,66],[161,298]);
    poly('#e9dfc7',[45,47],[84,178],[112,48]);
    poly('#8b3635',[65,51],[94,51],[87,74],[90,132],[81,148],[71,132],[77,76]);
    poly('#353940',[29,68],[49,42],[84,197],[41,117],[55,97]);
    poly('#353940',[131,67],[114,42],[84,197],[121,113],[109,91]);
    middle('MONK',81,263,30,150,paper,'bold @px Georgia');
  });
  art.mesh=tile(1378,655,188,290,(w,h)=>{
    for(let i=0;i<w;i+=10)rect(i,0,2,h,'#245643');
    for(let j=18;j<h;j+=27)rect(0,j,w,3,'#336850');
  });
  art.lab=tile(0,982,1000,226,(w,h)=>{
    rect(0,0,w,h,red);sail(40,-62,2,'#cf3142');
    word('A powerhouse for',269,87,61,687);
    word('research and innovation',270,154,61,697);
  });
  art.result=tile(0,1216,1000,266,(w,h)=>{
    rect(0,0,w,h,dark);sail(52,-60,2.46,red);
    word('Proud to be',39,78,52,311);word('1st',38,193,133,252);
    word('in the UK for Postgraduate',378,82,46,587);
    word('Students’ Satisfaction',378,140,46,565);
    word('PTES 2025',378,213,29,415);
  });
  for(const [i,c] of ['#aa3029','#5f427e','#158781'].entries()){
    art['clinic'+i]=tile(1215+i*137,982,131,501,(w,h)=>{
      a.scale(.654,1);rect(0,0,200,h,c);
      for(let j=0;j<6;j++){
        a.strokeStyle='#ffffff55';a.lineWidth=2;
        a.beginPath();a.arc(166,386,48+14*j,0,Math.PI*2);a.stroke();
      }
      middle('WELL',100,99,44,174);middle('TRAVELLED',100,143,32,179);
      middle('CLINICS',100,185,30,168);rect(46,231,108,3,paper);
      middle('Travel health',100,271,20,185);middle('and advice',100,299,20,177);
    });
  }
  art.carPark=tile(1013,982,197,246,()=>{
    a.scale(.505,.9);const w=387,h=273;
    rect(0,0,w,h,'#114886');rect(12,12,102,116,'#fff');middle('P',64,75,103,84,'#114886');
    word('Pembroke',129,51,45,247);word('Place',129,103,45,246);
    rect(18,147,351,5,paper);middle('PAY ON EXIT',193,209,47,352);
  });
  for(const [i,key] of ['limit','clearance'].entries()){
    art[key]=tile(1647+i*194,1269,185,185,()=>{
      for(const [r,c] of [[89,'#bd2a2a'],[74,'white']]){
        a.beginPath();a.arc(92,92,r,0,Math.PI*2);a.fillStyle=c;a.fill();
      }
      if(!i)middle('20',92,98,98,126,ink);
      else{
        middle('4.9 m',92,74,40,114,ink);middle('16′ 0″',92,116,40,115,ink);
        for(const k of [-1,1])poly(ink,[81,92+66*k],[104,92+66*k],[92,92+48*k]);
      }
    });
  }
  return {art,decals};
}
