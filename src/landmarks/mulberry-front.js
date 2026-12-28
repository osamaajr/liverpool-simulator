import {line} from './exterior.js';
import {bicycle} from './bicycle.js';
import {rng} from '../geom.js';
import {aisle,forecourt,rail128,flowerbed,frontBeds,kerbTrees,oxfordFront,shelters} from './mulberry-plan.js';

const black=0x252529,concrete=0xb2a187,silver=0xb8b6ab,cream=0xf1efde;
const yellow=0xf2cb52,red=0x955647,pi=Math.PI;

// The bus shelters here have a partial end and a waist-high metal screen
// at the kerb, with the open waiting space facing back into the pavement.
function waitingBay(T,m,mat){
  const {local,box,rod,post,obstacle,sit,solid,glass,face}=m;
  const plate=new T.PlaneGeometry(),axis=new T.Vector3(1,0,0);
  const q=new T.Quaternion();
  for(const frame of shelters){
    m.orient(frame);
    for(const s of [-1,1]){
      for(const z of [-.34,.59]){
        post(1.46*s,1.179,z,.067,2.304,yellow);
        post(1.46*s,.147,z,.081,.197,silver);
        obstacle(1.46*s,z,.155,.155,2.38);
      }
      local(1.46*s,.124,s*pi/2,()=>{
        glass(0,1.553,0,.883,1.353);
        box(0,.54,0,.892,.72,.056,0x9f9d94);
        for(const y of [.169,.91,2.287])box(0,y,0,.943,.075,.078,silver);
        obstacle(0,0,.924,.129,2.32);
      });
      box(0,2.317,s*.752,3.063,.083,.081,yellow);
      local(s*.973,.592,0,()=>{
        glass(0,1.591,0,.949,1.338);
        face(0,2.031,.032,.213,.218,mat.art.transit);
      });
    }
    for(const y of [.174,.914,2.28])box(0,y,.59,2.968,.082,.099,silver);
    for(let i=-1;i<2;i++){
      box(i*.965,.548,.592,.943,.675,.068,0x999c99);
      box(i*.965+.473,.545,.592,.042,.697,.113,silver);
    }
    box(0,1.59,.59,.954,1.321,.091,0x7f817f);
    box(0,1.59,.541,.82,1.179,.023,yellow);
    local(0,.524,pi,()=>face(0,1.59,.015,.756,1.126,mat.art.times));
    // Shallow curved polycarbonate, with separate hoop ribs.
    const top=t=>2.637-.516*t*t;
    for(let j=0;j<10;j++){
      const a=(j-5)*.154,b=a+.154;
      q.setFromAxisAngle(axis,-pi/2+Math.atan2(top(b)-top(a),.154));
      solid(plate,0,(top(a)+top(b))*.5,a+.077,3.02,Math.hypot(.154,top(b)-top(a))+.003,1,
        0x9eacb1,mat.panes,m.full,q);
      for(const x of [-1.48,-.487,.487,1.48])rod(x,top(a),a,x,top(b),b,.029,silver);
    }
    obstacle(0,.59,2.97,.132,2.339);
    box(0,.5,.302,2.497,.079,.391,yellow);
    for(const x of [-1.1,0,1.1])box(x,.256,.326,.074,.482,.289,black);
    obstacle(0,.312,2.489,.391,.545);
    sit(0,.54,.285,2.48,0);
  }
}

// Low ashlar piers and cross-braced screens follow the basement lightwell.
// Keep the west steps clear and bend the railing around the bow window.
function basementRails(m){
  const {box,orient,rod,post,obstacle,face}=m;
  const pts=[[-82.54,315.54],[-84.14,315.42],[-84.23,318.41],[-83.7,321.98],
    [-82.79,324.59],[-80.54,326.92],[-77.46,328.33],[-75.42,330.85],[-71.26,331.24],
    [-67.04,331.62],[-62.84,332],[-60.19,332.23],[-60.05,330.71]];
  for(let i=1;i<pts.length;i++){
    const f=line(pts[i-1],pts[i]),w=f.len,d=w/2,top=i<4?.914:1.097;
    orient(f);
    box(d,.233,0,w+.05,.417,.29,concrete);
    box(d,.448,0,w+.027,.058,.346,0xc2b49f);
    box(.05,top/2,0,.586,top,.361,concrete);
    box(.05,top+.023,0,.632,.093,.405,0xbfae94);
    for(const y of [.505,.587,top-.028])box(d,y,0,w,.044,.058,black);
    for(const x of [.331,d,w-.261])post(x,(.476+top)/2,0,.031,top-.476,black);
    for(const a of [.36,d])for(const s of [-1,1]){
      const b=a===d?w-.25:d;
      rod(a,s===1?.561:top-.073,0,b,s===1?top-.073:.561,0,.016,black);
    }
    if(i===4){
      box(d,.779,.059,1.22,.344,.045,cream);
      face(d,.779,.084,1.149,.283,[.5,0,.5,.25],black);
    }
    obstacle(d,0,w,.375,top);
  }
}

