import { useEffect, useState, type ComponentType } from 'react'
import { Note, Slider, pick, range, sum, useDrag } from './controls'

function Fruit({pear=false}:{pear?:boolean}) {
  return <svg aria-hidden="true" viewBox="0 0 44 48">
    <path d="M21 17Q21 8 25 3" fill="none" stroke="#71432a" strokeWidth="3" strokeLinecap="round"/>
    <path d="M22 11Q22 0 37 5Q31 15 22 11" fill="#218063"/>
    <path fill={pear?'#c5a029':'#dc5036'} d={pear?'M13 18Q14 11 21 11T29 18C31 26 40 26 40 36C40 49 3 49 3 36C3 27 11 25 13 18':'M21 15C40 5 48 29 34 42Q30 47 21 44Q12 47 8 42C-6 28 4 5 21 15'}/>
    <path d={pear?'M10 35Q10 32 13 30':'M10 26Q10 21 14 20'} stroke="#fff9" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
  </svg>
}

function Checkout() {
  const [left,setLeft]=useState(18)
  const [chosen,choose]=useState(-1)
  const [elapsed,tick]=useState(0)
  const [adjusting,adjust]=useState(false)
  const times=[left*2+10,34]
  const end=Math.max(...times)
  const done=elapsed>=end
  const diff=times[0]-times[1]
  const waiting=chosen===-1
  useEffect(()=>{
    if(waiting||done)return
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) {tick(end);return}
    const start=performance.now()
    const id=setInterval(()=>{
      tick(Math.min(end,Math.floor((performance.now()-start)/55)))
    },55)
    return ()=>clearInterval(id)
  },[waiting,done,end])
  function change(n:number) {adjust(true);choose(-1);tick(0);setLeft(n)}
  return <>
    <p>扫一个苹果要 2 秒。每人付钱要 10 秒。</p>
    <div className={waiting?'mind-lines':'mind-lines started'}>
      {[[left],[3,4]].map((customers,i)=>{
        const text=i?'右':'左'
        const paying=i?elapsed>=6&&elapsed<16||elapsed>=24:elapsed>=left*2
        return <div key={i}>
          <div className="mind-cart" aria-hidden="true">
            {customers.map((n,c)=><div key={c} style={{gridTemplateColumns:'repeat('+Math.min(n,6)+',1fr)'}}>
              {range(n).map(k=><span key={k} className={elapsed>=(c?16:0)+2*(k+1)?'scanned':''}><Fruit/></span>)}
            </div>)}
          </div>
          <b>{i?'两人各买 3 个、4 个':'一人买 '+left+' 个'}</b>
          <button aria-pressed={chosen===i} disabled={!waiting&&!done}
            onClick={()=>{choose(i);tick(0)}}>排{text}队</button>
          {!waiting&&<div className="mind-time">
            <span style={{width:100*Math.min(elapsed,times[i])/end+'%'}}/>
            {Math.min(elapsed,times[i])} 秒　{elapsed>=times[i]?'结完了':paying?'在付钱':'在扫码'}
          </div>}
        </div>
      })}
    </div>
    {!waiting&&<Note success={done&&times[chosen]===Math.min(...times)}>
      {done?(!diff?'两队一样快。':(diff>0?'右':'左')+'队快 '+Math.abs(diff)+' 秒。')+'你等了 '+times[chosen]+' 秒。':'两队同时开始结账。'}
    </Note>}
    {(done||adjusting)&&<Slider label="换一车试试，左队买几个苹果？" min={1} max={24} value={left} onChange={change}/>}
  </>
}

function Person({index}:{index:number}) {
  return <svg aria-hidden="true" viewBox="0 0 100 90">
    <path d="M12 88Q15 56 50 56Q85 56 88 88" fill={index?'#db723f':'#1a846a'}/>
    <circle cx="50" cy="37" r="29" fill="#f3bb86"/>
    <path d={index?'M20 42Q9 8 41 5Q76 -4 80 40L66 25L61 30L52 18Q41 35 20 42':'M18 42Q5 1 51 4Q92 4 80 42L71 34L64 18L56 29L51 19Q40 34 18 42'} fill="#503932"/>
    <g fill="#473733"><circle cx="39" cy="41" r="2.6"/><circle cx="61" cy="41" r="2.6"/></g>
    <path d="M43 51Q50 58 57 51" fill="none" stroke="#a24b36" strokeWidth="2.6" strokeLinecap="round"/>
  </svg>
}

