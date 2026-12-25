import { useEffect, useRef, useState } from 'react'
import { Curve, TubeGeometry, Vector3 } from 'three'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { wantsMotion } from './trefoil'

const tau = 2 * Math.PI
class Trefoil extends Curve<Vector3> {
  constructor(){super()}
  getPoint(u:number, target = new Vector3()){
    const t = tau*u
    return target.set(Math.sin(t)+2*Math.sin(2*t), Math.cos(t)-2*Math.cos(2*t), -Math.sin(3*t))
  }
}

type V = {x:number,y:number,z:number}
type Ring = { index:number, depth:number, pts:V[] }
type Ctx = CanvasRenderingContext2D

// Sample a parallel-transport frame along the curve once. The camera is the
// only moving part, so a paused view needs no redraw until the user drags.
function tube(radius:number, segments:number, sides:number) {
  const geometry = new TubeGeometry(new Trefoil(), segments, radius, sides, true)
  const attr = geometry.getAttribute('position')
  const rings:Ring[] = Array.from({length:segments}, (_, index)=>({
    index, depth:0, pts: Array.from({length:sides},()=>({x:0,y:0,z:0}))
  }))
  const ordered = rings.slice()
  const palette = Array.from({length:256},(_,i)=>{
    const u = i/255
    const a = [74, 255, 205], b = [65, 213, 255], c = [157, 132, 255]
    const rgb = a.map((v,j)=>Math.round(u < .48 ? v + (b[j]-v)*u/.48 : b[j]+(c[j]-b[j])*(u-.48)/.52))
    return 'rgb('+rgb.join(',')+')'
  })
  return (ctx:Ctx, rx:number, ry:number, rz:number, zoom:number)=>{
    const cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz)
    let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity
    for (const r of rings) {
      let depth=0
      for(let j=0;j<sides;j++){
        const k=r.index*(sides+1)+j, p=r.pts[j]
        const x=attr.getX(k), y=attr.getY(k), z=attr.getZ(k)
        const a=x*cy+z*sy, b=z*cy-x*sy, d=y*cx-b*sx
        p.z=y*sx+b*cx
        depth+=p.z
        const f=zoom*60/(1-p.z*.028)
        p.x=(a*cz-d*sz)*f
        p.y=-(a*sz+d*cz)*f
        minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x)
        minY=Math.min(minY,p.y);maxY=Math.max(maxY,p.y)
      }
      r.depth=depth/sides
    }
    ordered.sort((a,b)=>a.depth-b.depth)
    ctx.save()
    // Keep the silhouette inside the viewport at every camera angle.
    const scale=Math.min(.98,375/(maxY-minY),495/(maxX-minX))
    ctx.scale(scale,scale)
    ctx.translate(-(minX+maxX)*.5,-(minY+maxY)*.5)
    ctx.lineJoin='round'
    for(const r of ordered) {
      const p=r.pts, prev=rings[(r.index+segments-1)%segments].pts
      const mid=(p[0].x+p[sides/2].x)/2
      const h=Math.min(255,Math.max(0,Math.round(118+mid*.67+(p[0].y+p[sides/2].y)*.17)))
      const light=Math.min(1,Math.max(.35,.76+r.depth*.18))
      ctx.beginPath()
      for(const v of p) ctx.lineTo(v.x,v.y)
      ctx.closePath()
      ctx.fillStyle='#041524'
      ctx.globalAlpha=.14
      ctx.fill()
      ctx.strokeStyle=palette[h]
      ctx.globalAlpha=light*.95
      ctx.lineWidth=1.05
      ctx.stroke()
      ctx.beginPath()
      for(let j=0;j<sides;j+=2){
        ctx.moveTo(prev[j].x,prev[j].y)
        ctx.lineTo(p[j].x,p[j].y)
      }
      ctx.globalAlpha=.45*light
      ctx.lineWidth=.58
      ctx.stroke()
    }
    ctx.restore()
  }
}


