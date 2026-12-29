// Parked eastbound at the market. Keep the boarding side on the north
// kerb and pitch the chassis to the road between the two axles.
export function londonBus(T,m,art,barrier){
  const {box,solid,face,glass,rod,local,profile,finish}=m;
  const iron=0x646a6e,gold=0xf0bd31,ink=0x151c20,tint=0x324650,light=0xf7f5e2,alloy=0xa5a9a8;
  const wheel=new T.CylinderGeometry(1,1,1,24).rotateX(Math.PI/2);

  box(0,1.641,0,11.643,2.441,2.414,gold);
  box(-.11,1.993,0,11.541,1.786,2.484,ink);
  box(-.67,2.926,0,10.47,.196,2.36,gold);
  box(-2.44,3.098,0,6.55,.293,2.13,0xe5dbbf);
  box(-4.52,3.273,0,2.014,.124,1.317,alloy);
  for(const k of [-1,1]){
    for(const x of [-3.31,3.17]){
      const hub=(r,z,depth,c)=>solid(wheel,x,.471,k*z,r,r,depth,c);
      hub(.581,1.213,.171,ink);hub(.47,1.216,.256,0x252526);hub(.283,1.352,.049,alloy);
      hub(.171,1.385,.04,iron);
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4;
        solid(wheel,x+.221*Math.cos(a),.47+.221*Math.sin(a),k*1.389,.031,.031,.036,ink);
      }
    }
    local(0,k*1.251,k<0?Math.PI:0,()=>{
      const x=t=>k*t;
      for(let i=0;i<6;i++){
        const u=x(-4.879+1.55*i);
        box(u,2.03,.004,1.458,1.267,.039,tint);
        box(u,2.433,.049,1.447,.049,.04,ink);
        for(const q of [-1,1]){
          box(u+.362*q,1.584,.041,.528,.357,.038,0x36515e);
          box(u+.362*q,1.776,.044,.43,.037,.039,gold);
        }
        rod(u-.241,1.49,.052,u-.241,2.564,.052,.014,gold);
        glass(u,2.033,.079,1.446,1.279,0x98aeba);
      }
      box(x(-4.946),.718,.016,1.669,.741,.023,0xdad8d0);
      for(let j=0;j<6;j++)box(x(-5.087),.614+.067*j,.043,1.181,.035,.041,iron);
      box(0,.883,.019,4.986,.447,.041,gold);
      face(0,.861,.063,3.759,.258,art.text('Liverpool City Region'),ink);
      if(k<0){
        for(const u of [4.271,5.102]){
          box(x(u),1.51,.002,.811,2.411,.127,ink);
          for(const v of [.87,1.982]){
            box(x(u),v,.081,.647,.963,.072,tint);
            glass(x(u),v,.122,.624,.936);
          }
        }
      }else{
        // The sixth passenger pane ends at x=3.594. Leave a pillar before the cab.
        box(4.62,2.03,.004,1.872,1.267,.039,tint);
        glass(4.62,2.033,.079,1.86,1.279,0x829db2);
      }
    });
  }
  local(5.812,0,Math.PI/2,()=>{
    profile([[-1.191,.51],[-.98,.264],[.98,.264],[1.19,.51],[1.19,2.601],[.977,2.966],[-.977,2.966],[-1.191,2.601]],-.217,.301,gold);
    profile([[-1.154,.743],[-.917,.547],[.917,.547],[1.154,.743],[1.129,2.667],[.956,2.879],[-.956,2.879],[-1.129,2.667]],.095,.105,ink);
    box(0,1.571,.207,2.167,1.306,.023,tint);
    glass(0,1.562,.224,2.134,1.287,0x94aeb3);
    face(-.302,2.547,.219,1.364,.27,art.text('St Helens'),0xffc856);
    face(.713,2.547,.219,.538,.311,art.text('10A'),0xffc856);
    box(0,.441,.122,.492,.119,.08,light);
    for(const k of [-1,1]){
      box(k*.837,.734,.207,.321,.127,.061,light);
      box(k*1.073,.895,.217,.071,.102,.047,gold);
      rod(k*.551,.985,.255,k*.755,1.728,.255,.015,ink);
      rod(k*1.077,2.501,.17,k*1.337,2.429,.41,.034,ink);
      box(k*1.354,2.294,.431,.162,.384,.196,ink);
    }
  });
  local(-5.869,0,-Math.PI/2,()=>{
    box(0,2.166,.012,2.024,.948,.053,ink);face(0,2.194,.046,.614,.343,art.text('10A'),gold);
    box(0,.613,.011,.569,.143,.057,gold);
    for(const k of [-1,1])box(k*1.041,.776,.032,.148,.429,.077,0xab3b27);
  });
  barrier?.(.05,0,11.82,2.533,3.31);
  finish('London Road · eastbound 10A',188);
}
