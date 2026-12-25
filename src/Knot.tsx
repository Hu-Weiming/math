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
      const light=Math.min(1,Math.max(.35,.76+r.depth*.18))
      ctx.beginPath()
      for(const v of p) ctx.lineTo(v.x,v.y)
      ctx.closePath()
      ctx.fillStyle='#d1eadf'
      ctx.globalAlpha=.36
      ctx.fill()
      ctx.strokeStyle='#06604f'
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


function MotionArt({playing,radius,speed,reset}:{
  playing:boolean; radius:number; speed:number; reset:number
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
  },[reset])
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
      plot(ctx, .49+Math.sin(r.t*.55)*.15+r.x, -.10+Math.sin(r.t*.43)*.24+r.y, .17+r.t*.11, 1.12)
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
  },[radius])
  return <canvas className="motion-art" ref={canvas} aria-label="拖动或使用方向键调整图形" tabIndex={0}
    onPointerDown={e=>{drag.current={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId)}}
    onPointerMove={e=>{
      const d=drag.current
      if(!d)return
      rotation.current.x+=(e.clientY-d.y)*.008
      rotation.current.y+=(e.clientX-d.x)*.008
      d.x=e.clientX;d.y=e.clientY;refresh.current()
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
    <p className="knot-caption">拖动绳结，看看哪一段绳子从下面穿过。</p>
    <div className="lab-controls">
      <button className="primary" onClick={()=>setPlaying(!playing)}>{playing?<Pause/>:<Play/>}{playing?'暂停':'播放'}</button>
      <label>绳子粗细 <input type="range" min=".08" max=".78" step=".005" value={radius} onChange={e=>setRadius(+e.target.value)}/></label>
      <label>速度 <input type="range" min=".25" max="3" step=".25" value={speed} onChange={e=>setSpeed(+e.target.value)}/> {speed}×</label>
      <button className="secondary" onClick={()=>{setReset(reset+1);setRadius(.665);setSpeed(1);setPlaying(false)}}><RotateCcw/>重置</button>
    </div>
  </div>
}
