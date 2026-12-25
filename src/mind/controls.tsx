import { useRef, useState, type ReactNode, type PointerEvent, type MouseEvent } from 'react'

export function Slider({label,value,onChange,min=0,max=10,step=1,unit=''}:{
  label:string,value:number,onChange:(n:number)=>void,min?:number,max?:number,step?:number,unit?:string
}) {
  return <label className="mind-slider">
    <span>{label}<strong>{value}{unit}</strong></span>
    <input type="range" aria-label={label} value={value} min={min} max={max} step={step} onChange={e=>onChange(+e.currentTarget.value)}/>
  </label>
}

export function Note({ children, success=false, warn=false }: {children:ReactNode,success?:boolean,warn?:boolean}) {
  return <div className={'mind-note'+(success?' mind-good':warn?' mind-warn':'')} role="status">{children}</div>
}
export function Tip({ children }:{children:ReactNode}) {
  return <details className="mind-tip"><summary>查看提示</summary><div>{children}</div></details>
}
export function Row({ children }:{children:ReactNode}) {
  return <div className="mind-row">{children}</div>
}
export function Score({ label, children }: {label:string,children:ReactNode}) {
  return <div className="mind-score"><span>{label}</span><strong>{children}</strong></div>
}
export function Actions({undo, reset}:{undo?:()=>void, reset?:()=>void}) {
  return <Row><button disabled={!undo} onClick={undo}>撤回</button>
    {reset&&<button onClick={reset}>重新开始</button>}</Row>
}

// Use real buttons for keyboard and tap. A drag only commits on release over a target.
export function useDrag(tap:(i:number)=>void, drop:(from:number,to:number)=>void, canDrag=(i:number)=>i>=0) {
  const start = useRef<{x:number,y:number,id:number,from:number}|undefined>(undefined)
  const dragged = useRef(false)
  const [drag, setDrag] = useState<{from:number,over:number,x:number,y:number}>()
  function target(e:PointerEvent) {
    const node=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('[data-mind-target]')
    return node && node.closest('.mind-lab')===e.currentTarget.closest('.mind-lab') ? Number(node.dataset.mindTarget) : -1
  }
  function clear() {
    start.current=undefined
    setDrag(undefined)
  }
  const bind=(i:number)=>({
    'data-mind-target':i,
    onPointerDown(e:PointerEvent<HTMLButtonElement>) {
      if(!e.isPrimary) {dragged.current=true;clear();return}
      if(e.button!==0)return
      dragged.current=false
      start.current={x:e.clientX,y:e.clientY,id:e.pointerId,from:i}
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove(e:PointerEvent<HTMLButtonElement>) {
      const s=start.current
      if(!s||s.id!==e.pointerId)return
      const x=e.clientX-s.x,y=e.clientY-s.y
      if(!dragged.current&&Math.hypot(x,y)<6)return
      dragged.current=true
      if(canDrag(i))setDrag({from:s.from,over:target(e),x,y})
    },
    onPointerUp(e:PointerEvent<HTMLButtonElement>) {
      const s=start.current
      if(!s||s.id!==e.pointerId)return
      const to=target(e)
      if(dragged.current&&canDrag(i)&&to>=0&&to!==i)drop(i,to)
      // Some touch browsers suppress the next synthetic click after dragging.
      if(e.pointerType==='touch'&&!dragged.current&&to===i) {
        dragged.current=true
        tap(i)
      }
      clear()
    },
    onLostPointerCapture() {clear()},
    onPointerCancel() {dragged.current=true;clear()},
    onClick(e:MouseEvent<HTMLButtonElement>) {if(!e.detail||!dragged.current)tap(i)},
  })
  return {drag,bind}
}
export function useMoves<T>(start:T) {
  const [history, set] = useState<T[]>([start])
  const total = history.length - 1
  return { current:history[total], count:total, move:(n:T)=>set(h=>[...h,n]),
    undo:total ? ()=>set(h=>h.slice(0,-1)):undefined, reset:()=>set([start]), history }
}

export const range = (n:number) => Array.from({length:n},(_,i)=>i)
export const sum = (arr: number[]) => arr.reduce((a,b)=>a+b,0)
export const pick = (n:number) => Math.floor(Math.random()*n)
export const pct = (n:number) => (n*100).toFixed(1)+'%'
export function shuffle(n:number) {
  const list = range(n)
  for (let i=n-1;i>0;i--) {
    const j = pick(i+1)
    const x = list[i]
    list[i] = list[j]
    list[j] = x
  }
  return list
}

