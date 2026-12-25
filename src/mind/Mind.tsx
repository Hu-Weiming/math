import { useState } from 'react'
import { Check, CircleHelp, RotateCcw } from 'lucide-react'
import type { Topic } from '../types'
import { matrices, riddles } from './data'
import { gameViews, PayGame } from './games'
import { puzzleViews } from './puzzles'
import { Note, Tip } from './controls'
import { mindIcons } from './Icons'
import './mind.css'

function Quiz({topic}:{topic:Topic}){
  const {answers,right,hint,board}=riddles[topic.id]
  const [selected,choose]=useState(-1)
  const [revealed,show]=useState(false)
  const correct=selected===right
  return <div className="mind-quiz">
    <div className="mind-stack">
      <strong><CircleHelp size={19}/>推理挑战</strong>
      <p>{topic.steps[0]}</p>
      {board&&<table><tbody>
        {board.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}
      </tbody></table>}
      <Tip>{hint}</Tip>
    </div>
    <div className="mind-stack">
      {answers.map((answer,i)=>
        <button key={i} className={revealed&&i===right?'mind-answer-right':selected===i&&!correct?'mind-answer-wrong':''}
          disabled={revealed} onClick={()=>{choose(i);if(i===right)show(true)}}>
          <b>{revealed&&i===right?<Check size={16}/>:String.fromCharCode(65+i)}</b>
          {answer}
        </button>)}
      {revealed?<Note success>{correct?'推理正确！':'答案是「'+answers[right]+'」。'}{topic.steps[1]}</Note>:
        selected>=0&&<><Note warn>还差一步。{hint}</Note><button onClick={()=>show(true)}>查看推理</button></>}
    </div>
  </div>
}
export default function Mind({topic}:{topic:Topic}){
  const [key,restart]=useState(0)
  const Board=gameViews[topic.id]||puzzleViews[topic.id]
  const quiz=riddles[topic.id]
  const kind=quiz?'选择题':topic.category==='games'?'策略实验':'动手解谜'
  const Icon=mindIcons[topic.id]
  return <div className="mind-lab">
    <div className="mind-head">
      <span><Icon/>{kind}</span>
      <button onClick={()=>restart(n=>n+1)}><RotateCcw size={15}/>重玩</button>
    </div>
    <div className="mind-stage" key={topic.id+key}>
      {matrices[topic.id]?<PayGame id={topic.id}/>:quiz?<Quiz topic={topic}/>:<Board/>}
    </div>
  </div>
}

