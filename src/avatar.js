// Articulated student. Each rigid part is batched into one vertex-coloured mesh.
// All dimensions in metres. Forward is -Z, the student's right is +X.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const ink = 0x142039, navy = 0x22375d, ivory = 0xf4e9d1, red = 0xb93833;
const denim = 0x394d67, seam = 0x263853, skin = 0xba7652, hair = 0x2c1d1b;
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

export function createAvatar() {
  const rig = new T.Group();
  const hips = group(rig, 0, .95, 0);
  const torso = group(hips, 0, 0, 0);
  const head = group(torso, 0, .565, 0);
  batch(hips, (add, box, oval) => oval(denim, 0, .012, 0, .172, .105, .117));
  batch(torso, (add, box, oval) => {
    add(loft([[-.016,.18,.129],[.041,.185,.13],[.09,.202,.14],[.21,.18,.124],
      [.38,.213,.142],[.464,.226,.128],[.513,.166,.11],[.535,.088,.088]]), navy);
    add(loft([[-.02,.184,.132],[.041,.19,.134]]), ink);
    for (const y of [-.006,.018]) add(loft([[y,.19,.137],[y+.007,.19,.137]]), ivory);
    add(loft([[.51,.072,.065],[.62,.065,.067]]), skin);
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
  batch(head,(add,box,oval)=>{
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
    const arm=group(torso,.22*side,.44,0), forearm=group(arm,0,-.30,0);
    batch(arm,(add,box,oval)=>{
      add(loft([[-.336,.061,.063],[-.273,.075,.075],[-.241,.068,.074],
        [-.08,.082,.087],[0,.081,.085],[.052,.057,.06],[.065,.028,.034]]),ivory);
      for (const [y,c] of [[-.154,red],[-.125,navy]]) add(loft([[y,.083,.086],[y+.016,.083,.086]]),c);
      oval(ivory,0,-.30,0,.069,.069,.069);
    });
    batch(forearm,(add,box,oval)=>{
      add(loft([[-.262,.048,.053],[-.203,.065,.07],[-.09,.067,.071],[0,.065,.066]]),ivory);
      add(loft([[-.285,.045,.045],[-.225,.057,.061]]),ink);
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
      box(red,0,.005,.081,.083,.035,.009);
      box(navy,0,-.039,.092,.104,.019,.008);
    });
    return {side,arm,forearm,thigh,calf,shoe};
  });

  let speed = 0, run = 0, clock = 0, air = 0;
  function pose(dt, phase, effort, sprint, jump=0) {
    clock += dt;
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
