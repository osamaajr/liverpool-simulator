// Sculpted around the head in local space. The common cropped base sits
// beneath the parts, so the scalp stays covered when viewed from behind.
import * as T from 'three';
import {loft,tint} from './avatar-geometry.js';

const sides=[-1,1],pi=Math.PI;
function lock(add,c,points,r,segments=12){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  const tube=new T.TubeGeometry(curve,segments,r,7,false);
  const pos=tube.attributes.position;
  for(let i=0;i<=segments;i++){
    const t=i/segments,p=curve.getPointAt(t);
    const scale=.06+.94*Math.pow(Math.sin(pi*t),.43);
    for(let j=0;j<=7;j++){
      const n=i*8+j;
      pos.setXYZ(n,p.x+(pos.getX(n)-p.x)*scale,p.y+(pos.getY(n)-p.y)*scale,p.z+(pos.getZ(n)-p.z)*scale);
    }
  }
  add(tube,c);
}

function puff(add,oval,base,light,x,y,z,r){
  oval(base,x,y,z,r,r*.94,r);
  for(let i=0;i<44;i++){
    const v=1-(2*i+1)/44,u=Math.sqrt(1-v*v),a=i*2.4;
    add(new T.DodecahedronGeometry(r*(.25+.052*Math.cos(i*43))).rotateY(i*.7).rotateX(i),
      i%7?base:light,x+r*.91*u*Math.cos(a),y+r*.86*v,z+r*.92*u*Math.sin(a));
  }
}

function rows(add,oval,a,light){
  const base=a.hairColour;
  oval(base,0,.208,.011,.114,.091,.12);
  for(let i=-4;i<=4;i++){
    const x=i*.025,s=Math.sqrt(1-(i*.198)**2);
    // Twisted ridges follow the dome all the way to the nape.
    const points=[];
    for(let j=0;j<=20;j++){
      const u=j*pi/20;
      points.push([x*(1-.21*Math.sin(u))+.0025*Math.sin(j*pi/2),.206+.101*s*Math.sin(u)-.075*(j/20)**5,
        .009-.124*s*Math.cos(u)]);
    }
    lock(add,base,points,.014,22);
    for(let j=1;j<20;j+=2){
      const [px,py,pz]=points[j];
      oval(i%3?base:light,px,py,pz,.013,.014,.014);
    }
  }
}

function braids(add,oval,base,light){
  oval(base,0,.243,.01,.116,.072,.125);
  for(const s of sides){
    lock(add,s<0?light:base,[[0,.29,-.052],[s*.06,.258,-.093],[s*.106,.21,-.057],[s*.105,.145,.018]],.039);
    lock(add,base,[[s*.008,.304,.01],[s*.061,.251,.096],[s*.101,.175,.09],[s*.113,.096,.01]],.045);
    // Two plaits cross alternately in front of each ear.
    for(let i=0;i<13;i++){
      const flip=i%2?1:-1,t=i/12;
      const x=s*(.115+.022*Math.sin(t*pi)+flip*.008);
      const y=.158-t*.279,z=-.03-.128*t;
      add(new T.SphereGeometry(1,9,7).scale(.023-.009*t,.028,.022-.006*t)
        .rotateZ(-s*flip*.58).rotateX(.41),i%3?base:light,x,y,z);
    }
    oval(0xe4b667,s*.115,-.14,-.164,.019,.01,.018);
    add(loft([[-.198,.004,.005,-.166],[-.175,.019,.018,-.175],[-.144,.012,.012,-.165]]),base,s*.115);
  }
}

// A soft part with tighter spirals towards the tips. Keep the front
// ringlets over the shoulders and lift the back layers clear of the bag.
export function longCurls(add,oval,a){
  const base=a.hairColour,hat=a.headwear!=='None',depth=Math.sqrt(a.build/100);
  const shadow=tint(base,.71),shine=tint(base,1.47);
  const light=a.highlights?a.streakColour:shine;
  const bag=a.bag!=='None';
  if(!hat)for(const s of sides){
    oval(base,s*.047,.259,.006,.088,.068,.135);
    // Sweep the hairline away from the part, above the eyebrows.
    lock(add,s<0?shine:base,[[-.014,.266,-.101],[s*.029,.285,-.121],
      [s*.063,.267,-.124],[s*.093,.234,-.103],[s*.123,.218,-.069]],.024);
  }
  add(loft([[-.084,.106,.037,.153],[-.02,.141,.078,.122],
    [.095,.143,.098,.069],[.164,.118,.103,.042],[.21,.093,.072,.041]],1,16),shadow);

  // Offset the phase, pitch and fall of adjacent locks so the ends
  // overlap in irregular scallops, including on the rear gameplay camera.
  for(let i=-8;i<=8;i++){
    const angle=i*.224,s=Math.sin(angle),c=Math.cos(angle);
    const points=hat?[[s*.099,.209,c*.106+.01]]:
      [[s*.025,.293,c*.051],[s*.084,.292,c*.099],[s*.123,.244,c*.132]];
    const end=(bag?-.126:-.225)+.054*s*s+.021*Math.sin(12+i*4);
    for(let j=0;j<=24;j++){
      const t=j/24,turn=i*2.36+t*(16+2.1*Math.sin(5*i));
      const spread=.124+.035*Math.sin(pi*t)+.014*t;
      const curl=.009+.014*Math.sin(2.3*t);
      const x=spread*s+curl*Math.cos(turn);
      const z=.014+c*spread+curl*Math.sin(turn)+t*t*(.135-(bag?.038:.082)*c);
      points.push([x,.198+(end-.198)*t,z]);
    }
    lock(add,i===-6||i===2||i===7?light:i%3?base:shine,points,.033+.004*Math.cos(i*7),32);
  }
  for(const s of sides)for(let i=0;i<3;i++){
    const points=hat?[[s*.089,.201,-.052]]:
      [[-.012,.281,-.054+.044*i],[s*.049,.303,-.098+.038*i],
        [s*.096,.267,-.106+.027*i],[s*.122,.226,-.082+.026*i]];
    const end=[-.186,-.231,-.117][i]+s*.014;
    for(let j=0;j<=26;j++){
      const t=j/26,turn=2.4*i+.81*s+(16+i)*t;
      const x=.114+.017*i+.021*Math.sin(turn)-.023*t*t;
      const z=-.078+i*.024-.112*depth*T.MathUtils.smoothstep(t,.19,.82)+.017*Math.cos(turn);
      points.push([s*x,.19+(end-.19)*t,z]);
    }
    lock(add,i===0?(s<0?light:shine):base,points,i===0?.019:.029,36);
  }
}

