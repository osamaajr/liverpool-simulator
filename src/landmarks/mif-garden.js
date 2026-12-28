import {landing,mifRise} from './chatham-plan.js';
import {surface} from '../garden.js';
import {rng} from '../geom.js';

const iron=0x42494b,white=0xeceee6;
export const seats=[13.84,21.79,30.51],loungers=[[6.24,16.53],[10.62,24.75]];

function titlePanel(m,[u,v,w,h]){
  m.face(0,1.68,.071,1.01,.994,[u,v+h*.53,w,h*.47]);
}

export function pathFurniture(T,m,art,decals){
  const {local,box,contact,sit,post,obstacle,face,rod}=m;
  for(const d of seats){
    const x=4.15;
    box(x,.055,d,3.36,.047,1.68,0xc6bdae);
    box(x,.115,d,2.49,.14,.456,0x696a68);
    box(x,.304,d,2.75,.374,.622,0xd2d2c9);
    contact(x,.082,d-.45,2.85,1.2);
    obstacle(x,d,2.75,.61,.49);
    sit(x,.49,d,2.68);
  }
  for(const d of [9.76,17.47,25.42,34]){
    box(-3.89,.05,d,1.84,.034,1.73,0xc7bfad);
    post(-3.89,1.591,d,.091,3.09,0xbbbcb6);
    post(-3.89,3.706,d,.089,1.14,white);
    post(-3.89,4.29,d,.096,.05,0xa7a9a2);
    obstacle(-3.89,d,.18,.18,4.3);
  }
  local(3.84,38.73,-1.13,()=>{
    box(0,1.118,0,1.028,2.19,.113,white);
    box(0,.089,0,1.05,.126,.17,iron);
    face(0,1.153,.063,1.026,2.12,art.direction);
    local(0,0,Math.PI,()=>titlePanel(m,art.direction));
    obstacle(0,0,1.052,.18,2.2);
  });
  // Solar loungers beside the main walk, with a photovoltaic hood and
  // an orange steel spine behind the slatted seat.
  const tilt=-.421;
  const hood=new T.BoxGeometry(1.35,.065,1.07).rotateX(tilt);
  const cells=new T.PlaneGeometry(1.291,1.006).rotateX(tilt-Math.PI/2);
  for(const [x,d] of loungers)local(x,d,.37,()=>{
    const orange=0xbf5323;
    box(0,.045,.2,2.48,.047,2.91,0xbeb7a7);
    box(0,.255,.31,1.21,.354,1.18,orange);
    for(const s of [-1,1])rod(s*.53,.145,-.4,s*.53,1.68,-.626,.063,orange);
    for(let k=0;k<13;k++)box(0,.456,k*.093-.19,1.36,.085,.086,k%2?0xb98050:0xa16a3c);
    for(let k=0;k<9;k++)box(0,.54+k*.095,-.21-.033*k,1.36,.09,.082,k%2?0x986537:0xa6764c);
    box(0,1.072,-.49,1.25,1.16,.146,orange);
    box(.493,.922,-.247,.123,.09,.032,iron);
    for(const s of [-1,1]){
      rod(s*.65,1.56,-.72,s*.65,1.97,.19,.041,white);
      rod(s*.68,.105,.82,s*.68,.445,.82,.05,orange);
    }
    m.solid(hood,0,1.771,-.272,1,1,1,0xdee0db);
    m.solid(cells,0,1.805,-.287,1,1,1,0xffffff,decals,art.solar);
    obstacle(0,-.423,1.341,.64,1.93);
    obstacle(0,.443,1.36,1.071,.499);
    sit(0,.5,.094,1.36);
    contact(0,.076,-.651,1.48,1.79);
  });
}

// Each patch is planar. The three aprons meet the level door landing
// on exactly the same break lines used by the player's floor query.
function approach(T,m){
  const paving=surface(false,'concrete');
  paving.vertexColors=true;paving.userData.uv=true;
  function patch(points,slope=false){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(([x,z])=>[x,.03+(slope?mifRise(x,z):0),z]),3));
    g.setAttribute('uv',new T.Float32BufferAttribute(points.flat(),2));
    g.setIndex([0,2,1,0,3,2]);g.computeVertexNormals();
    m.solid(g,0,0,0,1,1,1,0xf5f4ed,paving);
  }
  patch([[-11,0],[-3.5,0],[-3.5,2.2],[-11,8.4]],true);
  patch([[-3.5,0],[3.5,0],[3.5,2.2],[-3.5,2.2]],true);
  patch([[3.5,0],[8,0],[8,8.4],[3.5,2.2]],true);
  patch([[-3.5,2.2],[3.5,2.2],[8,8.4],[-11,8.4]],true);
  patch([[-22,-23],[-11,-23],[-11,9.6],[-22,9.6]]);
  patch([[8,7],[26,7],[26,9.6],[8,9.6]]);
  patch([[23,-47.5],[26,-47.5],[26,7],[23,7]]);
  patch([[-22,-56],[-18,-56],[-18,-23],[-22,-23]]);
  patch([[-11,8.4],[8,8.4],[8,9.6],[-11,9.6]]);
  m.box(0,landing+.001,1.564,3.59,.015,.09,0x8e8a81);
}