function Chores() {
  const [wash,set]=useState(-1)
  const names=['小青','小白']
  const {drag,bind}=useDrag(i=>set(i),(from,to)=>{if(to>=2)set(to===2?from:1-from)})
  const jobs=['洗碗','扫地']
  const times=[[6,8],[7,15]]
  return <>
    <p>两人同时开工。点一个人去洗碗，另一个人就去扫地。</p>
    <div className="mind-pair">
      {names.map((name,i)=><button key={i} {...bind(i)} aria-pressed={wash===i}>
        <span style={floating(drag,i)}><Person index={i}/><b>{name}</b></span>
        <span>洗碗 {times[i][0]} 分钟<br/>扫地 {times[i][1]} 分钟</span>
      </button>)}
    </div>
    <div className="mind-jobs">
      {jobs.map((name,i)=>{
        const person=i===0?wash:1-wash
        return <div key={i} data-mind-target={i+2} className={drag?.over===i+2?'over':''}>
          <b>{name}</b>
          {wash<0?<span>拖到这里</span>:<span className="mind-duration" style={{width:times[person][i]/15*100+'%'}}>
            {names[person]} {times[person][i]} 分钟
          </span>}
        </div>
      })}
    </div>
    <Note success={wash===1}>{wash===1?'小白洗好碗，再等 1 分钟就能一起走。只用 8 分钟！':
      wash===0?'小青洗完碗还要等 9 分钟。共用 15 分钟。换人试试？':'也可以把名字拖到想做的家务上。'}</Note>
  </>
}

function floating(drag:{from:number,x:number,y:number}|undefined,i:number) {
  if(drag?.from===i)return {transform:'translate('+drag.x+'px,'+drag.y+'px)',zIndex:3,pointerEvents:'none' as const,position:'relative' as const}
}

function Photograph({kind}:{kind:string}) {
  return <svg viewBox="0 0 160 120" aria-hidden="true">
    <rect width="160" height="120" rx="5" fill={kind==='船'?'#d4eaf8':kind==='猫'?'#fee2ba':'#c9e4d5'}/>
    {kind==='船'?<>
      <circle cx="28" cy="25" r="12" fill="#f8b53d"/>
      <path d="M0 82Q40 74 80 82T160 82V120H0" fill="#53a9be"/>
      <path d="M30 79H130L112 98H47" fill="#2a5c72"/>
      <path d="M79 13L79 76H43Z" fill="#e5593d"/>
      <path d="M83 23L83 76H121Z" fill="white"/>
      <path d="M18 107h37m37 4h50" stroke="#d4eaf8" strokeWidth="3" strokeLinecap="round"/>
    </>:kind==='花'?<>
      <path d="M80 50V120" stroke="#126346" strokeWidth="6"/>
      <path d="M80 116Q48 115 39 87Q72 83 80 116M80 107Q90 74 120 81Q109 106 80 107" fill="#258358"/>
      {range(6).map(i=><ellipse key={i} cx="80" cy="28" rx="14" ry="20" fill="#dc533b" transform={'rotate('+60*i+' 80 47)'}/>)}
      <circle cx="80" cy="47" r="18" fill="#ffcb50"/>
    </>:<>
      <path d="M31 59L33 15L61 35Q80 29 99 35L127 15L129 59C153 139 7 139 31 59" fill="#e28d40"/>
      <path d="M63 36L69 55L73 33H87L92 55L97 34" fill="#b45f32"/>
      <g fill="#392b25"><circle cx="57" cy="66" r="5"/><circle cx="103" cy="66" r="5"/><path d="M73 77H87L80 84Z"/></g>
      <path d="M66 88Q73 95 80 84Q87 95 94 88M42 80L15 75M42 87L15 92M118 80L145 75M118 87L145 92" stroke="#392b25" fill="none" strokeWidth="3"/>
    </>}
  </svg>
}

