// District material sets often extend the same canvas and texture factories.
// Keep the fixed artwork with those factories. Callers clone texture wrappers
// before customising transforms, so only the immutable image source is shared.
export function staticArt(draw){
  const sheets=new WeakMap();
  return ({canvas,texture})=>{
    const cached=sheets.get(texture);
    if(cached&&cached.canvas===canvas)return cached.art;
    const art=draw({canvas,texture});
    sheets.set(texture,{canvas,art});
    return art;
  };
}