// Young trees and upright grasses sit in the small beds beside the main
// approach. Leave the views across both lawns between these planting groups.
function saplings(T,m,campus,leaf,foliage){
  const r=rng(1229),crown=new T.IcosahedronGeometry(1,1);
  for(const [x,d,h] of [[-7,20.91,5.87],[-6.52,29.08,6.17],[6.16,26.31,5.27],[5.7,35.77,4.89]]){
    for(const side of [-1,1]){
      const u=x+side*.47;
      m.post(u,.579,d,.048,1.11,0xae8657);
      m.rod(u,.96,d,x,.94,d,.019,0x565045);
    }
    m.rod(x,.061,d,x+.07,h*.78,d-.09,.068,0xb1a794);
    m.obstacle(x,d,1.02,.105,1.113);
    m.obstacle(x,d,.127,.136,h*.79);
    for(let i=0;i<14;i++){
      const t=i/14,a=i*2.4+h,span=(.86+.33*r())*(1-t*.7);
      const u=x+span*Math.cos(a),v=d+span*Math.sin(a),y=h*(.56+t*.41);
      m.rod(x+.05,Math.min(y-.93,h*.77),d-.04,u,y,v,.024,0x9e917f);
      m.solid(crown,u,y,v,.35+r()*.29,.55+.32*r(),.38+.22*r(),i%3?0xedf7be:0xffe890,campus.shrub);
    }
    for(const sign of [-1,1]){
      const u=x+sign*.94,v=d-.21;
      for(let j=0;j<37;j++)m.local(u,v,j*2.4,()=>{
        const span=.037+.53*r();
        m.solid(leaf,0,.06,0,.053,.68+r()*.48-span*.72,span,j%3?0xb1ac63:0x839646,foliage);
      });
    }
  }
}

export function factoryGarden(T,m,campus,art,decals){
  approach(T,m);pathFurniture(T,m,art,decals);
  const {solid,box,obstacle,contact,post}=m;
  const plant=new T.IcosahedronGeometry(1),r=rng(8073);
  const leaf=new T.BufferGeometry();
  leaf.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,0,.62,.31,0,1,1],3));
  leaf.setIndex([0,1,2,1,3,2,2,3,0]);leaf.computeVertexNormals();
  const foliage=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
  for(const [x,z,w,d] of [[-6.4,21.17,4.82,3.55],[-6.24,29.1,5.19,2.14],
    [5.25,26.15,3.84,2.16],[4.47,19.38,2.83,1.36],[4.92,35.73,3.41,1.67]]){
    box(x,.049,z,w,.027,d,0x593e29);
    for(let i=0;i<w*d*5.7;i++){
      const u=x+(r()-.5)*(w-.55),v=z+(r()-.5)*(d-.49),h=.163+r()*.267;
      solid(plant,u,h*.63,v,.181+r()*.19,h*.68,.222+r()*.115,[0x89a545,0x6e8b45,0xb5c882,0x879753][i%4],campus.shrub);
      if(i%3===1)for(let k=0;k<4;k++){
        const a=u+r()*.34-.17,b=v+r()*.31-.157;
        m.rod(a,.063,b,a,h*1.28,b,.006,0x678044);
        solid(plant,a,h*1.28,b,.048,.069,.053,[0xf4bd33,0xe5e6bb,0xb896c8][Math.floor(r()*3)]);
      }
    }
    for(let j=0;j<w*d;j++){
      const a=x+(r()-.5)*(w-.45),b=z+(r()-.5)*(d-.42);
      for(let k=0;k<12;k++)m.local(a,b,2.4*k,()=>{
        solid(leaf,0,.06,0,.057,.24+r()*.33,.09+r()*.14,k%3?0x9ba840:0x657e32,foliage);
      });
    }
  }
  saplings(T,m,campus,leaf,foliage);
  const rock=new T.IcosahedronGeometry(1,1);
  for(const [x,d] of loungers){
    // Buff stone margins with a few exposed cobbles around the solar pads.
    box(x,.04,d,3.42,.012,4.03,0xd3c5aa);
    for(const s of [-1,1])for(let j=0;j<4;j++)
      solid(rock,x+s*1.55,.051,d-1.61+j*.35,.155,.096+r()*.109,.19,j%2?0xa39783:0xc2b8a4);
    const u=x+1.92;
    box(u,.417,d,.668,.789,4.02,0x567c39,campus.shrub);
    for(let i=0;i<17;i++)solid(plant,u,.735,d+1.89-i*.235,.45,.247+r()*.164,.34,0x739245,campus.shrub);
    obstacle(u,d,.727,4.13,.92);
    contact(u,.044,d-2.09,.91,4.54);
  }
  // Paired sign on the approach from the CTL East Garden.
  m.local(-19.53,-8.4,-.84,()=>{
    box(0,1.11,0,1.023,2.16,.13,white);box(0,.075,0,1.054,.12,.16,iron);
    titlePanel(m,art.direction);
    obstacle(0,0,1.04,.15,2.21);
  });
  for(const x of [-18.5,-15.6,-12.65]){
    box(x,.225,-12.51,.73,.386,.73,0xbdb9ad);
    obstacle(x,-12.51,.73,.73,.416);
  }
  for(const d of [13.61,28.57]){
    post(13.41,.352,d,.087,.686,iron);post(13.41,.605,d,.098,.087,white);
    obstacle(13.41,d,.18,.18,.711);
  }
  m.finish('Materials Innovation Factory · forecourt and solar seating',136);
}
