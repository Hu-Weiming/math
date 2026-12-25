import { useEffect, useLayoutEffect, useRef, useState, type ComponentType } from 'react'
import { Crown, Lightbulb } from 'lucide-react'
import { Actions, Note, Row, Score, Slider, Tip, pct, pick, range, sum, useMoves, useDrag } from './controls'

const labels = ['A','B','C']
// Each array slot is a disk (smallest first), each value is its peg.
// The largest misplaced disk can move once its smaller disks occupy the spare peg.
function hanoiStep(disks:number[], n=disks.length, target=2):number[] | undefined {
  if(!n) return
  const from=disks[n-1]
  if(from===target) return hanoiStep(disks,n-1,target)
  const spare=3-from-target
  return hanoiStep(disks,n-1,spare) ?? [from,target]
}

function Tower({size,history,save}:{size:number,history:number[][],save:(h:number[][])=>void}) {
  const current=history[history.length-1]
  const count=history.length-1
  const [picked,select]=useState(-1)
  const [error,warn]=useState('')
  const [auto,play]=useState(false)
  const dragged=useRef(false)
  const tower = useRef<HTMLDivElement>(null)
  const positions = useRef<{x:number,y:number}[]>([])
  const top=(i:number)=>current.indexOf(i)
  const next=hanoiStep(current)
  const done=!next
  // Locate disks relative to the board, so scrolling the page never changes
  // their trajectories. A legal move must first lift the disk clear of its peg.
  useLayoutEffect(()=>{
    const node=tower.current
    if(!node)return
    const board=node.getBoundingClientRect()
    const disks = Array.from(node.querySelectorAll<HTMLElement>('i[data-disk]'))
    const old=positions.current
    const positionsNow:typeof old=[]
    for(const disk of disks){
      const n=Number(disk.dataset.disk)
      const box=disk.getBoundingClientRect()
      const x=box.x-board.x, y=box.y-board.y
      positionsNow[n]={x,y}
      const last=old[n]
      if(dragged.current||!last||Math.abs(x-last.x)<board.width/5||matchMedia('(prefers-reduced-motion: reduce)').matches||!disk.animate)continue
      const tx=(dx:number,dy:number)=>'translate('+dx+'px,'+dy+'px)'
      disk.animate([
        {transform:tx(last.x-x,last.y-y),zIndex:3},
        {transform:tx(last.x-x,-y-box.height+5),offset:.33,zIndex:3},
        {transform:tx(0,-y-box.height+5),offset:.67,zIndex:3},
        {transform:tx(0,0),zIndex:3},
      ],{duration:size>=5?300:440,easing:'ease-in-out'})
    }
    positions.current=positionsNow
    dragged.current=false
  },[current,size])
  function apply(a:number,b:number) {
    save([...history,current.map((peg,i)=>i===top(a)?b:peg)])
    select(-1)
    warn('')
  }
  const legal=(from:number,to:number)=>from!==to && (top(to)===-1||top(to)>top(from))
  function drop(a:number,b:number) {
    if(auto||done||top(a)<0)return
    if(!legal(a,b)) {
      select(a)
      warn('大盘放不在小盘上。换根柱子试试。')
    } else {
      dragged.current=!!drag
      apply(a,b)
    }
  }
  function tap(i:number) {
    if(auto||done) return
    warn('')
    if(picked===-1){
      if(top(i)<0) warn('这根柱子是空的。先选一根有盘子的柱子。')
      else select(i)
    } else if(i===picked) select(-1)
    else drop(picked,i)
  }
  const {drag,bind}=useDrag(tap,drop,i=>!auto&&!done&&top(i)!==-1)
  const source=drag?.from??picked
  const available=labels.filter((_,i)=>legal(source,i))
  const moved=count?current.findIndex((v,i)=>v!==history[count-1][i]):-1
  useEffect(()=>{
    if(!auto) return
    if(!next) {play(false);return}
    const timer=setTimeout(()=>apply(next[0],next[1]),size>=5?370:650)
    return ()=>clearTimeout(timer)
  })
  return <>
    <div ref={tower} className="mind-tower">
      {labels.map((name,i)=>{
        const allowed=source!==-1&&legal(source,i)
        const state=allowed?'可放':source===i?'已选':i===2?'目标':''
        return <button key={name} {...bind(i)} disabled={auto||done} aria-pressed={source===i}
          className={allowed?(drag?.over===i?'can-drop over':'can-drop'):''}
          aria-label={name+' 柱，'+(top(i)<0?'空柱':'顶盘 '+(top(i)+1))+(state?'，'+state:'')}>
          <span className="mind-peg"/>
          {current.map((peg,d)=>peg===i?<i key={d} data-disk={d} style={{
            width:(24+68*(d+1)/size)+'%',
            background:['#7653b3','#6350a7','#4e4490','#3f3678','#363263','#2a264d'][d],
            ...(drag?.from===i&&d===top(i)?{transform:'translate('+drag.x+'px,'+drag.y+'px)',zIndex:4}:{}),
          }}>{d+1}</i>:null)}
          <span className="mind-base">{name} {state}</span>
        </button>
      })}
    </div>
    <Note success={done} warn={!!error}>{error||(done?'全部到达 C 柱！'+(count===2**size-1?'正好用了最少步数。':'比最短路线多 '+(count-2**size+1)+' 步。'):
      auto?'正在把全部圆盘移向 C 柱。':source<0?
      moved<0?'拖动顶盘，或依次点两根柱子。':(moved+1)+' 号盘从 '+labels[history[count-1][moved]]+' 柱移到了 '+labels[current[moved]]+' 柱。':available.length?
      '可以放到 '+available.join(' 或 ')+' 柱。再点原柱取消。':'这个盘暂时移不动。再点一次取消。')}</Note>
    <Row>
      <span>已走 <b>{count}</b> 步，最少 {2**size-1} 步</span>
      <button disabled={done} className="mind-primary" onClick={()=>{select(-1);warn('');play(!auto)}}>{auto?'暂停':'自动演示'}</button>
      <button disabled={done||auto} onClick={()=>next&&apply(next[0],next[1])}>下一步</button>
      <Actions undo={count&&!auto?()=>{save(history.slice(0,-1));select(-1);warn('')}:undefined}/>
      <button disabled={!count&&!auto} onClick={()=>{play(false);save([history[0]]);select(-1);warn('')}}>重玩</button>
    </Row>
  </>
}

