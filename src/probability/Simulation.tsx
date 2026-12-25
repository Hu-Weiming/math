import { useMemo, useState } from 'react'
import { RotateCcw } from 'lucide-react'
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
  return {seed:1527,count:0,sum:0,bins:exp.labels.map(()=>0),last:-1,points:[] as number[][]}
}
function simulate(id:string,exp:Experiment,state:ReturnType<typeof initial>,steps:number){
    const {bins,count}=state
    let {seed,sum,last}=state
    const cells=bins.slice(),points=state.points.slice()
    function random(){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      return seed/4294967296
    }
    for(let i=0;i<steps;i++){
      if(id==='monte-carlo'){
        const x=2*random()-1,y=2*random()-1
        last=Number(x*x+y*y>1)
        if(points.length<800)points.push([x,y,last])
      }else{
        const sample=exp.sample(random)
        if(id==='collector'){last=Number(sample>exp.values![0]);sum+=sample}
        else{last=sample;sum+=exp.values?.[last]||0}
      }
      cells[last]++
    }
    return {bins:cells,points,seed,count:count+steps,last,sum}
}
export function Simulation({topic}:{topic:Topic}){
  const {id}=topic, control=param[id]
  const [n,adjust]=useState(control?.[3]||0)
  const exp=useMemo(()=>model(id,n),[id,n])
  const [state,change]=useState(()=>simulate(id,exp,initial(exp),100))
  const [hover,focus]=useState<number|null>(null)
  const {bins,count}=state
  const freq=bins.map(b=>b/Math.max(1,count))
  const max=bins.length===2?1:Math.max(...freq,...exp.expected,.01)*1.05
  const ix=hover??(state.last>=0?state.last:exp.expected.indexOf(Math.max(...exp.expected)))
  function run(steps:number){
    change(simulate(id,exp,state,steps))
    focus(null)
  }
  return <div className="prob">
    <p>{topic.steps[0]}</p>
    {control&&<label className="prob-parameter">{control[0]} <input type="range" min={control[1]} max={control[2]} step={control[4]} value={n} onChange={e=>{
      const next=+e.target.value
      const nextModel=model(id,next)
      adjust(next);change(simulate(id,nextModel,initial(nextModel),100));focus(null)
    }}/><strong>{n}{control[5]}</strong></label>}
    <div className="prob-board">
      {id==='monte-carlo'?<svg viewBox="-1 -1 2 2" className="prob-plane" role="img" aria-label="正方形中的前 800 个随机点"><circle r=".995" fill="#143035" stroke="#5edfbe" strokeWidth=".008"/>{state.points.map(([x,y,out],k)=><circle key={k} cx={x} cy={y} r=".012" fill={out?'#fbaf70':'#7cebcf'}/>)}</svg>:null}
      <div className="prob-meta"><span>实验 {count.toLocaleString('zh-CN')} 次</span><span>橙线为理论值，绿色为实验频率</span></div>
      <div className="prob-chart" onMouseLeave={()=>focus(null)}>{bins.map((b,i)=>
        <button key={i} aria-label={exp.labels[i]+'，出现 '+b+' 次'} className={ix===i?'active':''} onMouseEnter={()=>focus(i)} onFocus={()=>focus(i)} onClick={()=>focus(i)}>
          <i style={{height:percent(freq[i]/max)}}/><b style={{bottom:percent(exp.expected[i]/max)}}/>
          {(i%Math.ceil(bins.length/11)===0)&&<span>{exp.labels[i]}</span>}
        </button>)}</div>
      <div className="prob-meta"><b>{exp.labels[ix]} · {bins[ix]} 次</b><span>实验 {count?percent(freq[ix]):'—'}　理论 {percent(exp.expected[ix])}</span></div>
      {exp.mean!==undefined&&<p>实验平均 {count?(state.sum/count).toFixed(2):'—'}　理论平均 {exp.mean.toFixed(2)}</p>}
      {id==='monte-carlo'&&<p>π ≈ {count?(4*freq[0]).toFixed(5):'—'}　图示前 800 个点，计算使用全部样本。</p>}
      {id==='simpson'&&<p>甲总胜率 {percent(exp.expected[0])}　乙总胜率 70%（简单局占 80%）</p>}
      {id==='independent'&&<p>P(A) × P(B) = {percent(n/24)}　{n%2===0?'交集概率相同，两事件独立。':'与交集概率不等，两事件不独立。'}</p>}
    </div>
    <small className="prob-notice">初始展示 100 次实验。重置后从零开始，使用相同的随机种子可复现实验。</small>
    <div className="lab-controls">
      <button className="primary" onClick={()=>run(1)}>试一次</button>
      <button className="secondary" onClick={()=>run(100)}>模拟 100 次</button>
      <button className="secondary" onClick={()=>run(10000)}>模拟 1 万次</button>
      <button onClick={()=>{change(initial(exp));focus(null)}}><RotateCcw/> 重置</button>
    </div>
  </div>
}
