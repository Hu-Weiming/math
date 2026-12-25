import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent, CSSProperties } from 'react'
import { Pause, Play, RotateCcw, MoveHorizontal, Orbit, StepBack, StepForward } from 'lucide-react'
import type { Topic } from '../types'
import { drawSolid, solidControls } from './solid'
import { drawFlat, flatControls, mirrorRoute } from './flat'
import { Ink, clamp, max, min, type Evidence } from './ink'
import './geometry.css'

const clicks:Record<string,number>={pi:9,polygon:12,euler:9,clock:60,dual:12}
const secondarySteps:Record<string,number>={'circle-area':29,track:5,clock:11}
const secondaryDrag=['triangle-area','triangle-perimeter','triangle-angles']
const landmarks:Record<string,[string,number,number?]>={
  'triangle-area':['完成拼合',1], 'triangle-angles':['拼出平角',1], 'triangle-perimeter':['走完一圈',1],
  parallelogram:['拼成矩形',1],trapezoid:['完成拼合',1],
  'circle-area':['64 等分',1,1],cone:['转满一周',1],torus:['转满一周',1],
  'cone-area':['摊开扇形',1], 'cylinder-net':['展开标签',1],
  'cube-net':['合上纸盒',1], 'cube-section':['切过中心',.5], 'sphere-section':['切过球心',.5],
  'sphere-cap':['截出半球',.5], 'sphere-volume':['移至半高',.5], 'cone-volume':['移至半高',.5],
  glass:['水位一半',.5], water:['水位一半',.5],pi:['96 边形',4/9],
  pythagoras:['3 · 4 · 5',1/3], clock:['三点一刻',.25,3/11], paper:['取 √2',Math.SQRT2-1],
  circumcircle:['直角三角形',35/114],dual:['完成连线',1],
  reflection:['最短路线',0], 'sphere-zone':['对齐赤道',.5]
}
const snap=(n:number,count?:number)=>count?Math.round(n*count)/count:n