function Order({photos=false}:{photos?:boolean}) {
  const items=photos?['猫','船','花']:['1 分钟','3 分钟','8 分钟']
  const [order,set]=useState([-1,-1,-1])
  const complete=!order.includes(-1)
  const right=order.every((v,i)=>v===i)
  const waits=order.map((_,i)=>sum(order.slice(0,i+1).map(j=>[1,3,8][j]??0)))
  const tap=(i:number)=>set(order.map((v,j)=>v===i?-1:!order.includes(i)&&j===order.indexOf(-1)?i:v))
  const {drag,bind}=useDrag(tap,(i,j)=>{
    const next=[...order]
    const a=next.indexOf(i)
    const b=j>=3?j-3:next.indexOf(j)
    if(b<0)return
    if(a>=0)next[a]=next[b]
    next[b]=i
    set(next)
  })
  return <>
    <p>{photos?'猫在船左边。花紧挨着船的右边。':'打印机一次印一份。印好就能走。怎么排，大家等的时间加起来最短？'}</p>
    <div className="mind-order">
      {(complete?order:[2,0,1]).map(i=><button key={i} {...bind(i)} aria-pressed={order.includes(i)}>
        <span style={floating(drag,i)}>
          {photos?<Photograph kind={items[i]}/>:<span className="mind-pages">{range([1,3,8][i]).map(n=><i key={n}/>)}</span>}
          {items[i]}
        </span>
      </button>)}
    </div>
    <div className="mind-slots">
      {range(3).map(i=><span key={i} data-mind-target={i+3} className={drag?.over===i+3?'over':''}>
        {order[i]<0||photos&&complete?'第 '+(i+1)+' 位':!complete?items[order[i]]:'等 '+waits[i]+' 分钟'}
      </span>)}
    </div>
    <Note success={complete&&right} warn={complete&&!right}>
      {order.every(i=>i<0)?'按顺序点选，或把它们拖到下面。':!complete?'再选一个。点已选的可以撤回。':photos?
        right?'排好了！猫在左边，船和花正好挨在一起。':order.indexOf(0)>order.indexOf(1)?'猫跑到船右边了。再试试。':'看看花是不是紧挨着船的右边。':
        '三人一共等了 '+sum(waits)+' 分钟。'+(right?'这是最少的等待时间。':'把短的往前挪一挪。')}
    </Note>
  </>
}

function Sock({blue,right}:{blue:boolean,right:boolean}) {
  return <svg aria-hidden="true" viewBox="0 0 80 98">
    <g transform={right?'translate(80 0) scale(-1 1)':undefined}>
      <path d="M34 8Q34 4 38 4H65Q69 4 69 8V77Q69 93 53 93H21A17 17 0 0 1 21 59H34Z" fill={blue?'#2671a7':'#d9523d'}/>
      <path d="M34 12H69M34 24H69" stroke="#ffe4a1" strokeWidth="6"/>
      <path d="M5 76Q5 64 17 60V92Q5 88 5 76M51 93Q51 76 69 76Q69 93 51 93" fill={blue?'#194d76':'#ae3626'}/>
    </g>
  </svg>
}

function Socks() {
  const socks=[0,3,2,1,3,0,2]
  const [paired,set]=useState<number[]>([])
  const [first,select]=useState(-1)
  const [message,say]=useState('')
  const [guess,choose]=useState(-1)
  const names=['红左','红右','蓝左','蓝右']
  const finished=paired.length===6
  function pair(a:number,b:number) {
    if(paired.includes(a)||paired.includes(b))return
    if((socks[a]^socks[b])!==1) {
      say(socks[a]===socks[b]?'两只在同一边。找一只另一边的。':'颜色不一样。换一只同色的。')
      select(a)
    } else {
      set([...paired,a,b])
      say('配成了 '+(paired.length/2+1)+' 双。')
      select(-1)
    }
  }
  function tap(i:number) {
    if(first===-1||first===i) {select(first===i?-1:i);say('');return}
    pair(first,i)
  }
  const {drag,bind}=useDrag(tap,pair)
  const {bind:answer}=useDrag(choose,()=>{},()=>false)
  return <>
    <p>只丢了一只。把同色的一左一右配成双。</p>
    <div className={finished?'mind-socks last-sock':'mind-socks'}>
      {socks.map((v,i)=><button key={i} {...bind(i)} disabled={paired.includes(i)||finished} aria-label={names[v]+'袜'}
        className={paired.includes(i)?'matched':drag?.over===i?'over':''} aria-pressed={first===i}>
        <span style={floating(drag,i)}><Sock blue={v>1} right={!!(v%2)}/>{names[v]}</span>
      </button>)}
    </div>
    {finished&&<div className="mind-options mind-pick-sock">{names.map((name,i)=>
      <button key={i} {...answer(i)} aria-pressed={guess===i} className={guess===i&&i!==1?'mind-answer-wrong':''}>{name}袜</button>)}</div>}
    <Note success={guess===1} warn={guess!==-1&&guess!==1}>
      {finished?(guess<0?'剩下红左袜。缺了哪只？':guess===1?'对了！少的是一只红右袜。':'想想红左袜该和谁配成双。'):
       message||(first<0?'点两只袜子，或把一只拖到另一只上。':'选中了'+names[socks[first]]+'袜。再点一只。')}
    </Note>
  </>
}