export function sculptHair(add,oval,a,light){
  const style=a.hair,base=a.hairColour,low=tint(base,.68);
  switch(style){
    case 'Long curls': longCurls(add,oval,a);break;
    case 'Afro':
      puff(add,oval,base,light,0,.252,.05,.17);
      for(const s of sides)puff(add,oval,base,light,.109*s,.206,.022,.084);
      break;
    case 'Cornrows': rows(add,oval,a,light);break;
    case 'Braids': braids(add,oval,base,light);break;
    case 'Twin puffs':
    case 'Space buns':
      for(const s of sides){
        lock(add,base,[[0,.225,-.108],[s*.059,.25,-.075],[s*.109,.274,.014],[s*.086,.249,.092]],.039);
        lock(add,light,[[0,.221,-.119],[s*.067,.237,-.102],[s*.111,.271,-.027],[s*.119,.279,.014]],.012);
        if(style==='Twin puffs')puff(add,oval,base,light,.127*s,.31,.044,.085);
        else{
          oval(base,.103*s,.314,.035,.068,.068,.069);
          for(let i=-1;i<=1;i++)add(new T.TorusGeometry(.063-i*i*.005,.009,6,18).rotateX(1.18).rotateZ(s*.35),
            i?base:light,.103*s,.313+.021*i,.035-.009*i);
          lock(add,base,[[s*.085,.218,-.068],[s*.101,.158,-.077],[s*.093,.095,-.088],[s*.112,.062,-.094]],.013);
        }
      }
      break;
    case 'Waves':
      oval(base,0,.25,.005,.119,.071,.13);
      for(let i=-7;i<=7;i++){
        const t=i*.308,x=Math.sin(t),z=Math.cos(t);
        const path=[[x*.024,.304,.012+z*.036],[x*.097,.268,z*.104],[x*.121,.206,z*.128],
          [x*.141,.122,z*.149],[x*.116,.051,z*.138],[x*.151,-.028,z*.145],[x*.136,-.102+.023*Math.sin(i*7),z*.17]];
        lock(add,i%4?base:light,path,.041,18);
      }
      for(const s of sides)lock(add,s<0?light:base,[[0,.279,-.06],[s*.048,.269,-.102],[s*.097,.225,-.086],
        [s*.116,.184,-.073],[s*.103,.113,-.092],[s*.13,.071,-.119],[s*.113,.007,-.147]],.029);
      break;
    case 'High top':
      add(loft([[.182,.106,.111],[.25,.122,.129],[.344,.126,.13],[.359,.106,.115],[.363,.078,.081]],.77,24),base);
      for(let i=0;i<28;i++){
        const t=i*pi/14;
        add(new T.DodecahedronGeometry(.019).rotateY(i),i%6?base:light,.112*Math.sin(t),.342+.006*Math.cos(i*5),.12*Math.cos(t));
      }
      break;
    case 'Curtains':
      for(const s of sides){
        oval(base,s*.051,.263,.008,.075,.056,.134);
        for(let i=0;i<5;i++)lock(add,i===1?light:base,[[s*.003,.267,-.069+i*.026],[s*.057,.282,-.113+i*.03],
          [s*.097,.242,-.105+i*.03],[s*.102,.208,-.087+i*.029],[s*.074,.165+i*.009,-.115+i*.037]],.025);
      }
      break;
    case 'Pixie':
    case 'Quiff':
      for(let i=0;i<7;i++){
        const pixie=style==='Pixie',z=-.099+i*.028;
        lock(add,i===1||i===4?light:base,[[.099,.205,z*.58],[.067,.251,z],[.012,.269+(pixie?0:.042),z-.006],
          [-.063,(pixie?.241:.3)+i*.003,z],[-.104,(pixie?.166:.245)+i*.008,z*.72]],.033);
      }
      for(const s of sides)lock(add,low,[[s*.091,.222,0],[s*.105,.194,-.029],[s*.093,.131,-.05]],.018);
      break;
    case 'Mullet':
    case 'Fringe':
      oval(base,0,.249,.012,.12,.068,.131);
      for(let i=-4;i<=4;i++){
        const x=i*.024;
        lock(add,i%3?base:light,[[x*.6,.296,.017],[x*.84,.286,-.064],[x,.242,-.126+x*x*4],
          [x-.009,.183+.012*Math.cos(i*5),-.132+x*x*4]],.022);
      }
      if(style==='Mullet')for(let i=-6;i<=6;i++){
        const x=i*.018,z=.139-x*x*6;
        lock(add,i%5?base:light,[[x*.63,.28,z*.64],[x,.194,z],[x,.093,z+.006],[x*1.18,.012,z+.031],
          [x*1.27,-.062+.017*Math.sin(i),z+.064]],.032);
      }
      break;
    default:return false;
  }
  return true;
}