export default function Geometry({topic}:{topic:Topic}) {
  const {id}=topic
  const solid=topic.category==='solid'
  const [label,label2,p0=.51,q0=.5]=(solid?solidControls:flatControls)[id]
  const [p,setP]=useState(p0),[q,setQ]=useState(q0)
  const [playing,setPlaying]=useState(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches)
  const initialPitch=(id==='cube-net'||id==='cone-area') ? .66 : .38
  const initialYaw=id==='cube-section' ? .48 : id==='sphere-volume' ? -.37 : .58
  const [yaw,setYaw]=useState(initialYaw),[pitch,setPitch]=useState(initialPitch)
  const [reading,read]=useState<Evidence>({value:'',metrics:[]})
  const [size,setSize]=useState([0,0])
  const canvas=useRef<HTMLCanvasElement>(null)
  const drag=useRef<{x:number;y:number;pointer:number;p:number;q:number;yaw:number;pitch:number}|null>(null)
  const progress=useRef(p0)
  const direction=useRef(1)
  const slide=(t:number)=>{
    progress.current=clamp(t)
    setP(progress.current)
    setPlaying(false)
  }
  const preset=landmarks[id]
  const count=clicks[id]
  const secondary=secondarySteps[id]
  const u=snap(p,count),v=snap(q,secondary)

  useEffect(()=>{
    if(!playing)return
    let frame=0,last=0,restUntil=0
    const draw=(now:number)=>{
      if(!last)last=now
      if(now-last>=29){
        if(now>=restUntil){
          const dt=min(75,now-last)
          let next=progress.current+direction.current*dt/(count?max(9500,count*500):7800)
          if(next>=1||next<=0){
            direction.current=next>=1?-1:1
            restUntil=now+1150
            next=clamp(next)
          }
          progress.current=next
          setP(snap(next,count))
        }
        last=now
      }
      frame=requestAnimationFrame(draw)
    }
    frame=requestAnimationFrame(draw)
    return ()=>cancelAnimationFrame(frame)
  },[playing,count])

  useLayoutEffect(()=>{
    const target=canvas.current!
    const observer=new ResizeObserver(([entry])=>{
      const {width,height}=entry.contentRect
      setSize([width,height])
    })
    observer.observe(target)
    return ()=>observer.disconnect()
  },[])
  useLayoutEffect(()=>{
    const element=canvas.current!
    const ctx=element.getContext('2d')
    if(!ctx||!size[0])return
    const ratio=min(devicePixelRatio||1,2.5)
    const w=Math.round(size[0]*ratio),h=Math.round(size[1]*ratio)
    if(element.width!==w)element.width=w
    if(element.height!==h)element.height=h
    const scale=min(w/680,h/400)
    ctx.setTransform(1,0,0,1,0,0)
    ctx.clearRect(0,0,w,h)
    ctx.setTransform(scale,0,0,scale,w/2,h/2)
    ctx.lineJoin='round'
    ctx.lineCap='round'
    const pen=new Ink(ctx,min(1.47,max(1,ratio/scale)))
    read(solid?drawSolid(pen,id,u,v,yaw,pitch):drawFlat(pen,id,u,v))
  },[u,v,yaw,pitch,id,solid,size])

  function onPointer(e:PointerEvent<HTMLCanvasElement>){
    if(e.button!==0)return
    drag.current={x:e.clientX,y:e.clientY,pointer:e.pointerId,p,q,yaw,pitch}
    e.currentTarget.setPointerCapture(e.pointerId)
    if(!solid)setPlaying(false)
  }
  function onMove(e:PointerEvent<HTMLCanvasElement>){
    const start=drag.current
    if(!start||start.pointer!==e.pointerId)return
    const dx=e.clientX-start.x,dy=e.clientY-start.y
    if(solid){
      setYaw(start.yaw+dx*.011)
      setPitch(max(-1.44,min(1.44,start.pitch+dy*.009)))
      return
    }
    const span=min(size[0]/680,size[1]/400)
    if(secondaryDrag.includes(id)){
      const width=id==='triangle-area'?148:id==='triangle-angles'?308:252
      setQ(clamp(start.q+dx/(span*width)))
    }else if(id==='circumcircle'){
      slide(start.p+(dx-dy)/(span*170))
    }else{
      slide(start.p+dx/(span*420))
    }
  }
  function restore(){
    slide(p0)
    setQ(q0)
    setYaw(initialYaw)
    setPitch(initialPitch)
    direction.current=1
  }
  const step=1/(count||20)
  const setLandmark=()=>{
    slide(id==='reflection' ? mirrorRoute(v).parameter : preset[1])
    if(preset[2]!==undefined)setQ(preset[2])
    if(id==='cone-area')setPitch(1.4)
  }
  function slider(name:string,value:number,text:string,update:(n:number)=>void,steps?:number){
    return <label className="geo-slider">
      <span>{name}<output>{text}</output></span>
      <input type="range" min={0} max={steps||1000} step={1} value={Math.round(value*(steps||1000))}
        aria-label={name} aria-valuetext={text}
        onChange={e=>update(+e.currentTarget.value/(steps||1000))}
        style={{'--geo-progress':(value*100)+'%'} as CSSProperties}/>
    </label>
  }
  const hint=solid?'拖动画面旋转':secondaryDrag.includes(id)?'左右拖动顶点':'左右拖动演示'
  const toggle=playing?'暂停动画':'播放动画'
  return <section className="geo-exhibit" aria-label={topic.title+'交互演示'}>
    <div className="geo-art">
      <canvas ref={canvas} aria-label={topic.title+'动态示意图'} role="img"
        className={solid?'geo-3d':''} onPointerDown={onPointer} onPointerMove={onMove}
        onLostPointerCapture={()=>{drag.current=null}}/>
      <span className="geo-hint">{solid?<Orbit size={15}/>:<MoveHorizontal size={15}/>}{hint}</span>
      {preset&&<button className="geo-preset" onClick={setLandmark}>{preset[0]}</button>}
    </div>
    <div className="geo-readout">
      {reading.metrics.map(([name,value])=><div key={name}><span>{name}</span><strong>{value}</strong></div>)}
    </div>
    <div className="geo-controls">
      <div className="geo-buttons">
        <button aria-label="上一步" title="上一步" disabled={u<=0} onClick={()=>slide(u-step)}><StepBack/></button>
        <button className="geo-play" aria-label={toggle} title={toggle} onClick={()=>setPlaying(!playing)}>
          {playing?<Pause fill="currentColor"/>:<Play fill="currentColor"/>}
        </button>
        <button aria-label="下一步" title="下一步" disabled={u>=1} onClick={()=>slide(u+step)}><StepForward/></button>
        <button aria-label="重置演示" title="重置演示" onClick={restore}><RotateCcw/></button>
      </div>
      {slider(label,u,reading.value,slide,count)}
      {label2&&slider(label2,v,reading.value2??'',n=>{setPlaying(false);setQ(n)},secondary)}
    </div>
  </section>
}