function Hanoi(){
  const [size,set]=useState(3)
  // Keep a separate undo stack per disk count so switching never abandons a game.
  const [games,write]=useState<Record<number,number[][]>>(()=>Object.fromEntries(
    [2,3,4,5,6].map(n=>[n,[range(n).map(()=>0)]])
  ))
  const others=Object.keys(games).filter(n=>Number(n)!==size&&games[+n].length>1)
  return <div className="mind-stack mind-hanoi">
    <p>把盘子都移到 C 柱。一次只移一个，大盘不能压小盘。</p>
    <Slider label="圆盘数量" value={size} min={2} max={6} onChange={set}/>
    <Tower key={size} size={size} history={games[size]} save={h=>write({...games,[size]:h})}/>
    {others.length>0&&<small>已保留 {others.join('、')} 盘的进度。调回原来的盘数就能接着玩。</small>}
  </div>
}
function xor(piles:number[]) {return piles.reduce((s,n)=>s^n,0)}
function nimMove(piles:number[]) {
  const bits=xor(piles)
  const i=bits?piles.findIndex(n=>(n^bits)<n):piles.findIndex(n=>n>0)
  return [i,bits?piles[i]-(piles[i]^bits):1]
}
function Nim(){
  const {current:[piles,message],move,undo}=useMoves<[number[],string]>([[3,4,5],'点一颗石子，取走它和它右侧的所有石子。电脑会在你之后行动。'])
  const [selected,set]=useState([-1,-1])
  const finished=sum(piles)===0
  const [i,n]=selected
  const [advice,k]=nimMove(piles)
  function play(){
    const next=piles.map((v,j)=>i===j?v-n:v)
    if(!sum(next)) move([next,'你拿到了最后一颗石子，获胜！'])
    else {
      const [ai,amount]=nimMove(next)
      next[ai]-=amount
      move([next,sum(next)?'电脑从 '+labels[ai]+' 堆拿走 '+amount+' 颗。轮到你了。':'电脑取走了最后的 '+amount+' 颗，电脑获胜。'])
    }
    set([-1,-1])
  }
  return <div className="mind-stack">
    <strong>每次只动一堆，拿到最后一颗的人获胜</strong>
    <div className="mind-nim">
      {piles.map((v,j)=><div key={j}>
        <b>{labels[j]}</b>
        <div>{range(v).map(m=>
          <button key={m} aria-pressed={i===j&&m>=v-n}
            aria-label={'从 '+labels[j]+' 堆取走 '+(v-m)+' 颗'} onClick={()=>set([j,v-m])}/>)}</div>
        <span>{v} 颗</span><code>{v.toString(2)}</code>
      </div>)}
    </div>
    <Row><Score label="异或和">{xor(piles).toString(2)}</Score>
      <button className="mind-primary" disabled={i<0} onClick={play}>{i<0?'请先选择石子':'从 '+labels[i]+' 堆取 '+n+' 颗'}</button>
      <Actions undo={undo?()=>{undo();set([-1,-1])}:undefined}/>
    </Row>
    <Note success={finished}>{message}</Note>
    {!finished&&<Tip>{xor(piles)?'从 '+labels[advice]+' 堆取 '+k+' 颗，异或和就变为零。':'异或和为零，此时对手完美应对便会取胜。试试撤回上一步。'}</Tip>}
  </div>
}

