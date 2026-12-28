import {reflectPanes} from './glazing.js';
import {line} from './exterior.js';
import {campusArt} from './campus-art.js';

// The fan of the lecture hall continues past the straight service wing.
// Set out the outer skin independently of the four plan survey vertices.
export function sherringtonCurve(T,m,mat,ring,base,heightAt){
  const {box,post,orient,face,solid,rod,obstacle}=m;
  const {art,brick}=mat;
  const silver=0xbcbfba,blue=0x203750,slate=0x243444;
  const paths=[ring[14],ring[13],ring[12],ring[11]];
  const arc=new T.CatmullRomCurve3(paths.map(([x,z])=>new T.Vector3(x,0,z)));
  const count=17,points=arc.getSpacedPoints(count).map(p=>[p.x,p.z]);
  const letter=mat.canvas(1024,192);
  // The two lines are cut from one sheet so the serifs follow the bow.
  function type(text,baseline,face,width){
    letter.font=face;
    for(const [offset,color] of [[4,'#483d37'],[0,'#fffdf8']]){
      letter.fillStyle=color;letter.fillText(text,9+offset,baseline+offset,width);
    }
  }
  type('Faculty of Medicine',72,'bold 73px Arial',631);
  type('The Sherrington Buildings',164,'84px Georgia',998);
  const sign=new T.MeshLambertMaterial({map:mat.texture(letter),vertexColors:true,alphaTest:.31});
  const sheet=new T.PlaneGeometry();
  // Dark solar-control glass. Keep reflections continuous through the
  // transoms and pick up the structure of the foyer behind each light.
  const glass=reflectPanes(new T.MeshLambertMaterial({map:mat.decals.map,vertexColors:true}),[],.069,1.16);
  const head=5.97;
  const skin=0x986c5c;
  for(let i=0;i<count;i++){
    const f=line(points[i],points[i+1]),w=f.len;
    orient(f);
    const foot=u=>heightAt(...f.xy(u,.17))-base;
    const bottom=foot(w/2)+.103;
    box(w/2,(head+bottom)*.5,-.27,w+.076,head-bottom+.24,.806,0x182730);
    box(w/2,7.743,-.223,w+.07,3.566,.898,skin,brick);
    box(w/2,9.563,.132,w+.04,.133,.237,blue);
    box(w/2,9.522,-.311,w+.098,.066,.815,0x505356);
    if(i>=3&&i<8){
      const sub=[(i-3)/5,0,1/5,1];
      solid(sheet,w/2,8.074,.243,w,1.572,1,0xffffff,sign,sub);
    }
    // Joint covers, dark reflective panels and five equally spaced lights.
    solid(sheet,w/2,(head+bottom)/2,.161,w,head-bottom,1,i%4===1?0x495362:0x3b4755,glass,art.window);
    if(i===5||i===8||i===11)box(.124,head/2,.181,.109,head,.031,0x121d26);
    box(w/2,head-.209,.187,w,.42,.038,0x57615e);
    for(let j=0;j<=5;j++){
      const h=bottom+(head-bottom)*j/5;
      box(w/2,h,.199,w+.015,.042,.067,silver);
    }
    for(const x of [0,w])box(x,(head+bottom)/2,.21,.051,head-bottom+.06,.091,0xb0b6b2);
    box(w/2,bottom-.097,.205,w+.038,.174,.259,0x514841);
    // Pale ribbed soffit with a continuous half-round aluminium fascia.
    box(w/2,head+.163,.698,w+.102,.234,1.366,0xadb1ac);
    for(let k=0;k<9;k++)box((k+.5)*w/9,head+.037,.747,.016,.033,1.21,0x717778);
    rod(-.064,head+.194,1.397,w+.064,head+.194,1.397,.197,0xd4d6cf);
    rod(-.061,head+.051,1.411,w+.061,head+.051,1.411,.051,0x858b89);
    if(i===1){
      for(const s of [-1,1]){
        box(w/2+s*.396,bottom+1.071,.27,.771,2.271,.126,0xa8aaa2);
        face(w/2+s*.396,bottom+1.153,.34,.67,1.983,art.window,0x565b66);
        box(w/2+s*.105,bottom+.986,.409,.041,.365,.052,0xdad8c9);
        face(w/2+s*.392,bottom+1.367,.35,.164,.21,art.staff);
      }
    }
    if(i>=2&&i<13&&i%2===0){
      const x=w/2,y=foot(x);
      post(x,y+.526,1.26,.066,1.014,0x20335a);
      post(x,y+.999,1.26,.074,.058,0x9da5ac);
      obstacle(x,1.26,.151,.151,y+base+1.04,y+base);
    }
    if(i>=3&&i<=15&&i%2){
      const y=foot(w/2);
      for(const x of [.128,w-.128])post(x,y+.243,.657,.033,.39,blue);
      rod(.128,y+.438,.657,w-.128,y+.438,.657,.034,blue);
      obstacle(w/2,.657,w-.191,.08,base+y+.45,base+y);
    }
  }
  orient(line(points[1],points[2]));
  box(.23,3.012,.349,.143,6.23,.168,blue);
  box(.24,6.037,.368,.24,.098,.236,slate);
}

