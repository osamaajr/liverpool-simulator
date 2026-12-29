import {longCurls,sculptHair} from './hairstyles.js';
import * as T from 'three';
import {batch,group,loft,tint} from './avatar-geometry.js';

const pi=Math.PI,black=0x18151c,gold=0xe8b55c;
const shape={
  Oval:[.037,.067,.092,1,1],Round:[.048,.086,.105,1.055,.965],
  Angular:[.052,.085,.098,1,1],Long:[.038,.072,.093,.96,1.056]
};

export function studentHead(head,a){
  const [chin,jaw,cheeks,width,height]=shape[a.face];
  head.scale.set(width,height,1);
  const eyes=group(head,0,.147,-.123);
  eyes.name='Eye line';
  const skin=a.skin,hair=a.hairColour,wrap=['Hijab','Turban'].includes(a.headwear);
  const long=['Straight','Bob','Locs','Waves','Long curls','Braids','Mullet'].includes(a.hair);
  const brow=new T.Color(hair).lerp(new T.Color(black),.48);
  const lip=new T.Color(skin).multiply(new T.Color(0xb3666b));
  batch(head,(add,box,oval)=>{
    add(loft([[.032,chin,.054,-.05],[.06,jaw,.085,-.03],[.099,cheeks,.104,-.019],
      [.151,.104,.112,-.013],[.218,.101,.109],[.262,.077,.084],[.281,.045,.055],[.288,.014,.019]],.91,20),skin);
    const [w,h,d]={Small:[.013,.015,.015],Straight:[.015,.022,.02],Wide:[.021,.018,.018]}[a.nose];
    oval(skin,0,.119,-.123,w,h,d);
    box(lip,0,.083,-.122,.035,.005,.005);
    for(const s of [-1,1]){
      box(lip,s*.02,.085,-.121,.01,.005,.005,s*.39);
      if(!wrap){
        oval(skin,s*.101,.12,.001,long?.013:.02,.032,.018);
        oval(tint(skin,.73),s*.11,.121,-.009,.008,.017,.009);
        if(a.earrings==='Hoops'){
          oval(a.metal,s*.109,.099,-.01,.005,.005,.006);
          add(new T.TorusGeometry(.015,.0032,6,16).rotateY(s*.6),a.metal,s*.112,.083,-.012);
        }
        if(a.earrings==='Drops'){
          oval(a.metal,s*.111,.103,-.017,.009,.009,.009);
          box(a.metal,s*.111,.08,-.017,.003,.04,.003);
          add(new T.OctahedronGeometry(.013).scale(1,1.55,1),a.metal,s*.111,.057,-.017);
        }
        if(a.earrings==='Studs')oval(a.metal,s*.113,.098,-.014,.007,.007,.006);
      }
      const x=s*.044;
      oval(0xfff0de,x,eyes.position.y,-.115,.014,.012,.006);
      oval(a.eyes,x,eyes.position.y,-.12,.0108,.012,.0048);
      oval(black,x,eyes.position.y,eyes.position.z,.006,.008,.003);
      oval(0xfffaf0,x-.003,.152,-.126,.0027,.0027,.002);
      box(brow,x,.159,-.118,.026,.003,.004,s*.055);
      const arch=a.brows==='Arched',bold=a.brows==='Bold',y=arch?.181:.175;
      box(brow,s*.038,y,-.116,.029,bold?.01:.006,.008,s*(arch?.31:a.brows==='Straight'?0:.09));
      add(new T.BoxGeometry(.017,bold?.009:.005,.006).rotateZ(-s*(arch?.42:.18)).rotateY(-s*.53),
        brow,s*.058,y,-.11);
      if(a.freckles)for(const [u,v,z] of [[.031,.12,.121],[.044,.114,.115],[.053,.121,.11],[.064,.115,.102],[.036,.108,.118],[.055,.104,.109]])
        oval(tint(skin,.52),s*u,v,-z,.0022,.0021,.0022);
    }
    if(a.beard!=='None'){
      const beard=a.matchBeard?hair:a.beardColour;
      if(a.beard==='Chin strap'){
        for(const s of [-1,1]){
          const path=[[.099,.138,-.036],[.094,.092,-.048],[.073,.058,-.081],[.045,.041,-.098],[0,.036,-.108]];
          add(new T.TubeGeometry(new T.CatmullRomCurve3(path.map(([x,y,z])=>new T.Vector3(s*x,y,z))),12,.012,8),beard);
        }
      }else for(const s of [-1,1])
        add(new T.SphereGeometry(1,12,6).scale(.021,.007,.006).rotateZ(-s*.19).rotateY(-s*.24),beard,s*.016,.096,-.124);
      if(a.beard==='Van Dyke'){
        add(loft([[-.008,.003,.005,-.11],[.047,.037,.026,-.101],[.069,.012,.011,-.12]]),beard);
      }else if(['Goatee','Beard'].includes(a.beard)){
        oval(beard,0,.051,-.102,.043,.026,.02);
        if(a.beard==='Beard'){
          add(loft([[.014,.038,.041,-.055],[.036,chin+.025,.069,-.046],[.066,jaw+.009,.087,-.033]],.85,16),beard);
          for(const s of [-1,1]){
            add(new T.SphereGeometry(1,14,8).scale(.024,.056,.035).rotateZ(-s*.48).rotateY(-s*.61),beard,s*(jaw+.003),.083,-.057);
            oval(beard,s*.034,.075,-.112,.011,.023,.009);
            oval(beard,s*.056,.064,-.095,.026,.022,.019);
            oval(beard,s*.098,.118,-.03,.013,.036,.017);
          }
        }
      }
    }
    if(a.headwear==='None')hairstyle(add,oval,a);
    else headwear(add,oval,a,hair);
    if(a.glasses!=='None'){
      const frames=a.frames,sun=a.glasses==='Shades',round=a.glasses==='Round';
      box(frames,0,.151,-.145,.026,.004,.005);
      for(const s of [-1,1]){
        const x=s*.047;
        if(a.glasses==='Aviators'||a.glasses==='Hexagonal'){
          const aviator=a.glasses==='Aviators';
          add(new T.TorusGeometry(.034,.003,6,aviator?24:6).scale(1.1,.89,1).rotateZ(-s*.13),frames,x,.146,-.144);
          if(aviator){
            box(frames,0,.17,-.144,.055,.004,.005);
            oval(0x253345,x,.146,-.144,.036,.03,.003);
            box(0x506580,x-.007,.156,-.148,.027,.004,.002,.41);
          }
        }else if(round)add(new T.TorusGeometry(.034,.003,6,24),frames,x,.146,-.144);
        else{
          for(const v of [-1,1]){
            box(frames,x,.146+v*.025,-.144,.073,.006,.006);
            box(frames,x+v*.034,.146,-.144,.006,.05,.006);
          }
          if(sun){
            box(0x202739,x,.146,-.143,.066,.047,.004);
            box(0x414b5e,x-.011,.155,-.146,.026,.004,.002,.43);
          }
        }
        add(new T.BoxGeometry(.005,.006,.16).rotateX(.079).rotateY(s*.17),frames,s*.094,.147,-.067);
      }
    }
  });
  const tail=a.hair==='Ponytail'&&a.headwear==='None'?ponytail(head,hair):null;
  return {eyes,tail};
}