const bridges=[
  [0,1,'M142 42 Q25 90 142 146'],[0,1,'M142 42 Q259 90 142 146'],
  [1,2,'M142 146 Q25 202 142 250'],[1,2,'M142 146 Q259 202 142 250'],
  [0,3,'M142 42 Q333 42 357 146'],[1,3,'M142 146 L357 146'],[2,3,'M142 250 Q333 250 357 146']
] as const
const lands=['A','B','C','D']
type Route = { sites:number[], walked:number[] }
function Bridges() {
  const [remove,toggle]=useState(false)
  const {current:{sites,walked},move,reset,undo}=useMoves<Route>({sites:[],walked:[]})
  const [message,set]=useState('')
  const here=sites.at(-1)??-1
  const total=remove?6:7
  const complete=walked.length===total
  const live=(i:number)=>!(remove&&i===0)&&!walked.includes(i)
  const options=bridges.flatMap(([a,b],i)=>live(i)&&(here===a||here===b)?[i]:[])
  const stuck=here!==-1&&!options.length&&!complete
  function traverse(i:number) {
    if(!live(i)) return
    const [a,b]=bridges[i]
    if(!options.includes(i)) {
      set(here<0?'请先点选一块陆地作为起点。':'只能通过与当前陆地相连的桥。')
      return
    }
    set('')
    move({sites:[...sites,here===a?b:a],walked:[...walked,i]})
  }
  function choose(i:number) {
    set('')
    if(here===-1) move({sites:[i],walked:[]})
    else {
      const edge=options.find(j=>bridges[j][0]===i||bridges[j][1]===i)
      if(i!==here&&edge!==undefined) traverse(edge)
      else set('请沿仍可使用的桥走到相邻陆地。')
    }
  }
  return <div className="mind-split">
    <svg className="mind-map" viewBox="0 0 440 292" aria-label="七座桥连接四块陆地">
      {bridges.map(([a,b,d],i)=>remove&&i===0?null:
        <g key={i} role="button" tabIndex={live(i)?0:-1} aria-label={lands[a]+' 到 '+lands[b]+' 的 '+(i+1)+' 号桥'}
          onClick={()=>traverse(i)} onKeyDown={e=>{if(e.key==='Enter')traverse(i)}} className={walked.includes(i)?'mind-used':options.includes(i)?'mind-viable':''}>
          <path d={d} stroke="transparent" strokeWidth="28" fill="none"/>
          <path d={d} stroke="currentColor" strokeWidth="7" fill="none"/>
        </g>)}
      {[[142,42],[142,146],[142,250],[357,146]].map(([x,y],i)=>
        <g key={i} tabIndex={0} role="button" aria-label={'陆地 '+lands[i]} onClick={()=>choose(i)}
          onKeyDown={e=>{if(e.key==='Enter')choose(i)}} className={i===here?'mind-here':''}>
          <circle cx={x} cy={y} r="30"/><text textAnchor="middle" x={x} y={y+7}>{lands[i]}</text>
        </g>)}
    </svg>
    <div className="mind-stack">
      <strong>试着一次走完，每座桥只过一次</strong>
      <Row><Score label="已过桥">{walked.length} / {total}</Score><Score label="奇度顶点">{remove?2:4}</Score></Row>
      <div className="mind-path">{sites.length?sites.map(i=>lands[i]).join(' → '):'请选择起点'}</div>
      <Note success={complete} warn={stuck}>{message||(complete?'已走完全部桥！少一座桥以后，只剩两个奇度顶点。':stuck?'前面无路，仍有桥未走过。可以撤回，或试试移去一座桥。':here<0?'点一块陆地开始，再点要走的桥或相邻陆地。':'绿色是下一步可用的桥，紫色虚线是已经走过的桥。')}</Note>
      <Row><Actions undo={undo?()=>{undo();set('')}:undefined}/><button onClick={()=>{reset();toggle(!remove);set('')}}>{remove?'恢复七桥':'移去一座桥'}</button></Row>
      <Tip>{remove?'从 C 或 D 开始，把另一个奇度顶点留作终点。':'除了起点和终点，每块陆地的桥都应该能配成进出的一对。'}</Tip>
    </div>
  </div>
}

