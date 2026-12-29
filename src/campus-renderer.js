import {WebGLRenderer} from 'three';

// A hybrid laptop can reject a request for the high-performance adapter
// while its default adapter still supports the same WebGL 2 features.
export function campusRenderer(canvas){
  for(const powerPreference of ['high-performance','default']){
    const options={antialias:true,powerPreference};
    // Acquire the context before constructing Three. The renderer reuses
    // the canvas context with its normal opaque clear and depth settings.
    if(canvas.getContext('webgl2',options)){
      return new WebGLRenderer({canvas,...options,logarithmicDepthBuffer:true});
    }
  }
  throw Error('WebGL 2 unavailable');
}
