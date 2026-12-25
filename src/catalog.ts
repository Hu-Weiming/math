import type { Category, Topic } from './types'
import { mindTopics } from './mind/data'
import { geometryTopics } from './geometry/data'
import { patternTopics } from './patterns/data'
import { probabilityTopics } from './probability/data'
import { knotTopic } from './trefoil'

export const categories = {
  games:'博弈与选择', puzzles:'逻辑与智力', geometry:'平面几何', solid:'立体几何',
  curves:'曲线与运动', fractals:'分形与递归', probability:'概率与统计'
}
export const categoryKeys=Object.keys(categories) as Category[]
export const levels=['全部难度','入门','进阶','挑战']

const cake:Topic={
  category:'games',id:'cake',title:'这块蛋糕怎么分？',level:1,
  summary:'一人切，另一人先挑。',
  steps:[
    '假设你俩都想多吃一点，蛋糕每一口都一样好吃。朋友先挑，你只能拿走剩下的一块。',
    '只要有一边大一点，朋友就会拿走那一边。要让留下的那一块尽可能大，切线就得穿过圆心。',
    '这样两个人都能吃到一半。要是你爱草莓，朋友爱奶油，可以按自己的喜好切成你觉得一样好的两块，再让朋友先挑。你不怕拿到任何一块，朋友也能选喜欢的。'
  ],
  tags:['公平分蛋糕','分配','切蛋糕','公平分割'],
  code:'// x 是切线到圆心的有向距离，半径取 1\nconst left = (Math.acos(-x) + x * Math.sqrt(1 - x * x)) / Math.PI\nconst mine = Math.min(left, 1 - left)'
}
export const topics:Topic[]=[
  cake,...mindTopics,...geometryTopics,knotTopic,...patternTopics,...probabilityTopics,
]
export const byId=(id:string)=>topics.find(t=>t.id===id)!
export const url=(t:Topic)=>'/math/'+t.category+'/'+t.id
const names:Record<string,string>={
  'sierpinski-carpet':'剪纸地毯',cone:'三角形怎样转成圆锥？', 'lights-out':'怎样关掉所有灯？',
  socks:'哪只袜子不见了？',checkout:'哪队结账更快？', dice:'两颗骰子最常摇出几点？',
  'monty-hall':'三门问题', 'sphere-section':'切开西瓜', pizza:'披萨的扇形面积'
}
export const displayName=(t:Topic)=>names[t.id]??t.title
const priority=['checkout','socks','cake','lights-out','sierpinski-carpet','dice','chores','noodles','cone',
  'photos','pizza-order','waiting','monty-hall','triangle-area','hanoi','cycloid','sphere-section','fern','prisoners-dilemma','seven-bridges','pi','mandelbrot']
const groups=categoryKeys.map(k=>topics.filter(t=>t.category===k))
export const catalogTopics=[...priority.map(byId).filter(Boolean),
  ...Array.from({length:Math.max(...groups.map(g=>g.length))},(_,i)=>groups.flatMap(g=>g.slice(i,i+1))).flat()
    .filter(t=>!priority.includes(t.id))]
export const featured=['sierpinski-carpet','socks','hanoi','cone','checkout','chores','lights-out','dice'].map(byId).filter(Boolean)

const synonyms:Record<string,string>={
  'rock-paper-scissors':'猜拳 石头剪子布 划拳',pizza:'切披萨 分披萨', waiting:'坐公交 公共汽车 等车 公交车',
  pi:'圆 圆周率 祖冲之 刘徽 割圆术', 'circle-area':'圆 圆形', 'monty-hall':'三门 换门 蒙提霍尔',
  'sierpinski-carpet':'谢尔宾斯基地毯 分形地毯 窗花 剪纸', 'sphere-section':'球体分割 切西瓜 球的截面',
  'prisoners-dilemma':'囚徒困境 合作与背叛 纳什均衡', 'seven-bridges':'七桥 过桥 一笔画',
  'lights-out':'关灯 开关灯 灯泡', trefoil:'纽结 绳结 打结',
  'checkout':'收银台 超市排队', 'noodles':'做饭 热汤', 'pizza-order':'订披萨 买披萨 点外卖'
}
const keywords=topics.map(t=>[t,
  [displayName(t),t.title,t.id].map(s=>s.toLowerCase()),
  [(synonyms[t.id]||''),categories[t.category],...(t.tags||[]),t.category==='probability'?'概率论':''].join(' ').toLowerCase(),
  [t.summary,t.steps[0]].join(' ').toLowerCase()
] as const)
const index=new Map(keywords.map((entry)=>[entry[0],entry]))
export function search(source:Topic[],q:string){
  const words=q.trim().toLowerCase().split(/\s+/)
  if(!q.trim())return source
  return source.flatMap(t=>{
    const [,names,alias,description]=index.get(t)!
    let score=0
    for(const word of words){
      if(names.includes(word))score+=100
      else if(names.some(n=>n.startsWith(word)))score+=60
      else if(alias.split(' ').includes(word))score+=50
      else if(names.some(n=>n.includes(word)))score+=35
      else if(alias.includes(word))score+=20
      else if(description.includes(word))score++
      else return []
    }
    return [{t,score}]
  }).sort((a,b)=>b.score-a.score).map(r=>r.t)
}
