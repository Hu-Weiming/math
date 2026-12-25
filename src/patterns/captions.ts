import {trim} from './pen'

// The displayed sentence refers only to what is visible at this instant.
export function caption(id:string,t:number,v:number[],stopped:boolean){
  const [a,b]=v
  const layer=Math.floor(t), f=t-layer, count=(n:number)=>n.toLocaleString('zh-CN')
  switch(id){
    case 'sierpinski-carpet':
      if(t===0)return '拿一张方纸。'
      if(f===0 || f>.76){
        const n=Math.ceil(t)
        if(n===1)return '还剩八格。'
        if(n===6)return '剪了六次，还剩原来约一半的纸。'
        return '刚剪掉了 '+count(8**(n-1))+' 个小方块，下次会剪掉几个？'
      }
      if(f<.38)return layer?'把剩下的每一格再分成九格。':'把它分成九格。'
      return layer?'每格都剪掉中间那一小块。':'拿走中间的一格。'
    case 'menger':
      if(t===0)return '左右拖动，看看这个大方块。'
      if(!f||f>.88)return '还剩 '+count(20**Math.ceil(t))+' 个小方块，转一转看里面的洞。'
      return f<.35?'先找出每个面正中间的小方块。':'拿走六个面的中间块和最里面的一块。'
    case 'fern':return '看看这些小点怎么长成一片蕨叶。'
    case 'cantor':return '每段都去掉中间的三分之一。'
    case 'sierpinski-triangle':return a?'随便选个角，往那儿走一半。':'把每个三角形中间的小三角形挖掉。'
    case 'koch':return '把每条边中间的三分之一折成一个尖角。'
    case 'dragon':return '复制这条折线，让它绕末端转一个直角。'
    case 'hilbert':return '跟着橙点走，每个小格只经过一次。'
    case 'pythagoras-tree':return '每个方块头顶又长出两个小方块。'
    case 'apollonian':return '再吹一个小泡泡，刚好碰到旁边的三个圆。'
    case 'aggregation':return '小颗粒四处乱走，碰到树枝就粘住。'
    case 'terrain':return '把每段山脊的中点往上或往下挪一点。'
    case 'branching':return '每根树枝都分出两根短一点的新枝。'
    case 'vicsek':return a?'留下中间一格和四条边正中的格子。':'留下中间一格和四个角。'
    case 'mandelbrot':case 'julia':case 'newton':
      if(stopped)return '这里看不出细节了，退一步换个地方试试。'
      if(t>=1)return '已经放到最大了，回到全图再换个地方吧。'
      return '点一下颜色交界的地方，就能放大两倍。'
    case 'sine':return '拖动圆上的绿点，看看右边的波浪怎么走。'
    case 'parabola':return '从黑点出发，橙线和绿线一样长。'
    case 'ellipse':return '一段绳变长，另一段就短了同样多。'
    case 'hyperbola':return '两条线的长度总是相差 '+a+'。'
    case 'cycloid':return '轮子往前滚，橙点画出了什么？'
    case 'spirograph':return '换个笔孔，看看花纹怎么变。'
    case 'archimedes':return '每多绕一圈，就往外走一样远。'
    case 'log-spiral':return '每绕一圈，半径就变成原来的 '+a+' 倍。'
    case 'rose':return '这朵花有 '+(a%2?a:a*2)+' 片花瓣。'
    case 'lissajous':return '左右摆 '+a+' 次的工夫，上下摆了 '+b+' 次。'
    case 'bezier':return '拖动绿色圆点，试着把曲线拉直。'
    case 'fourier':return '小圆跟着大圆转，笔尖能画出一颗心吗？'
    case 'derivative':return b&&a===0?'在尖角上，左右两边的斜率不一样。':'两个点越靠越近，橙线会怎么转？'
    case 'integral':return '现在用 '+(1+Math.round((a-1)*t))+' 个小长方形估算面积。'
    case 'pursuit':return '每只小虫都追着前面那只，最后会在哪儿碰头？'
    case 'pendulum':return a===1?'两根摆杆一样长，节拍也相同。':a<1?'绿摆更短，摆得更快。':'橙摆更短，摆得更快。'
    case 'projectile':return '这一球能飞 '+trim(b*b*Math.sin(a*Math.PI/90)/9.81,1)+' 米远。'
    case 'catenary':return '绿线是挂起来的链子，橙线是抛物线。'
    case 'cardioid':return '光线挤在一起的地方，像不像一颗心？'
    case 'standing-wave':return '琴弦上下跳，'+(a+1)+' 个橙点却一动不动。'
    case 'doppler':return a?'车往右开，前面的波纹挤得更密。':'车停着，前后的波纹一样密。'
    case 'epicycloid':return '绕大圆走一圈，小圆自己转了 '+(a+1)+' 圈。'
  }
}
