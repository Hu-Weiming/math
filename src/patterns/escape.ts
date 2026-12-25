import { TAU, scene, trim, type Point, type Scene, type Pen } from './pen'

export const focalPoints: Record<string,Point> = {
  mandelbrot: [-.743643887037151,.13182590420533],
  julia: [0,0],
  newton: [0,0],
}

export const magnification=(t:number)=> 2**(t*14)
const baseWidth=(id:string)=>id==='mandelbrot'? 5 : id==='julia' ? 4.9 : 4.8
export function focus(id:string, t:number, center: Point, [x,y]:Point):Point{
  const unit=baseWidth(id)/magnification(t)/800
  return [center[0]+unit*(x-400),center[1]-unit*(y-222)]
}

// Pixel colors are interpolated in a small lookup table, not in the escape loop.
const pigments = [
  [8,17,34], [17,40,80], [28,103,146], [42,188,186], [151,247,213],
  [255,244,212], [255,154,113], [165,90,183], [64,60,148], [8,17,34]
]
const palette=Array.from({length:1024},(_,i)=>{
  const x=(pigments.length-1)*i/1024
  const a=Math.floor(x),ratio=x-a
  return pigments[a].map((v,k)=>Math.round(v+(pigments[a+1][k]-v)*ratio))
})

function quadratic(a:number,b:number,limit:number,julia:boolean,cx:number,cy:number){
  let x=a, y=b
  if(!julia){
    cx=a;cy=b
    const q=(a-.25)*(a-.25)+b*b
    if(q*(q+a-.25)<=.25*b*b || (a+1)*(a+1)+b*b<=.0625) return -1
    x=0;y=0
  }
  let xx=x*x,yy=y*y
  for(let k=0;k<limit;k++){
    y=2*x*y+cy;x=xx-yy+cx
    xx=x*x;yy=y*y
    if(xx+yy>4) return k+2-Math.log2(.5*Math.log(xx+yy))
  }
  return -1
}

const basins=[[101,237,206],[180,139,252],[255,165,113],[83,159,251],[251,117,170],[241,219,137]]
function newton(x:number,y:number,n:number,limit:number){
  for(let k=1;k<=limit;k++){
    let re=x,im=y
    for(let j=2;j<n;j++){
      const r=x*re-y*im
      im=x*im+y*re;re=r
    }
    const f=re*re+im*im
    if(f<1e-20 || !Number.isFinite(f)) return -1
    const u=((n-1)*x+re/f)/n, v=((n-1)*y-im/f)/n
    if((x-u)**2+(y-v)**2<1e-12) {
      const root=(Math.round(Math.atan2(v,u)*n/TAU)+n)%n
      return root*1000+k
    }
    x=u;y=v
  }
  return -1
}

const images=new WeakMap<CanvasRenderingContext2D,HTMLCanvasElement>()
function plot(p:Pen,id:string,t:number,params:number[],center:Point){
  const julia=id==='julia', isNewton=id==='newton'
  const [a,b]=params,limit=params[params.length-1]
  // Moving the viewport uses a coarser grid. A stationary frame is resampled.
  const cap=p.active ? (isNewton ? 264:320) : (isNewton ? 1080:1320)
  const width=Math.min(cap,p.c.canvas.width), height=Math.round(width*444/800)
  const step=baseWidth(id)/magnification(t)/width
  let image=images.get(p.c)
  if(!image) {
    image=document.createElement('canvas')
    images.set(p.c,image)
  }
  image.width=width;image.height=height
  const ctx=image.getContext('2d')!
  const frame=ctx.createImageData(width,height)
  let index=0
  for(let j=0;j<height;j++){
    const y=center[1]-(j+.5-height/2)*step
    for(let i=0;i<width;i++){
      const x=center[0]+(i+.5-width/2)*step
      const k=isNewton?newton(x,y,a,limit):quadratic(x,y,limit,julia,a,b)
      let color:number[], v=1
      if(k<0) color=inside
      else if(isNewton) {
        color=basins[Math.floor(k/1000)]
        v=.16+.84*Math.exp(-.13*Math.max(k%1000-3,0))
      } else {
        const pos= Math.floor(23*Math.pow(k,.91)+44*Math.log(1+k))%1024
        color=palette[pos]
      }
      frame.data[index++]=color[0]*v
      frame.data[index++]=color[1]*v
      frame.data[index++]=color[2]*v
      frame.data[index++]=255
    }
  }
  ctx.putImageData(frame,0,0)
  p.c.drawImage(image,0,0,800,444)
}
const inside=[5,10,22]

function picture(id:string):Scene{
  return scene(
    id==='newton' ? [['方程次数 n',2,6,3],['迭代上限',5,48,30]] :
    id==='julia' ? [['常数实部',-1.5,1,-.8,.001],['常数虚部',-1,1,.156,.001],['迭代上限',30,300,120,10]] :
    [['迭代上限',30,500,190,10]], (p,t,params,{center})=>{
      plot(p,id,t,params,center)
      return [['放大',trim(magnification(t),1)+'×'],['中心实部',trim(center[0],7)],['中心虚部',trim(center[1],7)]]
    },
    {start:0,paused:true,drag:true,duration:21,hint:'点击任意位置放大，重置回到全景'}
  )
}
export const escapes:Record<string,Scene>=Object.fromEntries(Object.keys(focalPoints).map(id=>[id,picture(id)]))

