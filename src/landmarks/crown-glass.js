import {bicycle} from './bicycle.js';
// The reception tower has two distinct elevations. The south face has
// one projecting three-light oriel per floor. Small opening lights wrap
// around the eastern return and continue on the diagonal garden building.
import {rng} from '../geom.js';
import {reflectPanes} from './glazing.js';

const iron=0x21232b,black=0x17191e,aluminium=0xa3a5a3,pale=0xe3e1db;
const tones=[0xe64b19,0xf35814,0xf97c1f,0xffa12c,0xffba50,0xfbd784,0xf4dfb8,0xeceade,0xdfdfd8];
const bays=[0,.061,.108,.172,.222,.249,.309,.362,.412,.461,.512,.557,.595,.665,.734,.8,.852,.921,1];
const breaks=[.53,.15,.55,.25,.52,.56,.56,.23,.23,.23,.57,.27,.64,.13,.34,.25,.61,.23];

export function crownGlass(T,m,mat,{plinth,pitch,roof,roomY,windowBay}){
  const {box,face,glass,solid,rod,post,arc,label,local,contact,overhang,obstacle}=m;
  const {art,brick}=mat;
  const panel=reflectPanes(new T.MeshLambertMaterial({vertexColors:true}),[],.081,3.04);
  const pane=new T.PlaneGeometry();
  const sheet=(x,y,z,w,h,c)=>solid(pane,x,y,z,w,h,1,c,panel);
  function screen(w,n,side){
    const height=roof(n)-plinth,front=side==='front';
    const count=front?bays.length-1:Math.max(6,Math.round(w/1.013));
    const edge=i=>front?w*bays[i]:w*i/count;
    const projecting=front?7:side==='court'?2:side==='garden'&&w>28?count-7:-1;
    const random=rng(1977+count);
    box(w/2,plinth+height/2,.053,w,height,.173,black);
    // Each vertical run has its own joints. Clear panes interrupt the
    // colour at the same height across all the adjoining runs.
    for(let i=0;i<count;i++){
      const l=edge(i),r=edge(i+1),x=(l+r)/2,d=r-l;
      const vent=front?(i===1||i===3):side==='court'?(i===7||i===9):
        side==='east'?i>1&&i<count-1&&(i%5===2||i%5===4):i%5===1||i%7===4;
      const off=front?breaks[i]:[.09,.38,.75,.59,.16,.52,.25][i%7];
      let a=0;
      for(let k=0;a<height-.001;k++){
        const b=Math.min(height,pitch*(k+off)),t=(b+a)/(2*height);
        const c=Math.round(t*10.46-.93+1.12*Math.sin(i*2.21)+.59*(random()-.5));
        sheet(x,plinth+(a+b)/2,.145,d-.044,b-a-.043,tones[Math.min(8,Math.max(0,c))]);
        a=b;
      }
      if(vent&&(projecting===-1||i<projecting||i>=projecting+3))for(let k=0;k<n;k++){
        const y=roomY(k);
        box(x,y,.149,d+.009,1.181,.047,iron);
        windowBay(x,y,d-.096,1.074,.178,k%4,(i+k*3)%13===1);
        if(k%2===1&&i%3===0)sheet(x,y+pitch/2,.15,d-.047,pitch-1.24,0xa9b5b9);
      }
      if(i%3===1)box(l,plinth+height/2,.156,.046,height,.067,iron);
    }
    if(projecting>=0){
      const a=edge(projecting),d=edge(projecting+3)-a,x=a+d/2;
      for(let k=0;k<n;k++){
        const y=roomY(k);
        box(x,y,.243,d+.097,1.386,.284,black);
        for(let j=-1;j<=1;j++){
          face(x+j*d/3,y-.039,.396,d/3-.033,1.137,art.windows[(3*k+j+4)%8]);
          glass(x+j*d/3,y-.039,.401,d/3-.031,1.133);
        }
        for(const s of [-1,1]){
          box(x+s*(d/2+.026),y,.394,.082,1.41,.517,iron);
          box(x,y+s*.649,.399,d+.156,.094,.549,iron);
        }
        for(let j=0;j<4;j++)box(x,y+.453+j*.052,.579,d,.022,.149,black);
        overhang(x,y-.719,.167,d+.13,.364);
      }
    }
    for(const u of [.015,w-.015])box(u,plinth+height/2,.124,.066,height,.197,iron);
    box(w/2,roof(n)-.04,.129,w,.101,.194,iron);
    box(w/2,plinth-.034,.092,w,.099,.277,iron);
  }

  // A narrow transom with the university colour band runs around the corner.
  // The shopfront is recessed behind its projecting fascia and circular drum.
  function lobby(a,b,side=false){
    const w=b-a,x=a+w/2,span=side?1.63:1.55,cols=Math.round(w/span);
    const step=w/cols;
    box(x,2.02,.055,w,4.02,.094,black);
    const count=side?2:1;
    for(let i=0;i<count;i++)
      face(a+w*(i+.5)/count,1.483,.118,w/count,2.78,art.foyer);
    glass(x,1.498,.156,w,2.776,0x91aeb9);
    for(let j=0;j<=cols;j++){
      const u=a+step*j;
      box(u,2.051,.173,.057,3.924,.137,iron);
      if(j<cols){
        sheet(u+step/2,3.509,.174,step-.054,1.046,0x7293a4);
        if(!side&&j<3){
          local(u+step/2,.219,0,()=>{
            const tilt=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.485);
            solid(pane,0,2.579,.174,step-.042,.68,1,0x658298,panel,null,tilt);
            box(0,2.252,.327,step-.016,.046,.075,pale);
            for(const s of [-1,1])rod(s*(step/2-.041),2.886,.028,s*(step/2-.041),2.264,.331,.02,pale);
          });
        }
      }
    }
    for(const y of [.137,2.924,4.035])box(x,y,.19,w,.092,.148,iron);
    if(!side)box(a+2.32,2.243,.19,4.67,.045,.13,iron);
    contact(x,.066,.006,w,1.12);
  }

  function front(w,n){
    screen(w,n,'front');
    const x=w-3.38;
    box(w/2,4.424,.063,w,.781,.15,0x544f4f,brick);
    box(1.32,2.042,.064,2.66,4.081,.172,0x574d4d,brick);
    lobby(2.64,w);
    // Stand the entrance graphic clear of the lobby glazing bars. The
    // top and bottom rails connect the four panes above the two doors.
    const span=6.68;
    face(x,3.487,.269,span,1.032,art.entrance);
    for(let i=-2;i<=2;i++)box(x+i*span/4,3.487,.284,.047,1.046,.092,iron);
    for(const y of [2.97,4.008])box(x,y,.267,span+.055,.062,.149,iron);
    label('CROWN PLACE',x,4.419,.212,3.795,.506,pale);
    box(x-.215,4.746,.303,.706,.119,.342,iron);
    box(x-.215,4.688,.417,.629,.029,.156,pale);
    for(const u of [x+2.143,x+2.422]){
      m.ellipse(u,4.615,.221,.108,.119,pale);
      box(u,4.615,.156,.183,.159,.086,black);
    }
    // The accessible single leaf is beside the revolving door.
    const u=x-2.306;
    box(u,1.44,.248,1.19,2.817,.092,iron);
    face(u,1.44,.297,1.04,2.64,art.foyer);
    glass(u,1.44,.313,1.04,2.64);
    box(u,2.755,.329,1.08,.096,.126,aluminium);
    for(const h of [.915,1.462])for(let i=0;i<7;i++)
      box(u-.426+i*.139,h,.323,.035,.048,.025,pale);
    // Outer catch and push plate on the adjacent flat glass door.
    box(u-.371,1.053,.385,.117,.314,.066,aluminium);
    post(u+.384,1.252,.431,.026,.707,pale);
    for(const y of [.923,1.582])rod(u+.384,y,.293,u+.384,y,.433,.024,iron);
    post(x,2.668,.286,1.514,.429,aluminium);
    post(x,2.453,.286,1.529,.062,black);
    post(x,2.904,.286,1.536,.073,iron);
    post(x,.073,.281,1.451,.048,iron);
    post(x,1.282,.315,.068,2.372,aluminium);
    label('RECEPTION',x,2.68,1.831,1.411,.17,pale,false);
    for(const s of [-1,1]){
      local(x,.28,s*1.13,()=>{
        arc(0,0,1.462,.42,.115,2.444,.05,0x9cb3c3,mat.panes);
        for(const h of [.153,.95,1.317,2.385])arc(0,0,1.47,.42,h,h+.042,.064,aluminium);
        for(const a of [-.42,0,.42])post(1.451*Math.sin(a),1.278,1.451*Math.cos(a),.032,2.348,iron);
      });
      local(x,.299,s*.824,()=>{
        const X=s*.696;
        glass(X,1.271,0,1.386,2.303);
        box(2*X,1.278,0,.051,2.341,.082,aluminium);
        for(const h of [.15,1.07,2.373])box(X,h,0,1.389,.054,.082,aluminium);
      });
    }
    obstacle(x,.887,2.92,1.735,2.95);
    contact(x,.093,.551,3.3,1.688);
  }
  function east(w,n){
    screen(w,n,'east');
    lobby(0,w,true);
    for(let i=0;i<7;i++)face(1.515+3.03*i,3.497,.218,3.02,1.041,art.students,i%2?0xf4e7db:0xd4e5fc);
    const d=Math.min(w,16.93);
    for(let j=0;j<5;j++)box(d/2,4.41,.425+j*.296,d,.068,.171,iron);
    for(let j=0;j<=7;j++){
      const x=.168+j*(d-.336)/7;
      box(x,4.346,.821,.072,.111,1.803,iron);
      if(j%2===1)rod(x,5.25,.161,x,4.41,1.654,.024,iron);
    }
    const cycle=bicycle(T,m);
    for(const [i,u] of [4.75,6.03,7.31,8.59,9.87,11.15].entries()){
      for(const s of [-1,1])rod(u,.04,1.36+s*.429,u,.841,1.36+s*.429,.034,aluminium);
      rod(u,.841,.931,u,.841,1.789,.034,aluminium);
      obstacle(u,1.36,.082,.943,.86);
      if(i===0||i===2||i===3)local(u+.18,1.32,Math.PI/2,()=>{
        cycle();
        obstacle(0,0,1.76,.35,1.15);
      });
    }
  }
  return {screen,front,east};
}
