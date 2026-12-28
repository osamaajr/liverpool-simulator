import {createDriver} from './driver.js';
// Articulated student in metres. Forward is -Z, the student's right is +X.
import * as T from 'three';
import {appearance} from './appearance.js';
import {group,batch,loft,tint} from './avatar-geometry.js';
import {studentHead,shoulderWrap} from './avatar-head.js';
import {outerwear,sleeveDetails,wristwear,footwear} from './wardrobe.js';

const ivory=0xf4e9d1,gold=0xd48b30,leather=0x753d26,strap=0x43281f;
function zipJacket(add,box,oval,wine){
  const trim=tint(wine,.48);
  add(loft([[.009,.176,.126],[.065,.182,.132],[.14,.161,.115],[.235,.165,.117],
    [.345,.19,.141,-.006],[.427,.202,.125],[.493,.152,.101],[.52,.088,.081]]),wine);
  add(loft([[-.006,.196,.14],[.052,.19,.137]],.6,16),trim);
  for(const y of [.006,.027])add(loft([[y,.199,.143],[y+.008,.198,.143]],.6,16),ivory);
  // Hood, zip, drawstrings and varsity letter
  oval(0xe6d5bc,0,.468,.073,.185,.086,.105);
  add(loft([[.456,.099,.14],[.496,.15,.135],[.55,.107,.108]],.92),ivory);
  add(loft([[.529,.1,.1],[.56,.086,.085]]),0xd3bca1);
  add(loft([[.052,.011,.006,-.138],[.14,.011,.006,-.117],[.235,.011,.006,-.119],
    [.345,.011,.006,-.15],[.427,.011,.006,-.127],[.46,.011,.006,-.12]],.45,8),trim);
  box(0xf6bd65,0,.407,-.139,.011,.047,.013);
  box(ivory,-.096,.365,-.128,.017,.076,.014);
  box(ivory,-.08,.334,-.135,.048,.016,.014);
  for(const side of [-1,1]){
    box(ivory,side*.041,.405,-.151,.007,.136,.007,side*.06);
    box(gold,side*.045,.337,-.152,.011,.018,.011);
    add(new T.BoxGeometry(.066,.015,.009).rotateZ(side*.6).rotateY(-side*.64),trim,side*.097,.137,-.094);
  }
}

function satchel(add,box,a){
  const canvas=a.bagColour,saddle=0x90432a;
  for(const side of [-1,1]){
    add(loft([[.081,.015,.034],[.23,.019,.112],[.412,.023,.134],[.5,.022,.1],[.525,.018,.068]],.64),saddle,side*.14);
    box(gold,side*.14,.29,-.123,.046,.032,.014);
  }
  // Flap-top book bag, contrasting base, webbing, buckles and side pockets
  const panel=(rows,color,z)=>add(loft(rows,.5,16),color,0,0,z);
  panel([[.055,.13,.076],[.085,.157,.093],[.34,.151,.08],[.398,.128,.068]],canvas,.19);
  panel([[.045,.13,.078],[.076,.159,.095],[.111,.158,.095]],saddle,.19);
  panel([[.242,.125,.09],[.263,.161,.098],[.371,.154,.092],[.414,.119,.068]],saddle,.201);
  panel([[.258,.124,.091],[.277,.163,.102],[.38,.155,.094],[.419,.119,.071]],tint(canvas,1.19),.201);
  panel([[.1,.093,.021],[.13,.113,.031],[.218,.111,.032],[.232,.094,.029]],tint(canvas,.75),.287);
  box(leather,0,.206,.32,.182,.008,.005);
  box(gold,.076,.193,.327,.012,.027,.007);
  for(const side of [-1,1]){
    box(saddle,side*.097,.293,.304,.027,.217,.013);
    box(0xe6a546,side*.097,.25,.317,.042,.041,.009);
    box(leather,side*.097,.25,.324,.022,.021,.006);
    add(loft([[.09,.025,.051],[.22,.029,.06]]),tint(canvas,.78),side*.152,0,.194);
  }
  add(new T.CylinderGeometry(.034,.034,.01,8).rotateX(Math.PI/2),a.top,0,.333,.307);
  box(ivory,-.006,.333,.314,.007,.034,.004);
  box(ivory,.001,.319,.314,.02,.006,.004);
}

