import { useState } from 'react'
import type { Topic } from '../types'
import { matrices, riddles } from './data'
import { gameViews, PayGame } from './games'
import { puzzleViews } from './puzzles'
import { dailyViews } from './dailyViews'
import { dailyHints } from './everyday'
import { Note, Tip } from './controls'
import './mind.css'
import './daily.css'

function Quiz({topic}:{topic:Topic}){
  const {answers,right,hint,board}=riddles[topic.id]
  const [selected,choose]=useState(-1)
  const correct=selected===right
  return <div className="mind-quiz">
    <p>{topic.steps[0]}</p>
    {board&&<table><tbody>
      {board.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}
    </tbody></table>}
    <div className="mind-options">
      {answers.map((answer,i)=>
        <button key={i} className={selected===i&&!correct?'mind-answer-wrong':''}
          aria-pressed={selected===i} onClick={()=>choose(i)}>{answer}</button>)}
    </div>
    {selected<0?<Tip>{hint}</Tip>:correct?
      <Note success>答对了！{topic.steps[1]}</Note>:
      <Note warn>再试一次。{hint}</Note>}
  </div>
}

export default function Mind({topic}:{topic:Topic}){
  const [key,restart]=useState(0)
  const Board=dailyViews[topic.id]||gameViews[topic.id]||puzzleViews[topic.id]
  const daily=!!dailyViews[topic.id]
  return <div className="mind-lab">
    <div className="mind-stage" key={topic.id+key}>
      {matrices[topic.id]?<PayGame id={topic.id}/>:riddles[topic.id]?<Quiz topic={topic}/>:
        daily?<div className="mind-daily"><Board/></div>:<Board/>}
      {topic.id!=='hanoi'&&<div className="mind-foot">
        {daily&&<Tip>{dailyHints[topic.id]}</Tip>}
        <button onClick={()=>restart(n=>n+1)}>重玩</button>
      </div>}
    </div>
  </div>
}