export function MotionArt({playing, radius=.665, speed=1, reset=0, kind='trefoil', onDrag}:{
  playing:boolean; radius?:number; speed?:number; reset?:number; kind?:string; onDrag?:()=>void
}){
  const canvas=useRef<HTMLCanvasElement>(null)
  const rotation=useRef({x:0,y:0,t:0})
  const refresh=useRef<()=>void>(()=>{})
  const drag=useRef<{x:number,y:number}|null>(null)
  const mode=useRef({playing,speed})
  useEffect(()=>{ mode.current={playing,speed};refresh.current() },[playing,speed])
  useEffect(()=>{
    rotation.current={x:0,y:0,t:0}
    refresh.current()
  },[reset,kind])
  useEffect(()=>{
    const element=canvas.current!, ctx=element.getContext('2d')!
    const plot=tube(radius, 348, 40)
    let frame=0, last=0, visible=true, w=0, h=0
    function paint(time:number){
      frame=0
      if(!visible || w<=0 || h<=0)return
      const r=rotation.current
      if(mode.current.playing && !drag.current) {
        r.t+=Math.min((time-last)*.001,.05)*mode.current.speed
      }
      last=time
      const f=Math.min(w/540,h/426)
      ctx.setTransform(1,0,0,1,w/2,h/2)
      ctx.clearRect(-w/2,-h/2,w,h)
      ctx.scale(f,f)
      if(kind==='trefoil') {
        plot(ctx, .49+Math.sin(r.t*.55)*.15+r.x, -.10+Math.sin(r.t*.43)*.24+r.y, .17+r.t*.11, 1.12)
      } else if(kind==='spirograph'){
        const grad=ctx.createLinearGradient(-170,-100,160,100)
        grad.addColorStop(0,'#ffa76c');grad.addColorStop(.55,'#ffdf98');grad.addColorStop(1,'#ff809b')
        ctx.strokeStyle=grad
        ctx.lineWidth=.9
        ctx.globalAlpha=.83
        ctx.rotate(r.t*.13+r.y)
        const angle=r.t*.29+r.x
        ctx.beginPath()
        for(let i=0;i<=12500;i++){
          const t=i/12500*tau*47
          ctx.lineTo(112*Math.cos(t)+84*Math.cos(t*83/47+angle),112*Math.sin(t)-84*Math.sin(t*83/47+angle))
        }
        ctx.stroke()
      } else {
        ctx.rotate(Math.sin(r.y)*.15)
        for(let n=0;n<96;n++){
          const t=r.t*.28+n*.013+r.x
          ctx.beginPath()
          for(let i=0;i<=680;i++){
            const a=i/680*tau
            ctx.lineTo(185*Math.cos(a*3+t),158*Math.sin(a*2+t*.4))
          }
          ctx.strokeStyle='hsl('+(245+n*.7)+',100%,76%)'
          ctx.lineWidth=.65
          ctx.globalAlpha=.68
          ctx.stroke()
        }
      }
      if(mode.current.playing)request()
    }
    function request(){ if(!frame && visible)frame=requestAnimationFrame(paint) }
    refresh.current=request
    const resizer=new ResizeObserver(()=>{
      const ratio=Math.min(window.devicePixelRatio||1,2)
      w=element.width=Math.round(element.clientWidth*ratio)
      h=element.height=Math.round(element.clientHeight*ratio)
      request()
    })
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request()})
    resizer.observe(element);observer.observe(element)
    return ()=>{observer.disconnect();resizer.disconnect();cancelAnimationFrame(frame)}
  },[radius,kind])
  return <canvas className="motion-art" ref={canvas} aria-label="拖动或使用方向键调整图形" tabIndex={0}
    onPointerDown={e=>{drag.current={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId)}}
    onPointerMove={e=>{
      const d=drag.current
      if(!d)return
      rotation.current.x+=(e.clientY-d.y)*.008
      rotation.current.y+=(e.clientX-d.x)*.008
      d.x=e.clientX;d.y=e.clientY;refresh.current();onDrag?.()
    }}
    onLostPointerCapture={()=>{drag.current=null}}
    onKeyDown={e=>{
      if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return
      e.preventDefault()
      rotation.current.y+=e.key==='ArrowLeft'?-.12:e.key==='ArrowRight'?.12:0
      rotation.current.x+=e.key==='ArrowUp'?-.12:e.key==='ArrowDown'?.12:0
      refresh.current()
    }}/>
}

export function KnotLab(){
  const [playing,setPlaying]=useState(wantsMotion)
  const [radius,setRadius]=useState(.665)
  const [speed,setSpeed]=useState(1)
  const [reset,setReset]=useState(0)
  return <div className="knot-lab">
    <MotionArt playing={playing} radius={radius} speed={speed} reset={reset} />
    <div className="lab-controls">
      <button className="primary" onClick={()=>setPlaying(!playing)}>{playing?<Pause/>:<Play/>}{playing?'暂停':'播放'}</button>
      <label>管径 <input type="range" min=".08" max=".78" step=".005" value={radius} onChange={e=>setRadius(+e.target.value)}/></label>
      <label>速度 <input type="range" min=".25" max="3" step=".25" value={speed} onChange={e=>setSpeed(+e.target.value)}/> {speed}×</label>
      <button className="secondary" onClick={()=>{setReset(reset+1);setRadius(.665);setSpeed(1);setPlaying(false)}}><RotateCcw/>重置</button>
    </div>
  </div>
}