// Blank brick gable carrying the white university crest, with a slit
// between the stairs and the pale casements on the Pembroke return.
export function sherringtonGable(T,d,r,base,H){
  const {m,mat,at,ground,wall}=d;
  const {box,face,solid,post,obstacle}=m;
  const f=line(r[0],r[27]),w=f.len,side=line(r[27],r[26]);
  const grey=0xbcb9ab,cream=0xd8d4c8,blue=0x24374e;
  const campus=campusArt(T),g=mat.canvas(1160,303);
  g.drawImage(campus.decals.map.image,0,0,1160,303,0,0,1160,303);
  g.globalCompositeOperation='source-in';g.fillStyle='white';g.fillRect(0,0,1160,303);
  const logo=new T.MeshLambertMaterial({map:mat.texture(g),alphaTest:.16,vertexColors:true});
  // The service stair steps back from the end wall. Continue the pale
  // lintel around the offset and into the recessed bay on the court.
  for(const edge of [line(r[1],r[0]),line(r[2],r[1])]){
    at(edge,base);
    wall(edge.len/2,H/2-.366,.037,edge.len+.066,H+.753,.145,0x946752);
    box(edge.len/2,3.663,.103,edge.len+.081,.559,.127,grey);
    box(edge.len/2,H,.084,edge.len+.128,.155,.247,0x47494c);
  }
  at(line(r[2],r[1]),base);
  box(5.69,11.699,.132,.694,15.038,.153,0x172128);
  for(let i=0;i<4;i++){
    face(5.69,6.008+i*3.788,.224,.486,3.471,mat.art.pane[4],0x424856);
    box(5.69,4.136+i*3.788,.25,.694,.129,.128,grey);
  }
  at(f,base);
  wall(w/2,H/2-.31,.085,w+.06,H+.79,.204,0x936450);
  box(w/2,3.663,.214,w+.07,.559,.15,grey);
  box(w/2,H+.29,.109,w+.158,.685,.32,0x8f6b5c,mat.brick);
  box(w/2,H+.668,.085,w+.214,.115,.356,0x424848);
  solid(new T.PlaneGeometry(),w*.456,H-1.391,.221,w*.785,1.284,1,0xfbfaf7,logo,[0,0,1,1]);
  const x=w*.67,y=ground(f,x,.34)-base;
  box(x,y+1.235,.237,1.655,2.455,.138,blue);
  box(x,y+1.197,.321,1.465,2.302,.053,0x4489b4);
  box(x+.602,y+1.12,.39,.055,.271,.077,0xd8e2df);
  box(x,y+2.622,.372,.346,.14,.348,cream);
  box(.934,y+1.534,.208,.242,.419,.065,cream);
  for(const s of [-1,1]){
    post(x+s*1.039,y+.552,1.62,.079,1.072,blue);
    obstacle(x+s*1.039,1.62,.147,.147,base+y+1.1,base+y);
  }
  at(side,base);
  const span=side.len-14.9;
  box(span/2,11.785,.124,span,15.96,.248,cream);
  for(let j=0;j<4;j++){
    const y=5.933+j*3.846;
    face(.714,y,.262,.857,3.698,mat.art.pane[4],0x474957);
    for(let k=0;k<8;k++){
      const pitch=(span-1.66)/8,x=1.66+pitch*(k+.5);
      box(x,y+.071,.26,pitch-.077,3.81,.074,k%3===1?0xcdc9bc:cream);
      box(x,y+.304,.332,pitch-.41,2.216,.133,0x47525b);
      face(x,y+.305,.41,pitch-.53,2.054,mat.art.casement[(k+3*j)%8],0xc3cbcc);
      box(x,y-.837,.389,pitch-.341,.088,.252,grey);
    }
  }
  box(span/2,H+.143,.098,span,.285,.344,grey);
  wall(.099,11.788,.34,.39,15.847,.682,0x966855);
  at(f,base);
  box(w-.788,11.764,.19,.342,15.431,.055,0x252a2b);
  for(let i=0;i<4;i++)box(w-.788,4.386+i*3.782,.229,.354,.226,.058,0x8f664e);
}
