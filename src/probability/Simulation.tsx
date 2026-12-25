import { useMemo, useState } from 'react'
import { ProbabilityPreview } from './preview'
import type { Topic } from '../types'

type Random = ()=>number
type Experiment = {
  labels: string[]
  expected: number[]
  sample: (r:Random)=>number
  mean?: number
  values?: number[]
}
const param:Record<string,[string,number,number,number,number,string]>={
  birthday:['人数',2,70,23,1,'人'],coin:['正面概率',5,95,50,5,'%'],binomial:['命中率',5,95,60,5,'%'],
  draw:['红球数',1,10,5,1,'颗'],bayes:['选 A 的概率',5,95,35,5,'%'],independent:['区间上限',1,12,6,1,''],
  geometric:['中奖率',5,90,20,5,'%'],collector:['款数',2,12,6,1,'种'],risk:['大奖分值',2,20,5,1,'分'],
  walk:['步数',2,20,10,2,'步'],'central-limit':['每组次数',5,50,10,5,'次'],simpson:['甲的简单局占比',0,100,20,5,'%'],
  waiting:['等候上限',1,10,3,1,'分钟'],runs:['连续次数',2,8,3,1,'次'],'shared-ride':['最多等候',0,60,15,5,'分钟']
}
const seq=(n:number)=>Array.from({length:n},(_,i)=>i)
const percent=(x:number)=>Number((100*x).toFixed(2))+'%'
function choose(n:number,k:number){
  let a=1
  for(let i=1;i<=k;i++)a=a*(n+1-i)/i
  return a
}
function model(id:string,n:number):Experiment {
  const p=n/100
  const binary=(yes:string,no:string,probability:number,test:(rnd:Random)=>boolean):Experiment=>({
    labels:[yes,no],expected:[probability,1-probability], sample:r=>test(r)?0:1
  })
  switch(id){
    case 'birthday':return binary('有同生日','都不同',1-seq(n).reduce((a,i)=>a*(365-i)/365,1),r=>{
      const birthdays=new Set<number>()
      for(let i=0;i<n;i++){
        const d=Math.floor(365*r())
        if(birthdays.has(d))return true
        birthdays.add(d)
      }
      return false
    })
    case 'dice':return {labels:seq(11).map(i=>String(i+2)),expected:seq(11).map(i=>(6-Math.abs(5-i))/36),sample:r=>Math.floor(6*r())+Math.floor(6*r())}
    case 'coin':return binary('正面','反面',p,r=>r()<p)
    case 'binomial':
    case 'central-limit':
    case 'walk':{
      const m=id==='binomial'?10:n, q=id==='walk'?.5:id==='binomial'?p:.2
      return {labels:seq(m+1).map(i=>id==='central-limit'?((i-m*q)/Math.sqrt(m*q*(1-q))).toFixed(1):String(id==='walk'?2*i-m:i)),
        expected:seq(m+1).map(i=>choose(m,i)*q**i*(1-q)**(m-i)),
        sample:r=>{let j=0;for(let k=0;k<m;k++)if(r()<q)j++;return j}}
    }
    case 'draw':return binary('两次都红','其他组合',n*(n-1)/90,r=>r()<n/10&&r()<(n-1)/9)
    case 'bayes':return binary('来自 A','来自 B',.8*p/(.8*p+.2*(1-p)),r=>{
      for(;;){const a=r()<p;if(r()<(a?.8:.2))return a}
    })
    case 'independent':return binary('偶数且不超过 '+n,'其他号码',Math.floor(n/2)/12,r=>{const a=Math.floor(r()*12)+1;return a%2===0&&a<=n})
    case 'geometric':return {
      labels:[...seq(10).map(i=>String(i+1)),'>10'],
      expected:seq(11).map(i=>(1-p)**i*(i<10?p:1)),
      sample:r=>{let i=0;while(i<10&&r()>=p)i++;return i}
    }
    case 'collector':{
      const mean=seq(n).reduce((s,i)=>s+n/(n-i),0)
      const limit=Math.ceil(mean*1.5)
      // State k records the probability of holding k distinct cards after j draws.
      let a=[1,...seq(n).map(()=>0)]
      for(let j=0;j<limit;j++)a=a.map((v,k)=>v*k/n+(a[k-1]||0)*(n-k+1)/n)
      return {...binary('不超过 '+limit+' 包','超过 '+limit+' 包',a[n],()=>false),
        mean,values:[limit],sample:r=>{let k=0,i=0;while(k<n){if(r()>=k/n)k++;i++}return i}}
    }
    case 'risk':return {...binary(n+' 分','零分',1/n,r=>r()<1/n),mean:1,values:[n,0]}
    case 'waiting':return binary('等候 ≤ '+n+' 分钟','等得更久',n/10,r=>10*r()<=n)
    case 'runs':return binary('至少一次','从未出现',seq(1024).filter(i=>i.toString(2).includes('1'.repeat(n))).length/1024,r=>{
      let k=0
      for(let i=0;i<10;i++){k=r()>.5?k+1:0;if(k===n)return true}return false
    })
    case 'shared-ride':return binary('碰面','错过',1-(1-n/60)**2,r=>60*Math.abs(r()-r())<=n)
    case 'monte-carlo':return binary('圆内','圆外',Math.PI/4,r=>(2*r()-1)**2+(2*r()-1)**2<=1)
    case 'simpson':return binary('甲获胜','甲失利',.4+.5*p,r=>r()<(r()<p?.9:.4))
    default:throw Error('Missing experiment '+id)
  }
}
function initial(exp:Experiment){
  return {seed:1527,count:0,sum:0,bins:exp.labels.map(()=>0),last:-1,dice:[3,5],points:[] as number[][]}
}
function simulate(id:string,exp:Experiment,state:ReturnType<typeof initial>,steps:number){
    const {bins,count}=state
    let {seed,sum,last,dice}=state
    const cells=bins.slice(),points=state.points.slice()
    function random(){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      return seed/4294967296
    }
    for(let i=0;i<steps;i++){
      if(id==='monte-carlo'){
        const x=2*random()-1,y=2*random()-1
        last=Number(x*x+y*y>1)
        points[(count+i)%800]=[x,y,last]
      }else if(id==='dice'){
        dice=[1+Math.floor(random()*6),1+Math.floor(random()*6)]
        last=dice[0]+dice[1]-2
      }else{
        const sample=exp.sample(random)
        if(id==='collector'){last=Number(sample>exp.values![0]);sum+=sample}
        else{last=sample;sum+=exp.values?.[last]||0}
      }
      cells[last]++
    }
    return {bins:cells,points,dice,seed,count:count+steps,last,sum}
}
export function Simulation({topic}:{topic:Topic}){
  const {id}=topic, control=param[id]
  const [n,adjust]=useState(control?.[3]||0)
  const exp=useMemo(()=>model(id,n),[id,n])
  const [state,change]=useState(()=>simulate(id,exp,initial(exp),100))
  const [hover,focus]=useState<number|null>(null)
  const [lastRun,setLastRun]=useState(0)
  const {bins,count}=state
  const freq=bins.map(b=>b/Math.max(1,count))
  const max=bins.length===2?1:Math.ceil(Math.max(...freq,...exp.expected,.01)*10)/10
  const ix=hover??(state.last>=0?state.last:exp.expected.indexOf(Math.max(...exp.expected)))
  function run(steps:number){
    change(simulate(id,exp,state,steps))
    setLastRun(steps)
    focus(null)
  }
  const active=exp.labels[ix]+(id==='dice'?' 点':id==='binomial'?' 球':'')
  const indexStep=Math.ceil(bins.length/11)
  const sentence:Record<string,string>={
    birthday:`${n} 个小朋友里，有人同一天过生日吗？`,
    dice:count?`这次掷出 ${state.dice.join(' 点和 ')} 点，加起来是 ${state.last+2} 点。`:'掷两颗骰子，把点数加起来。',
    coin:count?`这次是${exp.labels[state.last]}，一共抛出了 ${bins[0]} 次正面。`:'抛一枚硬币，看看哪面朝上。',
    binomial:'一次投十个球，能投进几个？',
    draw:`十颗球里有 ${n} 颗红球，连摸两颗都是红球吗？`,
    bayes:'摸到了草莓糖，猜猜它是哪一盒里的？',
    independent:`从 1 到 12 抽张卡，能抽到不超过 ${n} 的偶数吗？`,
    geometric:'抽到第几次，才能第一次中奖？',
    collector:count?`集齐 ${n} 种卡，平均拆了 ${(state.sum/count).toFixed(1)} 包。`:`集齐 ${n} 种卡，需要拆多少包？`,
    risk:count?`大奖是 ${n} 分，平均每轮拿到 ${(state.sum/count).toFixed(2)} 分。`:'每轮都拿一分，还是试试抽大奖？',
    walk:`每一步都随机向左或向右，走 ${n} 步会停在哪儿？`,
    'monte-carlo':count?`把落在圆里的比例乘以 4，得到 ${(4*freq[0]).toFixed(5)}。`:'往正方形里撒点，看看多少点落进圆里。',
    'central-limit':`每 ${n} 次算一组，看看哪种分数最常见。`,
    simpson:`甲队的胜算是 ${percent(exp.expected[0])}，乙队是 70%。`,
    waiting:`公交车每十分钟一班，等 ${n} 分钟够吗？`,
    runs:`抛十次硬币，能连续抛出 ${n} 个正面吗？`,
    'shared-ride':`两人一小时内先后到，只等 ${n} 分钟能见面吗？`
  }
  const yes=state.last===0
  const result:Record<string,string>={
    birthday:yes?'这次至少有两人同一天过生日！':'这次每个人的生日都不同。',
    binomial:`投了十个球，这次投进 ${state.last} 个。`,
    draw:yes?'两颗都是红球！':'这次至少摸到了一颗别的颜色的球。',
    bayes:`这颗草莓糖是从 ${yes?'A':'B'} 盒里拿的。`,
    independent:yes?`抽到的卡是偶数，也没超过 ${n}。`:'这张卡没有同时满足两个条件。',
    geometric:state.last===10?'连抽十次，这次还没中奖。':`这次第 ${state.last+1} 次就中奖了。`,
    risk:yes?`中奖啦，拿到 ${n} 分！`:'这一轮拿到 0 分。',
    walk:state.last*2===n?'又走回了起点。':`现在离起点还差 ${Math.abs(state.last*2-n)} 步，在它的${state.last*2<n?'左':'右'}边。`,
    'central-limit':`这一组试了 ${n} 次，得了 ${state.last} 分。`,
    simpson:yes?'这一局甲队赢了。':'这一局甲队输了。',
    waiting:yes?`等了不到 ${n} 分钟，车就来了。`:`等了 ${n} 分钟，车还没来。`,
    runs:yes?`这次有连续 ${n} 个正面。`:`这次没有连着抛出 ${n} 个正面。`,
    'shared-ride':yes?'这次两个人见到面了！':'第一个人走了，第二个人才来。'
  }
  const action:Record<string,string>={dice:'掷一次',coin:'抛一次',draw:'摸一次','monte-carlo':'撒一个点',walk:'走一次',geometric:'抽一次',waiting:'等一次'}
  const colWidth=100/bins.length
  return <section className="prob">
    <div className="prob-stage">
      <div className="prob-plot">
        {id==='monte-carlo'?<svg viewBox="-1 -1 2 2" className="prob-plane" role="img" aria-label="正方形中最近 800 个随机点">
          <circle r=".995" fill="#d8ebe1" stroke="#087459" strokeWidth=".01"/>
          {state.points.map(([x,y,out],k)=><rect key={k} x={x-.012} y={y-.012} width=".024" height=".024" fill={out?'#bf4a1d':'#087459'}/>)}
        </svg>:id==='dice'?<div className="prob-dice" key={count}><ProbabilityPreview id={id} dice={state.dice}/></div>:null}
        <div className="prob-chart" onMouseLeave={()=>focus(null)}>
          {[0,.5,1].map(t=><div key={t} className="prob-axis" style={{bottom:percent(t)}}><span>{percent(max*t)}</span></div>)}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <polyline fill="none" stroke="#b25324" strokeWidth="2" vectorEffect="non-scaling-stroke"
              points={exp.expected.map((v,i)=>`${(i+.5)*colWidth},${100-100*v/max}`).join(' ')}/>
          </svg>
          {bins.map((b,i)=>
            <button key={i} aria-label={exp.labels[i]+'，出现 '+b+' 次，理论 '+percent(exp.expected[i])}
              className={ix===i?'active':''} onMouseEnter={()=>focus(i)} onFocus={()=>focus(i)} onClick={()=>focus(i)}>
              <i style={{height:percent(freq[i]/max)}}/><b style={{bottom:percent(exp.expected[i]/max)}}/>
              {i%indexStep===0&&<span>{exp.labels[i]}</span>}
            </button>)}
        </div>
      </div>
      <div className="prob-results" aria-live="polite">
        <span>共 {count.toLocaleString('zh-CN')} 次</span><span>{active} 出现 {bins[ix]} 次</span>
        <strong>实测 {count?percent(freq[ix]):'—'}</strong><span className="prob-theory">理论 {percent(exp.expected[ix])}</span>
      </div>
      <p>{lastRun===1&&result[id]||sentence[id]}</p>
    </div>
    <div className="prob-actions">
      <button className="prob-primary" onClick={()=>run(1)}>{action[id]??'试一次'}</button>
      <button onClick={()=>run(100)}>模拟 100 次</button>
      <button onClick={()=>run(10000)}>模拟 1 万次</button>
      <button onClick={()=>{change(initial(exp));setLastRun(0);focus(null)}}>重置</button>
      {control&&<label className="prob-parameter"><span>{control[0]} <output>{n}{control[5]}</output></span>
        <input type="range" min={control[1]} max={control[2]} step={control[4]} value={n} onChange={e=>{
          const next=+e.currentTarget.value
          const nextModel=model(id,next)
          adjust(next);setLastRun(0);change(simulate(id,nextModel,initial(nextModel),100));focus(null)
        }}/>
      </label>}
    </div>
    <details className="prob-notes">
      <summary>怎么看这张图？</summary>
      <p>绿柱表示实际出现的比例，橙色方点标出算出来的概率。点一下柱子就能看数字。</p>
      <p>打开时{control?'和调整参数后':''}先试 100 次。重置后从零开始，用同一串随机数重做。</p>
      {exp.mean!==undefined&&<p>理论平均值为 {exp.mean.toFixed(2)}，实际平均值为 {count?(state.sum/count).toFixed(2):'—'}。</p>}
      {id==='monte-carlo'&&<p>图里保留最近 800 个点，计算时用上全部的点。</p>}
      {id==='simpson'&&<p>乙队每十局有八局是简单局。</p>}
      {id==='independent'&&<p>两个概率相乘等于 {percent(n/24)}，{n%2===0?'与同时发生的概率相同，两件事独立。':'与同时发生的概率不同，两件事不独立。'}</p>}
    </details>
  </section>
}
