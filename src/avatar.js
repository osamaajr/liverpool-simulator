// Articulated student. Each rigid part is batched into one vertex-coloured mesh.
// All dimensions in metres. Forward is -Z, the student's right is +X.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const ink = 0x142039, navy = 0x22375d, ivory = 0xf4e9d1, red = 0xb93833;
const hair = 0x2c1d1b;
const gold = 0xd48b30, leather = 0x753d26, strap = 0x43281f;
const material = new T.MeshLambertMaterial({vertexColors: true, flatShading: true});

function group(parent, x, y, z) {
  const joint = new T.Group();
  joint.position.set(x, y, z);
  parent.add(joint);
  return joint;
}

// Profile rows give height, x and z radii, forward/back offset. A rounded
// rectangle cross-section gives the backpack and soles their boxier profiles.
function loft(rows, exponent = 1, n = 12) {
  const vertices = [], indices = [];
  const shape = v => Math.sign(v) * Math.pow(Math.abs(v), exponent);
  for (let j = 0; j < rows.length; j++) {
    const [y, rx, rz, z = 0] = rows[j];
    for (let i = 0; i < n; i++) {
      const a = Math.PI * 2 * i / n;
      vertices.push(rx * shape(Math.cos(a)), y, z + rz * shape(Math.sin(a)));
      const k = j * n + i, l = j * n + (i + 1) % n;
      if (j) indices.push(k - n, k, l, l, l - n, k - n);
    }
  }
  const end = (rows.length - 1) * n;
  for (let i = 1; i < n - 1; i++) indices.push(0, i, i + 1, end, end + i + 1, end + i);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  return geometry.toNonIndexed();
}

function batch(joint, build) {
  const shapes = [];
  function add(source, hex, x = 0, y = 0, z = 0) {
    const g = source.index ? source.toNonIndexed() : source;
    g.translate(x, y, z);
    g.deleteAttribute('uv');
    g.computeVertexNormals();
    const c = new T.Color(hex), data = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < data.length; i += 3) c.toArray(data, i);
    g.setAttribute('color', new T.BufferAttribute(data, 3));
    shapes.push(g);
  }
  const box = (color,x,y,z,w,h,d,angle=0) => add(new T.BoxGeometry(w,h,d).rotateZ(angle),color,x,y,z);
  const oval = (color,x,y,z,w,h,d) => add(new T.SphereGeometry(1,10,7).scale(w,h,d),color,x,y,z);
  build(add, box, oval);
  const mesh = new T.Mesh(mergeGeometries(shapes), material);
  mesh.receiveShadow = true;
  joint.add(mesh);
}

// The two jackets sit on the same skeleton, so feet, stride and collision
// response stay consistent when switching in mid-step.
function campusJacket(add, box, oval) {
  const wine=0x9c2645, trim=0x651d36, canvas=0xf1d4a0, saddle=0x90432a;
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
    add(loft([[.081,.015,.034],[.23,.019,.096],[.412,.023,.117],[.5,.022,.1],[.525,.018,.068]],.64),saddle,side*.14);
    box(gold,side*.14,.29,-.106,.046,.032,.014);
  }
  // Flap-top book bag, contrasting base, webbing, buckles and side pockets
  const panel=(rows,color,z)=>add(loft(rows,.5,16),color,0,0,z);
  panel([[.055,.13,.076],[.085,.157,.093],[.34,.151,.08],[.398,.128,.068]],canvas,.19);
  panel([[.045,.13,.078],[.076,.159,.095],[.111,.158,.095]],saddle,.19);
  panel([[.242,.125,.09],[.263,.161,.098],[.371,.154,.092],[.414,.119,.068]],saddle,.201);
  panel([[.258,.124,.091],[.277,.163,.102],[.38,.155,.094],[.419,.119,.071]],0xffe7b9,.201);
  panel([[.1,.093,.021],[.13,.113,.031],[.218,.111,.032],[.232,.094,.029]],0xdeae72,.287);
  box(leather,0,.206,.32,.182,.008,.005);
  box(gold,.076,.193,.327,.012,.027,.007);
  for(const side of [-1,1]){
    box(saddle,side*.097,.293,.304,.027,.217,.013);
    box(0xe6a546,side*.097,.25,.317,.042,.041,.009);
    box(leather,side*.097,.25,.324,.022,.021,.006);
    add(loft([[.09,.025,.051],[.22,.029,.06]]),0xd9a367,side*.152,0,.194);
  }
  add(new T.CylinderGeometry(.034,.034,.01,8).rotateX(Math.PI/2),wine,0,.333,.307);
  box(ivory,-.006,.333,.314,.007,.034,.004);
  box(ivory,.001,.319,.314,.02,.006,.004);
}

