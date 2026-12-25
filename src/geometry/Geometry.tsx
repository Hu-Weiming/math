import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { caption } from './caption'
import type { Topic } from '../types'
import { drawSolid, solidControls } from './solid'
import { drawFlat, flatControls, mirrorRoute } from './flat'
import { Ink, clamp, max, min, type Evidence } from './ink'
import './geometry.css'

const frames:Record<string,[number,number]>={
  'triangle-area':[516,348],'triangle-perimeter':[632,352],'triangle-angles':[628,448],
  pi:[640,390],trapezoid:[518,378],parallelogram:[536,302],pythagoras:[354,366],
  polygon:[358,354],circumcircle:[392,388],'inscribed-angle':[391,385],reflection:[630,388],
  clock:[355,355],pizza:[368,349],paper:[619,388],similar:[622,306],track:[560,300],
  'sphere-volume':[594,358],'cone-area':[448,438],'cylinder-net':[440,421],
  'sphere-section':[354,354],'sphere-cap':[354,354],'sphere-zone':[338,345],
  'cube-net':[392,393],'cube-section':[384,379],cone:[364,345],dual:[386,386],
}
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
  pythagoras:['边长 3、4、5',.4], clock:['三点一刻',.25,3/11], paper:['取 √2',Math.SQRT2-1],
  circumcircle:['直角三角形',35/114],dual:['完成连线',1],
  reflection:['最短路线',0], 'sphere-zone':['对齐赤道',.5]
}
const snap=(n:number,count?:number)=>count?Math.round(n*count)/count:n

