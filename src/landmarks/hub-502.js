import {line,exterior} from './exterior.js';
import {surfaces} from './surfaces.js';
import {reception} from './mount-pleasant.js';

// The two short sides of OSM way 1589268239 are neither parallel nor the
// same length. Local x always increases to the right, looking at the doors.
export const hubWest=line([31.7,188.5],[30.1,210.7]);
export const hubEast=line([84,215.8],[85.8,192.3]);
const westDoor=hubWest.len*2.5/7,eastDoor=hubEast.len*2.5/7;
export const hubDoors={main:westDoor,rear:eastDoor};
const riser=.17,run=.28,mid=4*riser,top=9*riser;
const left=eastDoor-1.69,right=eastDoor+1.69,turn=hubEast.len-1.62;
const rampStart=left-1.52,rampEnd=right+1.52;
const deck=2.16,landing=deck+5*run,lower=landing+1.44,toe=lower+4*run;
const grey=0x878e93,metal=0xb4bdbf,white=0xf1efdf,black=0x202b30;
const oak=0xe2b18a,concrete=0xc6bbab,brick=0x665049;
const eastCos=Math.cos(hubEast.angle),eastSin=Math.sin(hubEast.angle);

// Both slopes terminate on the same landing as the stairs. Use the same
// nosings for the visible treads and the walkable height field.
export function approach502(x,z){
  if(x<83||x>93||z<191||z>217)return 0;
  const u=(x-84)*eastCos-(z-215.8)*eastSin,v=(x-84)*eastSin+(z-215.8)*eastCos;
  if(u<0||u>hubEast.len||v<0||v>=toe)return 0;
  if(v<deck)return top;
  if(v>=landing&&v<lower&&u>=rampStart&&u<=rampEnd)return mid;
  if(u<left)return v<landing?Math.min(mid,u*mid/rampStart):0;
  if(u>right)return v<landing?mid+(top-mid)*Math.min(1,Math.max(0,u-rampEnd)/(turn-rampEnd)):0;
  if(v<landing)return top-riser*(1+Math.floor((v-deck)/run));
  if(v<lower)return mid;
  return Math.max(0,mid-riser*(1+Math.floor((v-lower)/run)));
}