function studentHead(head,skin) {
  const chestnut=0x51241e, copper=0x713525, shade=0x36191b;
  batch(head,(add,box,oval)=>{
    add(loft([[.032,.037,.047,-.053],[.055,.067,.078,-.036],[.097,.092,.101,-.02],
      [.151,.103,.11,-.014],[.219,.099,.107],[.27,.069,.073]],.91,16),skin);
    oval(skin,0,.117,-.121,.014,.018,.014);
    box(0x9e4844,0,.083,-.119,.032,.006,.006);
    for (const side of [-1,1]){
      oval(skin,side*.101,.119,0,.02,.032,.019);
      add(new T.TorusGeometry(.016,.0036,5,12).rotateY(side*.43),0xffc45c,side*.115,.084,-.009);
      oval(shade,side*.043,.147,-.114,.011,.014,.006);
      oval(ivory,side*.043-.003,.152,-.119,.003,.003,.002);
      box(shade,side*.05,.157,-.115,.023,.004,.004,side*.14);
      box(chestnut,side*.044,.178,-.111,.036,.007,.008,-side*.07);
      box(0x9e4844,side*.019,.086,-.117,.013,.005,.005,side*.41);
    }
    // Sweep the hair back from the part, leaving the fringe free at the temples.
    add(loft([[.064,.05,.052,.065],[.105,.094,.077,.055],[.18,.116,.102,.034],
      [.214,.123,.135,.004],[.261,.108,.114,.005],[.294,.071,.084,.011],[.305,.025,.038,.014]],1,16),chestnut);
    for (const side of [-1,1]){
      add(new T.SphereGeometry(1,14,9).scale(.078,.052,.066).rotateZ(-side*.6),
        side<0?copper:chestnut,side*.058,.234+side*.014,-.063);
      add(loft([[.071,.003,.005,-.056],[.107,.014,.016,-.063],[.16,.02,.03,-.065],
        [.21,.028,.053,-.046],[.241,.014,.036,-.041]]),side<0?copper:chestnut,side*.097);
      oval(copper,side*.065,.238,.065,.044,.054,.055);
    }
    oval(chestnut,0,.237,.104,.075,.064,.052);
    add(new T.TorusGeometry(.047,.012,7,16).rotateX(-.37),0xf6ad45,0,.252,.138);
  });
  const tail=group(head,0,.256,.145);
  batch(tail,(add,box,oval)=>{
    // A high ponytail with a curled tip, pivoted just behind the hair tie.
    add(loft([[-.312,.009,.012,.154],[-.287,.035,.028,.11],[-.236,.049,.045,.085],
      [-.154,.058,.053,.078],[-.085,.066,.063,.083],[-.023,.064,.059,.065],
      [.024,.053,.048,.044],[.04,.03,.034,.036]]),chestnut);
    oval(chestnut,0,.003,.019,.042,.038,.046);
    for(const side of [-1,1]){
      add(loft([[-.26,.008,.009,.112],[-.213,.019,.02,.098],[-.157,.021,.027,.109],
        [-.066,.029,.034,.101],[-.015,.023,.022,.084],[.016,.008,.015,.061]]),
        side<0?copper:0x602b21,side*.043);
    }
  });
  return tail;
}

