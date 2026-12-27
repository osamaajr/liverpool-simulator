import * as T from 'three';
import {loft,tint} from './avatar-geometry.js';

const sides=[-1,1],cream=0xf4e9d1;
const profile=[[-.028,.199,.138],[.072,.207,.144],[.206,.188,.132],[.39,.218,.15],[.468,.222,.136],[.512,.163,.111],[.534,.093,.089]];
// Interpolate the garment cross-section to lay contrasting bands on the
// cloth, including at the waist and shoulder seams.
function row(y,extra=0){
  const i=profile.findIndex(p=>p[0]>=y),[h,w,d]=profile[i];
  const [h0,w0,d0]=profile[i-1]||profile[0];
  const t=i?(y-h0)/(h-h0):0;
  return [y,w0+(w-w0)*t+extra,d0+(d-d0)*t+extra];
}
function band(add,c,lo,hi,pad=.004){
  const levels=[lo,...profile.map(p=>p[0]).filter(y=>lo<y&&y<hi),hi];
  add(loft(levels.map(y=>row(y,pad)),.88,20),c);
}
function facing(add,c,levels,x=0){
  add(loft(levels.map(([y,w])=>[y,w,.009,-row(y)[2]]),.4,12),c,x);
}

export function outerwear(add,box,oval,a){
  const style=a.jacket,c=a.top,trim=a.sleeves,shade=tint(c,.66);
  const rib=()=>band(add,shade,-.027,.024);
  const collar=colour=>{
    add(loft([[.485,.13,.117],[.55,.095,.094]]),colour);
    for(const s of sides)box(colour,s*.058,.481,-.117,.056,.086,.022,-s*.46);
  };
  const buttons=(from,to,colour)=>{
    for(let y=from;y<to;y+=.069)oval(colour,0,y,-row(y)[2]-.014,.009,.009,.005);
  };
  const zip=()=>{
    facing(add,0x232432,profile.map(([y])=>[y,.009]));
    box(0xded9ce,0,.411,-.16,.015,.052,.009);
  };
  add(loft(profile,.88,20),c);
  if(style==='Rugby'||style==='Breton'){
    if(style==='Rugby'){
      for(const y of [.048,.213,.378])band(add,trim,y,y+.083);
      collar(cream);
      facing(add,cream,[[.375,.019],[.462,.019],[.51,.021]]);
      buttons(.394,.498,shade);
    }else{
      for(let i=0;i<8;i++)band(add,trim,.025+.057*i,.05+.057*i);
      add(loft([[.505,.123,.11],[.541,.086,.09]]),shade);
    }
  }else if(style==='Football'){
    for(const s of sides){
      box(trim,s*.044,.48,-.141,.027,.141,.016,-s*.78);
      add(new T.SphereGeometry(1,12,8).scale(.11,.063,.097).rotateZ(-s*.22),trim,s*.139,.465,0);
    }
    add(loft([[.503,.113,.102],[.545,.091,.092]]),trim);
    add(loft([[.345,.006,.006],[.367,.028,.008],[.405,.026,.008]]),trim,-.088,0,-.143);
    box(c,-.088,.381,-.152,.009,.031,.004);
    for(const x of [-.033,.033]){
      box(trim,x,.237,-.145,.023,.121,.014);
      box(trim,x+.015,.286,-.148,.036,.019,.008,-.55);
    }
  }else if(style==='Roll neck'){
    rib();
    add(loft([[.498,.12,.116],[.532,.097,.096],[.593,.089,.092]],1,20),c);
    for(const y of [.535,.568])add(loft([[y,.099,.1],[y+.014,.095,.096]],1,20),tint(c,.88));
  }else if(style==='Track top'||style==='Puffer'){
    if(style==='Puffer'){
      for(let i=0;i<5;i++){
        const y=i*.1-.023;
        add(loft([row(y,.005),row(y+.022,.022),row(y+.066,.026),row(y+.094,.008)],.88,20),c);
      }
      band(add,trim,.458,.52,.012);
      add(loft(profile.map(([y,,d])=>[y,.013,.008,-d-.028]),.5),0x202329);
    }else{
      rib();band(add,trim,.315,.417);
      band(add,trim,.278,.295);zip();
    }
    add(loft([[.498,.123,.115],[.56,.11,.113]]),style==='Puffer'?trim:c);
    box(cream,0,.503,-.143,.013,.048,.011);
    for(const s of sides)add(new T.BoxGeometry(.018,.122,.012).rotateZ(-s*.48).rotateY(-s*.55),
      shade,s*.115,.126,style==='Puffer'?-.151:-.122);
  }else if(style==='Cardigan'){
    rib();
    facing(add,trim,[[.294,.006],[.391,.056],[.461,.09],[.51,.093],[.532,.064]]);
    add(loft([[.5,.11,.105],[.545,.088,.089]]),trim);
    facing(add,shade,[[-.024,.021],[.072,.021],[.206,.021],[.306,.019]]);
    buttons(.039,.31,0xceb38a);
    for(const s of sides){
      box(shade,s*.053,.393,-.151,.029,.235,.014,s*-.421);
      add(new T.BoxGeometry(.091,.018,.011).rotateY(-s*.57),shade,s*.107,.133,-.124);
    }
  }else{
    const denim=style==='Denim',seam=denim?tint(c,1.6):shade;
    collar(denim?trim:c);
    if(denim)band(add,shade,-.027,.024);
    facing(add,seam,profile.map(([y])=>[y,.016]));
    buttons(.041,.51,denim?0xe5b674:trim);
    for(const s of sides){
      const pocket=(colour,y,z,h)=>add(new T.BoxGeometry(.092,h,.012).rotateY(-s*.36),colour,s*.086,y,z);
      pocket(shade,.335,-.141,.102);
      pocket(denim?seam:trim,.372,-.15,.032);
      oval(cream,s*.086,.369,-.16,.007,.007,.007);
    }
  }
}