const attacked=(a:number,b:number)=>{
  const x=a%8-b%8, y=Math.floor(a/8)-Math.floor(b/8)
  return x===0||y===0||Math.abs(x)===Math.abs(y)
}
function completeQueens(placed:number[]):number[]|undefined {
  if(placed.length===8) return placed
  const r=range(8).find(y=>!placed.some(a=>Math.floor(a/8)===y))!
  for(let x=0;x<8;x++){
    const cell=r*8+x
    if(placed.some(a=>attacked(a,cell))) continue
    const solution=completeQueens([...placed,cell])
    if(solution) return solution
  }
}
function Queens() {
  const {current,move,undo}=useMoves<number[]>([])
  const [visible,show]=useState(true)
  const blocked=(i:number)=>current.some(q=>attacked(i,q))
  const full=current.length===8
  const solution=completeQueens(current)
  function tap(i:number){
    if(current.includes(i))move(current.filter(q=>q!==i))
    else if(!blocked(i))move([...current,i])
  }
  return <div className="mind-split">
    <div className="mind-board mind-court">{range(64).map(i=>{
      const has=current.includes(i)
      const danger=blocked(i)&&!has
      return <button disabled={danger} aria-pressed={has} aria-label={'第 '+(Math.floor(i/8)+1)+' 行，第 '+(i%8+1)+' 列'}
        key={i} className={(Math.floor(i/8)+i)%2?'mind-alt':''} onClick={()=>tap(i)}>
        {has?<Crown size={23}/>:danger&&visible?<i/>:null}
      </button>
    })}</div>
    <div className="mind-stack">
      <Score label="互不攻击的皇后">{current.length} / 8</Score>
      <Note success={full} warn={!solution}>{full?'成功放下了八位皇后！试着找一种不同的排列。':solution?'点空格放置皇后，再点皇后将其移除。带点的位置会被攻击。':'从当前布局无法再排出完整解。移除一位皇后或撤回，再换一列。'}</Note>
      <Row><button onClick={()=>show(!visible)}>{visible?'隐藏':'显示'}攻击范围</button>
        <button disabled={!solution||full} onClick={()=>solution&&tap(solution[current.length])}>提示一步</button></Row>
      <Actions undo={undo}/>
    </div>
  </div>
}

