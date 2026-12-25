import type { Evidence } from './ink'

// Each cue describes the part of the construction that is visible right now.
export function caption(id:string,p:number,q:number,reading:Evidence){
  const m=reading.metrics.map(([,v])=>v)
  const at=(first:string,middle:string,last:string)=>p<.04?first:p<.999?middle:last
  switch(id){
    case 'triangle-area':return at('拿一张三角形纸片，再剪一张一样的。',p<.45?'捏住斜边中间的点，转动橙色纸片。':p<.78?'继续转，让两条斜边对齐。':'把橙色的底边放到上面的虚线上。','两块拼成平行四边形，原来的一块占一半。')
    case 'triangle-perimeter':return p===0?'从左下角出发，沿着三条边走。':p<1?'走过的路，都铺在下面的尺子上。':`回到起点，一圈走了 ${m[2]}。`
    case 'triangle-angles':return at('把下面两个角剪下来。',p<.5?'先把蓝色的角转到上面。':'再把橙色的角也转过去。','三个角正好排成一条直线，一共 180°。')
    case 'pi':return at('用两个六边形把圆夹在中间。',p<.2?'边数翻一倍，里外两圈就贴得更紧。':p<.5?'放大看，黑色的圆弧被夹在两条边之间。':'看右边的两个数，开头有几位一样了？','两圈的周长都快到 3.14159 了。')
    case 'pythagoras':return p===.4?'两条短边是 3 和 4，斜边正好是 5。':`四块三角形围出一个正方形，面积是 ${m[2]}。`
    case 'circle-area':return at(`把圆饼切成一样大的 ${reading.value2}。`,p<.6?'上下各拿一半，慢慢拉成两排。':'把两排尖角错开，像拉拉链一样合起来。','切得越细，拼出来的形状越像长方形。')
    case 'parallelogram':return at('沿着左边的竖线剪下一块。','把橙色三角形平着移到右边。','拼成了长方形，一点也没浪费。')
    case 'trapezoid':return at('准备两张一样的梯形纸片。','捏住右边的点，把橙色纸片转半圈。','一条长边接一条短边，刚好拼成平行四边形。')
    case 'polygon':return p===0?'先画一个三角形。':`从橙色的点连线，分出了 ${m[0]} 个三角形。`
    case 'similar':return p===0?'楼和杆子都晒着太阳，看看它们的影子。':'太阳越高，楼和杆子的影子就越短。'
    case 'centroid':return p===0?'把每个角连到对边的正中间。':'三条线碰头的地方，就是能托住纸片的点。'
    case 'incircle':return p===0?'给三角形里放一个圆。':'拖动顶点，圆还是刚好碰到三条边。'
    case 'circumcircle':return `圆心在三角形${m[1]}，到三个角一样远。`
    case 'inscribed-angle':return p===0?'站在绿点上，看橙色弧线的两头。':`沿着圆走，看到的角还是 ${m[1]}。`
    case 'reflection':return m[2]===0?'走到绿点去取水，这条路最短。':`从这里取水，比最短的路多走 ${m[2]}。`
    case 'thales':return p===0?'把半圆的两头连到弧上的绿点。':'绿点滑到哪里，两条边都夹着一个直角。'
    case 'clock':return p===.25&&q===3/11?'三点一刻，短针已经多走了 7.5°。':`两根针之间，较小的角是 ${m[2]}。`
    case 'pizza':return `这一块占整张披萨的 ${m[0]}。`
    case 'paper':return Math.abs(p+1-Math.SQRT2)<.0005?'小纸片正好贴住虚线，和大纸长得一样。':'把纸对半剪，再把小纸片转一下，能贴住虚线吗？'
    case 'track':return `外圈多跑 ${m[2]}，所以起点也要往前挪。`
    case 'cone':return at('固定三角形的竖边，让它转起来。',p<=.25?'看，最下面的角画出了一段圆弧。':p<=.52?'转到一半，底边就扫出了半个圆。':'斜边转过的地方，围成了尖尖的外壳。','三角形转完一圈，变成了圆锥。')
    case 'cone-area':return at('从帽尖沿着黑线剪开。','慢慢把帽子摊平，橙色的边还是一样长。','摊开成了一把扇子，弧边正好围帽口一圈。')
    case 'cylinder-net':return at('沿着橙线剪开罐子上的标签。','把标签慢慢拉平。','蓝边拉直了，长度正好是罐子的一圈。')
    case 'cone-volume':return p===0?'从圆锥尖上开始，往下切。':p===.5?'切到一半，橙色小圆只占大圆的四分之一。':`这里的橙色圆片占大圆的 ${m[0]}。`
    case 'sphere-section':return p===.5?'切到球心，圆片最大。':p<.5?'从球底往上切，圆片越来越大。':'过了球心，圆片又变小了。'
    case 'sphere-zone':return p===0?'在球上画一条绿色的带子。':'带子上下移动，只要高度不变，面积就不变。'
    case 'sphere-volume':return at('从最下面开始，左右各切一片。','左边是圆片，右边是圆环，它们一样大。','每一层都一样大，叠起来的体积也一样。')
    case 'sphere-cap':return p===.5?'切到球心，正好得到半个球。':at('从球顶上开始切。','切得越低，绿色的圆顶越大。','一直切到底，整个球都变绿了。')
    case 'cube-net':return at('数一数，纸上有六个正方形。',p<.6?'把四周的格子向上折。':'盖子也跟着动了，快盖住开口了。','纸盒合上了，颜色相同的两面正好相对。')
    case 'cube-section':return p===.5?'切过中心，六条边正好一样长。':`这刀碰到 ${m[0]} 条棱，切出一个${m[1]}。`
    case 'pyramid':return at('从方块的同一个角，向三个面切开。','三块一样大的方锥慢慢分开。','每一块都占方块的三分之一。')
    case 'torus':return at('让一片圆饼绕着竖线转。','圆饼走过的地方留下了一截弯管。','转满一圈，弯管就连成了甜甜圈。')
    case 'euler':return `${m[0]} 个角减去 ${m[1]} 条棱，再加 ${m[2]} 个面，还是 2。`
    case 'dual':return at('在方块每个面的正中央点一个点。','把相邻两个面上的点连起来。','六个点围出了八个三角形面。')
    case 'box-diagonal':return `斜着从一个角伸到对角，最长能放下 ${m[2]} 的杆子。`
    case 'glass':return p===.5?`水位到了一半，水量才占 ${m[2]}。`:at('这是一个上宽下窄的空杯子。',`杯子越往上越宽，水已经装了 ${m[2]}。`,'装满了，杯子里一共有 '+m[0]+' 水。')
    case 'water':return p===0?'每次加一样多的水，看看水位怎么变。':`水位升到 ${reading.value}，水量也占 ${m[2]}。`
  }
}
