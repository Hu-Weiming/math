import { useState, type ComponentType } from 'react'
import { Hand, Minus, Plus, Scissors, Mountain } from 'lucide-react'
import { matrices, type Matrix, type Payoff } from './data'
import { Actions, Note, Row, Score, Slider, Tip, pct, pick, range, shuffle, sum, useMoves } from './controls'

function PayTable({matrix, selected, reveal=false, highlight=-1}:{
  matrix:Matrix,selected?:number,reveal?:boolean,highlight?:number
}) {
  const {actions,pay} = matrix
  return <div className="mind-pay">
    <div className="mind-legend"><span>横排是你</span><span>竖列是对手</span></div>
    <div className="mind-gridpay">
      <span>得分</span>{actions.map(name=><span key={name}>{name}</span>)}
      {actions.map((name,r)=><div className="mind-payrow" key={name}>
        <span>{name}</span>
        {actions.map((col,c)=>{
          const i = r*2+c
          const [me,them] = pay[i]
          const bestMe = me >= pay[(1-r)*2+c][0]
          const bestThem = them >= pay[r*2+1-c][1]
          return <div key={col} className={'mind-cell'+(i===selected?' mind-picked':'')+(reveal&&bestMe&&bestThem?' mind-nash':'')+(highlight===c?' mind-em':'')}>
            <b className={reveal&&bestMe?'mind-best':''}>{me}</b><i>/</i>
            <b className={reveal&&bestThem?'mind-best':''}>{them}</b>
          </div>
        })}
      </div>)}
    </div>
    {reveal&&<small>下划线表示各自最佳回应，虚线框标记纯策略均衡。</small>}
  </div>
}
export function PayGame({id}:{id:string}) {
  const original = matrices[id]
  const {actions} = original
  const [pay,setPay] = useState(original.pay)
  const [selected,setSelected] = useState<number>()
  const [reveal,show] = useState(false)
  const [fixed,lock] = useState(-1)
  const [cell,edit] = useState(0)
  const stable = pay.flatMap(([p,q],i)=>{
    const r=Math.floor(i/2), c=i%2
    return p>=pay[(1-r)*2+c][0] && q>=pay[2*r+1-c][1] ? [actions[r]+' / '+actions[c]] : []
  })
  function change(k:number,delta:number) {
    const updated:Payoff[] = pay.map(([a,b])=>[a,b])
    updated[cell][k] += delta
    setPay(updated)
    show(true)
    setSelected(undefined)
  }
  const mine=selected===undefined?-1:Math.floor(selected/2)
  const other=selected===undefined?-1:selected%2
  return <div className="mind-split mind-decision">
    <div><PayTable matrix={{actions,pay}} selected={selected} reveal={reveal} highlight={fixed}/>
      <details className="mind-edit">
        <summary>修改收益，观察均衡</summary>
        <select aria-label="选择待修改的格子" value={cell} onChange={e=>edit(+e.currentTarget.value)}>
          {pay.map((_,i)=><option key={i} value={i}>你{actions[Math.floor(i/2)]}，对手{actions[i%2]}</option>)}
        </select>
        {['你的分数','对手分数'].map((label,k)=><Row key={label}>
          <span>{label}</span>
          <button aria-label={label+'减一'} disabled={pay[cell][k]<=-9} onClick={()=>change(k,-1)}><Minus size={14}/></button>
          <b>{pay[cell][k]}</b>
          <button aria-label={label+'加一'} disabled={pay[cell][k]>=9} onClick={()=>change(k,1)}><Plus size={14}/></button>
        </Row>)}
        <small>下方文字推导对应默认规则，重玩可恢复原值。</small>
      </details>
    </div>
    <div className="mind-stack">
      <strong>同时选一次。你想怎么做？</strong>
      <label className="mind-field">对手策略
        <select value={fixed} onChange={e=>{lock(+e.currentTarget.value);setSelected(undefined)}}>
          <option value="-1">随机，各占一半</option>
          {actions.map((name,i)=><option value={i} key={name}>锁定{ name }</option>)}
        </select>
      </label>
      <Row>{actions.map((name,i)=><button className={mine===i?'mind-primary':''} key={name} onClick={()=>setSelected(i*2+(fixed<0?pick(2):fixed))}>{name}</button>)}</Row>
      {selected===undefined?<Note>点选后立刻看得分。每格前面是你的分数，后面是对手的。</Note>:
        <Note success>
          {id==='prisoners-dilemma'&&selected===3&&pay===original.pay?
            '你们都选了背叛，各得 1 分。如果都合作，每人能得 3 分。':
            <>你{actions[mine]}，得 {pay[selected][0]} 分。对手{actions[other]}，得 {pay[selected][1]} 分。
              <br/>只有你改选，就能得 {pay[(1-mine)*2+other][0]} 分。</>}
        </Note>}
      <button onClick={()=>show(!reveal)}>{reveal?'收起':'分析'}最佳回应与均衡</button>
      {reveal&&<Note>{stable.length ? '没有人愿意单独改选的结果为 '+stable.join('、')+'。':'没有纯策略均衡。每一格至少有一方能通过改选得到更高分。'}</Note>}
    </div>
  </div>
}