function flip(board:number[],n:number) {
  return board.map((bit,i)=>Math.abs(i%4-n%4)+Math.abs(Math.floor(i/4)-Math.floor(n/4))<=1?1-bit:bit)
}
function lightSolution(board:number[]) {
  for(let mask=0;mask<16;mask++){
    let test=board
    const moves:number[]=[]
    for(let i=0;i<16;i++) {
      if(i<4?(mask>>i)&1:test[i-4]) {
        moves.push(i)
        test=flip(test,i)
      }
    }
    if(!test.some(Boolean)) return moves
  }
  return []
}
function Lights(){
  const [initial]=useState(()=>{
    let board=range(16).map(()=>0)
    for(const i of range(16))if(pick(2)) board=flip(board,i)
    return board.some(Boolean)?board:flip(board,5)
  })
  const {current,move,undo,count}=useMoves(initial)
  const left=sum(current)
  return <div className="mind-split">
    <div className="mind-board mind-lights">{current.map((on,i)=>
      <button key={i} aria-pressed={!!on} aria-label={'第 '+(i+1)+' 盏灯'} disabled={!left} onClick={()=>move(flip(current,i))}><Lightbulb size={25}/></button>)}</div>
    <div className="mind-stack">
      <Row><Score label="仍亮着">{left}</Score><Score label="操作">{count} 次</Score></Row>
      <Note success={!left}>{left?'点一盏灯，会同时改变自己和上下左右四个方向的灯。试着让它们全部熄灭。':'灯都熄灭了！重玩可以生成另一个有解的布局。'}</Note>
      <Row><button disabled={!left} onClick={()=>move(flip(current,lightSolution(current)[0]))}>提示一步</button><Actions undo={undo}/></Row>
      <Tip>先解决第一行。按下第二行的灯，可以改变正上方那一盏灯，又不会影响第一行的其他灯。</Tip>
    </div>
  </div>
}

const cargo=['狼','羊','白菜']
const unsafe=(state:number[])=>{
  const [farmer,wolf,sheep,veg]=state
  if(farmer===sheep) return ''
  return wolf===sheep?'狼会吃掉羊。':veg===sheep?'羊会吃掉白菜。':''
}
function River(){
  const {current,move,count,undo}=useMoves([0,0,0,0])
  const [message,set]=useState('')
  const done=sum(current)===4
  const side=current[0]
  function ferry(index:number) {
    const next=current.map((v,i)=>!i||i===index?1-v:v)
    const reason=unsafe(next)
    set(reason?'这一步不安全，'+reason+' 试试其他乘客。':'')
    if(!reason) move(next)
  }
  return <div className="mind-stack">
    <strong>把农夫和三件货物都送到右岸</strong>
    <div className="mind-banks">{[0,1].map(v=><div key={v}>
      <b>{v?'右岸':'左岸'}</b>{['农夫，船',...cargo].map((name,i)=>current[i]===v?<i key={name}>{name}</i>:null)}
    </div>)}</div>
    <Row><span>{side?'返回左岸':'前往右岸'}</span>
      {['空船',...cargo].map((name,i)=><button key={i} disabled={done||current[i]!==side} onClick={()=>ferry(i)}>{i?'带':''}{name}</button>)}
    </Row>
    <Row><Score label="渡河次数">{count}</Score><Actions undo={undo?()=>{undo();set('')}:undefined}/></Row>
    <Note success={done} warn={!!message}>{message||(done?'全部安全抵达！最短路线需要七次渡河。':'农夫可以独自划船，或带一件货物。农夫不在场时，狼不能遇到羊，羊不能遇到菜。')}</Note>
  </div>
}

