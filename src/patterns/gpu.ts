import { basins, inside, palette, type Region } from './escape'

// Use the same iteration cutoffs and color table as the double-precision fallback.
const vertex = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`
const fragment = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 centre, resolution, constantC;
uniform float unit;
uniform int mode, limit, degree;
uniform sampler2D colors;
out vec4 pixel;
vec2 mul(vec2 a, vec2 b) {
  return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);
}
void main() {
  vec2 p=centre+(gl_FragCoord.xy-resolution*.5)*unit;
  pixel=texelFetch(colors,ivec2(1030,0),0);
  if(mode==2){
    float n=float(degree);
    for(int i=1;i<=limit;i++){
      vec2 w=p;
      for(int j=2;j<degree;j++) w=mul(w,p);
      float f=dot(w,w);
      if(f<1.e-20 || isinf(f))return;
      vec2 next=((n-1.)*p+vec2(w.x,-w.y)/f)/n;
      vec2 d=next-p;
      if(dot(d,d)<1.e-12){
        int root=(int(round(atan(next.y,next.x)*n/6.28318530718))+degree)%degree;
        pixel=texelFetch(colors,ivec2(1024+root,0),0);
        pixel.rgb*=.36+.64*exp(-.07*float(max(i-3,0)));
        return;
      }
      p=next;
    }
    return;
  }
  vec2 z=mode==0 ? vec2(0.) : p;
  vec2 c=mode==0 ? p : constantC;
  for(int i=0;i<limit;i++){
    z=mul(z,z)+c;
    float f=dot(z,z);
    if(f>4.){
      float k=float(i)+2.-log2(.5*log(f));
      int index=int(23.*pow(k,.91)+44.*log(1.+k))%1024;
      pixel=texelFetch(colors,ivec2(index,0),0);
      return;
    }
  }
}`

export function createGPU(){
  const canvas=document.createElement('canvas')
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,failIfMajorPerformanceCaveat:true})
  if(!gl)return
  const info=gl.getExtension('WEBGL_debug_renderer_info')
  if(info && /swiftshader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)))return
  const program=gl.createProgram()!
  for(const [source,type] of [[vertex,gl.VERTEX_SHADER],[fragment,gl.FRAGMENT_SHADER]] as const){
    const shader=gl.createShader(type)!
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return
  gl.useProgram(program)
  const colors=new Uint8Array([...palette,...basins,inside].flatMap(rgb=>[...rgb,255]))
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1031,1,0,gl.RGBA,gl.UNSIGNED_BYTE,colors)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
  const location=(name:string)=>gl.getUniformLocation(program,name)
  const positions=['centre','resolution','constantC','unit','mode','limit','degree'].map(location)
  return {
    draw({width,height,center,step,id,params}:Region){
      if(gl.isContextLost())return
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
      gl.viewport(0,0,width,height)
      gl.uniform2f(positions[0],...center)
      gl.uniform2f(positions[1],width,height)
      gl.uniform2f(positions[2],params[0],params[1]??0)
      gl.uniform1f(positions[3],step)
      gl.uniform1i(positions[4],id==='mandelbrot'?0:id==='julia'?1:2)
      gl.uniform1i(positions[5],params[params.length-1])
      gl.uniform1i(positions[6],params[0])
      gl.drawArrays(gl.TRIANGLES,0,3)
      return canvas
    },
    close(){gl.getExtension('WEBGL_lose_context')?.loseContext()}
  }
}
