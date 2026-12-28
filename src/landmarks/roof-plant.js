// Roof furniture is in metres above the finished deck. Batch the same
// way as the elevations, so e.g. 40 vent covers don't add 40 draw calls.
import {exterior} from './exterior.js';

export function roofPlant(T,buildings){
  const paint=new T.MeshLambertMaterial({vertexColors:true});
  const m=exterior(T,buildings,{paint}), {local,solid,box,post,piece}=m;
  const steel=0xb3b6b4, zinc=0x90999d, porcelain=0xd1d0c7, curb=0x636a6e, rubber=0x363e42;
  let base=0;
  function site(x,z,h,angle,draw){
    base=h;
    local(x,z,-angle*Math.PI/180,draw);
  }
  // All dims are full spans and the y argument is the bearing level.
  function block(x,z,w,d,y,h,color){
    box(x,base+y+h/2,z,w,h,d,color);
  }
  function trim(x,z,w,d,h=.23,c=steel){
    for(const s of [-1,1]){
      block(x+s*(w-.15)/2,z,.15,d,0,h,c);
      block(x,z+s*(d-.15)/2,w-.3,.15,0,h,c);
    }
  }
  function fan(x,z,y,r){
    post(x,base+y+.045,z,r,.115,curb);
    post(x,base+y+.11,z,r*.88,.05,0x252e35);
    for(let i=-3;i<=3;i++)
      block(x,z+i*r*.209,r*2*Math.sqrt(.73-(i*.209)**2),.03,y+.134,.021,0x636b6a);
    post(x,base+y+.154,z,r*.205,.061,zinc);
  }
  function plant(x,z,n=2,turn=false,scale=1){
    local(x,z,turn?Math.PI/2:0,()=>{
      const w=(n*1.66+.27)*scale, d=2.03*scale,h=1.23*scale;
      block(0,0,w+.34,d+.32,0,.17,rubber);
      block(0,0,w,d,.17,h,steel);
      for(const s of [-1,1]){
        block(0,d*s*.5,w-.26,.05,.17+.16*h,.65*h,curb);
        for(let i=1;i<5;i++)block(0,(d*.5+.036)*s,w-.19,.074,.17+(.15+.13*i)*h,.052,steel);
      }
      block(0,0,w+.083,d+.085,h+.17,.09,porcelain);
      for(let j=0;j<n;j++)fan((j-(n-1)/2)*scale*1.66,0,h+.26,.713*scale);
    });
  }
  function vent(x,z,w=1.23,d=w,h=.62){
    block(x,z,w+.27,d+.27,0,.14,curb);
    block(x,z,w,d,.13,h*.67,steel);
    block(x,z,w+.03,d+.03,.13+h*.67,h*.28,rubber);
    block(x,z,w+.23,d+.23,.13+h*.95,.123,porcelain);
  }
  // Galvanised ducts, with sleepers, slip joints and a terminal riser.
  function duct(x,z,X,Z,w=.83,y=.29){
    const length=Math.hypot(X-x,Z-z);
    local((x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x),()=>{
      block(0,0,length+w,w,y,w*.74,steel);
      const n=Math.ceil(length/2.72);
      for(let i=0;i<=n;i++){
        const u=(i/n-.5)*length;
        block(u,0,.083,w+.063,y-.03,w*.74+.06,zinc);
        block(u,0,.25,w+.21,0,y,curb);
      }
      block(length/2,0,w,w,0,y+w*.74+.055,steel);
    });
  }
  function light(x,z,width,depth,h=.41){
    local(x,z,width<depth?Math.PI/2:0,()=>{
      const w=Math.max(width,depth), d=Math.min(width,depth);
      block(0,0,w+.24,d+.24,0,.14,rubber);
      block(0,0,w,d,.12,h,porcelain);
      block(0,0,w-.17,d-.17,.12+h,.05,0x68808b);
      const panes=Math.ceil(w/1.54);
      for(let i=0;i<panes;i++){
        const u=(i+.5)*w/panes-w/2;
        block(u,0,w/panes-.098,d-.2,h+.17,.03,[0x8babb9,0x94adbc,0x96b4be][i%3]);
      }
      block(0,0,w,.084,h+.2,.056,porcelain);
    });
  }
  function solar(x,z,width,depth){
    const rows=Math.max(1,Math.round(depth/1.92)),cols=Math.round(width/1.04);
    for(let j=0;j<rows;j++){
      const v=(j+.5-rows/2)*depth/rows, d=depth/rows-.12;
      for(const sign of [-1,1])block(x,v+z+sign*d*.31,width-.16,.11,0,.215,curb);
      block(x,v+z,width,d,.21,.071,zinc);
      for(let i=0;i<cols;i++)block(x+(i+.5-cols/2)*width/cols,z+v,width/cols-.034,d-.05,.28,.027,
        [0x293c53,0x2f4256,0x2b3b50,0x29394d][(i*3+j)%4]);
    }
  }
  function gable(x,z,w,d,rise,slate){
    local(x,z,0,()=>{
      const pitch=Math.atan2(rise,w/2),len=Math.hypot(w/2,rise);
      m.profile([[-w/2,base+.1],[0,base+rise+.1],[w/2,base+.1]],-d/2,d,curb);
      for(const s of [-1,1])piece(s*w/4,base+.132+rise/2,0,len+.065,.105,d+.1,slate,-s*pitch);
      block(0,0,.24,d+.24,rise+.14,.135,zinc);
      for(const s of [-1,1])block(s*w/2,0,.16,d+.24,.03,.176,curb);
    });
  }
  function headhouse(x,z,w,d,h=1.92){
    block(x,z,w+.61,d+.61,0,.16,curb);
    block(x,z,w,d,.13,h,0x92918b);
    block(x,z,w+.19,d+.19,h+.11,.12,porcelain);
    for(const s of [-1,1]){
      const v=z+s*(d+.02)/2;
      block(x,v,w*.76,.052,h*.23,h*.61,rubber);
      for(let i=0;i<6;i++)block(x,v+.042*s,w*.795,.109,h*(.25+i*.107),.08,zinc);
    }
  }
  function lantern(x,z,r){
    const dome=new T.SphereGeometry(1,32,10,0,Math.PI*2,0,Math.PI/2);
    post(x,base+.22,z,r+.45,.45,curb);
    post(x,base+.68,z,r+.12,.61,steel);
    post(x,base+1,z,r+.24,.13,porcelain);
    solid(dome,x,base+1.04,z,r,r*.52,r,0x85979c);
    post(x,base+r*.52+1.06,z,.28,.16,steel);
  }
  return {site,block,trim,fan,plant,vent,duct,light,solar,gable,lantern,headhouse,finish:m.finish,root:m.root};
}