function Jugs(){
  const {current,move,count,undo}=useMoves([0,0])
  const capacities=[3,5]
  const solved=current[1]===4
  function pour(i:number){
    const next=[...current]
    const n=Math.min(next[i],capacities[1-i]-next[1-i])
    next[i]-=n
    next[1-i]+=n
    move(next)
  }
  return <div className="mind-stack">
    <strong>用无刻度水壶量出 4 升</strong>
    <div className="mind-jugs">{current.map((n,i)=>
      <div key={i}>
        <div className="mind-jug" style={{height:capacities[i]*34}}>
          <i style={{height:pct(n/capacities[i])}}/><b>{n} / {capacities[i]} L</b>
        </div>
        <Row><button disabled={solved||n===capacities[i]} onClick={()=>move(current.map((v,k)=>i===k?capacities[k]:v))}>装满</button>
          <button disabled={solved||!n} onClick={()=>move(current.map((v,k)=>i===k?0:v))}>倒空</button></Row>
        <button disabled={solved||!n||current[1-i]===capacities[1-i]} onClick={()=>pour(i)}>倒入{capacities[1-i]}升壶</button>
      </div>)}</div>
    <Row><Score label="已操作">{count} 次</Score><Actions undo={undo}/></Row>
    <Note success={solved}>{solved?'量出了 4 升水！':'互相倒水时，倒到原壶空了或目标壶满了为止。'}</Note>
  </div>
}

const crossing=[1,2,5,10]
function Torch(){
  const {current:{side,pos,time},move,count,undo}=useMoves({side:0,pos:[0,0,0,0],time:0})
  const [party,set]=useState<number[]>([])
  const done=sum(pos)===4
  function go(){
    move({side:1-side,pos:pos.map((v,i)=>party.includes(i)?1-v:v),time:time+Math.max(...party.map(i=>crossing[i]))})
    set([])
  }
  return <div className="mind-stack">
    <strong>挑选一到两人，带着手电过桥</strong>
    <div className="mind-banks">{[0,1].map(v=><div key={v}>
      <b>{v?'右岸':'左岸'} {side===v?'，有手电':''}</b>
      {pos.map((p,i)=>p===v?<button aria-pressed={party.includes(i)} disabled={done||side!==p||(!party.includes(i)&&party.length===2)} key={i}
        onClick={()=>set(party.includes(i)?party.filter(n=>n!==i):[...party,i])}>{crossing[i]} 分钟</button>:null)}
    </div>)}</div>
    <Row><Score label="总用时">{time} 分钟</Score><Score label="过桥次数">{count}</Score>
      <button className="mind-primary" disabled={done||!party.length} onClick={go}>{side?'带回手电':'前往右岸'}</button>
      <Actions undo={undo?()=>{undo();set([])}:undefined}/></Row>
    <Note success={done&&time===17}>{done?(time===17?'全员在最短时间内通过了桥！':'都过桥了！试着再省下 '+(time-17)+' 分钟。'):'同一趟按较慢者用时计算。目标是让所有人在 17 分钟内到达右岸。'}</Note>
  </div>
}