// A cut-away shell follows the temples and nape, leaving the face open.
function back(add,colour,length,radius=.12){
  const points=[],indices=[];
  const rows=[[length,radius*.98],[.135,radius],[.23,.115],[.27,.092]];
  for(const [j,[y,r]] of rows.entries())for(let i=0;i<=20;i++){
    const t=(i/20-.5)*4.54,k=points.length/3;
    points.push(Math.sin(t)*r,y,Math.cos(t)*r+.011);
    if(j&&i)indices.push(k-22,k-21,k,k-22,k,k-1,k-22,k,k-21,k-22,k-1,k);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(indices);
  add(g,colour);
}
function hairstyle(add,oval,a){
  const style=a.hair,base=a.hairColour;
  if(style==='Bald')return;
  const highlight=a.highlights?a.streakColour:tint(base,1.38),low=tint(base,.73);
  add(loft([[.064,.055,.057,.062],[.134,.108,.088,.044],[.184,.109,.102,.026],
    [.208,.114,.126,.005],[.251,.097,.109],[.284,.073,.081],[.297,.027,.039]],1,16),base);
  if(sculptHair(add,oval,a,highlight))return;
  if(style==='Buzz cut'||style==='Fade'){
    for(const side of [-1,1]){
      add(loft([[.133,.012,.024,-.035],[.174,.022,.07,.002],[.215,.028,.074,.001]],1,10),
        style==='Fade'?highlight:base,side*.088);
    }
    if(style==='Buzz cut')return;
  }
  if(style==='Curls'||style==='Coils'||style==='Fade'){
    const coils=style==='Coils',fade=style==='Fade';
    const n=coils?19:12;
    for(let tier=0;tier<3;tier++)for(let j=0;j<n;j++){
      const angle=(j+tier*.47)*2*pi/n;
      const rad=(coils?.115:fade?.075:.091)*(1-tier*.37);
      const r=(coils?.052:fade?.03:.045)*(1+.09*Math.cos(j*41+tier));
      add(new T.DodecahedronGeometry(r).rotateX(j).rotateY(tier+j*.53),j%5===1?highlight:j%4===1?low:base,
        Math.cos(angle)*rad,.228+.011*Math.sin(3*angle)+tier*(coils?.038:fade?.025:.032),Math.sin(angle)*(rad+.01));
    }
    return;
  }
  if(style==='Locs'||style==='Twists'){
    const twist=style==='Twists';
    oval(base,0,.25,.01,.121,.072,.12);
    for(let i=0;i<=16;i++){
      const angle=(i-8)*.26,x=Math.sin(angle)*.12,z=Math.cos(angle)*.119+.012;
      const end=(twist?.086:-.043)+Math.sin(i*4)*.026;
      const strand=loft([[end,.009,.012,z],[end+.025,.016,.017,z],[.17,.02,.021,z],[.235,.021,.023,z*.94],
        [.277,.021,.024,z*.79],[.297,.016,.018,z*.48]],1,8);
      const p=strand.attributes.position;
      for(let j=0;j<p.count;j++){
        const y=p.getY(j);
        p.setX(j,p.getX(j)+x*(1-Math.max(0,y-.21)**2*61)+.005*Math.sin(29*y+i));
      }
      add(strand,i%3?base:highlight);
      if(i===1||i===14)oval(gold,x,end+.063,z,.019,.009,.02);
    }
    for(let j=-2;j<=2;j++)oval(base,j*.029,.247-.016*Math.cos(2*j),-.096,.021,.053,.024);
    return;
  }
  const long=style==='Straight'||style==='Bob';
  if(long){
    const end=style==='Bob'?.044:-.072;
    back(add,base,end,.132);
    for(let i=-6;i<=6;i++){
      const a=i*.354;
      const z=Math.cos(a)*.122+.02;
      add(loft([[end+.005*Math.cos(i),.02,.021,z],[.124,.028,.034,z],[.231,.025,.03,z*.85],[.27,.013,.017,z*.65]]),
        i%4?base:highlight,.111*Math.sin(a));
    }
  }
  for(const s of [-1,1]){
    add(new T.SphereGeometry(1,16,10).scale(.079,.05,.067).rotateZ(-s*.57),
      s<0?highlight:base,s*.055,.245+s*.016,-.063);
    if(style!=='Parted')add(loft([[.079,.004,.007,-.057],[.138,.016,.019,-.065],
      [.213,.023,.047,-.052],[.24,.019,.034,-.04]]),s<0?highlight:base,s*.097);
  }
  oval(base,0,.27,.02,.105,.044,.096);
  if(style==='Bun'){
    oval(base,0,.333,.054,.08,.069,.082);
    add(new T.TorusGeometry(.062,.008,6,18).rotateX(pi/2-.23),gold,0,.296,.051);
  }else if(style==='Ponytail'){
    oval(base,0,.237,.104,.075,.064,.052);
    add(new T.TorusGeometry(.047,.012,7,16).rotateX(-.37),gold,0,.252,.138);
  }
}

// Sew adjacent closed contours into a single continuous fabric surface.
// The face opening expands outwards, while the shoulder wrap runs downwards.
function fabric(rows,reverse=false){
  const n=40,points=[],triangles=[];
  rows.forEach((row,j)=>{
    for(let i=0;i<n;i++){
      const u=2*pi*i/n;
      points.push(...row(Math.sin(u),Math.cos(u),u));
      if(!j)continue;
      const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n;
      if(reverse)triangles.push(a,a+n,b,b,a+n,b+n);
      else triangles.push(a,b,a+n,b,b+n,a+n);
    }
  });
  const surface=new T.BufferGeometry();
  surface.setAttribute('position',new T.Float32BufferAttribute(points,3));
  surface.setIndex(triangles);
  return surface;
}

function hijab(add,a){
  const c=a.hatColour;
  // Shape the turned edge around the temples and under the chin. Successive
  // contours travel over the crown and close at the tucked back of the scarf.
  const rim=(r,lift,z)=>(s,k)=>[
    s*(.088+.008*k)*r,.12+(.098*k+.005*s)*r+lift,
    -.084-.035*k*k+z-.004*s];
  const edge=rim(1.025,.003,-.003);
  add(fabric([rim(.94,0,.024),rim(.97,0,.002),edge],true),tint(c,.66));
  const arch=(width,centre,rise,z,sweep)=>(s,k,u)=>[
    width*s,centre+rise*k+.005*s,z-sweep*k+.003*Math.sin(3*u)];
  add(fabric([edge,rim(1.07,.006,-.006),rim(1.125,.009,-.002),
    arch(.111,.145,.124,-.066,.044),arch(.12,.15,.14,-.042,.039),
    arch(.124,.159,.147,.002,.028),arch(.124,.16,.149,.048,.02),
    arch(.119,.159,.142,.085,.01),arch(.101,.153,.121,.121,0),
    arch(.071,.146,.085,.146,-.008),arch(.036,.14,.045,.16,-.005),
    arch(.001,.14,.001,.165,0)],true),c);

  // The lining runs from the chin into the neck. Keep this attached
  // to the head, even while it turns independently of the shoulder folds.
  add(loft([[-.057,.093,.096,-.01],[.014,.102,.117,-.006],
    [.031,.096,.114,-.006],[.058,.087,.093,-.012],[.079,.087,.076]],1,28),tint(c,.82));
}

// Cut on the bias. These contours run down the shoulders in torso space
// so the asymmetric hem rests over the straps even on a wider jacket.
export function shoulderWrap(add,a){
  const c=a.hatColour,width=a.build/100,depth=Math.sqrt(width);
  const wrap=(rx,rz,y,dip,tilt,pleat=0,fit=0)=>(s,k,u)=>{
    const front=Math.max(0,k);
    const fold=pleat*(Math.cos(6*u+.6)+.45*Math.sin(9*u));
    const xScale=1+(width-1)*fit,zScale=1+(depth-1)*fit;
    return [(rx+fold)*s*xScale,.565+y-dip*front*front+s*tilt*(.5+front)+fold,
      (-(rz+fold)*k-.012*front)*zScale];
  };
  add(fabric([
    wrap(.097,.095,.114,.065,.006),
    wrap(.116,.111,.093,.062,.013),
    wrap(.121,.127,.074,.062,.018),
    wrap(.117,.13,.051,.057,.019),
    wrap(.109,.123,.039,.06,.021),
    wrap(.128,.14,.028,.065,.027),
    wrap(.135,.145,.008,.072,.021),
    wrap(.137,.139,.001,.06,.014),
    wrap(.151,.153,-.009,.071,.012,.002,.33),
    wrap(.178,.17,-.02,.083,.013,.002,.72),
    wrap(.208,.18,-.036,.099,.014,.003,1),
    wrap(.224,.172,-.057,.113,.019,.004,1),
    wrap(.234,.156,-.084,.126,.027,.005,1),
    wrap(.226,.152,-.088,.124,.026,.004,1),
    wrap(.174,.116,-.09,.11,.026,.004,1)
  ]),c);
  // The outer turn crosses the folds below the chin at a different angle.
  add(fabric([
    wrap(.112,.118,.058,.069,-.023),
    wrap(.124,.14,.046,.065,-.026),
    wrap(.13,.148,.023,.071,-.028),
    wrap(.135,.153,.005,.071,-.031),
    wrap(.137,.155,-.009,.076,-.032),
    wrap(.129,.141,-.015,.074,-.032)
  ]),tint(c,1.14));
}

function headwear(add,oval,a,hair){
  const c=a.hatColour,shade=tint(c,.72),light=tint(c,1.19);
  if(a.headwear==='Hijab')return hijab(add,a);
  if(a.headwear==='Turban'){
    oval(c,0,.243,.023,.14,.113,.154);
    // Bias each fold towards the crown and tuck it beneath the next
    // layer. The centre front dips to a point above the brows.
    for(let i=0;i<5;i++){
      const r=[.125,.139,.144,.14,.129][i];
      const layer=(dr,dy)=>(s,k)=>[
        (r+dr)*s,.197+i*.023+dy+.039*Math.abs(s)*Math.max(k,0)+.008*s*(i%2?1:-1),
        .006-(r+.014+dr)*k];
      add(fabric([layer(-.014,0),layer(0,.005),layer(.003,.018),layer(0,.033),layer(-.009,.039)],true),
        i%2?c:light);
    }
    return;
  }
  if(a.hair!=='Bald'){
    oval(hair,0,.156,.062,.111,.09,.067);
    if(a.hair==='Long curls')longCurls(add,oval,a);
    if(['Straight','Bob','Locs','Twists','Waves','Mullet'].includes(a.hair)){
      const end=['Bob','Twists'].includes(a.hair)?.04:-.055;
      back(add,hair,end,.132);
      for(let i=-6;i<=6;i++){
        const u=i*.35,z=.122*Math.cos(u)+.011;
        add(loft([[end,.018,.023,z],[.122,.024,.031,z],[.198,.015,.019,z*.88]]),
          i%3?hair:tint(hair,1.18),Math.sin(u)*.115);
      }
    }
  }
  if(a.hair==='Braids')for(const s of [-1,1]){
    for(let j=0;j<13;j++)oval(hair,s*(.117+.009*(j%2)),.168-j*.024,-.032-j*.011,.022,.026,.019);
    oval(gold,s*.116,-.134,-.168,.019,.009,.018);
  }
  if(a.headwear==='Bucket hat'){
    add(loft([[.216,.13,.143],[.302,.115,.122],[.313,.11,.12]],1,24),c);
    add(loft([[.226,.13,.145],[.255,.127,.139]],1,24),shade);
    add(loft([[.18,.174,.188],[.189,.175,.189],[.228,.13,.143]],1,28),c);
    add(loft([[.179,.175,.189],[.184,.176,.19]],1,28),light);
    for(const s of [-1,1])oval(gold,s*.122,.27,.018,.006,.008,.008);
  }else if(a.headwear==='Beret'){
    add(loft([[.197,.117,.132],[.231,.123,.142]],1,24),shade);
    add(new T.SphereGeometry(1,24,12).scale(.155,.071,.152).rotateZ(.21),c,-.014,.264,0);
    oval(shade,-.019,.336,0,.011,.016,.012);
    oval(gold,.078,.24,-.121,.017,.017,.008);
  }else if(a.headwear==='Cap'){
    add(loft([[.196,.119,.129],[.259,.118,.128],[.301,.079,.088],[.315,.038,.041]],1,20),c);
    oval(shade,0,.201,-.113,.116,.012,.104);
    oval(light,0,.315,0,.014,.006,.014);
    oval(0xf4e9d1,0,.249,-.128,.024,.024,.004);
    oval(c,0,.249,-.131,.016,.016,.003);
  }else{
    add(loft([[.189,.116,.129],[.26,.129,.138],[.312,.108,.119],[.344,.064,.071],[.35,.019,.025]],1,20),c);
    add(loft([[.184,.127,.135],[.197,.132,.14],[.24,.131,.14],[.246,.122,.131]],1,24),light);
    for(let i=0;i<36;i++)oval(c,.131*Math.cos(i*pi/18),.214,.139*Math.sin(i*pi/18),.003,.025,.003);
    oval(0xf0d0a4,.063,.214,-.125,.024,.017,.009);
  }
}

function ponytail(head,base){
  const highlight=tint(base,1.38);
  const tail=group(head,0,.256,.145);
  batch(tail,(add,box,oval)=>{
    // A high ponytail with a curled tip, pivoted just behind the hair tie.
    add(loft([[-.312,.009,.012,.154],[-.287,.035,.028,.11],[-.236,.049,.045,.085],
      [-.154,.058,.053,.078],[-.085,.066,.063,.083],[-.023,.064,.059,.065],
      [.024,.053,.048,.044],[.04,.03,.034,.036]]),base);
    oval(base,0,.003,.019,.042,.038,.046);
    for(const side of [-1,1]){
      add(loft([[-.26,.008,.009,.112],[-.213,.019,.02,.098],[-.157,.021,.027,.109],
        [-.066,.029,.034,.101],[-.015,.023,.022,.084],[.016,.008,.015,.061]]),
        side<0?highlight:base,side*.043);
    }
  });
  return tail;
}

