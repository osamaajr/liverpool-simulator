import {siteVehicle} from './site-vehicles.js';
import {rng} from '../geom.js';
import {exterior,line} from './exterior.js';
import {surfaces} from './surfaces.js';
import {doverSurfaces} from './dover-surfaces.js';

import {annexExtent} from './dover-link-plan.js';

function compactedStone(T,materials){
  const g=materials.canvas(512,512),r=rng(681);
  g.fillStyle='#b49e83';
  g.fillRect(0,0,512,512);
  for(let j=0;j<560;j++){
    const x=r()*512,y=r()*512,d=r()*32+5;
    g.fillStyle=j%2?'#90795736':'#e6d2af36';
    g.beginPath();g.ellipse(x,y,d,d*.59,r()*3,0,Math.PI*2);g.fill();
  }
  g.lineWidth=7;
  for(let j=0;j<6;j++){
    const x=r()*512,y=r()*512,a=r()*6;
    g.strokeStyle='#64584a25';
    for(const rad of [154,207]){
      g.beginPath();g.arc(x,y,rad,a,a+1.54);g.stroke();
    }
  }
  const pixels=g.getImageData(0,0,512,512);
  for(let i=0;i<pixels.data.length;i+=4){
    const n=(r()-.5)*47;
    for(let j=0;j<3;j++)pixels.data[i+j]+=n;
  }
  g.putImageData(pixels,0,0);
  const gravel=new T.MeshLambertMaterial({map:materials.texture(g),vertexColors:true});
  gravel.userData.uv=true;
  gravel.map.userData.paving=true;
  gravel.map.userData.footing='gravel';
  gravel.userData.metres=17.7;
  return gravel;
}

export function doverAnnex(T,buildings){
  const mat=surfaces(T),m=exterior(T,buildings,mat);
  const {box,rod,obstacle,profile}=m;
  const height=(x,z)=>buildings.heightAt(x,z);
  const {fill,strip,tar}=doverSurfaces(T,m,mat,height,true);
  const dark=0x222c36,metal=0x858b8c,concrete=0xafa896;
  fill(annexExtent,compactedStone(T,mat),.05);
  // Short loading apron and a strip of the old slab under the stored blocks.
  fill([annexExtent[0],annexExtent[1],[-168.72,-91.74],[-175.35,-91.89]],tar,.054,0xe4dfd7);
  strip([-161.62,-94.72],[-157.32,-94.32],3.31,tar,.056,0xffecdb);
  const place=(x,z,angle)=>{
    const y=height(x,z);
    m.matrix.makeRotationY(angle).setPosition(x,y,z);
    return y;
  };
  // Ballast and braces sit on the inside, leaving the road unobstructed.
  // Orient from right to left so that +z always faces the public side.
  function run(i,gate=false){
    const f=line(annexExtent[(i+1)%annexExtent.length],annexExtent[i]);
    const count=gate?6:Math.ceil(f.len/1.54),w=f.len/count;
    for(let j=0;j<count;j++){
      const u=(j+.5)*w,y=place(...f.xy(u,0),f.angle);
      const moving=gate&&j>=2;
      if(moving){
        // Fold the two hinged leaves back into the loading apron.
        const side=j<4?1:-1;
        place(...f.xy(j<4?2*w:f.len,-(j<4?j-1.5:5.5-j)*w),f.angle+side*Math.PI/2);
      }
      const shade=moving?0x394653:[0x233550,0x21334c,0x263851][j%3];
      box(0,1.21,0,w+.023,2.37,.102,shade);
      for(const h of [.142,2.389])box(0,h,0,w+.043,.121,.168,moving?metal:dark);
      for(const h of [.41,1.32,2.26])box(0,h,-.107,w+.048,.092,.093,metal);
      box(-w/2,1.226,0,.091,2.452,.191,dark);
      box(w/2,1.226,0,.051,2.452,.163,dark);
      if(moving){
        const s=j<4?1:-1;
        rod(-w/2,1.31-.888*s,-.176,w/2,1.31+.888*s,-.176,.044,metal);
        box(0,.706,.069,w-.12,.093,.053,0xd4d0c3);
        if(j===3||j===4){
          box((w/2-.048)*s,1.246,.114,.093,2.389,.083,metal);
          box((w/2-.119)*s,1.053,.163,.247,.109,.065,dark);
        }
      }else{
        box(0,.308,-.55,Math.min(w-.13,1.28),.531,.846,concrete);
        box(0,.602,-.55,.588,.102,.5,0xbdb5a8);
        rod(0,1.93,-.157,0,.555,-.837,.043,metal);
      }
      obstacle(0,0,w+.02,.226,y+2.445,y-.14);
      if(gate&&j===1){
        box(0,1.423,.086,.704,.854,.061,0xf6f2e9);
        profile([[-.278,1.302],[.278,1.302],[0,1.789]],.12,.012,dark);
        profile([[-.221,1.336],[.221,1.336],[0,1.721]],.135,.012,0xfec636);
        box(0,1.542,.156,.048,.147,.02,dark);
        box(0,1.41,.156,.048,.043,.02,dark);
        for(const h of [1.127,1.183,1.239])box(0,h,.128,h===1.127?.342:.538,.025,.034,dark);
      }
    }
  }
  // The retained walls enclose the other sides of the plot.
  for(const i of [0,1,2,3,13,14,15,16])run(i,i===0);
  // Small stacks in the north-east corner and a compact pile of broken
  // masonry just inside the western rail. Keep the rest open as surveyed.
  for(const [x,z,n] of [[-161.88,-95.13,2],[-160.11,-95.15,3],[-158.37,-95.11,2],[-159.2,-93.73,1],
    [-158.5,-88.72,3],[-156.84,-88.6,2],[-158.73,-87.43,1],[-156.97,-87.34,2]]){
    place(x,z,-.082);
    for(const dx of [-.53,0,.53])box(dx,.122,0,.116,.144,1.018,0x816544);
    for(let j=0;j<n;j++){
      box(0,.362+j*.354,0,1.45,.334,1.037,j%2?0xbab6ae:0xd1cbbd);
      for(const dx of [-.487,.487])box(dx,.363+j*.354,0,.031,.342,1.058,metal);
    }
  }
  const rand=rng(162),stone=new T.DodecahedronGeometry(.5,0);
  for(let i=0;i<59;i++){
    const a=rand()*6.28,r=rand(),s=.209+rand()*.354;
    const h=s*.81+(1-r)*.516;
    place(-170.88+Math.cos(a)*r*1.64,-84.51+Math.sin(a)*r*3.34,a);
    m.solid(stone,0,.043+h*.32,0,s*1.59,h,s,[0x958479,0xb59b85,0xb5aca2,0x875d49][i%4]);
  }
  for(const [name,x,z,a] of [['roller',-172.38,-90.15,1.77],['loader',-155.1,-56.2,1.81],
    ['dumper',-160.4,-34.8,.29]]){
    place(x,z,a);m.matrix.elements[13]+=.054;
    siteVehicle(T,m,name);
  }
  m.finish('Dover Street · cleared teaching annex and works hoarding',189);
  return m.root;
}
