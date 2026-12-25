import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type KeyboardEvent } from 'react'
import type { Topic } from '../types'
import { curves } from './curves'
import { fractals } from './fractals'
import { focus, focalPoints, hasDetail, magnification } from './escape'
import { createRenderer } from './renderer'
import { caption } from './captions'
import { Pen, clamp, TAU, trim, type Point, type Interaction } from './pen'
import './patterns.css'

const handAtStart=(id:string):Interaction=>({
  points:[[102,343],[202,54],[553,366],[700,71]],
  center:focalPoints[id]??[0,0],dragging:false
})
const sceneWidths:Record<string,number>={
  sine:800,parabola:800,ellipse:586,hyperbola:780,cycloid:800,lissajous:468,bezier:800,
  fourier:570,derivative:800,integral:648,projectile:800,catenary:540,pendulum:556,
  'standing-wave':744,doppler:800,cantor:800,'sierpinski-triangle':504,dragon:764,
  'pythagoras-tree':720,terrain:800,branching:700
}
type ZoomStep={center:Point,t:number}
type Drag={id:number,x:number,y:number,point:number,angle:number,when:number}

function Range({name,min,max,step,value,onValue,levels,display}:{
  name:string;min:number;max:number;step:number;value:number;onValue:(n:number)=>void;levels?:number;display?:string
}){
  const fill=100*(value-min)/(max-min)+'%'
  return <div className="pat-slider">
    <div className="pat-track" aria-hidden="true">
      <div style={{width:fill}}/>
      {levels&&Array.from({length:levels+1},(_,i)=>
        <i key={i} className={i<=value?'filled':''} style={{left:i*100/levels+'%'}}/>)}
    </div>
    <input className="pat-range" type="range" aria-label={name} aria-valuetext={display}
      min={min} max={max} step={step} value={value}
      onChange={e=>onValue(Number(e.currentTarget.value))}
      onKeyDown={e=>{
        if(!levels || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
        e.preventDefault()
        onValue(e.key==='ArrowLeft'||e.key==='ArrowDown'?Math.ceil(value)-1:Math.floor(value)+1)
      }}/>
  </div>
}

export default function Patterns({topic}:{topic:Topic}){
  const {id}=topic
  const scene=topic.category==='curves'?curves[id]:fractals[id]
  const {controls,duration=10,start=.37,steps}=scene
  const isZoom=id in focalPoints,limit=steps??1
  const narrowScene=sceneWidths[id]??456
  const [values,setValues]=useState(()=>controls.map(c=>c[3]))
  const [position,setPosition]=useState(start)
  const [playing,play]=useState(()=>!scene.paused&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [goal,setGoal]=useState<number|null>(null)
  const [speed,setSpeed]=useState(1)
  const [hand,setHand]=useState(()=>handAtStart(id))
  const [history,save]=useState<ZoomStep[]>([])
  const [stopped,stop]=useState(false)
  const [visible,setVisible]=useState(!document.hidden)
  const [sizing,resize]=useState(0)
  const [busy,setBusy]=useState(false)
  const drag=useRef<Drag|null>(null)
  const pointIndex=useRef(0)
  const canvas=useRef<HTMLCanvasElement>(null)
  const renderer=useRef<ReturnType<typeof createRenderer>|null>(null)
  const timeRef=useRef(position)
  const timeout=useRef<number|undefined>(undefined)
  const moving=playing||goal!==null||busy||hand.dragging

  useLayoutEffect(()=>{
    const el=canvas.current!
    let onScreen=true
    const update=()=>setVisible(onScreen&&!document.hidden)
    const size=new ResizeObserver(()=>resize(x=>x+1))
    const observer=new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;update()})
    const cancelMultiTouch=(event:globalThis.PointerEvent)=>{
      if(event.pointerType==='touch'&&!event.isPrimary)drag.current=null
    }
    size.observe(el)
    observer.observe(el)
    document.addEventListener('visibilitychange',update)
    document.addEventListener('pointerdown',cancelMultiTouch,true)
    return ()=>{
      size.disconnect()
      observer.disconnect()
      document.removeEventListener('visibilitychange',update)
      document.removeEventListener('pointerdown',cancelMultiTouch,true)
      window.clearTimeout(timeout.current)
      renderer.current?.close()
    }
  },[])
  useLayoutEffect(()=>{
    timeRef.current=position
    const el=canvas.current!
    const ctx=el.getContext('2d')
    if(!ctx||!el.clientWidth||!el.clientHeight||!visible){renderer.current?.pause();return}
    const dpr=Math.min(2,devicePixelRatio||1)
    const w=Math.round(el.clientWidth*dpr),h=Math.round(el.clientHeight*dpr)
    if(el.width!==w||el.height!==h){el.width=w;el.height=h}
    if(isZoom){
      renderer.current??=createRenderer(ctx,id)
      renderer.current.draw(position,values,hand.center,moving)
      return
    }
    ctx.resetTransform()
    ctx.clearRect(0,0,w,h)
    ctx.save()
    const unit=Math.min(w/narrowScene,h/444)
    const pen=new Pen(ctx,moving,unit/dpr<.74)
    ctx.setTransform(unit,0,0,unit,w/2-400*unit,h/2-222*unit)
    const result=scene.paint(pen,position,values,hand)
    ctx.restore()
    if(!moving)el.setAttribute('aria-description',result.map(([k,v])=>k+' '+v).join('，'))
  },[scene,position,values,sizing,hand,moving,visible,id,isZoom,narrowScene])

  useEffect(()=>{
    if((!playing&&goal===null)||!visible)return
    let frame=0,previous=performance.now(),elapsed=timeRef.current
    const from=elapsed
    let progress=0,check=from
    function tick(now:number){
      const delta=clamp(now-previous,0,80)
      previous=now
      if(goal!==null){
        progress=Math.min(1,progress+delta/550)
        setPosition(from+(goal-from)*progress)
        if(progress===1){setGoal(null);return}
      }else{
        elapsed+=delta*speed*limit/(duration*1000)
        if(isZoom&&elapsed>=check){
          const el=canvas.current!
          if(!hasDetail(id,values,hand.center,elapsed,el.width/el.height)){
            stop(true);play(false);return
          }
          check=elapsed+.008
        }
        if((steps||isZoom)&&elapsed>=limit){setPosition(limit);play(false);return}
        setPosition(elapsed%limit)
      }
      frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
    return ()=>cancelAnimationFrame(frame)
  },[playing,goal,speed,steps,duration,visible,isZoom,id,limit,values,hand.center])

  function pause(){
    play(false);setGoal(null);stop(false)
  }
  function refine(){
    if(!isZoom)return
    setBusy(true)
    window.clearTimeout(timeout.current)
    timeout.current=window.setTimeout(()=>setBusy(false),70)
  }
  function seek(next:number){
    pause()
    setPosition(clamp(next,0,limit))
    refine()
  }
  function reset(){
    pause()
    setPosition(0)
    setHand(handAtStart(id))
    save([])
    if(!isZoom){
      setSpeed(1)
      setValues(controls.map(c=>c[3]))
    }
  }
  function change(index:number,value:number){
    stop(false)
    setValues(old=>old.map((v,i)=>i===index?value:v))
    refine()
  }
  function remember(){
    save(old=>[...old,{center:hand.center,t:position}])
  }
  function undo(){
    pause()
    const last=history.at(-1)
    if(!last){setPosition(Math.max(0,position-1/14));return}
    setPosition(last.t)
    setHand({...hand,center:last.center})
    save(history.slice(0,-1))
  }
  function toggle(){
    if(playing||goal!==null){pause();return}
    if(position===limit || stopped){
      setPosition(0)
      if(isZoom){setHand(handAtStart(id));save([])}
    }else if(isZoom)remember()
    stop(false);play(true)
  }
  function step(dir:number){
    if(isZoom&&dir===-1){undo();return}
    if(isZoom)remember()
    const next=steps?dir<0?Math.ceil(position)-1:Math.floor(position)+1:position+dir/(isZoom?14:40)
    if(!steps||matchMedia('(prefers-reduced-motion: reduce)').matches){seek(next);return}
    play(false);setGoal(clamp(next,0,limit))
  }
  function interact(e:PointerEvent<HTMLCanvasElement>){
    const el=e.currentTarget
    const box=el.getBoundingClientRect()
    const down=e.type==='pointerdown'
    const unit=Math.min(box.width/narrowScene,box.height/444)
    const x=(e.clientX-box.left-box.width/2)/unit+400,y=(e.clientY-box.top-box.height/2)/unit+222
    if(down){
      if(!e.isPrimary||e.button!==0||drag.current){drag.current=null;return}
      let point=-1
      if(id==='bezier'){
        const distances=hand.points.map(([u,v])=>Math.hypot(u-x,v-y))
        if(Math.min(...distances)*unit>30)return
        point=pointIndex.current=distances.indexOf(Math.min(...distances))
      }
      drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,point,angle:values[0],when:e.timeStamp}
      el.setPointerCapture(e.pointerId)
    }
    const d=drag.current
    if(!d||d.id!==e.pointerId)return
    if(isZoom){
      if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>8){drag.current=null;return}
      if(e.type==='pointerup'&&e.timeStamp-d.when<500&&position<limit){
        const center=focus(id,position,hand.center,[(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height],box.width/box.height)
        remember()
        setHand({...hand,center})
        seek(position+1/14)
      }
    }else if(id==='bezier'){
      const points=hand.points.slice()
      points[d.point]=[clamp(x,28,754),clamp(y,40,416)]
      setHand({...hand,points,dragging:true})
    }else if(id==='sine'){
      seek(x>330?(x-344)/394:((Math.atan2(222-y,x-176)/TAU+1)%1))
    }else if(id==='menger'&&!down){
      change(0,(Math.round(d.angle+(e.clientX-d.x)*.75)%360+360)%360)
    }
    if(e.type==='pointerup')cancelDrag()
  }
  function cancelDrag(){
    drag.current=null
    if(id==='bezier')setHand(old=>old.dragging?{...old,dragging:false}:old)
  }
  function movePoint(e:KeyboardEvent<HTMLCanvasElement>){
    if(/^[0-3]$/.test(e.key))pointIndex.current=Number(e.key)
    const direction:Record<string,Point>={ArrowDown:[0,1],ArrowUp:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]}
    const delta=direction[e.key]
    if(!delta)return
    e.preventDefault()
    const points=hand.points.slice(),i=pointIndex.current,[x,y]=points[i]
    points[i]=[clamp(x+delta[0]*8,28,754),clamp(y+delta[1]*8,40,416)]
    setHand({...hand,points})
  }

  const current=isZoom?trim(magnification(position),1)+'×':steps?'第 '+Math.floor(position)+' 层':Math.round(100*position)+'%'
  const timeline=steps?'递归进度':isZoom?'放大倍率':'播放进度'
  const running=playing||goal!==null
  const playLabel=running?'暂停':position===limit||stopped?'重新播放':position>0?'继续播放':'播放'
  const interactive=scene.drag||id==='menger'
  return <div className="pat-panel" data-params={controls.length} data-wide={!isZoom&&narrowScene>=700}>
    <div className="pat-stage">
      <canvas width="800" height="444" className={isZoom?'pat-zoom':id==='menger'?'pat-turn':scene.drag?'pat-drag':''}
        ref={canvas} aria-label={topic.title+(id==='bezier'?'，按 0 到 3 选点，用方向键移动':'数学演示')}
        tabIndex={id==='bezier'?0:undefined} onKeyDown={id==='bezier'?movePoint:undefined}
        onPointerDown={interactive?interact:undefined} onPointerMove={interactive?interact:undefined}
        onPointerUp={interactive?interact:undefined} onPointerCancel={cancelDrag} onLostPointerCapture={cancelDrag}/>
      <p>{caption(id,position,values,stopped)}</p>
    </div>
    <div className="pat-controls">
      <div className="pat-transport">
        <button className="pat-play" onClick={toggle} aria-label={playLabel}>{playLabel}</button>
        <button onClick={()=>step(-1)} disabled={position<=0&&!history.length}>{steps?'上一层':isZoom?'撤销放大':'上一步'}</button>
        <div className="pat-progress">
          <Range name={timeline} min={0} max={limit} value={position} step={.001} onValue={seek} levels={steps} display={current}/>
          <span>{current}</span>
        </div>
        <button onClick={()=>step(1)} disabled={position>=limit}>{steps?'下一层':isZoom?'放大两倍':'下一步'}</button>
        <select aria-label="播放速度" value={speed} onChange={e=>setSpeed(Number(e.currentTarget.value))}>
          {[.25,.5,1,1.5,2].map(v=><option key={v} value={v}>{v}×</option>)}
        </select>
        <button className="pat-reset" onClick={reset}>{isZoom?'回到全图':'重置'}</button>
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
