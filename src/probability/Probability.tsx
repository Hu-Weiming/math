import { useState } from 'react'
import type { Topic } from '../types'
import { Door } from './preview'
import './probability.css'
import { Simulation } from './Simulation'

const pct=(n:number)=>Number((n*100).toFixed(2))+'%'
function Monty(){
  const [prize,pickPrize]=useState(()=>Math.floor(Math.random()*3))
  const [chosen,pick]=useState(-1)
  const [empty,open]=useState(-1)
  const [end,finish]=useState(-1)
  const [totals,update]=useState({win:0,n:0})
  function trial(n:number){
    let win=0
    for(let i=0;i<n;i++)if(Math.floor(Math.random()*3)!==0)win++
    update({win:totals.win+win,n:totals.n+n})
  }
  function reset(){
    pickPrize(Math.floor(Math.random()*3));pick(-1);open(-1);finish(-1)
  }
  function choose(i:number){
    if(chosen===-1){
      pick(i)
      const options=[0,1,2].filter(j=>j!==i&&j!==prize)
      open(options[Math.floor(Math.random()*options.length)])
    }else if(i!==empty&&end===-1){
      finish(i)
      update({n:totals.n+1,win:totals.win+Number(prize!==chosen)})
    }
  }
  const message=end!==-1?`${end===prize?'猜对了！':'没猜中，'}汽车在 ${prize+1} 号门后。`:
    chosen<0?'有一扇门后面藏着汽车，选一扇试试。':
    `主持人打开了 ${empty+1} 号空门，你想换一扇吗？`
  return <section className="prob">
    <div className="prob-stage prob-hall">
      <div className="prob-doors">{[0,1,2].map(i=>{
        const revealed=end>=0||i===empty
        const label=revealed?i===prize?'汽车':'空门':chosen===i?'不换':chosen<0?`${i+1} 号门`:'换门'
        const selected=(end>=0?end:chosen)===i
        return <button key={i} aria-label={chosen<0?`${i+1} 号门 选择`:revealed?`${i+1} 号门 ${label}`:label}
          className={selected?'selected':''} disabled={revealed} onClick={()=>choose(i)}>
          <svg viewBox="-46 -60 92 120" aria-hidden="true">
            <Door index={i} revealed={revealed} car={prize===i} chosen={selected}/>
          </svg>
          <span>{end!==-1&&selected?(i===prize?'你猜对了':'你选的门'):label}</span>
        </button>
      })}</div>
      <p aria-live="polite">{message}</p>
    </div>
    <div className="prob-actions">
      {end!==-1&&<button className="prob-primary" onClick={reset}>再玩一局</button>}
      <button onClick={()=>trial(100)}>模拟 100 局</button>
      <button onClick={()=>trial(10000)}>模拟 1 万局</button>
      <button onClick={()=>{reset();update({win:0,n:0})}}>重置</button>
    </div>
    {totals.n>0&&<div className="prob-results" aria-live="polite">
      <span>同样的 {totals.n.toLocaleString('zh-CN')} 局</span>
      <strong>换门赢 {pct(totals.win/totals.n)}</strong>
      <span>不换赢 {pct(1-totals.win/totals.n)}</span>
    </div>}
  </section>
}
export default function Probability({topic}:{topic:Topic}){
  return topic.id==='monty-hall'?<Monty/>:<Simulation topic={topic}/>
}
