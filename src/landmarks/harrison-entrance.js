// Local x runs from Walker towards Johnston. The arch includes the fixed
// glazing on either side of the two automatic leaves. AccessAble gives
// the usable widths of the outer and inner doors, and the reader height.
export const portal={x:10.88,width:2.82,spring:3.94,recess:.43,
  clear:1.53,inner:1.54,reader:1.2};
export const bays=[portal.x,14.48,18.08];

export function harrisonEntrance(T,{box,pane,add,lights,glazed,sign,blocker}){
  const {x,width,spring,recess,clear,inner,reader}=portal;
  const silver=0xb9bfbc,aluminium=0x81878b,steel=0x414847,black=0x1b2225;
  const pale=0xe4dfcd,archStone=0x714b40,iron=0x202025;
  const front=-recess,back=-2.69,r=width/2;
  const tile=(dx,y,z,w,h,d,c)=>box(x+dx,y,z,w,h,d,c);
  const film=(dx,y,z,w,h)=>add(new T.PlaneGeometry(w,h).translate(x+dx,y,z),0xdde7d9,'clear');
  // Deep sandstone reveals, moulded voussoirs and the projecting blocks
  // over the openings. The arch over the doors returns to the recessed glass.
  for(const at of bays){
    const reveal=at===x?front:.031;
    const infill=new T.Shape();
    infill.moveTo(-r,0);
    infill.absarc(0,0,r,Math.PI,0,true);
    infill.lineTo(r,r+.025);infill.lineTo(-r,r+.025);infill.closePath();
    add(new T.ExtrudeGeometry(infill,{depth:.072-reveal,curveSegments:24,bevelEnabled:false})
      .translate(at,spring,reveal),0x99665c,true);
    const shades=[0x795146,0x744d44,0x80584d,0x714b43,0x80544a];
    for(let i=0;i<21;i++){
      const arc=Math.PI/21,a=i*arc+.004;
      const block=new T.Shape();
      block.absarc(0,0,r+.351,a,a+arc-.008,false);
      block.absarc(0,0,r,a+arc-.008,a,true);block.closePath();
      add(new T.ExtrudeGeometry(block,{depth:.32-reveal,curveSegments:2,bevelEnabled:false})
        .translate(at,spring,reveal),shades[i%5]);
      if(i%2===0){
        const b=(i+.5)*arc;
        box(at+Math.cos(b)*(r+.212),spring+Math.sin(b)*(r+.212),.389,.142,.126,.142,0x785148,0,b);
      }
    }
    for(const [dr,d,z,col] of [[.034,.039,.316,0x533932],[.102,.038,.36,0x895e52],
      [.191,.057,.348,0x684139],[.309,.045,.348,0x895b50]])
      add(new T.TorusGeometry(r+dr,d,6,48,Math.PI).translate(at,spring,z),col);
    for(const s of [-1,1]){
      const u=at+s*(r+.19);
      for(let j=0;j<10;j++)box(u,(j+.5)*spring/10,(.396+reveal)/2,
        .391,spring/10-.008,.396-reveal,shades[(j*3+(s+1))%5]);
      box(at+s*(r+.033),spring/2,.361,.056,spring,.129,0x613d35);
      for(const [y,h] of [[.256,.481],[.543,.089],[spring-.053,.108]])
        box(u,y,.282,.384,h,.353,0x67443c);
      blocker(u,.19,.38,.456);
    }
  }
  // Short rising vestibule and the second automatic pair, visible through
  // the glass. The card-controlled entrance remains closed to the player.
  const depth=front-back,slope=.13/depth;
  box(x,.048,(back+front)/2,width,.071,depth+.04,0x827966,slope);
  tile(0,2.68,-3.12,width,5.36,.09,0x374349);
  for(const s of [-1,1]){
    tile(s*(r-.024),2.675,-1.77,.043,5.35,2.67,0x798077);
    tile(s*(r-.047),.19,-1.76,.024,.166,2.62,steel);
    tile(s*1.133,4.57,-1.4,.046,.044,1.27,0xe7dba7);
    tile(s*.484,1.145,-3.053,.916,1.91,.027,0x26393c);
    tile(s*.485,1.65,-3.033,.84,.83,.018,0x394f50);
  }
  for(let k=0;k<6;k++)tile(0,4.7,-.68-k*.4,2.7,.032,.075,0x7c8278);
  tile(0,4.81,-1.68,2.81,.036,2.43,0x585d50);
  tile(0,.016,front+.335,width,.013,.688,0xb1a696);
  tile(0,.029,front+.036,clear+.21,.015,.104,aluminium);
  for(let i=0;i<6;i++)tile(0,.037,front+.042-.014*i,clear+.21,.004,.004,steel);

  function pair(z,level,w,outer){
    const y=2.23,side=w/2+.067,frame=outer?aluminium:0x747d79;
    const bar=(dx,h,d,b,k,t,c)=>tile(dx,h+level,z+d,b,k,t,c);
    pane(x,level+y/2,z,width,y);
    for(const s of [-1,1]){
      const centre=s*w/4;
      bar(s*(r-.025),y/2,.021,.05,y,.068,steel);
      bar(s*(w/2+.033),y/2,.046,.066,y,.096,frame);
      bar(s*(w/2-.037),y/2,.072,.073,y-.04,.065,silver);
      bar(s*.034,y/2,.069,.064,y-.039,.079,frame);
      for(const h of [.076,y-.076])bar(centre,h,.068,w/2,.125,.068,frame);
      bar(centre,y-.082,.115,.341,.041,.047,black);
      for(const h of [.34,1.13,1.87])bar(s*w/2,h,.109,.022,.148,.028,silver);
      bar(s*(side+r)/2,.05,.027,r-side,.056,.096,steel);
      // Aligned manifestation band and the two blue automatic-door labels.
      film(centre,level+1.146,z+.012,w/2-.143,.23);
      film(s*(side+r)/2,level+1.146,z+.012,r-side-.05,.23);
      bar(centre,1.143,.016,w/2-.147,.216,.009,0x546665);
      bar(s*(side+r)/2,1.143,.016,r-side-.047,.216,.009,0x546665);
      if(!outer)continue;
      bar(.226*s,1.395,.064,.259,.179,.01,0xf5f6ef);
      const u=x+.226*s;
      add(new T.CircleGeometry(.057,18).translate(u,1.42,z+.073),0x24468c);
      box(u,1.42,z+.076,.012,.081,.004,pale);
      box(u,1.335,z+.075,.214,.028,.004,0x205091);
      box(u-.077*s,1.413,z+.077,.038,.096,.004,0x83afb7);
    }
    bar(0,y+.069,.025,2*side,.146,.133,frame);
    bar(0,y+.056,.098,.246,.061,.066,black);
    bar(0,y+.047,.135,.153,.02,.015,0x6a8990);
    bar(0,y+.008,.032,width,.052,.072,steel);
  }
  pair(back,.145,inner,false);
  pair(front,.022,clear,true);
  const notice=1.086;
  tile(notice,1.517,front+.044,.268,.363,.006,0xf0ecdc);
  tile(notice,1.654,front+.049,.233,.05,.005,0x3d5881);
  for(let i=0;i<6;i++)tile(notice-.015,1.583-i*.036,front+.049,i%3===2?.131:.194,.009,.004,0x93928e);
  // The main fanlight is plate glass, divided by two full-height
  // mullions. The white lettering sits on the central pane.
  pane(x,3.096,front,width,spring-2.252);
  add(new T.CircleGeometry(r,48,0,Math.PI).translate(x,spring,front),0x85a3a5,'clear');
  tile(0,spring,front+.028,width,.058,.079,steel);
  for(const s of [-1,1]){
    const dx=clear/2+.032,top=spring+Math.sqrt(r*r-dx*dx);
    tile(s*dx,(top+2.25)/2,front+.029,.046,top-2.25,.083,steel);
    for(const y of [2.31,3.88])tile(s*dx,y,front+.084,.07,.084,.053,black);
    tile(s*(r+.164),1.36,.413,.163,.213,.019,0xf6efdb);
    tile(s*(r+.164),1.326,.426,.145,.061,.011,0xa33638);
    tile(s*(r+.164),1.436,.426,.069,.029,.011,0x455386);
  }
  tile(r+.164,reader,.422,.092,.129,.045,black);
  tile(r+.164,reader+.026,.446,.053,.008,.004,0x89c295);
  for(const [str,y,w] of [['The',3.45,.457],['School of',3.126,1.078],['Engineering',2.805,1.46]])
    sign(str,x,y,w,front+.087,'#fafcf4',.302);
  tile(-2.379,1.81,.536,.557,.78,.057,0xadaeaa);
  tile(-2.379,1.621,.57,.557,.372,.021,0x243865);
  sign('University of Liverpool',x-2.379,1.688,.512,.586,'white',.054);
  sign('School of Engineering',x-2.379,1.57,.504,.586,'white',.051);
  tile(-2.421,.234,.767,.652,.433,.544,0x244d43);
  box(x-2.421,.451,.769,.667,.086,.562,0x326559,.179);
  tile(-2.421,.333,1.043,.214,.065,.012,0xc5c8b9);
  blocker(x-2.421,.766,.67,.59,.503);

  // The neighbouring arches are windows. Three square-headed lights
  // below each fan, with shallow arched basement lights behind ironwork.
  for(const at of bays.slice(1)){
    glazed(new T.CircleGeometry(r,48,0,Math.PI).translate(at,spring,.093),7,0x96a9a6);
    box(at,spring,.17,width,.106,.217,archStone);
    for(const s of [-1,1]){
      const h=Math.sqrt(r*r-.467**2);
      box(at+s*.467,spring+h/2,.175,.113,h,.182,archStone);
    }
    for(const j of [-1,0,1]){
      const X=at+j*.933;
      lights(X,2.917,.858,1.988,.094,7,0xa6b1b1);
      for(const s of [-1,1]){
        box(X+s*.433,2.93,.161,.073,2.04,.167,archStone);
        box(X+s*.397,2.929,.152,.023,1.936,.056,silver);
        box(X+s*.398,spring+.269,.156,.024,.422,.034,silver);
      }
      for(const y of [2.01,2.424,3.878,4.02,4.466])box(X,y,.165,.805,.039,.082,silver);
      box(X,4.507,.132,.809,.03,.028,black);
      lights(X,.971,.798,1.288,.079,7,0x687574);
      for(const y of [.649,1.026,1.235])box(X,y,.134,.776,.043,.072,silver);
      box(X-.439,.942,.189,.081,1.581,.174,archStone);
      for(let i=-5;i<=5;i++)
        box(X+.08*i,1.604-.0041*i*i,.179,.094,.089,.175,archStone,0,-.102*i);
    }
    box(at,1.806,.193,width+.15,.173,.307,archStone);
    box(at,.086,.48,width+.29,.141,.885,0x706359);
    box(at,.151,.874,width+.31,.049,.124,0xa29c89);
    for(const y of [.206,.91,1.222])box(at,y,.773,width+.29,.032,.044,iron);
    for(let j=-6;j<=6;j++){
      const X=at+j*.246,end=j%3===0;
      box(X,.716,.768,end?.037:.023,1.169,.035,iron);
      box(X,.887,.77,.043,.073,.048,iron);
      if(end){
        box(X,1.247,.772,.082,.082,.082,iron);
        add(new T.ConeGeometry(.044,.142,6).translate(X,1.358,.77),iron);
      }
    }
    for(const s of [-1,1])box(at+s*1.352,.558,.762,.021,.727,.024,iron,0,-s*.34);
    blocker(at,.59,width+.29,.631,1.43);
  }
}
