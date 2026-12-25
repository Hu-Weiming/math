import { useEffect, useRef } from 'react'
import type { Topic } from './types'

export function Thumbnail({t}:{t:Topic}){
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const canvas=ref.current
    if(!canvas)return
    const observer=new IntersectionObserver(async ([entry])=>{
      if(!entry.isIntersecting)return
      observer.disconnect()
      const paint=(t.category==='geometry'||t.category==='solid')?
        (await import('./geometry/preview')).drawGeometryPreview:
        (await import('./patterns/preview')).drawPatternPreview
      if(canvas.isConnected)paint(canvas,t.id)
    },{rootMargin:'180px 0px'})
    observer.observe(canvas)
    return ()=>observer.disconnect()
  },[t])
  return t.id==='trefoil'?<img className="thumb" src="/math.svg" alt=""/>:<canvas className="thumb" ref={ref} width={240} height={156} aria-hidden="true"/>
}