export default function Geometry({topic}:{topic:Topic}) {
  const {id}=topic
  const solid=topic.category==='solid'
  const [label,label2,,q0=.5]=(solid?solidControls:flatControls)[id]
  const p0=0
  const [show,setShow]=useState(false)
  const [p,setP]=useState<number>(p0),[q,setQ]=useState(q0)
  const [playing,setPlaying]=useState(false)
  const initialPitch=id==='cube-net'?1.42:id==='cone-area'?.66:.38
  const initialYaw=id==='cube-section' ? .48 : id==='sphere-volume' ? -.37 : id==='cube-net'?0:.58
  const [yaw,setYaw]=useState(initialYaw),[pitch,setPitch]=useState(initialPitch)
  const [reading,read]=useState<Evidence>({value:'',metrics:[]})
  const [size,setSize]=useState([0,0])
  const canvas=useRef<HTMLCanvasElement>(null)
  const drag=useRef<{x:number;y:number;pointer:number;p:number;q:number;yaw:number;pitch:number}|null>(null)
  const progress=useRef<number>(p0)
  const slide=(t:number)=>{
    progress.current=clamp(t)
    setP(progress.current)
    setPlaying(false)
  }
  const preset=landmarks[id]
  const count=clicks[id]
  const secondary=secondarySteps[id]
  const u=id==='dual'||id==='pi'?p:snap(p,count),v=snap(q,secondary)

  useEffect(()=>{
    if(!playing)return
    let frame=0,last=0
    const draw=(now:number)=>{
      const dt=last?min(64,now-last):0
      last=now
      const duration=count?max(8000,count*260):7500
      const next=clamp(progress.current+dt/duration)
      progress.current=next
      setP(next)
      if(next===1)setPlaying(false)
      else frame=requestAnimationFrame(draw)
    }
    frame=requestAnimationFrame(draw)
    return ()=>cancelAnimationFrame(frame)
  },[playing,count])

  const [frameWidth,frameHeight]=frames[id]??(solid?[378,364]:[536,366])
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
    const scale=min(w/frameWidth,h/frameHeight)
    ctx.setTransform(1,0,0,1,0,0)
    ctx.clearRect(0,0,w,h)
    ctx.setTransform(scale,0,0,scale,w/2,h/2)
    ctx.lineJoin='round'
    ctx.lineCap='round'
    const pen=new Ink(ctx,min(1.65,max(1,ratio/scale)))
    let pan=yaw,tilt=pitch
    if(id==='cone-area'||id==='cylinder-net'){
      const flatTilt=id==='cone-area'?Math.PI/2:0
      pan-=initialYaw*u
      tilt+=(flatTilt-initialPitch)*u
    }else if(id==='cube-net'){
      pan+=.58*u
      tilt-=.92*u
    }
    read(solid?drawSolid(pen,id,u,v,pan,tilt):drawFlat(pen,id,u,v))
  },[u,v,yaw,pitch,id,solid,size])

  function onPointer(e:PointerEvent<HTMLCanvasElement>){
    if(e.button!==0||!e.isPrimary)return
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
      setPitch(start.pitch+dy*.009)
      return
    }
    const span=min(size[0]/frameWidth,size[1]/frameHeight)
    if(secondaryDrag.includes(id)){
      const width=id==='triangle-area'?148*1.35:id==='triangle-angles'?308:252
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
  }
  const steps=count||({cone:4,torus:4,pythagoras:5,'triangle-angles':4,'triangle-area':4,'circle-area':4,parallelogram:4,trapezoid:4,'cube-net':4,'cone-area':4,'cylinder-net':4}[id]??10)
  const setLandmark=()=>{
    slide(id==='reflection' ? mirrorRoute(v).parameter : preset[1])
    if(preset[2]!==undefined)setQ(preset[2])
    if(id==='cone-area'||id==='cylinder-net'){
      setPitch(initialPitch)
      setYaw(initialYaw)
    }
  }
  function slider(name:string,value:number,text:string,update:(n:number)=>void,steps?:number){
    return <label className="geo-slider">
      <span>{name}<output>{text}</output></span>
      <input type="range" min={0} max={steps||1000} step={1} value={Math.round(value*(steps||1000))}
        aria-label={name} aria-valuetext={text}
        onChange={e=>update(+e.currentTarget.value/(steps||1000))}
        />
    </label>
  }
  const hint=solid?'拖动画面旋转':secondaryDrag.includes(id)?'左右拖动顶点':'左右拖动演示'
  const toggle=playing?'暂停':p>=1?'再播一次':p===0?'播放':'继续播放'
  const bg=['cone','cone-area','pizza','clock','torus'].includes(id)?'geo-warm':
      ['sphere-section','sphere-zone','sphere-cap','sphere-volume','water','glass','pi','reflection'].includes(id)?'geo-cool':''
  function togglePlay(){
    if(p>=1)slide(0)
    setPlaying(!playing)
  }
  return <section className="geo-exhibit" aria-label={topic.title+'交互演示'}>
    <div className={`geo-art ${bg}`}>
      <canvas ref={canvas} aria-label={topic.title+'动态示意图'} role="img"
        className={solid?'geo-3d':''} onPointerDown={onPointer} onPointerMove={onMove}
        onLostPointerCapture={()=>{drag.current=null}}/>
      <p>{reading.value&&caption(id,u,v,reading)}</p>
    </div>
    <div className="geo-controls">
      <button className="geo-play" aria-label={playing?'暂停动画':p>=1?'再播一次':'播放动画'} onClick={togglePlay}>{toggle}</button>
      <button disabled={u<=0} onClick={()=>slide((Math.ceil(u*steps-1e-7)-1)/steps)}>上一步</button>
      {slider(label,u,reading.value,slide,count)}
      <button disabled={u>=1} onClick={()=>slide((Math.floor(u*steps+1e-7)+1)/steps)}>下一步</button>
      <button onClick={restore}>重置</button>
    </div>
    <div className="geo-more">
      {label2&&slider(label2,v,reading.value2??'',n=>{setPlaying(false);setQ(n)},secondary)}
      <span className="geo-hint">{hint}</span>
      {preset&&<button className="geo-preset" onClick={setLandmark}>{preset[0]}</button>}
      <button className="geo-values" aria-expanded={show} onClick={()=>setShow(!show)}>{show?'收起数值':'看数值'}</button>
    </div>
    {show&&<div className="geo-readout">
      {reading.metrics.map(([name,value])=><span key={name}>{name}<b>{value}</b></span>)}
    </div>}
  </section>
}
