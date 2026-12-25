export type Point = [number, number]
export type Metric = [string, string | number]
export type Evidence = { value: string, value2?: string, metrics: Metric[] }
export type Control = [parameter: string, parameter2?: string, start?: number, start2?: number]
export const mint = '#5ae7c5', gold = '#ffb270', blue = '#78b8ff', violet = '#bb9aff'
export const white = '#e0edf6', pale = '#94afc5'
export const pi = Math.PI, tau = 2 * pi
export const { sin, cos, sqrt, hypot, abs, min, max } = Math
export const lerp = (a:number,b:number,t:number) => a+(b-a)*t
export const clamp = (x:number) => min(1,max(x,0))
export const pct = (p:number) => Math.round(p*100)+'%'
export const f = (x:number,n = 2) => +x.toFixed(n)
export const deg = (x:number) => f(x*180/pi,1)+'°'
export const point = (a:Point,b:Point,t:number):Point => [lerp(a[0],b[0],t),lerp(a[1],b[1],t)]
export const add = (a:Point,b:Point):Point => [a[0]+b[0], a[1]+b[1]]
export const polar = (o:Point,r:number,angle:number):Point => [o[0]+r*cos(angle),o[1]+r*sin(angle)]
export const dist = (a:Point,b:Point) => hypot(b[1]-a[1], b[0]-a[0])
export const angle = (a:Point,b:Point) => Math.atan2(b[1]-a[1], b[0]-a[0])
export const list = <T,>(count:number, cb:(i:number)=>T):T[] => Array.from({length:count},(_,i)=>cb(i))

// World coordinates are centered in a 720 × 400 artboard.
export class Ink {
  ctx: CanvasRenderingContext2D
  weight: number
  constructor(ctx:CanvasRenderingContext2D,weight=1) {
    this.ctx=ctx
    this.weight=weight
  }
  path(points:Point[],stroke:string,width=1.8,fill?:string,dashed=false) {
    if(points.length < 2) return
    const c=this.ctx
    c.beginPath()
    c.moveTo(...points[0])
    for(let i=1;i<points.length;i++)c.lineTo(...points[i])
    if(fill) {
      c.closePath()
      c.fillStyle=fill
      c.fill()
    }
    if(width>0) {
      c.lineWidth=width*this.weight
      c.strokeStyle=stroke
      if(dashed)c.setLineDash([5,6])
      c.stroke()
      if(dashed)c.setLineDash([])
    }
  }
  line(a:Point,b:Point,color=pale,width=1.6,dashed=false) {
    this.path([a,b],color,width,undefined,dashed)
  }
  poly(points:Point[],color=mint,opacity='24',width=2) {
    this.path(points,color,width,color+opacity)
  }
  guide(a:Point,b:Point,color=pale+'aa') {
    this.line(a,b,color,1.15,true)
  }
  circle(o:Point,r:number,color=mint,fill?:string,width=1.8) {
    const c=this.ctx
    c.beginPath()
    c.arc(...o,r,0,tau)
    if(fill){ c.fillStyle=fill; c.fill() }
    if(width>0){ c.lineWidth=width*this.weight; c.strokeStyle=color; c.stroke() }
  }
  arc(o:Point,r:number,a:number,d:number,color:string,width=1.8) {
    const c=this.ctx
    c.beginPath()
    c.arc(...o,r,a,a+d,d<0)
    c.strokeStyle=color
    c.lineWidth=width*this.weight
    c.stroke()
  }
  dot(o:Point,color=mint,r=4.2) {
    this.circle(o,r*2.35,color,color+'20',0)
    this.circle(o,r,color,color,0)
    this.circle(o,r*.4,white,white,0)
  }
  label(o:Point,label:string,color=white,size=16) {
    const c=this.ctx
    c.font='500 '+(size*this.weight)+'px "Segoe UI","Microsoft YaHei",sans-serif'
    c.textAlign='center'
    c.textBaseline='middle'
    c.fillStyle=color
    c.strokeStyle='#0b1722df'
    c.lineJoin='round'
    c.lineWidth=4
    c.strokeText(label,...o)
    c.fillText(label,...o)
  }
  right(o:Point,theta:number,size=12) {
    const a=polar(o,size,theta),b=polar(o,size,theta+pi/2)
    this.path([a,polar(a,size,theta+pi/2),b],pale,1.2)
  }
  mark(o:Point,r:number,start:number,end:number,color:string) {
    const d=end-start
    const points = list(26,i=>polar(o,r,start+i*d/25))
    this.poly([o,...points],color,'36',0)
    this.path(points,color,1.6)
  }
}