function Ring({size}:{size:number}) {
  const {current:{left,start,out},move,undo}=useMoves<{left:number[],start:number,out:number}>({left:range(size),start:0,out:-1})
  const [auto,play]=useState(false)
  const finished=left.length===1
  const next=(start+1)%left.length
  function advance(){
    const list = left.filter((_,i)=>i!==next)
    move({left:list,start:next%list.length,out:left[next]})
  }
  useEffect(()=>{
    if(!auto)return
    if(finished){play(false);return}
    const timer=setTimeout(advance,480)
    return ()=>clearTimeout(timer)
  })
  return <div className="mind-split">
    <svg viewBox="0 0 320 320" className="mind-ring">
      <circle cx="160" cy="160" r="132" stroke="#374b63" fill="none" strokeDasharray="3 8"/>
      {range(size).map(i=>{
        const angle=i*2*Math.PI/size,x=160+132*Math.sin(angle),y=160-132*Math.cos(angle)
        const color=!left.includes(i)?'#aab8b4':i===left[start]?'#087459':i===left[next]?'#b34318':'#564e87'
        return <g key={i}><circle cx={x} cy={y} r={size>17?15:18} stroke={color} fill={color} fillOpacity=".1"/><text x={x} y={y+5} fill={color}>{i+1}</text></g>
      })}
      <text x="160" y="145" fill="#536961">{finished?'最后留下':'剩余人数'}</text>
      <text x="160" y="187" fill="#087459" fontSize="30">{finished?left[0]+1+' 号':left.length}</text>
    </svg>
    <div className="mind-stack">
      <strong>从 1 号开始，报到 2 的人出列</strong>
      <Note success={finished}>{finished?'最后一位是 '+(left[0]+1)+' 号。':'绿色的 '+(left[start]+1)+' 号报 1，橙色的 '+(left[next]+1)+' 号报 2 并出列。'}{out>=0?' 上一轮 '+(out+1)+' 号出列。':''}</Note>
      <Row><button disabled={auto||finished} onClick={advance}>下一轮</button>
        <button className="mind-primary" disabled={finished} onClick={()=>play(!auto)}>{auto?'暂停':'自动演示'}</button>
        <Actions undo={auto?undefined:undo}/></Row>
    </div>
  </div>
}
function Josephus(){
  const [n,set]=useState(14)
  return <div className="mind-stack">
    <Slider label="总人数" min={3} max={22} value={n} onChange={set}/>
    <Ring key={n} size={n}/>
  </div>
}

function Fifteen(){
  const solved=range(16).map(i=>(i+1)%16)
  const [impossible,change]=useState(false)
  const {current,move,undo,count}=useMoves([1,2,3,4,5,6,7,8,9,10,0,15,13,14,12,11])
  const display=impossible?[...solved.slice(0,13),15,14,0]:current
  const empty=display.indexOf(0)
  const inversions=sum(display.map((n,i)=>n?display.slice(i+1).filter(v=>v>0&&v<n).length:0))
  const row=4-Math.floor(empty/4)
  const done=display.every((n,i)=>n===solved[i])
  const can=(i:number)=>Math.abs(empty%4-i%4)+Math.abs(Math.floor(empty/4)-Math.floor(i/4))===1
  function swap(i:number){
    const next=[...display]
    next[empty]=display[i]
    next[i]=0
    move(next)
  }
  return <div className="mind-split">
    <div className="mind-board mind-slide">{display.map((n,i)=>
      <button key={n} className={!n?'mind-blank':can(i)?'mind-slideable':''} disabled={impossible||done||!can(i)} onClick={()=>swap(i)}>{n||''}</button>)}</div>
    <div className="mind-stack">
      <strong>从左到右升序排列，右下留空</strong>
      <Row><Score label="逆序数">{inversions}</Score><Score label="空格自底行号">{row}</Score><Score label="总和">{inversions+row}</Score></Row>
      <Note success={done}>{impossible?'仅互换 14、15 后总和变偶，永远到不了总和为奇数的目标。':done?'复原成功，一共移动 '+count+' 步。':'点击亮起的数字，将它移入空格。试试总和的奇偶性会改变吗？'}</Note>
      <Row><button onClick={()=>change(!impossible)}>{impossible?'返回可解棋盘':'对照无解棋盘'}</button><Actions undo={impossible?undefined:undo}/></Row>
    </div>
  </div>
}

const fixed=[1,0,0,4, 0,4,1,0, 2,0,4,0, 0,3,0,1]
const peers=(a:number,b:number)=>a%4===b%4||Math.floor(a/4)===Math.floor(b/4)||
  (Math.floor(a/8)===Math.floor(b/8)&&Math.floor((a%4)/2)===Math.floor((b%4)/2))