function Noodles() {
  const [first,set]=useState(-1)
  const {drag,bind}=useDrag(i=>set(i),(from,to)=>{if(to>=2)set(to===2?from:1-from)})
  const pasta=first===0
  return <>
    <p>只有一个炉口。面煮好要晾 3 分钟，晾面不用炉子。</p>
    <div className="mind-pair mind-pots">
      {['煮面','热汤'].map((name,i)=><button key={name} {...bind(i)} aria-pressed={first===i}>
        <span style={floating(drag,i)}>
          <svg aria-hidden="true" viewBox="0 0 140 90">
            <path d="M47 27C56 19 39 12 48 5M69 27C78 19 61 12 70 5M91 27C100 19 83 12 92 5" fill="none" stroke="#ae9986" strokeLinecap="round" strokeWidth="4"/>
            <path d="M8 43H132" stroke="#584537" strokeWidth="9" strokeLinecap="round"/>
            <path d="M22 33H118V65Q118 84 99 84H41Q22 84 22 65Z" fill={i?'#d9603e':'#167963'}/>
            <ellipse cx="70" cy="35" rx="48" ry="12" fill="#f6dfb7"/>
            <ellipse cx="70" cy="37" rx="43" ry="9" fill={i?'#db7b29':'#ffbd52'}/>
            {i?<path d="M44 36l11 3M58 34l10 2M83 39l12 -2" stroke="#107c58" strokeWidth="5"/>:
              <path d="M36 38Q42 31 50 38T65 38T80 38T95 38T106 38" stroke="#fff4c2" strokeWidth="4" fill="none"/>}
          </svg>
          <b>先{name}</b>　{i?4:6} 分钟
        </span>
      </button>)}
    </div>
    {first===-1?<div className="mind-slots">
      {['先做','后做'].map((s,i)=><span key={i} data-mind-target={i+2} className={drag?.over===i+2?'over':''}>{s}</span>)}
    </div>:<div className="mind-timing" key={first}>
      <div data-mind-target="2" style={{gridColumn:pasta?'1 / span 6':'1 / span 4'}}>{pasta?'煮面 6':'热汤 4'}</div>
      <div data-mind-target="3" style={{gridColumn:pasta?'7 / span 4':'5 / span 6'}}>{pasta?'热汤 4':'煮面 6'}</div>
      <div style={{gridColumn:pasta?'7 / span 3':'11 / span 3'}}>晾 3</div>
    </div>}
    <Note success={pasta}>{first===-1?'点一口锅先做，或拖到下面。':pasta?'晾面时热汤。第 9 分钟面晾好，第 10 分钟开饭。':'第 10 分钟才出锅，还要晾 3 分钟。第 13 分钟开饭。'}</Note>
  </>
}

function Apples() {
  const [fruit,set]=useState<number[]>([])
  const cost=14+fruit.length
  return <>
    <p>苹果每袋 3 枚，梨每袋 2 枚。买 7 袋，花 18 枚。</p>
    <div className="mind-fruits">
      {range(7).map(i=>{
        const apple=fruit.includes(i)
        return <button key={i} aria-pressed={apple} aria-label={'第 '+(i+1)+' 袋，'+(apple?'苹果':'梨')}
          onClick={()=>set(apple?fruit.filter(x=>x!==i):[...fruit,i])}>
          <Fruit pear={!apple}/>{apple?'苹果':'梨'}
        </button>
      })}
    </div>
    <strong>苹果 {fruit.length} 袋，梨 {7-fruit.length} 袋，花了 {cost} 枚。</strong>
    <Note success={cost===18} warn={cost>18}>{!fruit.length?'点一袋梨换成苹果。再点一下就换回来。':cost===18?'正好！买了 4 袋苹果和 3 袋梨。':cost<18?'还差 '+(18-cost)+' 枚。再换一袋试试。':'多花了 '+(cost-18)+' 枚。换回一些梨。'}</Note>
  </>
}