export function sleeveDetails(add,a,lower){
  const c=a.sleeves;
  const ring=(y,h,r,colour=c)=>add(loft([[y,r,r+.005],[y+h,r,r+.005]]),colour);
  const stripe=a.jacket==='Breton';
  if(stripe||a.jacket==='Rugby'){
    const count=stripe?5:2;
    for(let i=0;i<count;i++){
      const y=-(stripe?.052:.115)-i*(stripe?.057:.153);
      if(lower&&y<-.247)continue;
      const r=lower?(y<-.2?.066:.071):y<-.239?.075:.085;
      ring(y,stripe?.025:.08,r);
    }
  }
  if(a.jacket==='Football')ring(-.173,.036,.086);
  if(a.jacket==='Track top'){
    ring(lower?-.16:-.13,.056,lower?.071:.085);
    ring(lower?-.19:-.16,.014,lower?.071:.085);
  }
  if(a.jacket==='Puffer'){
    for(let i=0;i<3;i++){
      const y=-(i+1)*.093,r=lower?.072:.088;
      add(loft([[y,r-.009,r-.005],[y+.035,r,r+.003],[y+.066,r,r+.002],[y+.091,r-.009,r-.006]]),a.top);
    }
  }
}

export function wristwear(add,box,oval,a){
  const c=a.metal;
  if(a.wrist==='Bangles'){
    for(const y of [-.304,-.29,-.276])add(new T.TorusGeometry(.051,.006,6,16).rotateX(Math.PI/2),c,0,y,0);
    return;
  }
  const sport=a.wrist==='Sport band';
  add(loft([[-.307,.05,.055],[-.268,.052,.056]]),sport?c:0x493533);
  if(sport){
    box(0x1c2028,-.052,-.286,0,.014,.04,.046);
    box(0x79e6c4,-.06,-.286,0,.003,.02,.005);
  }else{
    oval(c,-.05,-.286,0,.014,.032,.032);
    oval(cream,-.058,-.286,0,.009,.025,.025);
    box(0x242136,-.068,-.28,0,.004,.018,.004);
    box(0x242136,-.068,-.286,.007,.004,.004,.017);
  }
}

export function footwear(add,box,a){
  const c=a.shoeColour,trim=a.shoeTrim,loafer=a.shoes==='Loafers',runner=a.shoes==='Runners';
  const sole=loafer?0x28242a:cream;
  add(loft([[-.092,.066,.148,-.055],[-.082,.071,.151,-.055],[runner?-.044:-.061,.07,.15,-.055]],.58,20),sole);
  add(loft([[-.064,.068,.147,-.056],[-.026,.066,.142,-.056],[.012,.065,.093,-.015],
    [loafer?.024:.057,.064,.072]],.62,20),c);
  if(loafer){
    box(trim,0,-.003,-.106,.122,.015,.044);
    box(0xe9be6d,0,.006,-.108,.055,.01,.017);
    return;
  }
  add(loft([[-.072,.072,.153,-.055],[-.064,.072,.153,-.055]],.58,20),trim);
  for(const s of sides){
    if(runner)for(let j=0;j<3;j++)add(new T.BoxGeometry(.01,.056,.015).rotateX(.48),trim,s*.066,-.016,-.059+j*.025);
    else box(trim,s*.065,-.016,-.021,.009,.024,.132);
  }
  for(let i=0;i<4;i++)box(cream,0,.033-i*.013,-.08-i*.018,.078,.009,.012);
  box(trim,0,.014,.076,.085,.044,.013);
}