function rucksack(add,box,colour){
  for (const s of [-1,1]) {
    add(loft([[.086,.014,.019],[.18,.018,.105],[.37,.026,.143],[.478,.026,.122],[.526,.025,.057]],.7), strap,.149*s,0,.007);
    box(leather,s*.148,.275,-.122,.048,.052,.02);
  }
  // Rucksack, roll seam, front pocket, leather base and diamond lash tab
  add(loft([[.045,.136,.064],[.078,.164,.09],[.364,.161,.082],[.435,.13,.069],[.453,.084,.044]],.55),colour,0,0,.198);
  add(loft([[.04,.139,.069],[.076,.167,.094],[.111,.166,.094]],.55),leather,0,0,.198);
  add(loft([[.353,.165,.086],[.364,.165,.086]],.55),leather,0,0,.198);
  add(loft([[.103,.112,.024],[.121,.131,.037],[.234,.131,.037],[.254,.106,.027]],.45),tint(colour,.75),0,0,.292);
  box(strap,0,.217,.329,.213,.009,.004);
  box(ivory,.086,.201,.334,.008,.033,.005);
  box(ivory,0,.303,.286,.058,.058,.008,Math.PI/4);
  for (const s of [-1,1]) box(leather,s*.009,.303,.292,.005,.026,.004);
  add(new T.TorusGeometry(.042,.009,5,12,Math.PI),strap,0,.45,.178);
}

function shirt(add,box,oval,a){
  if(a.jacket==='Zip jacket')return zipJacket(add,box,oval,a.top);
  if(!['Varsity','T-shirt','Sweatshirt','Hoodie','Polo'].includes(a.jacket))return outerwear(add,box,oval,a);
  const navy=a.top,ink=tint(navy,.52);
  add(loft([[-.016,.18,.129],[.041,.185,.13],[.09,.202,.14],[.21,.18,.124],
    [.38,.213,.142],[.464,.226,.128],[.513,.166,.11],[.535,.088,.088]]), navy);
  if(a.jacket==='Varsity'){
    add(loft([[-.02,.198,.142],[.041,.197,.14]],.62,16),ink);
    for (const y of [-.006,.018]) add(loft([[y,.201,.144],[y+.007,.199,.144]],.62,16),ivory);
    add(loft([[.51,.113,.105],[.553,.09,.088]]), ink);
    add(loft([[.532,.103,.099],[.539,.101,.096]]), ivory);
    for (let i=0; i<6; i++) oval(ivory, 0,.07+i*.08, i===1 || i===2 ? -.13 : -.14,.009,.009,.005);
    // Embroidered L
    box(ivory,-.082,.386,-.135,.016,.078,.014);
    box(ivory,-.064,.355,-.138,.05,.016,.015);
  }else if(a.jacket==='Hoodie'){
    oval(ink,0,.476,.072,.207,.095,.128);
    add(loft([[.444,.127,.128],[.519,.164,.145],[.566,.107,.109]]),navy);
    add(loft([[-.012,.199,.144],[.044,.196,.139]],.62,16),ink);
    add(loft([[.052,.145,.025],[.12,.137,.024],[.196,.089,.019]],.66),tint(navy,.85),0,0,-.125);
    for(const s of [-1,1]){
      box(ink,s*.112,.146,-.145,.01,.103,.007,-s*.55);
      box(ivory,s*.039,.403,-.148,.007,.152,.008,s*.05);
      box(gold,s*.043,.321,-.149,.011,.022,.013);
    }
  }else if(a.jacket==='Polo'){
    add(loft([[-.016,.204,.146],[.056,.19,.139]],.63,16),navy);
    add(loft([[.491,.125,.115],[.55,.096,.094]]),ink);
    for(const s of [-1,1])box(ink,s*.058,.483,-.107,.056,.089,.021,-s*.44);
    box(ink,0,.435,-.134,.027,.114,.012);
    for(const y of [.401,.433,.465])oval(ivory,0,y,-.143,.006,.006,.004);
  }else{
    add(loft([[.509,.112,.102],[.542,.085,.089]]),ink);
    const crew=a.jacket==='Sweatshirt';
    add(loft([[-.016,.201,.145],[.047,.19,.139]],.63,16),crew?ink:navy);
    if(crew)for(const y of [.323,.361,.399])
      add(loft([[y,.22,.146],[y+.026,.219,.145]]),y===.361?ink:ivory);
    else{
      box(tint(navy,.83),-.085,.352,-.134,.081,.081,.011);
      box(ivory,-.085,.383,-.141,.08,.007,.007);
    }
  }
}

