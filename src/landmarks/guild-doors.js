import {exterior} from './exterior.js';
import {clearGlass} from './glazing.js';
import {entrance,reception,retail,shopDepth,walkRise} from './mount-pleasant.js';
import {place} from './university-place.js';

// Each pair has its own sensor and hold timer. The distance bound gives a
// runner (or a scooter) a clear opening even on a long frame or map jump.
export function doorProgress(state,x,z,width,dt){
  const near=Math.abs(x)<width/2+.66 && Math.abs(z)<3.35;
  state.hold=near?.85:Math.max(0,state.hold-dt);
  const clearance=near?Math.min(1,(3.35-Math.abs(z))/1.7):0;
  state.t=Math.max(clearance,Math.min(1,Math.max(0,state.t+dt*(state.hold>0?2.15:-1.3))));
  return state.t*state.t*(3-2*state.t);
}

export function guildDoors(T,buildings,model,materials){
  const sensors=[],panes=clearGlass(T,.16);
  function pair(frame,x,z,y,width,height,wood=false){
    const [u,v]=frame.xy(x,z),c=Math.cos(frame.angle),s=Math.sin(frame.angle);
    const group=new T.Group();
    group.name=wood?'Mountford Hall · swing doors':'Guild · automatic glass doors';
    group.position.set(u,y,v);group.rotation.y=frame.angle;
    model.root.add(group);
    const leaves=[];
    for(const sign of [-1,1]){
      const leaf=exterior(T,buildings,{...materials,panes});
      const {box,glass,rod,root}=leaf,w=width/2,mid=-sign*w/2;
      const metal=0xcdcfca,edge=wood?0x363332:metal;
      if(wood){
        // Cut out the vision panel so it works from either side.
        const stile=(w-.012-.24)/2;
        box(mid,.59,0,w-.012,1.14,.064,0x975f38,materials.timber);
        box(mid,(height+1.92)/2,0,w-.012,height-1.96,.064,0x975f38,materials.timber);
        glass(mid,1.55,0,.24,.78);
        for(const side of [-1,1]){
          box(mid+side*(.12+stile/2),1.55,0,stile,.78,.064,0x975f38,materials.timber);
          box(mid+side*.12,1.55,0,.028,.78,.076,edge);
          box(mid,1.55+side*.39,0,.267,.026,.076,edge);
          box(mid,1.01,side*.075,w-.1,.058,.078,metal);
        }
      }else{
        glass(mid,height/2,0,w-.045,height-.12,0xd6f3fa);
        for(const h of [.071,height-.057])box(mid,h,0,w-.006,.106,.065,metal);
        for(const a of [.024,w-.024])box(-sign*a,height/2,0,.042,height-.024,.066,metal);
        for(let i=1;i<8;i++)box(-sign*w*i/8,1.12,0,.042,.031,.012,0xf5f6eb);
        for(const side of [-1,1]){
          const a=-sign*(w-.121);
          rod(a,.85,.072*side,a,1.28,.072*side,.018,edge);
          for(const h of [.86,1.27])box(a,h,.037*side,.032,.036,.082,edge);
        }
      }
      leaf.finish('Guild door leaf');
      root.position.x=sign*w;
      root.traverse(o=>{o.userData.mobile=true});
      group.add(root);leaves.push(root);
    }
    sensors.push({u,v,y,c,s,width,leaves,t:0,hold:0});
  }
  pair(reception,8.7,entrance.outer,-shopDepth,2.147,2.19);
  pair(reception,9.2,entrance.inner,-shopDepth,2.147,2.19);
  pair(place,-3.84,-1.96,walkRise,2.164,2.4);
  pair(reception,retail.front,.04,-shopDepth,1.55,2.32);
  buildings.updateGuildDoors=(p,dt,flying)=>{
    for(const door of sensors){
      const {u,v,y,c,s,width,leaves}=door,dx=p.x-u,dz=p.z-v;
      const x=dx*c-dz*s,z=dx*s+dz*c;
      const old=door.t;
      const open=doorProgress(door,x,flying||Math.abs(p.y-y)>1.9?Infinity:z,width,dt);
      if(old===door.t)continue;
      for(const [i,leaf] of leaves.entries()){
        leaf.rotation.y=(i?1:-1)*open*Math.PI/2;
        // Campus geometry is normally frozen after loading.
        leaf.updateMatrix();
      }
    }
  };
  return pair;
}
