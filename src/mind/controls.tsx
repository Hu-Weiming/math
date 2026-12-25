import { useState, type ReactNode } from 'react'
import { Undo2, RotateCcw, Lightbulb } from 'lucide-react'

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
  return <details className="mind-tip"><summary><Lightbulb size={16}/>查看提示</summary><div>{children}</div></details>
}
export function Row({ children }:{children:ReactNode}) {
  return <div className="mind-row">{children}</div>
}
export function Score({ label, children }: {label:string,children:ReactNode}) {
  return <div className="mind-score"><span>{label}</span><strong>{children}</strong></div>
}
export function Actions({undo, reset}:{undo?:()=>void, reset?:()=>void}) {
  return <Row><button disabled={!undo} onClick={undo}><Undo2 size={15}/>撤回</button>
    {reset&&<button onClick={reset}><RotateCcw size={15}/>重新开始</button>}</Row>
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