export function mountFront(T,m,mat,flags){
  const {box,orient,rod,post,local,solid,slab,obstacle}=m;
  const wheel=bicycle(T,m),random=rng(128);
  // Fill the triangular forecourt right up to No. 126 and the return
  // wall, with a different paving bond inside its brick edge.
  const apron=[[-65.21,286.09],[-59.12,279.45],[-56.29,279.77],[-56.15,295.1],[-71.47,294.4]];
  m.matrix.identity();
  const shape=new T.Shape(apron.map(([x,z])=>new T.Vector2(x,-z)));
  const tile=new T.ShapeGeometry(shape).rotateX(-pi/2);
  const {uv,position}=tile.attributes;
  for(let i=0;i<uv.count;i++)uv.setXY(i,position.getX(i)*1.83,-position.getZ(i)*1.83);
  solid(tile,0,.062,0,1,1,1,0xb9b29d,flags);
  slab(flowerbed,.359,.322,red);
  const leaf=new T.IcosahedronGeometry(1,1);
  for(let j=0;j<flowerbed.length;j++){
    const f=line(flowerbed[j],flowerbed[(j+1)%flowerbed.length]);
    orient(f);
    box(f.len/2,.221,0,f.len+.033,.35,.147,red,mat.brick);
    box(f.len/2,.405,0,f.len+.056,.063,.192,0x945743);
    obstacle(f.len/2,0,f.len,.156,.434);
  }
  // Stagger the centre row and keep the crossing to the white entrance open.
  orient(forecourt);
  for(const [x,z,r] of [[10.6,4.05,.57],[10.98,3.25,.81],[11.44,2.57,.68],
    [12,1.76,.74],[12.67,1.036,.635],[13.39,.6,.451]]){
    obstacle(x,z,r*1.41,r*1.41,.76);
    for(let i=0;i<9;i++){
      const a=i*2.4,b=r*(.27+.481*random());
      solid(leaf,x+b*Math.cos(a),.465+random()*.15,z+b*Math.sin(a),r*.542,.23+random()*.149,r*.499,
        [0xadc180,0xcadb96,0xb3c790,0x97b274][Math.floor(random()*4)],mat.shrub);
    }
  }
  orient(rail128);
  // Slender black rails on top of the brick upstand along 128, with
  // bikes parallel to the wall. Leave the last bay clear for the gate.
  local(5.1,1.11,0,()=>{
    for(let j=-3;j<=3;j++){
      post(j*1.504,.533,0,.028,.968,black);
      post(j*1.504,.09,0,.071,.073,black);
    }
    for(const y of [.272,.475,.694,.991])box(0,y,0,9.046,.036,.036,black);
    obstacle(0,0,9.06,.101,1.013);
    for(const [x,a] of [[-1.98,.041],[.485,-.089],[2.567,.181]])local(x,.266,a,()=>{
      wheel();obstacle(0,0,1.742,.298,1.09);
    });
  });
  basementRails(m);
  m.finish('Mount Pleasant · entrance garden, bicycles and basement railings',175);
}

export function oxfordFrontage(T,m,mat,shrubs){
  const {box,post,rod,local,orient,obstacle}=m;
  orient(oxfordFront);
  // Red brick bands join the square piers to the line of raised beds.
  for(const z of [1.37,5.19])box(24.7,.066,z,49.6,.011,.183,0x9e624c,mat.brick);
  for(let j=0;j<11;j++)box(j*oxfordFront.len/10,.065,3.27,.18,.013,3.89,0xa97157,mat.brick);
  for(const [x,w] of frontBeds){
    box(x,.249,4.51,w,.422,1.28,0x995749,mat.brick);
    box(x,.471,4.51,w+.03,.047,1.31,0x8f594b);
    box(x,.496,4.51,w-.26,.016,1.066,0x564940);
    shrubs(x,4.51,w-.23,1.069,1.048);
  }
  for(const x of kerbTrees){
    box(x,.069,4.55,1.026,.015,1.049,0x63584b);
    for(const s of [-1,1])box(x+.512*s,.075,4.55,.075,.029,1.084,0x968476);
  }
  for(const x of [-3.25,37.29,48.16]){
    box(x,.538,4.41,.552,.907,.483,0x535751);
    box(x,1.049,4.41,.557,.141,.49,black);
    box(x,1.12,4.41,.595,.068,.54,0x6e736e);
    box(x,.721,4.671,.168,.192,.022,0x172b56);
    obstacle(x,4.41,.59,.543,1.16);
  }
  // The lamp, flag and bollards are outside the clear line of travel.
  post(16.05,1.537,9.08,.047,3.036,silver);
  local(16.05,9.08,pi/2,()=>{
    box(0,2.893,0,.864,.351,.06,black);
    for(const a of [0,pi])local(0,0,a,()=>m.face(0,2.893,.034,.834,.334,mat.art.busFlag));
  });
  obstacle(16.05,9.08,.123,.322,3.056);
  for(const x of [-9.24,35.73]){
    post(x,3.79,8.178,.077,7.5,0x858887);
    rod(x,7.49,8.178,x,7.574,9.37,.055,silver);
    box(x,7.572,9.57,.383,.122,.728,black);
    box(x,7.518,9.57,.348,.052,.674,cream);
    obstacle(x,8.178,.19,.19,7.58);
  }
  orient(aisle);
  for(const x of [-8.98,-5.22]){
    post(x,.42,105.12,.139,.772,black);
    post(x,.593,105.12,.143,.157,yellow);
    obstacle(x,105.12,.29,.29,.808);
  }
  waitingBay(T,m,mat);
  m.finish('Mulberry Court · yellow shelters and Oxford Street tree beds',164);
}
