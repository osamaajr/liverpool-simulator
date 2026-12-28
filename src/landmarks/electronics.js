import {rng} from '../geom.js';
import {campusArt} from './campus-art.js';
import {frontage,width,bridge,soffit,electronicsRoofs,entryU,storeU,rampDepth,rampHeight} from './electronics-plan.js';
import {labRoofs} from './electronics-roofs.js';
import {serviceYard,notices} from './electronics-yard.js';

// Use the same ceramic, blind and reflection maps on either side of the link.
export function electronics(T,m,materials){
  const {local,box,solid,face,orient,rod,overhang,contact,finish,obstacle}=m;
  const {ceramic,art,decals}=materials;
  const red=0x833b35,oxide=0x682d28,cream=0xf7f4ee,steel=0xa19f97,iron=0x33363a;
  const sheet=new T.PlaneGeometry(),frame=new T.BoxGeometry(),random=rng(236);
  const tilt=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.195);
  const pi=Math.PI;
  orient(frontage);
  for(const [x,z,X,Z,h] of electronicsRoofs){
    box((x+X)/2,h/2-.06,(z+Z)/2,X-x,h+.12,Z-z,cream,ceramic);
  }

  // Each full bay has narrow end lights and four wider casements.
  // Part way through the third bay the lab gives way to two floors.
  function ribbon(a,b,count,y,h,options={}){
    const {tall=false,open=false,lime=false,thin=false}=options;
    const w=b-a,mid=(a+b)/2,r=thin?.08:.136;
    box(mid,y,.032,w,h,.094,oxide);
    box(mid,y+h/2,.086,w+.024,.076,.181,0x493732);
    box(mid,y-h/2,.09,w+.032,.061,.23,0x684a41);
    const f=count===6?.74:1,step=w/(count-2+2*f);
    let x=a;
    for(let i=0;i<count;i++){
      const k=step*((i===0||i===count-1)?f:1),u=x+k/2;
      const tex=art.lights[tall?0:Math.floor(random()*4)];
      const bright=lime&&i<2;
      const col=bright?0xc6d85a:tall?0xb6c5c6:0xffffff;
      face(u,y,.092,k-r,h-.096,tex,col);
      box(x+r*.5,y,.117,r,h,.134,red);
      if(i===count-1)box(b-r*.5,y,.117,r,h,.134,red);
      if(bright)box(u,y,.108,k-r-.032,h-.14,.017,0xacc541);
      if(tall){
        box(u,.392,.099,k,.775,.113,red);
        for(const [Y,H] of [[.816,.118],[2.38,.143],[2.6,.065],[4.94,.092]])
          box(u,Y,.152,k,H,.114,red);
      }else if(h>1.48){
        box(u,y+h*.229,.142,k,.083,.101,red);
        if(open&&random()<.129){
          const v=h*.71;
          solid(frame,u,y-.248,.277,k-.095,v,.074,red,undefined,null,tilt);
          solid(sheet,u,y-.243,.321,k-.191,v-.105,1,0xc6d2d7,decals,
            [tex[0],tex[1],tex[2],tex[3]*.71],tilt);
        }
      }
      x+=k;
    }
  }
  const edges=[0,5.13,14.75,24.36,33.98,43.6,53.21,width];
  for(let j=0;j<7;j++){
    const a=edges[j]+(j?.49:0),b=edges[j+1]-(j===6?0:.49),count=j===0||j===6?4:6;
    for(const y of [8.35,11.93])ribbon(a,b,count,y,1.862,{open:true});
    const split=j===2?a+(b-a)*.677:j<2?b:a;
    if(split>a)ribbon(a,split,j===2?4:count,3.126,6.23,{tall:true});
    if(split<b){
      const n=j===2?2:count;
      ribbon(split,b,n,1.53,2.57);
      ribbon(split,b,n,5.44,1.51,{lime:j===3});
      box((split+b)/2,.179,.048,b-split,.31,.145,oxide);
    }
    if(j<6)box(edges[j+1],6.99,.008,.029,13.955,.029,0xb4aea2);
  }
  for(const side of [-1,1])local(side===1?width:0,0,side*pi/2,()=>{
    // Glazing wraps the corner, then a nearly blind tiled end wall.
    for(const [y,h] of [[1.53,2.57],[5.44,1.51],[8.35,1.862],[11.93,1.862]]){
      if(side<0&&y<6)continue;
      ribbon(side===1?0:-1.27,side===1?1.27:0,1,y,h);
      if(side>0)ribbon(10.22,11.75,1,y,h);
    }
    if(side===1){
      const campus=campusArt(T);
      box(3.34,13.37,.044,6.61,1.98,.082,0xe6e6de);
      solid(sheet,3.34,13.38,.094,6.16,1.61,1,0xffffff,campus.decals,campus.art.brand);
      box(7.29,9.17,.036,1.25,.57,.079,0x656565);
      for(let j=0;j<6;j++)box(7.29,8.954+j*.083,.093,1.27,.042,.09,steel);
      rod(9.22,4.32,.071,9.22,4.32,.75,.043,iron);
      box(9.22,4.29,.707,.211,.119,.346,iron);
    }
  });
  local(width,-11.75,pi,()=>{
    for(let i=0;i<7;i++)for(const y of [8.35,11.93])
      ribbon(edges[i]+.35,edges[i+1]-.35,i===0||i===6?4:6,y,1.86,{thin:true});
    for(const x of [5.13,24.36,43.6])box(x,9.51,.155,.129,9.95,.15,iron);
  });

  // Only a narrow elevated passage joins the buildings. The rest of
  // the old OSM bridge rectangle is open air above the paved walk.
  const [left,back,,front,top]=bridge;
  const cx=left/2,cz=(back+front)/2,span=-left,depth=front-back;
  box(cx,soffit+.28,cz,span,.56,depth,0xdfd3b8,ceramic);
  box(cx,soffit+.023,cz,span,.076,depth+.09,0x756d61);
  box(cx,top-.174,cz,span,.348,depth+.101,oxide);
  box(cx,top+.026,cz,span,.081,depth+.165,0x686564);
  for(const s of [-1,1])local(cx,s>0?front:back,s>0?0:pi,()=>{
    ribbon(-span/2,span/2,6,6.269,2.514,{thin:true});
    for(const y of [5.16,7.45])box(0,y,.151,span,.085,.086,red);
  });
  for(const x of [-5,-1.71])box(x,soffit-.043,cz,.831,.092,.296,0xffecc3);
  for(const x of [-6.08,-.45])box(x,soffit-.11,cz,.259,.266,depth,0x5c5551);

  // North hall, lower workshops and the two car park entrances.
  local(2.12,-46.48,-pi/2,()=>{
    for(let j=0;j<6;j++){
      const x=2.91+j*5.7;
      ribbon(x-2.39,x+2.39,4,7.84,2.89,{thin:true});
      if(j!==0)ribbon(x-2.39,x+2.39,4,3.97,1.06);
      box(x+2.734,5.26,.055,.231,10.51,.264,0xdcd9cd,ceramic);
    }
    box(2.99,1.44,.059,3.91,2.86,.15,iron);
    for(let j=0;j<23;j++)box(2.99,.124+j*.12,.171,3.81,.098,.077,0x969896);
  });
  local(width,-11.75,pi/2,()=>{
    box(17.36,.22,.06,34.7,.44,.139,0x645b51);
    for(let j=0;j<8;j++){
      const u=2.19+j*4.32;
      ribbon(u-1.85,u+1.85,3,3.07,1.44,{thin:true});
      box(u+2.02,2.32,.11,.14,4.62,.158,0x464944);
    }
    for(const u of [8.67,17.32,25.96]){
      box(u,2.08,.27,.17,4.16,.189,steel);
      box(u,.37,.268,.234,.74,.246,iron);
    }
  });

  function door(x,y,w,store){
    local(-x,0,0,()=>{
      box(0,y+1.256,.054,w+.75,2.51,.137,0x292c32);
      for(const s of [-1,1]){
        const u=w*s/4;
        box(u,y+1.085,.129,w/2-.024,2.162,.071,red);
        face(u,y+1.388,.17,w/2-.139,1.29,art.lights[1]);
        box(u,y+.19,.173,w/2-.105,.316,.018,steel);
        rod(s*.093,y+.94,.231,s*.093,y+1.441,.231,.022,0xc6bfb0);
        for(const v of [.94,1.44])rod(s*.093,y+v,.17,s*.093,y+v,.23,.018,iron);
      }
      face(0,y+2.316,.133,w,.259,art.lights[0]);
      box(w/2+.19,y+1.32,.184,.124,.216,.097,iron);
      box(w/2+.19,y+1.378,.24,.073,.026,.014,0xa9dd82);
      if(store){
        for(const s of [-1,1])box(s*1.526,1.41,.486,.239,2.82,1.057,cream,ceramic);
        box(0,2.927,.797,3.46,.233,1.692,steel);
        box(0,2.965,1.666,3.417,.49,.102,0x172c53);
        solid(sheet,0,2.962,1.724,3.09,.393,1,0xffffff,signs.material,signs.store);
        overhang(0,2.813,.193,3.03,.93);
        for(const s of [-1,1])obstacle(1.526*s,.486,.239,1.057,2.82);
      }
    });
  }
  const signs=notices(T,materials);
  // Signs are on a small shared sheet along with the street posters.
  local(0,-46.48,pi,()=>{
    for(const y of [4.63,8.28])ribbon(-15.9,-2.52,9,y,2.27,{thin:true});
    ribbon(-15.8,-7.09,6,1.94,1.35);
    for(let i=0;i<6;i++){
      const x=-25.15-i*5.95;
      ribbon(x-2.64,x+2.64,4,2.76,1.724,{thin:true});
      box(x-2.94,2.09,.112,.15,4.19,.192,0x484849);
      if(i%2)box(x,3.926,.26,.46,.179,.332,steel);
    }
    door(storeU,0,1.6,true);
    door(entryU,rampHeight,1.44,false);
    const angle=Math.atan2(rampHeight,rampDepth),q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),angle);
    solid(frame,-entryU,rampHeight/2-.036,rampDepth/2,3.04,.118,Math.hypot(rampHeight,rampDepth),0xbeb9ac,undefined,null,q);
    solid(frame,-entryU,rampHeight+.005,.53,1.82,.026,.86,0x393530,undefined,null,q);
    for(const s of [-1,1]){
      box(-entryU+s*1.394,.44,2.415,.131,.873,.131,iron);
      box(-entryU+s*1.394,.855,2.415,.146,.115,.146,0xe0bb50);
    }
    contact(-width/2,.066,.04,width-2,.853);
  });
  finish('Electrical Engineering · Block B and glazed link');
  labRoofs(T,m,materials);
  serviceYard(T,m,materials,signs);
}
