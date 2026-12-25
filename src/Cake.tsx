import { useId, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { RotateCcw } from 'lucide-react'
import './cake.css'

const circle = (n:number) => Array.from({length:n},(_,i)=>i*360/n)
const berries = circle(10)
const cream = circle(30)

export function CakePicture({cut=.12,split=false,interactive=false}:{
  cut?:number;split?:boolean;interactive?:boolean
}){
  const name='cake'+useId().replace(/[^a-zA-Z0-9_-]/g,'')
  const x=130*cut
  const part=(id:string)=>'#'+name+id
  return <svg className="cake-picture" viewBox="-198 -175 396 350" aria-hidden="true">
    <defs>
      <g id={name+'berry'}>
        <path fill="#c73833" d="M0 22C-4 20-20 6-18-7Q-16-22 0-15Q18-21 18-5Q17 10 0 22"/>
        <path fill="#f85649" d="M0 21Q-14 9-14-5Q-11-18 0-12Q15-18 16-5Q15 9 0 21"/>
        <path fill="#ff8673" d="M-11 2Q-13-9-5-9L-9 5Z"/>
        {[[6,0],[-2,-3],[-6,5],[4,9],[-1,14],[10,-7]].map(([a,b],i)=>
          <ellipse cx={a} cy={b} rx="1.1" ry="1.8" fill="#ffe6af" key={i}/>)}
        <path fill="#14745b" d="M0-14Q-8-22-15-19L-8-13L-15-6L-4-9L0-4L4-11L13-7L9-15L14-18Q7-20 3-16L-1-23Z"/>
      </g>
      <g id={name+'whole'}>
        <circle cy="5" r="130" fill="#ae582e"/>
        <circle cy="2" r="130" fill="#eb915a"/>
        <circle r="130" fill="#fbd298"/>
        {cream.map(a=><circle key={a} transform={'rotate('+a+')'} cy="-112" r="15" fill="#fff9e8"/>)}
        <circle r="113" fill="#fff9e8"/>
        <circle r="97" fill="#ffd8d3"/>
        <circle r="88" fill="#f7b2ad"/>
        {berries.map(a=><g key={a} transform={'rotate('+(a+18)+')'}>
          <use href={part('berry')} y="-103"/>
          <g transform="rotate(18) translate(0 -104)">
            <circle cy="1.5" r="12.8" fill="#eeb999"/>
            <circle r="12.4" fill="#fff"/>
            <path d="M-9 0Q-6-12 4-6Q12 1 1 8Q7-2-2-1Q-5 2-4 6Q-9 5-9 0" fill="#ffe5c8"/>
          </g>
        </g>)}
        {[-1,1].map(side=><g key={side}>
          <use href={part('berry')} transform={'translate('+side*41+' -26) rotate('+side*48+')'}/>
          <use href={part('berry')} transform={'translate('+side*39+' 25) rotate('+side*134+')'}/>
        </g>)}
      </g>
      <clipPath id={name+'left'}><rect x="-154" y="-154" width={154+x} height="308"/></clipPath>
      <clipPath id={name+'right'}><rect x={x} y="-154" width={154-x} height="308"/></clipPath>
    </defs>
    <circle cy="5" r="151" fill="#e6cfad"/>
    <circle r="151" fill="#fffefa"/>
    <circle r="139" fill="#f4e6cf"/>
    {['left','right'].map((side,i)=><g className="cake-half" key={side} style={{transform:split?'translateX('+(i?27:-27)+'px)':'none'}}>
      <use href={part('whole')} clipPath={'url('+part(side)+')'}/>
    </g>)}
    {interactive&&!split&&<g transform={'translate('+x+' 0)'} stroke="#143629" strokeWidth="2.6" fill="white">
      <path d="M0-145V145"/>
      <circle r="6" cy="-145"/><circle r="6" cy="145"/>
      <circle r="21" strokeWidth="2"/>
      <path d="M-4-6L-11 0L-4 6M4-6L11 0L4 6M-10 0H10" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
    </g>}
  </svg>
}

// Integral of a circular slice, normalized by the area of the disk.
export function portion(offset:number) {
  return (Math.acos(-offset)+offset*Math.sqrt(1-offset*offset))/Math.PI
}
const start=.22
export default function Cake({home=false}:{home?:boolean}){
  const [cut,move]=useState(start)
  const [split,finish]=useState(false)
  const active=useRef<number|null>(null)
  const left=portion(cut)
  const mine=Math.round(Math.min(left,1-left)*100)
  const feedback=cut===0?'正好平分！你和朋友各拿一半。':
    '朋友挑了'+(cut>0?'左边':'右边')+'的大块。你分到大约 '+mine+'%。'
  function aim(e:PointerEvent<HTMLDivElement>){
    if(split||active.current!==e.pointerId)return
    const {x,width}=e.currentTarget.getBoundingClientRect()
    const k=(e.clientX-x-width/2)/width*396/130
    move(Math.abs(k)<.035?0:Math.round(Math.max(-.91,Math.min(.91,k))*100)/100)
  }
  const Heading=home?'h1':'h2'
  return <section className={'cake'+(home?' home-cake':'')}>
    <div className="cake-copy">
      <Heading>{home?'这块蛋糕怎么分？':'怎样才能拿到一半？'}</Heading>
      <p aria-live="polite">{split?feedback:'你来切，朋友先挑大块。拖动切线试试。'}</p>
      <button className="primary" onClick={()=>{
        if(split)move(start)
        finish(!split)
      }}>{split?<><RotateCcw/>再切一次</>:'切开蛋糕'}</button>
    </div>
    <div className="cake-board">
      <div className="cake-surface"
        role={split?'img':'slider'} aria-label={split?'切开的蛋糕':'移动蛋糕切线'}
        tabIndex={split?-1:0} aria-valuenow={split?undefined:Math.round(cut*100)}
        aria-valuetext={split?undefined:cut===0?'正中间':(cut>0?'偏右':'偏左')+Math.round(Math.abs(cut)*100)+'%'}
        aria-valuemin={split?undefined:-91} aria-valuemax={split?undefined:91}
        onKeyDown={e=>{
          if(split)return
          const change:Record<string,number>={ArrowLeft:cut-.02,ArrowRight:cut+.02,Home:-.91,End:.91}
          if(!(e.key in change))return
          e.preventDefault()
          move(Math.abs(change[e.key])<.012?0:Math.max(-.91,Math.min(.91,change[e.key])))
        }}
        onPointerDown={e=>{
          if(split||!e.isPrimary||e.button!==0)return
          active.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);aim(e)
        }}
        onPointerMove={aim} onLostPointerCapture={()=>{active.current=null}}>
        <CakePicture cut={cut} split={split} interactive/>
      </div>
    </div>
  </section>
}
