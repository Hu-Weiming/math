import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type CSSProperties } from 'react'
import { ChevronLeft, ChevronRight, MousePointer2, Pause, Play, RotateCcw } from 'lucide-react'
import type { Topic } from '../types'
import { curves } from './curves'
import { fractals } from './fractals'
import { focus, focalPoints, magnification } from './escape'
import { Pen, clamp, TAU, trim, type Point, type Scene, type Interaction, type Readouts } from './pen'
import './patterns.css'

const handAtStart=(id:string): Interaction=>({
  points:[[102,343],[202,54],[553,366],[700,71]],
  center:focalPoints[id]??[0,0],
  dragging:false,
})

function Range({name,min,max,step,value,onValue}:{name:string;min:number;max:number;step:number;value:number;onValue:(n:number)=>void}){
  const style={'--pat-fill':100*(value-min)/(max-min)+'%'} as CSSProperties
  return <input className="pat-range" type="range" aria-label={name} style={style} min={min} max={max} step={step} value={value} onChange={e=>onValue(Number(e.currentTarget.value))}/>
}

export default function Patterns({topic}:{topic:Topic}){
  const {id}=topic
  const scene:Scene=topic.category==='curves'?curves[id]:fractals[id]
  const {controls, duration=10, start=.37, steps, hint}=scene
  const isZoom=id in focalPoints
  const limit=steps??1
  const [values, setValues]=useState(()=>controls.map(c=>c[3]))
  const [position, setPosition]=useState(start)
  const [playing, play]=useState(()=>!scene.paused && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [speed, setSpeed]=useState(1)
  const [hand,setHand]=useState(()=>handAtStart(id))
  const dragTarget=useRef(-1)
  const [readings, show]=useState<Readouts>([])
  const canvas=useRef<HTMLCanvasElement>(null)
  const [visible,setVisible]=useState(true)
  const [sizing,resize]=useState(0)
  const [busy, markBusy]=useState(false)
  const delay=useRef<number|undefined>(undefined)
  const moving=playing||busy||hand.dragging
  const slowDraw=()=>{
    if(!isZoom)return
    markBusy(true)
    window.clearTimeout(delay.current)
    delay.current=window.setTimeout(()=>markBusy(false),160)
  }
  useLayoutEffect(()=>{
    const el=canvas.current!
    const size=new ResizeObserver(()=>resize(s=>s+1))
    const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting))
    size.observe(el)
    observer.observe(el)
    return ()=>{
      size.disconnect()
      observer.disconnect()
      window.clearTimeout(delay.current)
    }
  },[])
  useLayoutEffect(()=>{
    const el=canvas.current!
    const ctx=el.getContext('2d')
    if(!ctx||!el.clientWidth||!visible)return
    const w=Math.round(el.clientWidth*Math.min(2,window.devicePixelRatio||1)), h=Math.round(w*444/800)
    if(el.width!==w||el.height!==h){el.width=w;el.height=h}
    const pen=new Pen(ctx,moving,el.clientWidth<560)
    ctx.clearRect(0,0,800,444)
    ctx.save()
    const results=scene.paint(pen,position,values,hand)
    ctx.restore()
    show(results)
  },[scene,position,values,sizing,hand,moving,visible])

  // Discrete recursion stages advance once per interval. Continuous motion
  // measures wall time without jumping over frames after a hidden tab resumes.
  const timeRef=useRef(position)
  timeRef.current=position
  useEffect(()=>{
    if(!playing||!visible)return
    if(steps){
      const interval=window.setInterval(()=>{
        if(document.hidden)return
        const next=Math.min(steps,timeRef.current+1)
        setPosition(next)
        if(next===steps)play(false)
      },1000*duration/speed/steps)
      return ()=>window.clearInterval(interval)
    }
    let frame=0, previous=performance.now(), elapsed=timeRef.current
    function tick(now:number){
      const delta=now-previous
      if(delta>=(isZoom?72:20)){
        elapsed+=Math.min(100,delta)*speed/(duration*1000)
        previous=now
        if(isZoom&&elapsed>=1){setPosition(1);play(false);return}
        elapsed%=1
        setPosition(elapsed)
      }
      frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
    return ()=>cancelAnimationFrame(frame)
  },[playing,speed,steps,duration,visible,isZoom])

  function seek(value:number){
    play(false)
    setPosition(clamp(value,0,limit))
    slowDraw()
  }
  function reset(){
    play(false)
    setPosition(start)
    setHand(handAtStart(id))
    setSpeed(1)
    setValues(controls.map(c=>c[3]))
  }
  function change(index:number,value:number){
    setValues(old=>old.map((v,i)=>i===index?value:v))
    slowDraw()
  }
  function toggle(){
    if(!playing&&position===limit)setPosition(0)
    play(!playing)
  }
  function interact(e:ReactPointerEvent<HTMLCanvasElement>){
    const bounds=e.currentTarget.getBoundingClientRect()
    const x=(e.clientX-bounds.left)*800/bounds.width, y=(e.clientY-bounds.top)*444/bounds.height
    const down=e.type==='pointerdown'
    if(!scene.drag || (!down&&!e.currentTarget.hasPointerCapture(e.pointerId)))return
    if(isZoom){
      if(!down)return
      const center=focus(id,position,hand.center,[x,y])
      setHand({...hand,center})
      seek(position+1/14)
      return
    }
    if(id==='bezier'){
      if(down){
        const distances=hand.points.map(([u,v])=>Math.hypot(u-x,v-y))
        const nearest=Math.min(...distances)
        if(nearest>Math.max(32,22000/bounds.width))return
        dragTarget.current=distances.indexOf(nearest)
      }
      const q:Point=[clamp(x,28,754),clamp(y,40,416)]
      const points=hand.points.slice()
      points[dragTarget.current]=q
      setHand({...hand,points,dragging:true})
    }else if(id==='sine'){
      seek(x>330?(x-344)/394:((Math.atan2(222-y,x-176)/TAU+1)%1))
    }
    if(down)e.currentTarget.setPointerCapture(e.pointerId)
  }

  const stride=steps?1:isZoom?1/14:1/40
  const current=isZoom?trim(magnification(position),1)+'×':steps?position+' / '+limit:Math.round(100*position)+'%'
  const timeline=steps?'递归进度':isZoom?'放大倍率':'播放进度'

  return <div className="pat-panel">
    <div className="pat-stage">
      <canvas width="800" height="444" className={scene.drag?isZoom?'pat-zoom':'pat-drag':''} ref={canvas}
        aria-label={topic.title+'数学演示'} onPointerDown={interact} onPointerMove={interact}
        onLostPointerCapture={()=>{if(hand.dragging)setHand({...hand,dragging:false})}}/>
    </div>
    {hint&&<div className="pat-hint"><MousePointer2 size={14}/>{hint}</div>}
    <div className="pat-readings">
      {readings.map(([name,value])=><div key={name}><span>{name}</span><b>{value}</b></div>)}
    </div>
    <div className="pat-controls">
      <div className="pat-transport">
        <button className="pat-play" onClick={toggle} title={playing?'暂停':'播放'} aria-label={playing?'暂停':'播放'}>{playing?<Pause fill="currentColor"/>:<Play fill="currentColor"/>}</button>
        <button onClick={()=>seek(position-stride)} disabled={position<=0} aria-label="上一步" title="上一步"><ChevronLeft/></button>
        <div className="pat-progress">
          <Range name={timeline} min={0} max={limit} value={position} step={steps?1:.001} onValue={seek}/>
          <span>{current}</span>
        </div>
        <button onClick={()=>seek(position+stride)} disabled={position>=limit} aria-label="下一步" title="下一步"><ChevronRight/></button>
        <select aria-label="播放速度" value={speed} onChange={e=>setSpeed(Number(e.currentTarget.value))}>
          {[.25,.5,1,1.5,2].map(v=><option key={v} value={v}>{v}×</option>)}
        </select>
        <button className="pat-reset" onClick={reset} title="重置" aria-label="重置"><RotateCcw/><span>重置</span></button>
      </div>
      {controls.length>0&&<div className="pat-params">
        {controls.map(([name,min,max,_,step=1,unit=''],i)=><div key={name} className="pat-param">
          {typeof unit==='string'?
            <>
              <div>{name}<b>{trim(values[i],4)}{unit}</b></div>
              <Range name={name} min={min} max={max} step={step} value={values[i]} onValue={n=>change(i,n)}/>
            </>:<>
              <div>{name}</div>
              <div className="pat-buttons">{unit.map((text,index)=>
                <button key={text} aria-pressed={values[i]===index} onClick={()=>change(i,index)}>{text}</button>
              )}</div>
            </>
          }
        </div>)}
      </div>}
    </div>
  </div>
}