export function createAvatar(character='male'){
  const a=appearance(character),skin=a.skin,denim=a.bottom,seam=tint(denim,.67);
  const height=a.height/100,width=a.build/100,depth=Math.sqrt(width);
  const jacket=['Varsity','Zip jacket'].includes(a.jacket),short=['T-shirt','Polo','Football'].includes(a.jacket);
  const sleeve=jacket||a.jacket==='Denim'?a.sleeves:a.top,cuff=tint(a.top,.52);
  const rig=new T.Group();
  rig.name=typeof character==='string'?character:'custom';
  rig.scale.y=height;
  const hips=group(rig,0,.95,0),torso=group(hips,0,0,0),head=group(torso,0,.565,0);
  const trousers=group(hips,0,0,0),body=group(torso,0,0,0);
  const fit=1+(width-1)*.82,stanceWidth=.096*fit;
  trousers.scale.set(fit,1,depth);
  batch(trousers,(add,box,oval)=>oval(denim,0,.015,0,.171,.095,.116));
  body.scale.set(Math.max(width,fit),1,depth);
  batch(body,(add,box,oval)=>shirt(add,box,oval,a));
  const pack=group(body,0,0,0);
  if(a.bag!=='None')batch(pack,(add,box)=>{
    if(a.bag==='Satchel')satchel(add,box,a);
    if(a.bag==='Rucksack')rucksack(add,box,a.bagColour);
  });
  batch(torso,add=>add(loft([[.51,.072,.065],[.62,.065,.067]]),skin));
  if(a.headwear==='Hijab')batch(torso,add=>shoulderWrap(add,a));
  const {eyes,tail}=studentHead(head,a);
  head.scale.y/=height;
  const limbs=[-1,1].map(side=>{
    const shoulder=(a.jacket==='Zip jacket'?.198:.218)*width*a.shoulders/100;
    const arm=group(torso,shoulder*side,.44,0),forearm=group(arm,0,-.30,0);
    forearm.name=side>0?'rightForearm':'leftForearm';
    arm.scale.set(depth,1,depth);
    batch(arm,(add,box,oval)=>{
      if(short){
        add(loft([[-.31,.052,.056],[-.13,.065,.068]]),skin);
        add(loft([[-.176,.081,.085],[-.039,.087,.09],[.034,.075,.075],[.065,.034,.038]]),sleeve);
        add(loft([[-.18,.083,.086],[-.157,.084,.087]]),cuff);
      }else{
        add(loft([[-.336,.061,.063],[-.273,.075,.075],[-.241,.068,.074],
          [-.08,.082,.087],[0,.081,.085],[.052,.057,.06],[.065,.028,.034]]),sleeve);
        if(jacket)for(const [y,c] of [[-.154,a.jacket==='Zip jacket'?gold:0xb93833],[-.125,a.top]])
          add(loft([[y,.083,.086],[y+.016,.083,.086]]),c);
      }
      sleeveDetails(add,a,false);
      oval(short?skin:sleeve,0,-.30,0,.064,.065,.065);
    });
    batch(forearm,(add,box,oval)=>{
      if(short)add(loft([[-.32,.039,.041],[-.246,.043,.045],[-.079,.06,.064],[0,.058,.058]]),skin);
      else{
        add(loft([[-.262,.048,.053],[-.203,.065,.07],[-.09,.067,.071],[0,.065,.066]]),sleeve);
        add(loft([[-.285,.045,.045],[-.225,.057,.061]]),cuff);
        if(jacket)add(loft([[-.257,.054,.056],[-.247,.055,.058]]),ivory);
        sleeveDetails(add,a,true);
      }
      if(side===-1&&a.wrist!=='None')wristwear(add,box,oval,a);
      oval(skin,0,-.333,0,.043,.079,.05);
      oval(skin,-side*.028,-.32,-.04,.018,.04,.022);
    });
    const thigh=group(hips,stanceWidth*side,0,0),calf=group(thigh,0,-.435,0),shoe=group(calf,0,-.435,0);
    shoe.name=side>0?'rightShoe':'leftShoe';
    const wide=a.pants==='Relaxed',sport=a.pants==='Joggers';
    // Fit the clothing without stretching the leg joints or tilting the sole.
    const upperLeg=group(thigh,0,0,0),lowerLeg=group(calf,0,0,0);
    upperLeg.scale.set(fit,1,depth);
    lowerLeg.scale.copy(upperLeg.scale);
    batch(upperLeg,(add,box,oval)=>{
      if(a.pants==='Shorts'){
        add(loft([[-.44,.068,.074],[-.295,.078,.084]]),skin);
        oval(skin,0,-.435,0,.069,.072,.074);
        add(loft([[-.344,.093,.101],[-.14,.094,.105],[.012,.091,.112]]),denim);
        add(loft([[-.344,.095,.103],[-.317,.095,.103]]),seam);
        return;
      }
      add(loft([[-.452,.075,.079],[-.352,.083,.089],[-.14,.091,.105],[.012,.091,.112]]),denim);
      oval(denim,0,-.435,0,.075,.079,.081);
      if(sport)add(new T.BoxGeometry(.008,.339,.022).rotateZ(-side*.05),ivory,side*.088,-.2,0);
      if(wide){
        box(tint(denim,.88),side*.085,-.237,0,.036,.139,.135);
        box(tint(denim,.74),side*.098,-.187,0,.022,.041,.14);
        oval(tint(denim,.47),side*.11,-.188,0,.004,.008,.008);
      }
    });
    batch(lowerLeg,(add,box)=>{
      if(a.pants==='Shorts'||a.pants==='Turn-ups'){
        add(loft([[-.42,.05,.054],[-.231,.06,.065]]),a.socks);
        if(a.pants==='Shorts'){
          add(loft([[-.273,.054,.061],[-.14,.068,.077,.007],[0,.067,.072]]),skin);
          for(const y of [-.27,-.25])add(loft([[y,.061,.066],[y+.01,.062,.067]]),a.bottom);
        }else{
          add(loft([[-.317,.069,.076],[-.154,.076,.08,.008],[0,.074,.077]]),denim);
          add(loft([[-.33,.076,.083],[-.266,.078,.084]]),tint(denim,1.55));
        }
        return;
      }
      const r=wide?.078:sport?.046:a.pants==='Flares'?.095:.057;
      add(loft([[-.409,r,r+.009],[-.357,r,r+.008],[-.154,.076,.08,.008],[0,.074,.077]]),denim);
      add(loft([[-.419,r+.003,r+.012],[sport?-.355:-.389,r+.004,r+.012]]),seam);
      if(sport)box(ivory,side*.075,-.092,0,.007,.174,.022);
    });
    batch(shoe,(add,box)=>{
      if(['Loafers','Runners','Skate shoes'].includes(a.shoes))return footwear(add,box,a);
      const boot=a.shoes==='Boots',high=a.shoes==='High tops';
      const upper=a.shoeColour;
      add(loft([[-.092,.066,.149,-.056],[-.058,.069,.151,-.056]],.53),boot?0x272427:ivory);
      add(loft([[-.058,.067,.147,-.056],[-.024,.066,.143,-.056],[.028,.066,.084,.002],
        [boot?.135:high?.106:.052,.066,.076,.004]],.65),upper);
      if(boot||high){
        const rx=(wide?.083:.072)*fit,rz=(wide?.094:.086)*depth;
        add(loft([[.026,.071,.086],[.072,rx,rz],[boot?.135:.106,rx,rz]]),upper);
        add(loft([[.078,rx+.003,rz+.003],[boot?.139:.11,rx+.003,rz+.003]]),boot?tint(upper,.47):ivory);
      }
      if(!boot)for(const s of [-1,1])box(a.top,s*.065,-.018,-.032,.01,.024,.105);
      for(let i=0;i<3;i++)box(boot?0x2b2421:ivory,0,.021-i*.013,-.092-i*.026,.077,.009,.014);
      box(boot?leather:a.top,0,.005,.081,.083,.035,.009);
      box(a.top,0,-.039,.092,.104,.019,.008);
    });
    return {side,arm,forearm,thigh,calf,shoe};
  });

  const drive=createDriver({hips,torso,head,tail,limbs,pack,height});
  let speed = 0, run = 0, clock = 0, air = 0;
  function pose(dt, phase, effort, sprint, jump=0, activity=null, foot=null) {
    clock += dt;
    hips.position.z=0;
    torso.scale.y=1;
    pack.visible=true;
    for(const {side,thigh,shoe,arm,forearm,glove} of limbs){
      forearm.rotation.set(0,0,0);
      if(glove)glove.visible=false;
      arm.scale.set(depth,1,depth);
      thigh.position.x=side*stanceWidth;
      thigh.rotation.z=shoe.rotation.z=0;
    }
    // A moving action can layer its gesture over the normal foot cycle.
    const gesture=typeof activity==='function';
    if(activity&&!gesture){
      air=run=speed=0;
      if(activity==='car'&&foot){drive(foot,effort);return}
      if(activity==='bike'){
        // Slide forward clear of the saddle before lowering the right foot.
        // The left foot stays on its pedal and both hands stay on the bar.
        const {smoothstep,lerp}=T.MathUtils,spin=phase*2*Math.PI;
        const step=foot?.amount??0,slide=smoothstep(step,0,.74),down=smoothstep(step,.25,1);
        const lift=foot?.lift??0,lean=.39-.26*slide+.045*lift*down;
        const hip=lerp(1.065,(.89+.02*lift)*height-.013,down);
        hips.position.set(0,hip/height,-.24*slide);
        torso.rotation.set(-lean,0,-.027*effort*Math.sin(spin));
        head.rotation.set(lean*.87,-.45*down,0);
        if(tail)tail.rotation.set(-.24,0,0);
        for(const {side,arm,forearm,thigh,calf,shoe} of limbs){
          thigh.position.x=side*.144;
          const pedal=.321+side*.138*Math.cos(spin);
          let ankle=pedal+.013+.092*height;
          let reach=.174+hips.position.z-.065+side*.138*Math.sin(spin),out=0;
          if(side>0&&step){
            // Pass outside the pedal, then sweep the sole forward against
            // the paving. Lift the knee to return the foot for the next push.
            out=.17*smoothstep(step,0,.48);
            ankle=lerp(ankle,.092*height-.013+(foot.ground??0)+.145*lift,down)+.055*Math.sin(Math.PI*step);
            reach=lerp(reach,foot.reach,down);
          }
          const drop=(hip-ankle)/height,roll=Math.atan2(out,drop);
          const bend=Math.atan2(reach,Math.hypot(drop,out));
          const knee=Math.acos(Math.min(1,Math.hypot(drop,out,reach)/.87));
          thigh.rotation.set(bend+knee,0,roll,'ZXY');
          calf.rotation.x=-2*knee;
          shoe.rotation.set(knee-bend,0,-roll);
          const toBar=.44*Math.cos(lean)+(hip-1.039)/height;
          const forward=.48+hips.position.z-.44*Math.sin(lean);
          const elbow=Math.acos(Math.min(1,Math.hypot(toBar,forward)/.633));
          arm.rotation.set(lean+Math.atan2(forward,toBar)-elbow,0,
            side*(.242-Math.abs(arm.position.x))/.58);
          forearm.rotation.x=2*elbow;
        }
        return;
      }
      if(activity==='scooter'){
        // Weight over the deck, staggered feet and both hands on the grips.
        hips.position.y=.95+.158/height;
        torso.rotation.set(-.105,0,0);
        head.rotation.set(.09,0,0);
        if(tail)tail.rotation.set(-.16,0,0);
        for(const {side,arm,forearm,thigh,calf,shoe} of limbs){
          thigh.position.x=side*.033;
          thigh.rotation.x=.27+side*.14;
          calf.rotation.x=-.54;
          shoe.rotation.x=-side*.14;
          arm.rotation.set(.10,0,side*.025);
          forearm.rotation.x=1.37-(height-1)*2.7;
        }
        return;
      }
      hips.position.y=.095/height;
      torso.rotation.set(-.09+.008*Math.sin(clock*2),0,0);
      head.rotation.set(.07,0,0);
      if(tail)tail.rotation.set(0,0,0);
      for(const {side,arm,forearm,thigh,calf,shoe} of limbs){
        thigh.rotation.x=1.49;
        calf.rotation.x=activity==='stool'?-1.97:-1.42;
        shoe.rotation.x=-thigh.rotation.x-calf.rotation.x;
        arm.rotation.set(.29,0,-side*.09);
        forearm.rotation.x=activity==='table'||activity==='stool'?1.86:1.12;
      }
      return;
    }
    air = T.MathUtils.damp(air,jump,19,dt);
    speed = T.MathUtils.damp(speed, effort, 17, dt);
    run = T.MathUtils.damp(run, sprint ? 1 : 0, 10, dt);
    const twist = speed*Math.cos(phase*2*Math.PI);
    const bounce = Math.sin(phase*2*Math.PI)**2;
    // A shallower ankle arc and less vertical travel soften walking contacts.
    const rise = speed*(-.068 + (.049+.070*run)*bounce);
    hips.position.y = .95 + rise - .075 * air;
    torso.rotation.set(-.026-.11*air-speed*(.045+run*.17), -.12*twist, .025*twist);
    torso.scale.y = 1 + .003*Math.sin(clock*3.2);
    head.rotation.set(-.74*torso.rotation.x, .09*twist, -.016*twist);
    if(tail){
      const swing=.12*twist+.022*Math.sin(clock*2.2);
      const lift=.1*air+speed*(.09+.13*run+.14*bounce);
      tail.rotation.z=T.MathUtils.damp(tail.rotation.z,swing,14,dt);
      tail.rotation.x=T.MathUtils.damp(tail.rotation.x,-lift,16,dt);
    }
    for (const {side,arm,forearm,thigh,calf,shoe} of limbs) {
      // The stance foot travels rearward at walking speed. Recover on a
      // higher curve, solving both leg segments for the target ankle.
      const p = (phase + (side < 0 ? .5 : 0)) % 1;
      const stance = .5 - .215*run, stride = (.93+.86*run)*stance;
      const t = Math.max(0,(p-stance)/(1-stance));
      const reach = speed*stride*(t>0 ? -Math.cos(Math.PI*t) : 1-2*p/stance);
      const lift = speed*(.082+.363*run)*Math.sin(Math.PI*t)**2;
      const drop = .858+rise-lift;
      const bend = Math.acos(Math.min(1,Math.hypot(drop,reach)/.87));
      thigh.rotation.x = Math.atan2(reach,drop)+bend;
      calf.rotation.x = -2*bend;
      shoe.rotation.x = -(thigh.rotation.x + calf.rotation.x) - lift * .95 - .066*(1-run)*speed*Math.sin(2*Math.PI*t);
      arm.rotation.set(-.12-side*twist*(.43+.32*run)-.13*speed*run,0,side*(.11+.04*speed));
      forearm.rotation.x = .23+speed*(.18+.78*run)-side*twist*.13;
      // One knee leads the leap while the opposite arm drives forward.
      if(air>.001){
        const mix = T.MathUtils.lerp;
        thigh.rotation.x=mix(thigh.rotation.x,side>0 ? 1.13 : .21,air);
        calf.rotation.x=mix(calf.rotation.x,side>0 ? -1.33 : -.99,air);
        shoe.rotation.x=mix(shoe.rotation.x,.08,air);
        arm.rotation.x=mix(arm.rotation.x,-.17-side*.87,air);
        arm.rotation.z+=side*.42*air;
        forearm.rotation.x=mix(forearm.rotation.x,.92,air);
      }
    }
    if(gesture)activity({hips,torso,head,limbs,height,pack,tail});
  }
  pose(0,0,0,false);
  function dispose(){
    rig.traverse(part=>part.geometry?.dispose());
  }
  return {rig,pose,dispose,eyes,eyeHeight:1.515*height+.147};
}