function Sudoku(){
  const {current,move,undo}=useMoves(fixed)
  const [cell,select]=useState(1)
  const candidate=(n:number)=>!current.some((v,i)=>i!==cell&&peers(cell,i)&&n===v)
  const options=[1,2,3,4].filter(candidate)
  const solved=current.every(Boolean)
  function fill(n:number) {
    const next=current.map((v,i)=>i===cell?n:v)
    move(next)
    const nextEmpty=next.indexOf(0)
    if(nextEmpty>=0&&n!==0) select(nextEmpty)
  }
  return <div className="mind-split">
    <div className="mind-board mind-sudoku">{current.map((v,i)=>
      <button key={i} aria-pressed={cell===i} disabled={!!fixed[i]||solved}
        aria-label={'第 '+(Math.floor(i/4)+1)+' 行，第 '+(i%4+1)+' 列，'+(v||'空')}
        className={fixed[i]?'mind-fixed':''} onClick={()=>select(i)}>{v||''}</button>)}</div>
    <div className="mind-stack">
      <strong>每行、每列、每一宫各填 1 到 4</strong>
      <Row>{[1,2,3,4].map(n=><button key={n} disabled={!candidate(n)||solved} onClick={()=>fill(n)}>{n}</button>)}</Row>
      <Note success={solved} warn={!options.length}>{solved?'四行、四列和四个宫全部符合规则。':options.length?'选中格的候选数是 '+options.join('、')+'。选取数字后自动跳至下一个空格。':'这一格没有合法数字，请检查已填的格子或撤回。'}</Note>
      <Row><button disabled={!current[cell]||solved} onClick={()=>fill(0)}>清空所选</button><Actions undo={undo}/></Row>
    </div>
  </div>
}

function Coins(){
  const [answer]=useState(()=>pick(9))
  const [assignment,set]=useState(()=>range(9).map(()=>0))
  const [results,record]=useState<string[]>([])
  const [guess,submit]=useState(-1)
  const [choosing,change]=useState(false)
  const done=guess!==-1
  const guessing=choosing||results.length===2
  const side=(s:number)=>range(9).filter(i=>assignment[i]===s).map(i=>i+1)
  const left=side(1),right=side(2)
  function weigh() {
    const text=left.join('、')+' 和 '+right.join('、')+' 比较，'+['两边平衡','左侧较轻','右侧较轻'][assignment[answer]]+'。'
    record([...results,text])
    set(range(9).map(()=>0))
  }
  return <div className="mind-split">
    <div className="mind-coins">{assignment.map((value,i)=><button key={i} disabled={done}
      className={guessing&&!done?'':done?(i===answer?'mind-left':''):['','mind-left','mind-right'][value]}
      onClick={()=>guessing?submit(i):set(assignment.map((v,k)=>k===i?(v+1)%3:v))}>
      <b>{i+1}</b><small>{done?(i===answer?'偏轻':'正常'):guessing?'选择':['未选','左盘','右盘'][value]}</small>
    </button>)}</div>
    <div className="mind-stack">
      <strong>九枚硬币，哪枚更轻？</strong>
      {results.map((str,i)=><span key={i}>第 {i+1} 次，{str}</span>)}
      <Note success={done&&guess===answer}>{done?(guess===answer?'答对了！':'你选了 '+(guess+1)+' 号。')+'偏轻的是 '+(answer+1)+' 号。':guessing?'点击你认为偏轻的那一枚，提交答案。':'点击硬币切换未选、左盘、右盘，两盘数量相等时可称量。最多两次。'}</Note>
      {!guessing&&<Row><button className="mind-primary" disabled={!left.length||left.length!==right.length} onClick={weigh}>称量 {left.length} 对 {right.length}</button></Row>}
      {!done&&results.length<2&&<button onClick={()=>change(!choosing)}>{guessing?'返回称量':'我知道答案了'}</button>}
    </div>
  </div>
}

export const puzzleViews:Record<string,ComponentType> = {
  hanoi:Hanoi, nim:Nim, 'seven-bridges':Bridges, queens:Queens, 'lights-out':Lights,
  river:River,'water-jugs':Jugs,'bridge-torch':Torch,josephus:Josephus,fifteen:Fifteen,sudoku:Sudoku,coins:Coins,
}