function Repeated() {
  const {current, move, undo, reset, history, count} = useMoves(-1)
  const [mode,set] = useState(2)
  const {actions,pay} = matrices['prisoners-dilemma']
  const turns = history.slice(1)
  const totals = [0,1].map(k=>sum(turns.map(i=>pay[i][k])))
  function play(r:number) {
    const c = mode===2 ? current===-1 ? 0 : Math.floor(current/2) : mode
    move(r*2+c)
  }
  return <div className="mind-split">
    <div>
      <PayTable matrix={matrices['prisoners-dilemma']} selected={current}/>
      <div className="mind-trail">{range(10).map(i=><div key={i}>
        <small>{i+1}</small>
        {['你','对手'].map((_,j)=><b key={j}>{i<count?pay[turns[i]][j]:''}</b>)}
      </div>)}</div>
    </div>
    <div className="mind-stack">
      <label className="mind-field">对手策略<select value={mode} onChange={e=>{set(+e.currentTarget.value); reset()}}>
        {['始终合作','始终背叛','以牙还牙'].map((m,i)=><option key={m} value={i}>{m}</option>)}
      </select></label>
      <Row><Score label="已玩">{count} / 10</Score><Score label="你">{totals[0]}</Score><Score label="对手">{totals[1]}</Score></Row>
      <Row>{actions.map((name,i)=><button key={i} onClick={()=>play(i)} disabled={count>=10}>{name}</button>)}</Row>
      <Note>{count===10?'十轮结束。双方全程合作各得 30 分，试试其他策略。':current<0?'以牙还牙的对手先合作，之后模仿你的上一轮选择。':'上轮你'+actions[Math.floor(current/2)]+'，对手'+actions[current%2]+'。选择下一轮行动。'}</Note>
      <Actions undo={undo}/>
    </div>
  </div>
}

const fists = ['石头','剪刀','布']
function Rps() {
  const [weights,set] = useState([5,2,3])
  const [stats,update] = useState({me:-1,other:-1,score:0,n:0})
  const total = sum(weights)
  const expected = weights.map((_,i)=>(weights[(i+1)%3]-weights[(i+2)%3])/total)
  function play(me:number,repeats:number) {
    let score=0, other=-1
    for(let i=0;i<repeats;i++){
      const v=pick(total)
      other=v<weights[0]?0:v<weights[0]+weights[1]?1:2
      score+=other===me?0:(me+1)%3===other?1:-1
    }
    update({me,other,score:stats.score+score,n:stats.n+repeats})
  }
  return <div className="mind-split">
    <div className="mind-stack">
      <strong>电脑的出拳权重</strong>
      {weights.map((n,i)=><Slider key={i} min={1} label={fists[i]+'，'+pct(n/total)} value={n} onChange={v=>{set(weights.map((a,j)=>j===i?v:a)); update({me:-1,other:-1,n:0,score:0})}}/>)}
    </div>
    <div className="mind-stack">
      <Row><Score label="出拳次数">{stats.n}</Score><Score label="总得分">{stats.score}</Score></Row>
      <div className="mind-fists">{[Mountain,Scissors,Hand].map((Icon,i)=>
        <button key={i} className={i===stats.me?'mind-primary':''} onClick={()=>play(i,1)}><Icon size={25}/>{fists[i]}<span>{expected[i].toFixed(2)}</span></button>)}</div>
      <small>点击出拳。每个选项下是该拳的单局期望得分。</small>
      <button disabled={stats.me<0} onClick={()=>play(stats.me,100)}>用刚才的拳再玩 100 局</button>
      <Note>{stats.n ? '末局你出'+fists[stats.me]+'，电脑出'+fists[stats.other]+'。平均得分 '+(stats.score/stats.n).toFixed(3)+'。':'每次赢得 1 分，输掉 1 分，平局为 0 分。'}</Note>
    </div>
  </div>
}

