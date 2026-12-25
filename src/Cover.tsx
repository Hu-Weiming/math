import { type ReactNode } from 'react'
import { mindIcons } from './mind/Icons'
import { Thumbnail } from './Thumbnail'
import { ProbabilityPreview } from './probability/preview'
import { CakePicture } from './Cake'
import type { Topic } from './types'

const colors = [
  ['#e3f3ed','#096a58'],['#e6f2fc','#165987'],['#fff1da','#ae5426'],
  ['#f0eaff','#5f46a4'],['#fcebea','#b74b46'],['#f5f2de','#637125']
]
const sequence=(n:number)=>Array.from({length:n},(_,i)=>i)
function Scene({children}:{children:ReactNode}){
  return <svg viewBox="0 0 280 150" fill="none" aria-hidden="true">{children}</svg>
}
function carpet(x:number,y:number,w:number,layer:number):string {
  if(!layer)return ''
  const s=w/3
  const center='M'+(x+s)+' '+(y+s)+'h'+s+'v'+s+'h-'+s+'z'
  return center+sequence(9).map(n=>n===4?'':carpet(x+n%3*s,y+Math.floor(n/3)*s,s,layer-1)).join('')
}
const holes=carpet(79.25,14.25,121.5,3)

function Tower(){
  return <Scene>{[2,4,1].map((count,i)=>
    <g key={i} transform={'translate('+(62+78*i)+' '+(i===1?7:-3)+')'}>
      <ellipse rx="40" ry="10" cy="120" fill="#8564bf"/>
      <ellipse rx="40" ry="10" cy="115" fill="#b9a3ed"/>
      <rect x="-3" y="17" width="6" height="97" rx="3" fill="#46337c"/>
      {sequence(count).map(j=>{
        const r=34-j*5
        return <g key={j} transform={'translate(0 '+(111-j*15)+')'}>
          <path d={'M-'+r+' 0v-12h'+r*2+'v12A'+r+' 7 0 0 1 -'+r+' 0'} fill="#6b50ab"/>
          <ellipse rx={r} ry="7" cy="-12" fill="#a48ce4"/>
          <ellipse rx="4.5" ry="2" cy="-12" fill="#58418e"/>
        </g>
      })}
      <rect x="-3" y="17" width="6" height={97-15*count} rx="3" fill="#46337c"/>
    </g>)}</Scene>
}
function Socks(){
  return <Scene>{[0,1,2].map(i=><g key={i} transform={'translate('+(98+i*50)+' '+(i===1?45:20)+')'}>
    <path d="M-14 0h32v71q0 17-17 17h-26a15 15 0 0 1 0-30h11Z" fill={i===1?'#e86e3e':'#116d69'}/>
    <rect x="-15" y="0" width="34" height="12" rx="3" fill={i===1?'#ffca86':'#e6ac39'}/>
    <path d="M-14 19H18M-14 26H18" stroke="#fff5d9" strokeWidth="3.4"/>
  </g>)}</Scene>
}
function Cone(){
  return <Scene>
    <path d="M140 13L86 110H194Z" fill="#ee9454"/>
    <ellipse cx="140" cy="110" rx="54" ry="18" fill="#f7b271"/>
    <g stroke="#9f4b20" strokeWidth="1.1">
      <ellipse cx="140" cy="110" rx="54" ry="18"/>
      {sequence(11).map(i=><path key={i} d={'M140 13L'+(140+54*Math.cos(i*Math.PI/10))+' '+(110+18*Math.sin(i*Math.PI/10))}/>)}
    </g>
    {[.2,.4,.6,.8].map(k=><ellipse key={k} cx="140" cy={13+k*97} rx={54*k} ry={18*k} stroke="#fff6e0" strokeWidth="1.5"/>)}
  </Scene>
}
function Basket({x,small=false}:{x:number;small?:boolean}){
  return <g transform={'translate('+x+' 88)'}>
    <rect x="-26" y="-52" width="15" height="64" rx="7.5" fill="#d98f41"/>
    <path d="M-23-39l9-5M-23-32l9-5M-23-25l9-5" stroke="#fff2cc" strokeWidth="2.5"/>
    {!small&&<><path d="M3 0v-40l9-9 10 9V0" fill="#558cc1"/><path d="M3 0v-40h19V0" fill="#a2c8e9"/></>}
    <circle cx={small?12:-6} cy="-14" r="14" fill="#e26949"/>
    <path d={small?'M11-23l6-13':'M-8-23l6-13'} stroke="#185b40" strokeWidth="4" strokeLinecap="round"/>
    <path d="M-39-8H39L32 24Q31 29 26 29H-26Q-31 29-32 24Z" fill={small?'#b94b27':'#107464'}/>
    <rect x="-42" y="-12" width="84" height="8" rx="4" fill={small?'#b94b27':'#107464'}/>
    {[-2,-1,0,1,2].map(i=><path key={i} d={'M'+i*11+' 0v19'} stroke="#fff" strokeWidth="3.5" strokeLinecap="round"/>)}
  </g>
}
function Chores(){
  return <Scene>
    <g transform="translate(88 93)">
      {[0,1,2].map(i=><g key={i} transform={'translate(0 '+(-i*11)+')'}>
        <ellipse cy="5" rx="41" ry="14" fill="#377e88"/><ellipse rx="44" ry="13" fill="#b2dcd4"/>
        <ellipse rx="30" ry="8" fill="#fff"/>
      </g>)}
    </g>
    <g transform="rotate(15 180 82)">
      <rect x="174" y="11" width="9" height="92" rx="4" fill="#9e5835"/>
      <path d="M160 78h37l12 48h-61z" fill="#efb64e"/>
      <path d="M160 83h37" stroke="#1e6a54" strokeWidth="12"/>
      <path d="M164 100l-5 26M174 100l-1 26M184 100l1 26M193 100l6 26" stroke="#c8822b" strokeWidth="3"/>
    </g>
  </Scene>
}
function Photos(){
  return <Scene>{['#216254','#e2764f','#4865ac'].map((color,i)=>
    <g key={i} transform={'translate('+(61+79*i)+' 76) rotate('+[-8,2,9][i]+')'}>
      <rect x="-37" y="-46" width="74" height="90" fill="#fff" rx="4"/>
      <rect x="-31" y="-40" width="62" height="67" fill={color} rx="2"/>
      {i===0?<><path d="M-19 5V-26L-8-16H7L18-26V4Q17 16 0 16T-19 5" fill="#fff1c6"/><path d="M-10-4h4M6-4h4" stroke="#17372c" strokeWidth="4"/></>:i===1?<path d="M-23 2h46l-9 12h-27ZM-2-29V-3H-21ZM3-26L20-3H3Z" fill="#fff1c6"/>:
      <>{sequence(7).map(j=><ellipse key={j} rx="7" ry="12" cy="-11" transform={'translate(0 -6) rotate('+j*360/7+')'} fill="#ffc285"/>)}<circle cy="-6" r="8" fill="#fff1c6"/></>}
    </g>)}</Scene>
}
function LifeArt({t}:{t:Topic}){
  switch(t.id){
    case 'cake':return <CakePicture/>
    case 'hanoi':return <Tower/>
    case 'socks':return <Socks/>
    case 'checkout':return <Scene><Basket x={88}/><Basket x={192} small/></Scene>
    case 'chores':return <Chores/>
    case 'photos':return <Photos/>
    case 'seven-bridges':return <Scene>
      <path d="M0 0H280V150H0Z" fill="#b7dfef"/>
      <g fill="#83bc8c">
        <path d="M0 0H280V24Q215 38 139 32T0 38Z"/>
        <path d="M0 150H280V126Q225 113 138 118T0 114Z"/>
        <ellipse cx="97" cy="75" rx="63" ry="20"/>
        <path d="M280 45Q193 46 193 75T280 105Z"/>
      </g>
      {[[69,45],[124,45],[69,105],[124,105],[218,44],[218,106],[176,75]].map(([x,y],i)=>
        <g key={i} transform={'translate('+x+' '+y+') rotate('+(i===6?90:0)+')'}>
          <rect x="-8" y="-22" width="16" height="44" rx="2" fill="#ae5e2e"/>
          <path d="M0-20V20" stroke="#ffe6ae" strokeDasharray="4 2" strokeWidth="12"/>
        </g>)}
    </Scene>
    case 'prisoners-dilemma':return <Scene>
      {[0,1].map(i=><g key={i} transform={'translate('+(91+i*98)+' 82)'}>
        <path d="M-23-9V-28a23 23 0 1 1 46 0V-9" stroke="#34534e" strokeWidth="10"/>
        <rect x="-39" y="-20" width="78" height="60" rx="10" fill={i?'#c75c3c':'#0d7262'}/>
        <path d="M0 6V22" stroke="white" strokeWidth="6.5" strokeLinecap="round"/><circle cy="6" r="8" fill="white"/>
      </g>)}
    </Scene>
    case 'bags':return <Scene>
      {[0,1].map(i=><g key={i} transform={'translate('+(87+i*106)+' 88)'}>
        <path d="M-21-6V-42a21 21 0 0 1 42 0V-6" stroke={i?'#136854':'#994629'} strokeWidth="6"/>
        <path d="M-40-38H35L43 37H-45Z" fill={i?'#238671':'#d46f3d'}/>
        <path d="M35-38L43 37H25Z" fill={i?'#11564b':'#a54828'}/>
        {sequence(3).map(j=><rect key={j} x={j===0?-15:j===1?-25:-5} y={j===0?-17:3} width="17" height="17" rx="2" fill="#ffedc4"/>)}
      </g>)}
    </Scene>
    case 'buses':return <Scene>
      {[0,1].map(i=><g key={i} transform={'translate('+(87+106*i)+' 74)'}>
        <path d="M-26 30v22M26 30v22" stroke="#223e46" strokeWidth="12" strokeLinecap="round"/>
        <rect x="-41" y="-47" width="82" height="90" rx="13" fill={i?'#2d74a6':'#c5533d'}/>
        <rect x="-33" y="-29" width="66" height="40" rx="5" fill="#fff4dc"/>
        <path d="M-15-38h30M-8 29H8" stroke="white" strokeWidth="4" strokeLinecap="round"/>
        <circle cx="-25" cy="27" r="6" fill="#ffda74"/><circle cx="25" cy="27" r="6" fill="#ffda74"/>
      </g>)}
    </Scene>
    case 'lights-out':return <Scene>{sequence(9).map(i=><rect key={i} x={79+i%3*42} y={14+Math.floor(i/3)*42} width="37" height="37" rx="6" fill={[2,4,6,7].includes(i)?'#f1b338':'#d4c8ba'}/>)}</Scene>
    case 'sierpinski-carpet':return <Scene><path d={'M79.25 14.25h121.5v121.5h-121.5z'+holes} fillRule="evenodd" fill="#145e87"/></Scene>
    case 'cone':return <Cone/>
    case 'noodles':return <Scene>
      <path d="M69 67q7 62 71 62t71-62Z" fill="#116858"/>
      <ellipse cx="140" cy="66" rx="72" ry="17" fill="#318973"/><ellipse cx="140" cy="66" rx="62" ry="12" fill="#f7c063"/>
      <path d="M112 65q-6-12 0-25t0-22m15 47q-6-12 0-25t0-22m15 47q-6-12 0-25t0-22" stroke="#e28f37" strokeWidth="6" strokeLinecap="round"/>
      <path d="M95 30L211 12M95 36L215 22" stroke="#744631" strokeWidth="5" strokeLinecap="round"/>
    </Scene>
    case 'pizza-order':return <Scene><circle cx="140" cy="75" r="62" fill="#d08338"/><circle cx="140" cy="75" r="55" fill="#ffcd65"/>
      {sequence(8).map(i=><g key={i} transform={'translate(140 75) rotate('+i*45+')'}><circle cy="-38" r="10" fill={i%2===0?'#d45739':'#5a903e'}/><path d="M0 0L-24-58" stroke="white" strokeWidth="2.5"/></g>)}
    </Scene>
    default:{
      if(t.category==='probability')return <ProbabilityPreview id={t.id}/>
      if(t.category!=='games'&&t.category!=='puzzles')return <Thumbnail t={t}/>
      const Icon=mindIcons[t.id]
      return <Icon/>
    }
  }
}
export function Cover({topic}:{topic:Topic}){
  const key=[...topic.id].reduce((sum,s)=>sum+s.charCodeAt(0),0)
  const [bg,color]=colors[key%colors.length]
  const pattern=topic.category==='fractals'||topic.category==='curves'
  const custom=['socks','cake','hanoi','cone','sierpinski-carpet','checkout'].includes(topic.id)
  return <div aria-hidden="true" className={'cover cover-'+topic.id} style={{backgroundColor:custom?undefined:pattern?'#edf5ef':bg,color}}>
    <LifeArt t={topic}/>
  </div>
}
