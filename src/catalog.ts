import { Boxes, ChartNoAxesColumn, Dices, Puzzle, Orbit, Sprout, Triangle } from 'lucide-react'
import type { Category, Topic } from './types'
import { mindTopics } from './mind/data'
import { geometryTopics } from './geometry/data'
import { patternTopics } from './patterns/data'
import { probabilityTopics } from './probability/data'
import { knotTopic } from './trefoil'

export const categories = {
  games: { name: '博弈与选择', icon: Dices, color:'#fc9586', intro:'在对手做出选择之前，先找出自己的最佳策略。' },
  puzzles: { name: '逻辑与智力', icon: Puzzle, color:'#b89aff', intro:'从一座桥到一盘棋，亲手寻找解法，或证明无解。' },
  geometry: { name: '平面几何', icon: Triangle, color:'#79dcc6', intro:'移动一个顶点，剪开一张纸，看看哪些量始终不变。' },
  solid: { name:'立体几何', icon:Boxes, color:'#74b7fc', intro:'转动、展开和切割，发现藏在日常物品里的空间关系。' },
  curves: { name:'曲线与运动', icon:Orbit, color:'#fbb175', intro:'从摆钟、车轮到声音，让运动留下一条看得见的轨迹。' },
  fractals: { name:'分形与递归', icon:Sprout, color:'#56e2b7', intro:'从树枝、蕨叶到山脉，看一个简单的规则如何长出复杂的世界。' },
  probability:{ name:'概率与统计', icon:ChartNoAxesColumn, color:'#e4c478', intro:'先做一次预测，再重复成千上万次，比较直觉和数学的答案。' }
}
export const categoryKeys=Object.keys(categories) as Category[]
export const topics:Topic[] = [...mindTopics, ...geometryTopics, knotTopic, ...patternTopics, ...probabilityTopics]
// Show each gallery in the first screenful while preserving its own reading order.
const groups=categoryKeys.map(key=>topics.filter(t=>t.category===key))
export const catalogTopics=Array.from({length:Math.max(...groups.map(g=>g.length))},
  (_,i)=>groups.flatMap(group=>group.slice(i,i+1))).flat()
export const levels=['全部难度','入门','进阶','挑战']
export const byId=(id:string)=>topics.find(t=>t.id===id)!
export const url=(t:Topic)=>'/math/'+t.category+'/'+t.id
export function matches(t:Topic,query:string){
  const haystack=[t.id,t.title,t.summary,categories[t.category].name,t.formula,...(t.tags||[]),t.steps[0]].join(' ').toLowerCase()
  return query.toLowerCase().trim().split(/\s+/).every(q=>haystack.includes(q))
}
export const featured = ['hanoi','mandelbrot','spirograph','sphere-section','prisoners-dilemma','triangle-area','monty-hall','sierpinski-carpet'].map(byId).filter(Boolean)