function Goods(){
  const [mine,contribute]=useState(5)
  const [other,adjust]=useState(5)
  const [rate,change]=useState(2)
  const pool=(mine+3*other)*rate
  return <div className="mind-split">
    <div className="mind-stack">
      <strong>每人拥有 10 枚代币</strong>
      <Slider label="你的投入" value={mine} onChange={contribute}/>
      <Slider label="其余三人各自投入" value={other} onChange={adjust}/>
      <Slider label="回报倍数" value={rate} min={1} max={5} step={.25} onChange={change}/>
    </div>
    <div className="mind-stack">
      <Row><Score label="公共账户">{pool.toFixed(2)}</Score><Score label="每人分得">{(pool/4).toFixed(2)}</Score></Row>
      <div className="mind-bars">{range(4).map(i=><div key={i}>
        <span>{i===0?'你':'同伴 '+i}</span><div><i style={{width:2*(10-(i?other:mine))+'%'}}/><i style={{width:pool/2+'%'}}/></div>
        <b>{(10-(i?other:mine)+pool/4).toFixed(2)}</b>
      </div>)}</div>
      <small>绿色是私人保留，紫色是从公共账户分到的回报。</small>
      <Note>每多投一枚，个人净变化 {rate/4-1}，集体净变化 {rate-1}。当前四人总收益为 {40+(mine+3*other)*(rate-1)}。</Note>
    </div>
  </div>
}

function Traffic() {
  const [x,set]=useState(8)
  const time=x*x+8*(10-x)
  return <div className="mind-stack">
    <Slider label="选择 A 路的人数" value={x} onChange={set}/>
    {['A','B'].map((label,i)=><div className="mind-road" key={label}>
      <b>{label}</b><span>{range(i?10-x:x).map(j=><i key={j}/>)}</span><b>{i?'8':x} 分钟</b>
    </div>)}
    <Row><Score label="A 路人数">{x}</Score><Score label="B 路人数">{10-x}</Score><Score label="总耗时">{time} 分钟</Score></Row>
    <Note success={x===4}>{x===4?'集体最优，但 B 路有司机想改走 A。':x===7||x===8?'无人愿意独自改道，达到纳什均衡。':x<7?'B 路有人单独改走 A 可以更快。':'A 路有人单独改走 B 可以更快。'} 全部司机的总耗时比最低值多 {time-64} 分钟。</Note>
    <Row><button onClick={()=>set(4)}>查看集体最优</button><button onClick={()=>set(7)}>均衡一</button><button onClick={()=>set(8)}>均衡二</button></Row>
  </div>
}

