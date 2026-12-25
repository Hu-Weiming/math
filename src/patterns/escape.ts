import { TAU, scene, trim, type Point, type Scene } from './pen'

export const focalPoints: Record<string,Point> = {
  mandelbrot: [-.743643887037151,.13182590420533],
  // An inverse image of the repelling fixed point for c = -.8 + .156i.
  julia: [-.3342120982507089,-.21936949473842934],
  // A boundary between two basins at Im(z) = .41 for z³ = 1.
  newton: [.5231094735208899,.41],
}

export const magnification=(t:number)=> 2**(t*14)
export function span(id:string,aspect:number,t:number){
  return Math.max(id==='julia'?4:3.65,(id==='mandelbrot'?2.5:2.75)*aspect)/magnification(t)
}
export function focus(id:string,t:number,center:Point,[x,y]:Point,aspect:number):Point{
  const width=span(id,aspect,t)
  return [center[0]+width*(x-.5),center[1]-width*(y-.5)/aspect]
}

// Pixel colors are interpolated in a small lookup table, not in the escape loop.
const pigments = [
  [240,248,242], [209,235,222], [99,185,159], [13,120,105], [28,72,101],
  [65,95,158], [243,185,108], [225,96,59], [111,67,112], [240,248,242]
]
export const palette=Array.from({length:1024},(_,i)=>{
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

export const basins=[[109,207,163],[153,145,226],[246,170,101],[83,159,221],[228,108,153],[224,203,116]]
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

export interface Region {
  id:string
  params:number[]
  center:Point
  width:number
  height:number
  step:number
  row:number
  rows:number
}
export function sampleRegion({id,params,center,width,height,step,row,rows}:Region){
  const julia=id==='julia', isNewton=id==='newton'
  const [a,b]=params,limit=params[params.length-1]
  const frame=new ImageData(width,rows)
  let index=0
  for(let j=row;j<row+rows;j++){
    const y=center[1]-(j+.5-height/2)*step
    for(let i=0;i<width;i++){
      const x=center[0]+(i+.5-width/2)*step
      const k=isNewton?newton(x,y,a,limit):quadratic(x,y,limit,julia,a,b)
      let color:number[], v=1
      if(k<0) color=inside
      else if(isNewton) {
        color=basins[Math.floor(k/1000)]
        v=.36+.64*Math.exp(-.07*Math.max(k%1000-3,0))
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
  return frame
}
export const inside=[16,54,61]

export function hasDetail(id:string,params:number[],center:Point,t:number,aspect:number){
  const width=12,height=Math.max(6,Math.round(width/aspect))
  const {data}=sampleRegion({id,params,center,width,height,step:span(id,aspect,t)/width,row:0,rows:height})
  for(let i=4;i<data.length;i+=4){
    if(Math.abs(data[i]-data[0])+Math.abs(data[i+1]-data[1])+Math.abs(data[i+2]-data[2])>9)return true
  }
  return false
}

function picture(id:string):Scene{
  return scene(
    id==='newton' ? [['方程次数 n',2,6,3],['迭代上限',5,80,52]] :
    id==='julia' ? [['常数实部',-1.5,1,-.8,.001],['常数虚部',-1,1,.156,.001],['迭代上限',30,300,120,10]] :
    [['迭代上限',30,500,190,10]], (p,t,params,{center})=>{
      // Thumbnails use a single CPU pass. The interactive viewer owns a
      // separate asynchronous renderer, so previews never allocate workers.
      if(p.preview){
        const {width,height}=p.c.canvas
        p.c.putImageData(sampleRegion({id,params,center,width,height,step:span(id,width/height,t)/width,row:0,rows:height}),0,0)
      }
      return [['放大',trim(magnification(t),1)+'×'],['中心实部',trim(center[0],7)],['中心虚部',trim(center[1],7)]]
    },
    {start:0,paused:true,drag:true,duration:21,hint:'点一下颜色交界的地方，就能放大两倍。'}
  )
}
export const escapes:Record<string,Scene>=Object.fromEntries(Object.keys(focalPoints).map(id=>[id,picture(id)]))

