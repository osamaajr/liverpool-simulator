// Reuse the wheel geometry across all cycles in a courtyard.
export const cycleGreen=0x33d575;
export function bicycle(T,{solid,rod,box,storeBike},part){
  const pi=Math.PI,steel=0x616f78,black=0x21282c,silver=0xbcc2bf;
  const tyre=new T.TorusGeometry(.319,.024,5,24);
  const rim=new T.TorusGeometry(.292,.012,4,24);
  return storeBike||function cycle(paint=cycleGreen,accessories){
    for(const s of [-1,1]){
      const x=s*.533;
      solid(tyre,x,.365,0,1,1,1,black);
      solid(rim,x,.365,0,1,1,1,silver);
      rod(x,.365,-.096,x,.365,.096,.032,steel);
      for(let i=0;i<10;i++){
        const a=i*pi/5;
        rod(x,.365,0,x+.292*Math.sin(a),.365+.292*Math.cos(a),0,.0047,silver);
      }
      part?.(s<0?'rearWheel':'frontWheel',x,.365);
    }
    // Finish each moving part before adding any of the rigid frame tubes.
    rod(0,.321,-.126,0,.321,.126,.019,steel);
    for(const s of [-1,1])rod(0,.321,.12*s,0,.321+.138*s,.12*s,.012,silver);
    part?.('crank',0,.321);
    for(const s of [-1,1]){
      const y=.321+.138*s;
      box(0,y,.159*s,.106,.026,.094,black);
      part?.(s<0?'leftPedal':'rightPedal',0,y);
    }
    for(const s of [-1,1]){
      rod(-.533,.365,s*.038,-.136,.809,s*.018,.021,paint);
      rod(.533,.365,s*.038,.38,.834,s*.018,.021,paint);
      rod(-.533,.365,s*.055,0,.302,s*.024,.016,paint);
    }
    rod(0,.302,0,.405,.759,0,.032,paint);
    rod(0,.302,0,-.183,.975,0,.023,paint);
    rod(-.13,.809,0,.38,.834,0,.021,paint);
    box(-.174,.966,0,.244,.063,.139,black);
    rod(.399,.731,0,.324,1.029,0,.018,silver);
    rod(.324,1.024,-.292,.324,1.024,.292,.018,steel);
    for(const s of [-1,1])rod(.324,1.024,.174*s,.304,1.039,.302*s,.025,black);
    rod(-.16,.886,0,-.231,.886,0,.013,steel);
    box(-.235,.886,0,.039,.061,.048,0xb72d24);
    accessories?.({box,rod});
  }
}