export function createAvatar(character='male') {
  const female=character==='female';
  const skin=female?0xdf9975:0xba7652, denim=female?0x53728b:0x394d67, seam=female?0x86a0ad:0x263853;
  const cuff=female?0x641e38:ink, stripe=female?0x99203e:navy;
  const rig = new T.Group();
  rig.name=character;
  const hips = group(rig, 0, .95, 0);
  const torso = group(hips, 0, 0, 0);
  const head = group(torso, 0, .565, 0);
  batch(hips, (add, box, oval) => oval(denim, 0, .012, 0, .172, .105, .117));
  batch(torso, (add, box, oval) => {
    add(loft([[.51,.072,.065],[.62,.065,.067]]), skin);
    if(female)return campusJacket(add,box,oval);
    add(loft([[-.016,.18,.129],[.041,.185,.13],[.09,.202,.14],[.21,.18,.124],
      [.38,.213,.142],[.464,.226,.128],[.513,.166,.11],[.535,.088,.088]]), navy);
    add(loft([[-.02,.184,.132],[.041,.19,.134]]), ink);
    for (const y of [-.006,.018]) add(loft([[y,.19,.137],[y+.007,.19,.137]]), ivory);
    add(loft([[.51,.113,.105],[.553,.09,.088]]), ink);
    add(loft([[.532,.103,.099],[.539,.101,.096]]), ivory);
    for (let i=0; i<6; i++) oval(ivory, 0,.07+i*.08, i===1 || i===2 ? -.13 : -.14,.009,.009,.005);
    // Embroidered L and shoulder straps
    box(ivory,-.082,.386,-.135,.016,.078,.014);
    box(ivory,-.064,.355,-.138,.05,.016,.015);
    for (const s of [-1,1]) {
      add(loft([[.086,.014,.019],[.18,.018,.082],[.37,.026,.118],[.478,.026,.1],[.526,.025,.057]],.7), strap,.149*s,0,.007);
      box(leather,s*.148,.275,-.099,.048,.052,.02);
    }
    // Rucksack, roll seam, front pocket, leather base and diamond lash tab
    add(loft([[.045,.136,.064],[.078,.164,.09],[.364,.161,.082],[.435,.13,.069],[.453,.084,.044]],.55),gold,0,0,.198);
    add(loft([[.04,.139,.069],[.076,.167,.094],[.111,.166,.094]],.55),leather,0,0,.198);
    add(loft([[.353,.165,.086],[.364,.165,.086]],.55),leather,0,0,.198);
    add(loft([[.103,.112,.024],[.121,.131,.037],[.234,.131,.037],[.254,.106,.027]],.45),0xc07624,0,0,.292);
    box(strap,0,.217,.329,.213,.009,.004);
    box(ivory,.086,.201,.334,.008,.033,.005);
    box(ivory,0,.303,.286,.058,.058,.008,Math.PI/4);
    for (const s of [-1,1]) box(leather,s*.009,.303,.292,.005,.026,.004);
    add(new T.TorusGeometry(.042,.009,5,12,Math.PI),strap,0,.45,.178);
  });
  const tail=female?studentHead(head,skin):null;
  if(!female)batch(head,(add,box,oval)=>{
    add(loft([[.032,.05,.061,-.048],[.064,.085,.096,-.02],[.148,.105,.111,-.013],
      [.222,.101,.111],[.267,.062,.075]],.87),skin);
    oval(skin,0,.125,-.124,.017,.025,.02);
    box(0x703f36,0,.083,-.122,.044,.006,.006);
    for (const s of [-1,1]) {
      oval(skin,s*.104,.129,0,.019,.032,.02);
      oval(hair,s*.045,.148,-.117,.008,.012,.006);
      box(hair,s*.045,.17,-.115,.037,.009,.009,s*.09);
    }
    add(loft([[.072,.078,.046,.067],[.142,.109,.085,.042],[.207,.119,.133,.008],
      [.27,.103,.108,.004],[.294,.065,.071]]),hair);
    for (let j=0; j<11; j++) {
      const a=j*2*Math.PI/11;
      add(new T.DodecahedronGeometry(.053).scale(1,1.06,1).rotateX(j),j%3 ? hair : 0x38231d,
        Math.cos(a)*.084,.228+.016*Math.cos(3*a),Math.sin(a)*.098);
    }
    oval(0x36221c,0,.259,0,.107,.059,.109);
  });
  const limbs = [-1,1].map(side => {
    const arm=group(torso,(female ? .199 : .22)*side,.44,0), forearm=group(arm,0,-.30,0);
    if(female)arm.scale.set(.9,1,.9);
    batch(arm,(add,box,oval)=>{
      add(loft([[-.336,.061,.063],[-.273,.075,.075],[-.241,.068,.074],
        [-.08,.082,.087],[0,.081,.085],[.052,.057,.06],[.065,.028,.034]]),ivory);
      for (const [y,c] of [[-.154,female?gold:red],[-.125,stripe]]) add(loft([[y,.083,.086],[y+.016,.083,.086]]),c);
      oval(ivory,0,-.30,0,.069,.069,.069);
    });
    batch(forearm,(add,box,oval)=>{
      add(loft([[-.262,.048,.053],[-.203,.065,.07],[-.09,.067,.071],[0,.065,.066]]),ivory);
      add(loft([[-.285,.045,.045],[-.225,.057,.061]]),cuff);
      add(loft([[-.257,.054,.056],[-.247,.055,.058]]),ivory);
      oval(skin,0,-.333,0,.043,.079,.05);
      oval(skin,-side*.028,-.32,-.04,.018,.04,.022);
    });
    const thigh=group(hips,.096*side,0,0), calf=group(thigh,0,-.435,0), shoe=group(calf,0,-.435,0);
    batch(thigh,(add,box,oval)=>{
      add(loft([[-.452,.071,.077],[-.352,.078,.084],[-.14,.091,.105],[.012,.091,.112]]),denim);
      oval(denim,0,-.435,0,.073,.076,.079);
    });
    batch(calf,add=>{
      add(loft([[-.409,.057,.064],[-.357,.051,.061],[-.154,.074,.08,.008],[0,.071,.076]]),denim);
      add(loft([[-.419,.059,.069],[-.38,.059,.069]]),seam);
    });
    batch(shoe,(add,box)=>{
      add(loft([[-.092,.066,.149,-.056],[-.058,.069,.151,-.056]],.53),ivory);
      add(loft([[-.058,.067,.147,-.056],[-.024,.066,.143,-.056],[.028,.062,.084,.002],[.052,.058,.076,.004]],.65),0xe5decf);
      if(female){
        for(const s of [-1,1])box(stripe,s*.063,-.018,-.032,.01,.024,.105);
        for(let i=0;i<3;i++)box(ivory,0,.014-i*.014,-.092-i*.026,.085,.009,.014);
      }
      box(female?gold:red,0,.005,.081,.083,.035,.009);
      box(stripe,0,-.039,.092,.104,.019,.008);
    });
    return {side,arm,forearm,thigh,calf,shoe};
  });

  let speed = 0, run = 0, clock = 0, air = 0;
  function pose(dt, phase, effort, sprint, jump=0, activity=null) {
    clock += dt;
    for(const {side,thigh} of limbs)thigh.position.x=side*.096;
    if(activity){
      air=run=speed=0;
      if(activity==='scooter'){
        // Weight over the deck, staggered feet and both hands on the grips.
        hips.position.y=1.108;
        torso.rotation.set(-.105,0,0);
        head.rotation.set(.09,0,0);
        if(tail)tail.rotation.set(-.16,0,0);
        for(const {side,arm,forearm,thigh,calf,shoe} of limbs){
          thigh.position.x=side*.033;
          thigh.rotation.x=.27+side*.14;
          calf.rotation.x=-.54;
          shoe.rotation.x=-side*.14;
          arm.rotation.set(.10,0,side*.025);
          forearm.rotation.x=female?1.45:1.37;
        }
        return;
      }
      hips.position.y=.095;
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
    torso.scale.y = (female ? .94 : 1) + .003*Math.sin(clock*3.2);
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
  }
  pose(0,0,0,false);
  return {rig,pose};
}
