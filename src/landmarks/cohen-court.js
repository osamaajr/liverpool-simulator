import {bicycle} from './bicycle.js';
import {line} from './exterior.js';
import {rng} from '../geom.js';

// Cycle stands by the two projecting wings, with the covered store on the
// strip of grass between the library and Electrical Engineering.
export function cohenCourt(T,model,materials,ring){
  const {local,orient,box,post,rod,solid,contact,obstacle}=model;
  const {shrub,panes}=materials;
  const rand=rng(121),pi=Math.PI,steel=0x616f78,black=0x21282c,silver=0xbcc2bf;
  const cycle=bicycle(T,model);
  const hoop=new T.TorusGeometry(.363,.028,5,14,pi).rotateY(pi/2);
  const frames=[0x243344,0x918571,0x346e85,0x742e25,0x303838,0xb5ac98];
  function stands(n){
    for(let i=0;i<n;i++){
      const x=i-(n-1)/2;
      for(const s of [-1,1])post(x,.296,s*.363,.028,.59,steel);
      solid(hoop,x,.587,0,1,1,1,steel);
      if(i===n-2)continue;
      local(x+.166,rand()*.22-.11,(i%2?1:-1)*pi/2+.1*rand()-.05,()=>{
        cycle(frames[i%frames.length]);
      });
    }
    contact(0,.048,-.92,n+.21,1.84);
    obstacle(.06,0,n-.11,1.61,1.052);
  }
  for(const i of [0,4]){
    const end=line(ring[i+1],ring[i]);
    orient(end);
    local(end.len/2,1.41,0,()=>stands(i?4:6));
  }
  orient(line(ring[1],ring[0]));
  local(9.17,.806,0,()=>{
    box(0,.555,0,.847,1.098,.532,0x343c40);
    box(0,1.153,0,.902,.117,.614,black);
    for(const s of [-1,1]){
      box(s*.21,.952,.267,.331,.117,.025,0x101315);
      box(s*.21,.735,.269,.138,.123,.019,s<0?0x418256:0x478fb2);
      for(let j=0;j<3;j++)box(s*.21,.605-j*.036,.27,.152,.015,.014,silver);
    }
    obstacle(0,0,.846,.563,1.22);
  });
  orient(line(ring[0],ring[11]));
  const grass=materials.canvas(256,256);
  grass.fillStyle='#799143';grass.fillRect(0,0,256,256);
  for(let i=0;i<16000;i++){
    grass.fillStyle=i%2?'#30411960':'#b4ce764d';grass.fillRect(rand()*256,rand()*256,2,3);
  }
  const turf=new T.MeshLambertMaterial({map:materials.texture(grass),vertexColors:true});
  turf.userData.tileSize=[4,4];
  // Use world scale UVs across the upper face of the narrow lawn.
  solid(new T.PlaneGeometry(34.32,4.53).rotateX(-pi/2),17.45,.024,2.502,1,1,1,0xffffff,turf,[0,0,8,1]);
  box(17.45,.025,4.78,34.33,.046,.132,0xb1aca0);
  for(let i=0;i<43;i++)box(.66+.796*i,.016,5.63,.787,.033,1.56,i%3?0xc5bfb3:0xbcb7ab);
  for(const x of [2.74,7.64,12.54,17.44,29.41,33.04]){
    post(x,.427,4.294,.094,.817,0x424b51);
    post(x,.857,4.294,.087,.105,0xfff8dc);
    post(x,.941,4.294,.122,.068,steel);
    obstacle(x,4.294,.182,.182,.98);
  }
  local(23.39,3.23,0,()=>{
    const blue=0x556b81;
    box(0,.039,0,8.38,.043,3.16,0xaaa79d);
    const canopy=new T.CylinderGeometry(2.94,2.94,8.16,16,1,true,-.5,1)
      .rotateX(-pi/2).rotateY(-pi/2);
    solid(canopy,0,-.16,0,1,1,1,0x98b7d0,panes);
    for(let x=-4;x<=4;x+=2){
      for(let i=-4;i<4;i++){
        const a=i/8,b=(i+1)/8;
        rod(x,2.94*Math.cos(a)-.16,2.94*Math.sin(a),
          x,2.94*Math.cos(b)-.16,2.94*Math.sin(b),.038,blue);
      }
      for(const s of [-1,1])box(x,1.232,1.393*s,.075,2.428,.073,blue);
    }
    for(const s of [-1,1]){
      box(0,2.41,1.4*s,8.14,.102,.091,blue);
      for(const y of [.166,1.226,2.384])box(4*s,y,0,.085,.076,2.78,blue);
      box(4*s,1.241,0,.017,2.226,2.77,0x95b3cb,panes);
    }
    box(0,1.24,-1.396,8.02,2.32,.024,0x91b1c2,panes);
    stands(8);
    obstacle(0,0,8.032,2.82,2.59);
  });
  model.finish('Harold Cohen Library · cycle parking',107);

  // Keep the middle passage clear from the Ashton arch to the library doors.
  const front=line(ring[3],ring[2]);
  orient(front);
  const leaf=new T.IcosahedronGeometry(1,1);
  for(const s of [-1,1])local(front.len/2+s*8.37,10.77,0,()=>{
    box(0,.208,0,3.59,.399,1.44,0x564c43);
    box(0,.396,0,3.68,.093,1.52,0x7b7467);
    box(0,.443,0,3.49,.039,1.31,0x473424);
    for(let i=0;i<68;i++){
      const x=(rand()-.5)*3.2,z=(rand()-.5)*.978;
      solid(leaf,x,.554+rand()*.102,z,.31,.22+rand()*.21,.262,0x99b37b,shrub);
    }
    contact(0,.032,-.964,3.92,2.127);
    obstacle(0,0,3.65,1.478,.927);
    post(0,1.703,0,.088,3.388,0x634e3d);
    obstacle(0,0,.194,.194,4.53);
    for(let i=0;i<9;i++){
      const x=Math.sin(i*2.4)*.528,z=Math.cos(i*2.4)*.566,y=3.27+i*.222;
      rod(0,y-1.47,0,x,y,z,.037,0x604b3b);
      solid(leaf,x,y,z,.62+rand()*.186,.985,.694,i%2?0xb4c887:0x9eb778,shrub);
    }
    for(const a of [-.818,.818]){
      for(const z of [-1.1,-.794])box(a,.246,z,.068,.464,.062,0x335747);
      rod(a,.297,-.813,a,.916,-.747,.029,black);
    }
    for(let j=0;j<5;j++)box(0,.488,-.806-.093*j,2.17,.061,.081,0x98704a);
    for(let j=0;j<3;j++)box(0,.642+j*.116,-.785,2.17,.094,.063,0x96663f);
    obstacle(0,-1.007,2.176,.458,.947);
  });
  model.finish('Harold Cohen Library · trees and seating',147);
}
