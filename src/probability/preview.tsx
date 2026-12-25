const green='#11766a',deep='#164b47',orange='#df6539',gold='#f6b840',cream='#fff8e5',blue='#397fa2'
const steps=(n:number)=>Array.from({length:n},(_,i)=>i)

export function Door({index,revealed=false,car=false,chosen=false}:{index:number,revealed?:boolean,car?:boolean,chosen?:boolean}){
  const wood=chosen?'#b75223':deep
  return <g>
    <path fill={wood} d="M-38 55V-56H38V55Z"/>
    <path fill={revealed?'#264139':chosen?'#ef9032':green} d="M-33 -51H33V55H-33Z"/>
    {revealed?<g>
      <path fill="#9db4a3" d="M-33 55L-18 33H18L33 55Z"/>
      <path fill="#476659" d="M-33 -51L-18 -36V33L-33 55ZM33 -51L18 -36V33L33 55Z"/>
      {car&&<g transform="translate(0,18)">
        <rect x="-30" y="9" width="11" height="18" rx="3" fill={deep}/>
        <rect x="19" y="9" width="11" height="18" rx="3" fill={deep}/>
        <path fill={orange} d="M-31 18V-5L-24 -11L-17 -27H17L24 -11L31 -5V18Z"/>
        <path fill="#bee1e2" d="M-20 -10L-14 -23H14L20 -10Z"/>
        <rect fill={cream} x="-11" y="8" width="22" height="6" rx="2"/>
        <circle r="4.5" cx="-21" cy="3" fill={cream}/><circle r="4.5" cx="21" cy="3" fill={cream}/>
      </g>}
    </g>:<g>
      <path fill={wood} opacity=".36" d="M-24 -41H24V-3H-24ZM-24 17H24V45H-24Z"/>
      <circle cx="23" cy="7" r="4.8" fill="#fdd87c"/>
    </g>}
    <text fill={cream} y={revealed?-19:-13} fontSize={revealed?16:24} textAnchor="middle" fontWeight="600">{index+1}</text>
  </g>
}

