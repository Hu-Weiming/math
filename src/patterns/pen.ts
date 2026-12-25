export type Point = [number, number]
export type Control = [name: string, min: number, max: number, initial: number, step?: number, unit?: string | string[]]
export interface Spec {
  controls: Control[]
  hint?: string
  duration?: number
  steps?: number
  start?: number
  paused?: boolean
  drag?: boolean
}
export type Interaction = { points: Point[]; center: Point; dragging: boolean }
export type Readouts = [string, string | number][]
export type Painter = (p: Pen, t: number, values: number[], hand: Interaction) => Readouts
export interface Scene extends Spec { paint: Painter }
export const TAU = 2 * Math.PI, DEG = Math.PI / 180
export const {cos, sin, exp, abs, sqrt, atan2, hypot, PI} = Math
export const mint = '#57efc7', sky = '#6ab9fe', purple = '#c6a1ff', orange = '#ffb47c'
export const fog = '#94b0c2', line = '#98b2c34f', white = '#e5f2fb', dark = '#0b1520'
export function polar(x: number, y: number, r: number, a: number): Point {
  return [x + r * cos(a), y + r * sin(a)]
}
export function lerp([x,y]: Point, [u,v]: Point, t: number): Point {
  return [x + t * (u-x), y + t * (v-y)]
}
export function sample(f: (s: number)=>Point, n=360, start=0, end=1): Point[] {
  return Array.from({length:n+1}, (_,i)=>f(start + (end-start)*i/n))
}
export const trim = (n: number, digits=2) => Number(n.toFixed(digits)).toString()
export function random(seed: number) {
  let k = seed
  return () => { k = Math.imul(k, 1664525) + 1013904223 | 0; return (k >>> 0) / 4294967296 }
}
export const clamp = (n:number, l:number, h:number) => Math.max(l,Math.min(h,n))
export type Ink = string | CanvasGradient

// One logical coordinate space keeps constructed points and touch targets aligned.
export class Pen {
  c: CanvasRenderingContext2D
  active: boolean
  small: boolean
  glow: CanvasGradient
  warm: CanvasGradient
  constructor(ctx: CanvasRenderingContext2D, active: boolean, small:boolean, public preview=false) {
    this.c = ctx
    this.active = active
    this.small = small
    ctx.setTransform(ctx.canvas.width/800, 0, 0, ctx.canvas.height/444, 0, 0)
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    this.glow = this.gradient([175,50], [608,378], [mint, sky, purple])
    this.warm = this.gradient([175,50], [608,378], ['#ffe3a4', '#ff957d', purple])
  }
  gradient(a:Point,b:Point, colors:string[]) {
    const g = this.c.createLinearGradient(...a,...b)
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
    return g
  }
  path(points:Point[], color:Ink, width=1.8, fill?: Ink) {
    if(!points.length) return
    const c = this.c
    c.beginPath()
    c.moveTo(...points[0])
    for(let i=1;i<points.length;i++) c.lineTo(...points[i])
    this.stroke(color,width,fill)
  }
  private stroke(color: Ink, width:number, fill?: Ink) {
    const c = this.c
    if(fill) { c.fillStyle=fill; c.fill() }
    if(width>0){ c.strokeStyle=color; c.lineWidth=width*(this.preview?1.82:this.small?1.22:1); c.stroke() }
  }
  edge(a:Point, b:Point, color: Ink=line, width=1.3) {
    this.path([a,b],color,width)
  }
  dash(a:Point, b:Point, color:Ink=fog, width=1.1){
    this.c.setLineDash([5,7])
    this.edge(a,b,color,width)
    this.c.setLineDash([])
  }
  dot([x,y]:Point, color:Ink=orange, r=5, halo=true) {
    const c = this.c
    c.beginPath()
    c.arc(x,y,r*(this.small?1.3:1),0,TAU)
    if(halo) {
      c.shadowColor = typeof color==='string' ? color : mint
      c.shadowBlur=16
    }
    this.stroke(white, halo ? 1.25 : 0, color)
    c.shadowBlur=0
  }
  circle([x,y]:Point, r:number, color:Ink=line, width=1.25, fill?:Ink) {
    const c=this.c
    c.beginPath()
    c.arc(x,y,Math.max(0,r),0,TAU)
    this.stroke(color,width,fill)
  }
  label(text:string, [x,y]:Point, color:Ink=fog, align:CanvasTextAlign='center') {
    if(this.preview)return
    const c=this.c
    c.textAlign=align
    c.textBaseline='middle'
    c.font= (this.small ? '500 21px' : '500 14px')+' ui-monospace, "Microsoft YaHei", sans-serif'
    c.fillStyle=color
    c.fillText(text,x,y)
  }
  axes(x=400,y=222) {
    this.edge([44,y],[756,y])
    this.edge([x,25],[x,419])
  }
  trace(f:(s:number)=>Point, t:number, n=500, ink:Ink=this.glow) {
    this.path(sample(f,n), '#789cbd86',1.65)
    this.path(sample(f,Math.max(2,Math.round(n*t)),0,t),ink,2.7)
    this.dot(f(t))
  }
}

export function scene(controls:Control[],paint:Painter, extras:Partial<Spec>={}): Scene {
  return {controls,paint,...extras}
}
