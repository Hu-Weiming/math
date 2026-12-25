import { sampleRegion, span, type Region } from './escape'
import { createGPU } from './gpu'
import type { Point } from './pen'

type View = {region:Region, field:number, key:string, active:boolean}
type Frame = View & {image:HTMLCanvasElement}

// Browsers without hardware WebGL can display a continuous zoom while workers
// compute fresh samples in bands. Keep only one batch in flight and one request.
export function createRenderer(ctx:CanvasRenderingContext2D,id:string) {
  const gpu=createGPU()
  const workers:Worker[]=[]
  let latest:View|undefined
  let ready:Frame|undefined
  let pending=false, closed=false, failed=false
  let idle=0

  function paint(image:HTMLCanvasElement,ratio=1){
    const {width:w,height:h}=ctx.canvas
    ctx.clearRect(0,0,w,h)
    ctx.drawImage(image,(1-ratio)*w/2,(1-ratio)*h/2,w*ratio,h*ratio)
  }
  function finish(result:Frame){
    pending=false
    if(!latest || closed)return
    const scale=result.field/latest.field
    if(result.key===latest.key && scale>=1 && scale<1.6){
      ready=result
      paint(result.image,scale)
    }
    if(latest!==result && (!ready || ready.key!==latest.key || scale>1.09 || scale<1 ||
      !latest.active && (scale!==1 || result.active)))schedule(latest)
  }
  function schedule(view:View){
    if(pending)return
    pending=true
    const {region}=view
    const image=document.createElement('canvas')
    image.width=region.width;image.height=region.height
    const target=image.getContext('2d')!
    const result={...view,image}
    // Fall back to short tasks if a browser blocks module workers.
    if(failed){
      let row=0
      const chunk=()=>{
        if(closed)return
        if(latest?.key!==view.key){pending=false;if(latest)schedule(latest);return}
        const rows=Math.min(10,region.height-row)
        target.putImageData(sampleRegion({...region,row,rows}),0,row)
        row+=rows
        if(row<region.height)idle=window.setTimeout(chunk,0)
        else finish(result)
      }
      chunk()
      return
    }
    const fallback=()=>{
      failed=true
      workers.forEach(w=>w.terminate())
      pending=false
      if(latest&&!closed)schedule(latest)
    }
    try{
      if(!workers.length){
        const count=Math.min(4,Math.max(1,(navigator.hardwareConcurrency||4)-1))
        for(let i=0;i<count;i++)workers.push(new Worker(new URL('./escape.worker.ts',import.meta.url),{type:'module'}))
      }
      let row=0,done=0
      const assign=(worker:Worker)=>{
        if(row>=region.height)return
        const rows=Math.min(24,region.height-row)
        worker.postMessage({...region,row,rows})
        row+=rows
      }
      for(const worker of workers){
        worker.onerror=fallback
        worker.onmessage=({data})=>{
          if(closed||failed)return
          target.putImageData(data.frame,0,data.row)
          done+=data.frame.height
          if(done===region.height)finish(result)
          else assign(worker)
        }
        assign(worker)
      }
    }catch{fallback()}
  }
  return {
    draw(t:number,params:number[],center:Point,active:boolean){
      const {width:w,height:h}=ctx.canvas
      const field=span(id,w/h,t)
      const key=[w,h,...params,...center].join('/')
      const scale=Math.min(1,Math.sqrt((active&&!gpu?320000:1200000)/(w*h)))
      const width=Math.round(w*scale),height=Math.round(h*scale)
      const region={id,params,center,width,height,step:field/width,row:0,rows:height}
      const image=gpu?.draw(region)
      if(image){paint(image);return}
      latest={region,field,key,active}
      if(ready?.key===key){
        const ratio=ready.field/field
        if(ratio>=1 && ratio<2){
          paint(ready.image,ratio)
          if(active && ratio<1.09 || ratio===1 && !ready.active)return
        }
      }
      schedule(latest)
    },
    pause(){latest=undefined},
    close(){
      closed=true
      clearTimeout(idle)
      workers.forEach(w=>w.terminate())
      gpu?.close()
    },
  }
}