export function ProbabilityPreview({id,dice=[3,5]}:{id:string,dice?:number[]}){
  function drawing(){
    switch(id){
      case 'monty-hall':return [0,1,2].map(i=><g key={i} transform={`translate(${(i-1)*78} 0) scale(.88)`}><Door index={i} revealed={i===1} car/></g>)
      case 'dice':return dice.map((n,i)=><g key={i} transform={`translate(${i?39:-39} ${i?-12:12})`}>
        <rect fill={i?green:orange} x="-34" y="-34" width="68" height="68" rx="10"/>
        {[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]][n].map(j=><circle key={j} fill={cream} cx={(j%3-1)*18} cy={(Math.floor(j/3)-1)*18} r="4.5"/>)}
      </g>)
      case 'coin':
      case 'risk':return [0,1].map(i=><g key={i} transform={`translate(${i?32:-32} ${i?-8:8})`}>
        <circle r="37" fill={i?'#cd762b':deep} cy="5"/><circle r="37" fill={i?gold:green}/>
        <circle r="29" stroke={i?'#d48619':'#09574f'} strokeWidth="2" fill="none"/>
        <text textAnchor="middle" y="10" fill={cream} fontWeight="bold" fontSize="30">{id==='risk'?(i?'5':'1'):(i?'正':'反')}</text>
      </g>)
      case 'waiting':return <g>
        <path d="M-104 37H102" stroke={deep} strokeWidth="3"/>
        <rect x="-84" y="-36" width="168" height="62" rx="10" fill={gold}/>
        {[0,1,2,3,4].map(i=><rect key={i} x={-76+i*32} y="-26" width="24" height={i===3?52:27} fill={deep} rx="3"/>)}
        <path d="M-84 10H18M55 10H84" stroke={cream} strokeWidth="7"/>
        {[-53,53].map(x=><g key={x}><circle cx={x} cy="25" r="14" fill={deep}/><circle cx={x} cy="25" r="6" fill={cream}/></g>)}
      </g>
      case 'draw':
      case 'bayes':return (id==='draw'?[0]:[-55,55]).map((x,i)=><g key={i} transform={`translate(${x} 0)`}>
        <path d="M-46 -35H46L39 41H-39Z" fill={i?'#f9c697':'#9dd4cb'}/>
        {steps(9).map(j=><circle key={j} fill={j<(id==='draw'?5:i?2:7)?orange:green} cx={25*(j%3-1)} cy={23*(Math.floor(j/3)-1)} r="10"/>)}
        <rect x="-50" y="-44" width="100" height="10" rx="3" fill={deep}/>
      </g>)
      case 'binomial':return <g>
        <path d="M70 -47V42M70 -23H10L22 28H58L68 -23" stroke={deep} strokeWidth="5" fill="none"/>
        <path d="M15 -20L53 25M37 -20L62 9M61 -20L27 25M41 -20L21 9" stroke={deep} strokeWidth="2"/>
        <circle r="32" cx="-34" cy="1" fill={orange}/>
        <path d="M-66 1H-2M-34 -31V33M-53 -24Q-37 0 -53 26M-15 -24Q-31 0 -15 26" stroke="#893e20" fill="none" strokeWidth="2.5"/>
      </g>
      case 'birthday':return <g>
        <rect x="-59" y="-43" width="118" height="91" rx="10" fill={green}/>
        <path d="M-33 -51V-33M33 -51V-33" stroke={gold} strokeLinecap="round" strokeWidth="9"/>
        {steps(12).map(j=><rect key={j} fill={[2,9].includes(j)?gold:cream} x={-47+(j%4)*25} y={-21+Math.floor(j/4)*21} width="18" height="16" rx="2"/>)}
      </g>
      case 'independent':
      case 'collector':return [0,1,2].map(i=><g key={i} transform={`translate(${(i-1)*48} ${i===1?-8:4}) rotate(${(i-1)*12})`}>
        <rect x="-29" y="-38" width="58" height="76" rx="6" fill={[orange,green,gold][i]} stroke={cream} strokeWidth="2"/>
        <text y="10" fontSize="31" fill={cream} textAnchor="middle" fontWeight="bold">{i+1}</text>
      </g>)
      case 'monte-carlo':return <g>
        <rect x="-47" y="-47" width="94" height="94" fill="#f3ca97"/><circle r="47" fill="#85cbb7"/>
        {steps(65).map(i=><rect key={i} x={Math.sin(i*14)*44-2} y={Math.cos(i*57)*44-2} width="4" height="4" fill={deep}/>)}
      </g>
      case 'walk':
      case 'shared-ride':return <g>
        <path d="M-93 36L-62 4L-31 36L0 4L31 -28L62 4L93 -28" fill="none" stroke={green} strokeWidth="5"/>
        {id==='shared-ride'&&<path d="M-93 -28L-62 4L-31 -28L0 4L31 36L62 4L93 36" fill="none" stroke={orange} strokeWidth="5"/>}
        {[36,4,36,4,-28,4,-28].map((y,i)=><rect key={i} x={-99+31*i} y={y-6} width="12" height="12" fill={deep}/>)}
      </g>
      case 'runs':return [0,1,1,1,0].map((v,i)=><g key={i} transform={`translate(${(i-2)*41} 0)`}><circle r="19" fill={v?green:orange}/><text fontSize="19" y="7" textAnchor="middle" fill={cream}>{v?'正':'反'}</text></g>)
      default:{
        const height=id==='geometric'?[94,68,51,38,27,20,13]:id==='simpson'?[88,70,0,51,80,0,38,27]:[11,31,68,90,68,31,11]
        return height.map((h,i)=><rect key={i} fill={id==='simpson'&&i%3===1?orange:green} x={-88+i*23} y={46-h} width="18" height={h}/>)
      }
    }
  }
  return <svg viewBox="-120 -60 240 120" width="100%" height="100%" aria-hidden="true">{drawing()}</svg>
}