function Secretary(){
  const [skip,set]=useState(4)
  const [order,deal]=useState(()=>shuffle(12))
  const [stats,record]=useState([0,0])
  function choose(list:number[]) {
    const threshold=Math.max(-1,...list.slice(0,skip))
    const chosen=list.findIndex((v,i)=>i>=skip&&v>threshold)
    return chosen<0?11:chosen
  }
  const winner=choose(order)
  const probability= skip===0 ? 1/12 : skip/12 * sum(range(12-skip).map(i=>1/(skip+i)))
  function run(n:number) {
    let hits=0
    let last=order
    for(let i=0;i<n;i++) {
      last=shuffle(12)
      if (last[choose(last)]===11) hits++
    }
    deal(last)
    record([stats[0]+hits,stats[1]+n])
  }
  return <div className="mind-stack">
    <Slider label="先观察，不录用" max={11} value={skip} unit=" 人" onChange={v=>{set(v);record([0,0])}}/>
    <div className="mind-bars-v">{order.map((v,i)=>
      <div key={i} className={i===winner?'mind-hit':i<skip?'mind-observe':''} style={{height:((v+1)/12*85+10)+'%'}}>{v+1}</div>)}</div>
    <small>从左向右是面试顺序。紫色只观察，绿色是录用者，柱高是事后公开的能力值，12 最高。</small>
    <Row><Score label="本次录用">第 {winner+1} 人</Score><Score label="理论成功率">{pct(probability)}</Score><Score label="实验成功率">{stats[1]?pct(stats[0]/stats[1]):'—'}</Score></Row>
    <Row><button onClick={()=>run(1)}>随机一轮</button><button onClick={()=>run(1000)}>模拟 1,000 轮</button><span>选中最佳 {stats[0]} / {stats[1]} 次</span></Row>
    <Note success={order[winner]===11}>{order[winner]===11?'选中了能力最强的人。':'本轮错过了最强者。'} 从观察期结束后开始，选第一位超过此前所有人的人，若没有就选最后一位。</Note>
  </div>
}

function TakeAway(){
  const {current:[n,ai],move,undo}=useMoves([21,0])
  function play(k:number) {
    const left=n-k
    const reply=left===0?0:left%4||pick(3)+1
    move([left-reply,reply])
  }
  return <div className="mind-stack">
    <strong>剩余 {n} 颗，拿到最后一颗获胜</strong>
    <div className="mind-stones">{range(21).map(i=><i className={i>=n?'mind-gone':''} key={i}/>)}</div>
    <Row>{[1,2,3].map(i=><button key={i} disabled={i>n} onClick={()=>play(i)}>拿 {i} 颗</button>)}
      <Actions undo={undo}/></Row>
    <Note success={n===0&&!ai}>{n===0?ai?'电脑拿到了最后一颗。撤回试试别的走法。':'你拿到了最后一颗，获胜！':ai?'电脑拿走 '+ai+' 颗。轮到你了。':'你先开始。每回合一到三颗，电脑会在你之后自动行动。'}</Note>
    <Tip>如果总给对方留下 4 的倍数颗，就能保证拿到最后一颗。</Tip>
  </div>
}

function Cycle(){
  const [counts,set] = useState([3,3,3])
  const names=['A','B','C']
  const total=sum(counts)
  const wins=[counts[0]+counts[2],counts[0]+counts[1],counts[1]+counts[2]]
  const winner=counts.findIndex(m=>m>total/2)
  return <div className="mind-split">
    <div className="mind-stack">
      <strong>调整三组投票者的人数</strong>
      {['A > B > C','B > C > A','C > A > B'].map((label,i)=>
        <Slider key={label} label={label} value={counts[i]} min={1} max={9} unit=" 人" onChange={v=>set(counts.map((c,j)=>j===i?v:c))}/>)}
    </div>
    <div className="mind-stack">
      <strong>两两比较，共 {total} 票</strong>
      <div className="mind-bars">{wins.map((n,i)=><div key={i}>
        <span>{names[i]}　{n}</span><div><i style={{width:pct(n/total)}}/><i style={{width:pct(1-n/total)}}/></div><b>{total-n}　{names[(i+1)%3]}</b>
      </div>)}</div>
      <Note success={winner===-1&&!wins.includes(total/2)}>{winner>=0?'方案 '+names[winner]+' 能击败其余两个方案。':wins.includes(total/2)?'有方案打成平手。改变一组人数再看。':'A 胜 B，B 胜 C，C 又胜 A。多数票形成了循环。'}</Note>
    </div>
  </div>
}

export const gameViews:Record<string,ComponentType> = {
  repeated:Repeated, 'rock-paper-scissors':Rps, 'public-goods':Goods, traffic:Traffic,
  secretary:Secretary,'take-away':TakeAway,'voting-cycle':Cycle,
}

