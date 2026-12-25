import { useState } from 'react'
import { CarFront, DoorClosed, DoorOpen, RotateCcw } from 'lucide-react'
import type { Topic } from '../types'
import './probability.css'
import { Simulation } from './Simulation'

const pct=(n:number)=>(n*100).toFixed(2)+'%'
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
    }else{
      finish(i)
      update({n:totals.n+1,win:totals.win+Number(prize!==chosen)})
    }
  }
  return <div className="prob">
    <p>汽车等可能在任一扇门后。主持人知道答案，总会打开一扇你没选的空门，再给你一次换门机会。</p>
    <div className="prob-doors">{[0,1,2].map(i=>{
      const revealed=end>=0||i===empty
      const label=revealed?i===prize?'汽车':'空门':chosen===i?'已选':chosen<0?'选择':'换到这里'
      return <button key={i} aria-label={(i+1)+' 号门 '+label} className={(end>=0?end:chosen)===i?'selected':''} disabled={revealed} onClick={()=>choose(i)}>
        <strong>0{i+1}</strong>{revealed?i===prize?<CarFront/>:<DoorOpen/>:<DoorClosed/>}<span>{label}</span>
      </button>
    })}</div>
    <div className="prob-choice">{end!==-1?<><b>{end===prize?'你赢了！':'这次没选中。'}汽车在 {prize+1} 号门后。</b><button className="primary" onClick={reset}>再玩一局</button></>:chosen===-1?<b>你觉得汽车在哪扇门后面？</b>:<><span>已打开 {empty+1} 号空门</span><button className="secondary" onClick={()=>choose(chosen)}>坚持原选</button><button className="primary" onClick={()=>choose(3-chosen-empty)}>换门</button></>}</div>
    <div className="prob-board">
      <div>同局比较 · {totals.n.toLocaleString('zh-CN')} 局</div>
      <div className="prob-track"><i style={{width:totals.n?pct(totals.win/totals.n):'0%'}}/></div>
      <div className="prob-meta"><b>始终换门 {totals.n?pct(totals.win/totals.n):'—'}</b><span>坚持原选 {totals.n?pct(1-totals.win/totals.n):'—'}</span></div>
    </div>
    <div className="lab-controls"><button className="secondary" onClick={()=>trial(100)}>模拟 100 局</button><button className="secondary" onClick={()=>trial(10000)}>模拟 1 万局</button><button onClick={()=>{reset();update({win:0,n:0})}}><RotateCcw/> 重置</button></div>
  </div>
}
export default function Probability({topic}:{topic:Topic}){
  return topic.id==='monty-hall'?<Monty/>:<Simulation topic={topic}/>
}