function Pizza() {
  const [picked,set]=useState<number[]>([])
  const ok=picked.includes(0)&&picked.includes(1)
  return <>
    <p>每人吃一片。选两种口味，每种有两片。</p>
    <div className="mind-eaters">{['小林只吃芝士','小杨只吃玉米','小禾吃芝士或蘑菇','小果吃玉米或蘑菇'].map(t=><span key={t}>{t}</span>)}</div>
    <div className="mind-order">{['芝士','玉米','蘑菇'].map((name,i)=>
      <button key={name} aria-pressed={picked.includes(i)} onClick={()=>set(picked.includes(i)?picked.filter(v=>v!==i):[...picked.slice(-1),i])}>
        <span><svg viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="47" fill="#c98240"/>
          <circle cx="50" cy="50" r="41" fill={i?'#f9d68f':'#f6ba45'}/>
          {range(8).map(j=><g key={j} transform={'rotate('+45*j+' 50 50)'}>
            {i===0?<rect x="44" y="15" width="12" height="12" rx="2" fill="#fff2bf"/>:i===1?<path d="M44 18H56V29H44Z" fill="#ec971d"/>:
              <path d="M48 25H41C41 14 59 14 59 25H52V31H48Z" fill="#845338"/>}
          </g>)}
          <path d="M3 50H97" stroke="#f9f6f0" strokeWidth="3"/>
        </svg>{name}</span>
      </button>)}</div>
    <Note success={ok} warn={picked.length===2&&!ok}>{picked.length<2?(picked.length?'再点一种口味。':'点两种口味。'):ok?'芝士给小林和小禾，玉米给小杨和小果。四人都能吃到。':picked.includes(0)?'小杨只吃玉米。换一种试试。':'小林只吃芝士。换一种试试。'}</Note>
  </>
}

function Bags() {
  const boxes=[6,5,3,2,2,2]
  const [where,set]=useState<number[]>(range(6).map(()=>-1))
  const [note,say]=useState('')
  const sizes=[0,1].map(v=>sum(boxes.map((n,i)=>where[i]===v?n:0)))
  function put(index:number,bag:number) {
    if(bag>=0&&bag!==where[index]&&sizes[bag]+boxes[index]>10) {say('这袋装不下了。点已装好的盒子能拿出来。');return}
    set(where.map((n,i)=>i===index?bag:n))
    say('')
  }
  const {drag,bind}=useDrag(i=>put(i,where[i]!==-1?-1:sizes[0]+boxes[i]<=10?0:1),(i,j)=>{
    const bag=j>=6?j-6:where[j]
    if(bag!==-1)put(i,bag)
  })
  const box=(i:number)=><button key={i} {...bind(i)} aria-label={'第 '+(i+1)+' 盒，'+boxes[i]+' 块'}><span style={floating(drag,i)}>{boxes[i]}</span></button>
  const full=sum(sizes)===20
  return <>
    <p>每袋最多 10 块。把整盒积木拖进袋子，或点一下先装左袋。</p>
    <div className="mind-boxes">{range(6).map(i=>where[i]===-1&&box(i))}</div>
    <div className="mind-pair">{sizes.map((n,j)=><div key={j} data-mind-target={j+6} className={'mind-bag '+(drag?.over===j+6?'over':'')}>
      <div className="mind-boxes">{range(6).map(i=>where[i]===j&&box(i))}</div>
      {j?'右袋':'左袋'} {n} / 10
    </div>)}</div>
    <Note success={full} warn={!!note}>{note||(full?'两袋都刚好装满！':'点袋子里的盒子能拿出来。左袋放不下时，点一下就装到右袋。')}</Note>
  </>
}