export function hub502(T,buildings){
  const materials=surfaces(T),{timber,texture,canvas}=materials;
  const model=exterior(T,buildings,materials);
  const {root,orient,local,box,post,glass,rod,solid,obstacle,profile,overhang,contact,finish}=model;
  buildings.steps502=approach502;
  const sheet=new T.PlaneGeometry(),a=canvas(512,512);
  a.textAlign='center';a.textBaseline='middle';a.fillStyle='white';a.font='bold 86px Arial';
  for(const [s,y] of [['TEACHING',75],['HUB',183],['502',403]])a.fillText(s,256,y,478);
  const type=new T.MeshLambertMaterial({map:texture(a),alphaTest:.38,vertexColors:true});
  function marker(x,y,z,w,h){
    box(x,y,z,w,h,.13,0x805538);
    for(let j=0;j<19;j++)
      box(x+w*((j+.5)/19-.5),y,z+.075,w/19-.009,h,.058,
        [0xba7d49,0xd69254,0xc6894b,0xb2733e,0xd9a161,0xb67b4b][j%6]);
    for(const d of [0,.035])solid(sheet,x+d,y+h*.064-d,z+.154-d,w*.93,h*.804,1,
      d?0x5b402a:0xfffef3,type,[0,0,1,1]);
  }
  function window(x,y,w,h,door=0){
    const depth=door?2.33:1.34;
    box(x,y,-depth,w,h,.12,door?0x415056:0x303e45);
    box(x,y-h/2,-depth/2,w,.076,depth,0x817c71);
    box(x,y+h/2,-depth/2,w,.082,depth,0x777876);
    box(x,y+h/2-.07,-depth*.61,w*.64,.033,.104,0xf7e1ac);
    for(const s of [-1,1]){
      box(x+s*(w/2-.04),y,-depth/2,.086,h,depth,black);
      box(x+s*(w/2-.05),y,.021,.097,h,.145,black);
    }
    const sill=y-h/2,head=sill+(door?2.3:h*.77);
    box(x,head,.023,w,.091,.153,black);
    box(x,sill,.06,w,.085,.175,grey);
    glass(x,y,.008,w-.13,h,0xbccfd5);
    if(door){
      box(x,y,-depth+.1,door+.21,h,.082,0x728582);
      box(x,y,-depth+.16,.08,h,.06,black);
      box(x,head,-depth+.182,door+.21,.096,.081,black);
      for(const side of [-1,1]){
        box(x+side*.32,sill+1.41,-depth+.206,.224,.312,.032,white);
        box(x+side*.32,sill+1.46,-depth+.23,.155,.046,.023,grey);
      }
      for(let j=-2;j<=2;j++)box(x+j*.329,sill+.067,-.72,.029,.01,1.38,0x414242);
      for(const s of [-1,1]){
        box(x+s*(door/2+.035),y,.061,.07,h,.14,black);
        box(x+s*.091,sill+1.08,.147,.035,.685,.087,metal);
        box(x+s*door*.24,sill+1.47,.104,.136,.172,.02,white);
        box(x+s*door*.24,sill+1.49,.119,.085,.09,.013,0x396495);
      }
      box(x,sill+1.14,.084,.065,2.28,.11,black);
      box(x,sill+.025,.214,door+.34,.036,.428,grey);
      box(x+w/2+.1,sill+(door>1.4?1.2:1.25),.224,.108,.183,.079,black);
      box(x+w/2+.1,sill+1.25,.267,.061,.027,.012,0x9fce77);
      obstacle(x,.043,w,.12,head);
    }else{
      for(const s of [-1,1])box(x+s*w*.256,y,.027,.064,h,.124,black);
      box(x,sill+.85,-.73,w-.16,.086,.56,0xb6a483);
      box(x,sill+1.79,-depth+.08,w-.25,1.8,.024,0x899292);
      for(let i=0;i<8;i++)box(x,sill+2.61-i*.139,-depth+.112,w-.25,.102,.054,0xadb4aa);
      for(const s of [-1,1])box(x+s*.55,sill+1.139,-.97,.49,.312,.079,0x202c34);
      obstacle(x,.019,w,.093,sill+h);
    }
    overhang(x,sill+h,.137,w,.47);
  }
  // White metal frame, black transoms and a dark brick lecture hall.
  for(const frame of [hubWest,hubEast]){
    const west=frame===hubWest,w=frame.len,bay=w/7;
    const floor=west?0:top,h=west?3.48:3.43,head=floor+h;
    orient(frame);
    box(w/2,(10.65+head)/2,-.19,w,10.65-head,.35,brick,materials.brick);
    box(w/2,10.65,.018,w,.133,.35,grey);
    box(w/2,head+.176,.025,w,.348,.351,grey);
    box(w/2,head+.54,.053,w,.043,.077,metal);
    box(w/2,floor-.2,-.07,w,.39,.23,black);
    for(let i=0;i<=7;i++){
      const x=i*bay;
      box(x,head/2,.021,.307,head,.38,grey);
      if(i===7)break;
      const u=x+bay/2;
      box(u,head+.501,.178,.294,.139,.279,black);
      box(u,head+.461,.326,.23,.076,.046,metal);
      if(!west&&i===1)marker(u,floor+h/2,.018,bay-.311,h);
      else window(u,floor+h/2,bay-.29,h,i===2?(west?1.68:1.12):0);
    }
    if(!west){
      box(w-1.86,7.87,.074,2.76,3.88,.223,metal);
      glass(w-1.86,7.87,.217,2.37,3.43);
      box(w-1.86,7.87,.194,2.37,3.43,.035,0x435260);
      box(w-1.86,7.87,.265,.078,3.44,.093,black);
      continue;
    }
    // Above the level entrance the timber is on the upper storey,
    // beside the recessed balcony, not in the ground-floor door bay.
    box(5.02,7.535,.076,10.08,6.21,.298,0x929ba0);
    for(let i=1;i<=7;i++)box(i*1.255,7.54,.232,.015,6.18,.017,0x626c70);
    marker(1.595,7.54,.217,2.93,6.14);
    for(const h of [5.36,9.73])box(6.615,h,.232,6.85,.023,.027,0x73787e);
    box(5.03,4.412,.22,10.12,.092,.233,metal);
    for(const [a,b] of [[0,westDoor-1.27],[westDoor+1.27,w]]){
      const len=b-a,x=(a+b)/2;
      box(x,.036,.52,len,.077,.86,0x302e2b);
      box(x,.937,.976,len,.076,.105,black);
      box(x,.156,.976,len,.068,.076,black);
      for(let j=0;j<len/.146;j++)box(a+j*.146,.52,.976,.027,.879,.047,black);
      for(const u of [a,b])box(u,.47,.507,.081,.939,.97,black);
      obstacle(x,.52,len,1.02,.98);
    }
    box(westDoor-1.565,.265,1.39,.78,.508,.569,0x106249);
    box(westDoor-1.565,.54,1.39,.82,.101,.61,0x208268);
    obstacle(westDoor-1.565,1.39,.82,.61,.6);
    contact(w/2,.032,.98,w,.34);
  }

  // Ground and upper Guild links. The parapet projects over the doors
  // and the enclosed upper passage steps back behind it.
  const link=line(reception.xy(reception.len,-.32),hubWest.xy(0,-1.9)),w=link.len;
  orient(link);
  box(w/2,4.68,-24.64,w,9.36,47.84,brick,materials.brick);
  obstacle(w/2,-24.32,w,48.64,9.36);
  for(const [y,h,z] of [[1.79,3.56,0],[6.72,4.39,-.68]]){
    for(let i=0;i<5;i++){
      const x=(i+.5)*w/5;
      box(x,y,z-.32,w/5,h,.054,0x29363a);
      glass(x,y,z,w/5,h);
      box(x,y+h*.24,z+.04,w/5,.078,.117,black);
      box(x-w/10,y,z+.022,.076,h,.145,black);
    }
    box(w-.036,y,z+.022,.076,h,.145,black);
    box(w/2,y+h/2,z-.22,w,.126,.63,metal);
  }
  box(w/2,4.031,.095,w+.18,.918,2.6,brick,materials.brick);
  box(w/2,3.558,.095,w+.21,.083,2.63,0x686460);
  box(w/2,4.55,1.35,w+.21,.107,.214,concrete);
  for(let i=0;i<=5;i++)post(i*w/5,4.886,1.3,.029,.651,metal);
  for(const y of [4.85,5.2])box(w/2,y,1.3,w,.065,.07,metal);
  overhang(w/2,3.537,.101,w,1.34);
  orient(hubEast);
  box(26.32,4.5,-2.92,6.3,9,5.93,brick,materials.brick);
  obstacle(26.32,-3.25,6.3,6.5,9);
  box(26.32,5.32,.41,6.34,.48,2.2,0x706059);
  for(let i=0;i<4;i++){
    box(24.05+1.5*i,3.2,.162,1.44,3.76,.21,0x304450);
    glass(24.05+1.5*i,3.2,.279,1.43,3.76);
  }
  finish('502 · Mount Pleasant entrance, Guild link and east glazing');

  // Rear approach. The left slope arrives at the half landing. The
  // second rise runs past the right-hand windows and returns across the deck.
  function rail(x,z,X,Z,y,Y,glazed){
    const len=Math.hypot(X-x,Z-z),n=Math.ceil(len/1.45);
    local(x,z,Math.atan2(z-Z,X-x),()=>{
      for(let i=0;i<=n;i++){
        const u=len*i/n,h=y+(Y-y)*i/n;
        post(u,h+.527,0,.031,1.054,metal);
        if(glazed&&i<n){
          glass(u+len/n/2,h+.571,0,len/n-.079,.849);
          for(const t of [.244,.899])box(u+.045,h+t,0,.143,.041,.063,metal);
        }
      }
      for(const h of glazed?[1.062]:[.572,1.013])rod(0,y+h,0,len,Y+h,0,.034,metal);
      obstacle(len/2,0,len,.067,Math.max(y,Y)+1.075);
    });
  }
  const wRear=hubEast.len;
  for(const [x,col] of [[2.42,0x4f9758],[3.14,0xe7ac35],[20.85,0x639252],[21.57,0xf0bc42]]){
    box(x,top+.274,.56,.694,.539,.733,col);
    box(x,top+.547,.56,.705,.055,.743,metal);
    box(x,top+.575,.554,.454,.014,.19,black);
  }
  box(wRear/2,(top-.08)/2,deck/2,wRear,top-.08,deck,oak,timber);
  box(wRear/2,top-.04,deck/2,wRear,.08,deck,concrete);
  for(let i=1;i<39;i++)box(i*.604,top+.002,deck/2,.009,.004,deck,grey);
  const width=right-left,centre=eastDoor;
  const span=rampEnd-rampStart;
  box(centre,(mid-.08)/2,(lower+landing)/2,span,mid-.08,lower-landing,oak,timber);
  box(centre,mid-.04,(lower+landing)/2,span,.08,lower-landing,concrete);
  box(centre,mid/2,landing-run/2,width,mid,run,concrete);
  for(const [x,X] of [[rampStart,left],[right,rampEnd]]){
    const outside=x===right?X:x;
    rail(outside,landing,outside,lower,mid,mid);
    rail(x,lower,X,lower,mid,mid);
  }
  for(const [z,h,n] of [[deck,top,5],[lower,mid,4]]){
    for(let i=0;i<n;i++){
      const y=h-riser*i,Z=z+run*i;
      box(centre,y-.105,Z-.007,width,.207,.025,concrete);
      if(i)box(centre,y/2,Z-run/2,width,y,run,concrete);
      box(centre,y-.006,Z-.032,width,.018,.052,white);
      for(let j=-2;j<=2;j++)box(centre+j*.604,y+.002,Z-run/2,.009,.004,run,grey);
    }
    for(const x of [left,right])rail(x,z,x,z+n*run,h,h-n*riser);
    for(const x of [left-.066,right+.066])local(x,z,-Math.PI/2,()=>{
      profile([[0,0],[n*run,0],[n*run,h-n*riser+.071],[0,h+.071]],-.063,.126,0xb97949);
    });
  }
  for(const z of [deck-.493,lower-.523,toe+.054])
    for(let i=0;i<7;i++)box(centre,(z<deck?top:z<toe?mid:.023)+.008,z+.061*i,width-.075,.016,.031,0xa59985);
  for(const [x,X,y,Y] of [[0,rampStart,0,mid],[rampStart,left,mid,mid],[right,rampEnd,mid,mid],[rampEnd,turn,mid,top],[turn,wRear,top,top]]){
    profile([[x,-.07],[X,-.07],[X,Y-.05],[x,y-.05]],deck,landing-deck,0xb46e45);
    profile([[x,y-.05],[X,Y-.05],[X,Y],[x,y]],deck,landing-deck,concrete);
    for(let i=1;i<=Math.floor(Y/.155);i++){
      const h=i*.155,u=y===Y?x:Math.max(x,x+(X-x)*(h+.04-y)/(Y-y));
      if(u<X)box((u+X)/2,h,landing+.005,X-u,.013,.017,0x865335);
    }
  }
  rail(0,deck,left,deck,top,top,true);
  rail(right,deck,turn,deck,top,top,true);
  for(const z of [deck+.039,landing-.039]){
    rail(0,z,rampStart,z,0,mid);
    rail(rampEnd,z,turn,z,mid,top);
  }
  rail(right,deck+.039,rampEnd,deck+.039,mid,mid);
  rail(turn,landing,wRear,landing,top,top,true);
  rail(wRear,.11,wRear,landing,top,top,true);
  rail(0,.11,0,deck,top,top,true);
  for(const [u,v] of [[0,left],[right,wRear]]){
    contact((u+v)/2,.032,landing,v-u,.42);
    box((u+v)/2,.23,deck-.022,v-u,.46,.055,0x764632);
  }
  finish('502 · nine risers, two ramps and glass balustrades',178);
  return root;
}
