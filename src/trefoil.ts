import type { Topic } from './types'

export const wantsMotion = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const knotTopic: Topic = {
  id:'trefoil', category:'curves', title:'三叶结', level: 2,
  summary:'一根线穿过自己三次，能否不剪断就解开？',
  steps:[
    '拿一根绳子打一个单结，再把两端接在一起。想象绳子可以任意拉长或缩短，唯独不能剪开或穿过自身。你能把它拉成一个普通圆环吗？',
    '让 t 从 0 走到 2π，用 x 和 y 描出三瓣投影，再用 z 区分交叉处的前后。选一个只有三个交叉的标准视角，按每个下穿点分段。给三段线涂上不同颜色，每个交叉处的三段恰好三色各一。',
    '三色着色定理说明，若要求每个交叉处的三段颜色全同或各异，能否用至少两种颜色完成着色在合法变形下不变。普通圆环只有一段，做不到这一点，所以三叶结不能解成圆环。画面中的管径只用于展示。'
  ],
  formula:'x = sin t + 2 sin 2t   ·   y = cos t − 2 cos 2t   ·   z = −sin 3t',
  code:'function trefoil(t) {\n  const { sin, cos } = Math\n  return [sin(t) + 2*sin(2*t), cos(t) - 2*cos(2*t), -sin(3*t)]\n}'
}