function Meeting() {
  const [at,set]=useState(0)
  const [farthest,toggle]=useState(false)
  const distances=[0,2,10].map(n=>Math.abs(n-at))
  const value=farthest?Math.max(...distances):sum(distances)
  const solved=at===(farthest?5:2)
  return <>
    <p>三人住在 0、2、10 号路灯旁。相邻两盏灯相隔一段路。</p>
    <div className="mind-street">{range(11).map(i=><span key={i}>
      {[0,2,10].includes(i)&&<Person index={i===2?1:0}/>}
      <button aria-pressed={i===at} onClick={()=>set(i)}>{i}</button>
    </span>)}</div>
    <Slider label="集合点" value={at} onChange={set} unit=" 号灯"/>
    <Note success={solved}>三人各走 {distances.join('、')} 段。{farthest?'最远要走':'合起来走'} {value} 段。{solved?'已经最少了！':'试试挪动集合点。'}</Note>
    <button onClick={()=>toggle(!farthest)}>{farthest?'比三人走的总路程':'让走得最远的人少走些'}</button>
  </>
}

function Compare({rain=false}:{rain?:boolean}) {
  const [n,set]=useState(0)
  const counts=rain?[n*5,10]:[n*2,7]
  const labels=rain?['不带伞','带伞']:['次票','通票']
  const diff=counts[0]-counts[1]
  return <>
    <p>{rain?'带伞每天扣 1 分。没带伞碰上下雨，那天扣 5 分。':'来一次用 2 枚游戏币。通票 7 枚，这周不限次数。'}</p>
    <Slider label={rain?'10 天里有几天下雨？':'本周来玩几次？'} value={n} onChange={set} unit={rain?' 天':' 次'}/>
    {counts.map((amount,i)=><div className="mind-tokens" key={i}>
      <b>{labels[i]}</b><span>{range(amount).map(j=><i key={j}/>)}</span>{amount} {rain?'分':'枚'}
    </div>)}
    <Note success={diff===0}>{!diff?'两种办法扣的一样多。':labels[diff>0?1:0]+(rain?'少扣 ':'少花 ')+Math.abs(diff)+(rain?' 分。':' 枚。')}</Note>
  </>
}

function Buses() {
  const [n,set]=useState(0)
  return <>
    <p>8 点两班车一起到。红车每 6 分钟来一次，蓝车每 8 分钟来一次。</p>
    {[6,8].map((freq,i)=><div className="mind-bus" key={i}>
      <b>{i?'蓝车':'红车'}</b>
      {range(32).map(j=><span key={j} className={(j+1)%freq===0?'arrival':''} aria-current={n===j+1}>
        {(j+1)%freq===0?j+1:''}
      </span>)}
    </div>)}
    <Slider label="8 点过了多久？" unit=" 分钟" max={32} value={n} onChange={set}/>
    <div className="mind-options"><button disabled={n===0} onClick={()=>set(n-1)}>早 1 分钟</button>
      <button disabled={n===32} onClick={()=>set(n+1)}>晚 1 分钟</button></div>
    <Note success={n===24}>{!n?'沿着时间往后找。数字是每次到站的分钟数。':'8 点 '+n+' 分，'+(n===24?'两班车又一起到站了！':n%6===0?'只有红车到站。':n%8===0?'只有蓝车到站。':'这分钟没有车到站。')}</Note>
  </>
}

function Bear() {
  const [bear]=useState(()=>1+pick(15))
  const [guesses,set]=useState<number[]>([])
  const last=guesses.at(-1)
  const won=last===bear
  const done=won||guesses.length>=4
  return <>
    <p>小熊藏在一个抽屉里。点开抽屉，试试 4 次内找到它。</p>
    <div className="mind-drawers">
      {range(15).map(i=>i+1).map(i=><button key={i} aria-pressed={done&&i===bear}
        disabled={done||guesses.some(g=>g<bear?i<=g:i>=g)} onClick={()=>set([...guesses,i])}>{i}</button>)}
    </div>
    <Note success={won}>{!last?'先猜几号？':won?'在 '+bear+' 号找到了！共猜了 '+guesses.length+' 次。':done?'用完了 4 次。小熊藏在 '+bear+' 号。':last+' 号太'+(last>bear?'大':'小')+'了。还能猜 '+(4-guesses.length)+' 次。'}</Note>
  </>
}

export const dailyViews:Record<string,ComponentType> = {
  checkout:Checkout, chores:Chores, 'pizza-order':Pizza, meeting:Meeting, printer:Order,
  tickets:Compare, umbrella:()=> <Compare rain/>, photos:()=> <Order photos/>, socks:Socks,
  noodles:Noodles, bags:Bags, buses:Buses, apples:Apples, bear:Bear,
}
