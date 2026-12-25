import {
  TAU, PI, DEG, cos, sin, lerp, polar, scene, random, trim, 
  mint, sky, purple, orange, white, line, type Point, type Scene, type Control, type Painter
} from './pen'
import { dragon, fit, hilbert, packing, particles, sponge } from './constructions'
import { escapes } from './escape'

function levels(max:number,start:number,paint:Painter,controls:Control[]=[],hint?:string):Scene {
  return scene(controls,paint,{steps:max,start,duration:Math.max(6,1.5*max),hint})
}
const percent=(f:number)=> trim(f*100,2)+'%'
const seed:Control=['随机种子',1,100,42]
const turn=(q:Point,dir:number):Point=>[q[0]*cos(dir)-q[1]*sin(dir),q[0]*sin(dir)+q[1]*cos(dir)]

export const fractals:Record<string,Scene>={
  ...escapes,
  cantor: levels(8,4,(p,n)=>{
    for(let j=0;j<=n;j++){
      const y=59+j*40
      const draw=(x:number,w:number,left:number)=>{
        if(!left) {p.c.fillStyle=p.glow;p.c.fillRect(x,y,w,13);return}
        draw(x,w/3,left-1)
        draw(x+w*2/3,w/3,left-1)
      }
      p.label(String(j),[42,y+6],white)
      draw(72,666,j)
    }
    return [['线段数',2**n],['总长占比',percent((2/3)**n)]]
  }),
  'sierpinski-triangle':levels(7,4,(p,n,[method])=>{
    const corners:Point[]=[[400,25],[627,418],[173,418]]
    if(method){
      const next=random(53)
      let q=corners[0]
      const count=72*3**n
      p.c.fillStyle=p.glow
      p.c.beginPath()
      for(let i=0;i<count;i++){
        q=lerp(q,corners[Math.floor(next()*3)],.5)
        p.c.rect(...q,1.15,1.15)
        if(i%8000===7999){p.c.fill();p.c.beginPath()}
      }
      p.c.fill()
      return [['落点数量',count.toLocaleString()],['缩放倍率','1/2']]
    }
    const draw=(a:Point,b:Point,c:Point,d:number)=>{
      if(!d){p.path([a,b,c],mint,0,p.glow);return}
      const u=lerp(a,b,.5),v=lerp(b,c,.5),w=lerp(c,a,.5)
      draw(a,u,w,d-1);draw(u,b,v,d-1);draw(v,w,c,d-1)
    }
    draw(corners[0],corners[1],corners[2],n)
    return [['小三角形',3**n],['面积保留',percent(.75**n)]]
  },[['画法',0,1,0,1,['递归挖空','随机中点']]]),
  'sierpinski-carpet':levels(6,3,(p,n,[zoom])=>{
    // Punching holes avoids painting 8ⁿ almost coincident tiny squares.
    const c=p.c,x=206,y=28,size=388
    c.save()
    c.beginPath();c.rect(x,y,size,size);c.clip()
    c.fillStyle=p.glow;c.fillRect(x,y,size,size)
    c.globalCompositeOperation='destination-out'
    const holes=(a:number,b:number,w:number,d:number)=>{
      if(!d || a>=x+size || b>=y+size) return
      const r=w/3
      c.fillRect(a+r,b+r,r,r)
      for(let i=0;i<9;i++){
        if(i!==4)holes(a+i%3*r,b+Math.floor(i/3)*r,r,d-1)
      }
    }
    holes(x,y,size*zoom,n)
    c.restore()
    c.strokeStyle=mint+'70';c.lineWidth=1;c.strokeRect(x,y,size,size)
    return [['保留方格',(8**n).toLocaleString()],['累计孔洞',((8**n-1)/7).toLocaleString()],['剩余面积',percent((8/9)**n)]]
  },[['局部放大',1,9,1,.25,'×']],'放大左上角，比较局部和整张地毯的形状'),
  koch:levels(6,3,(p,n,[outline])=>{
    const corners=Array.from({length:3},(_,i)=>polar(400,222,193,-PI/2+TAU*i/3))
    if(outline)p.path([...corners,corners[0]],line,1.3)
    const path:Point[]=[corners[0]]
    function grow(a:Point,b:Point,depth:number){
      if(!depth){path.push(b);return}
      const u=lerp(a,b,1/3),v=lerp(a,b,2/3)
      const rot=turn([v[0]-u[0],v[1]-u[1]],-PI/3)
      const w:Point=[u[0]+rot[0],u[1]+rot[1]]
      grow(a,u,depth-1);grow(u,w,depth-1);grow(w,v,depth-1);grow(v,b,depth-1)
    }
    corners.forEach((q,i)=>grow(q,corners[(i+1)%3],n))
    p.path(path,p.glow,Math.max(.85,2.9-n*.36),sky+'1d')
    return [['线段数',path.length-1],['周长倍数',trim((4/3)**n,3)],['面积倍数',trim(1.6-.6*(4/9)**n,4)]]
  },[['初始轮廓',0,1,1,1,['隐藏','显示']]]),
  dragon:levels(15,10,(p,n,[dir])=>{
    const path=dragon(n,dir?1:-1)
    p.path(path,p.glow,Math.max(1,4-n*.2))
    p.dot(path[0],orange,4); p.dot(path[path.length-1],mint,4)
    return [['对折次数',n],['线段数',2**n]]
  },[['折叠方向',0,1,0,1,['向左','向右']]]),
  hilbert:levels(6,3,(p,n,[part])=>{
    const path=hilbert(n+1)
    const index=Math.round((path.length-1)*part/100)
    p.path(path,line,1)
    p.path(path.slice(0,index+1),p.glow,Math.max(.8,4.8-.72*n))
    p.dot(path[0],mint,4);p.dot(path[index],orange,4)
    return [['阶数',n+1],['访问格心',index+1],['全部格心',path.length]]
  },[['行走进度',0,100,86,1,'%']]),
  'pythagoras-tree':levels(11,6,(p,n,[degrees])=>{
    const boxes:{depth:number,pts:Point[]}[]=[]
    const a=degrees*DEG
    const branch=(left:Point,right:Point,d:number)=>{
      const dx=right[0]-left[0],dy=right[1]-left[1]
      const u:Point=[left[0]+dy,left[1]-dx], v:Point=[right[0]+dy,right[1]-dx]
      const delta=turn([dx*cos(a),dy*cos(a)],-a)
      const w:Point=[u[0]+delta[0],u[1]+delta[1]]
      boxes.push({depth:d,pts:[left,right,v,u]})
      if(d<n){branch(u,w,d+1);branch(w,v,d+1)}
    }
    branch([0,0],[1,0],0)
    const pts=fit(boxes.flatMap(box=>box.pts))
    boxes.forEach(({depth},i)=>{
      const corners=pts.slice(i*4,i*4+4)
      const hue=234-86*depth/Math.max(n,1)
      p.path([...corners,corners[0]],'hsl('+hue+' 78% 77% / 82%)',.83,'hsl('+hue+' 70% 57% / 56%)')
    })
    return [['全部正方形',boxes.length],['左面积比',percent(cos(a)**2)],['右面积比',percent(sin(a)**2)]]
  },[['分叉角',20,70,40,1,'°']]),
  fern:levels(9,5,(p,n,[main])=>{
    let x=0,y=0
    const count=128*2**n,next=random(17)
    const t=main/100
    for(let i=0;i<count;i++){
      const r=next()
      let ink
      if(r<.01){ x=0;y*=.16;ink='#ffe8ae' }
      else if(r<.01+t){ [x,y]=[.85*x+.04*y,-.04*x+.85*y+1.6];ink=mint }
      else if(r<(.01+t+1)/2){[x,y]=[.2*x-.26*y,.23*x+.22*y+1.6];ink=purple}
      else {[x,y]=[-.15*x+.28*y,.26*x+.24*y+.44];ink=sky}
      p.c.fillStyle=ink+'c2';p.c.fillRect(389+x*40,420-y*40,1.34,1.34)
    }
    return [['散点数',count.toLocaleString()],['主枝概率',main+'%'],['单侧枝概率',(99-main)/2+'%']]
  },[['主枝概率',55,94,85,1,'%']]),
  apollonian:levels(6,3,(p,n,[b])=>{
    packing(p,n,b)
    return [['圆的数量（含外圆）',2*3**n+2],['两内圆半径比',Math.round(b*100)+' ∶ '+Math.round(100-b*100)]]
  },[['左圆半径',.2,.8,.5,.01]]),
  menger:levels(3,2,(p,n,[a,slice])=>{
    const count=sponge(p,n,a*DEG,slice)
    return [['剖面内方块',count.toLocaleString()],['全部方块',(20**n).toLocaleString()],['完整体积比',percent((20/27)**n)]]
  },[['视角',0,360,38,1,'°'],['保留高度',1,100,100,1,'%']],'转动视角，或逐层切开海绵观察通道'),
  aggregation:levels(24,14,(p,n,[randomSeed])=>{
    const dots=particles(randomSeed,p.preview)
    const scale=p.preview?7.6:2.65
    const count=1+Math.round((dots.length-1)*n/24)
    for(let i=0;i<count;i++){
      const [x,y]=dots[i]
      const hue=Math.round(36+230*i/dots.length)
      p.c.fillStyle='hsl('+hue+' 83% 72%)'
      p.c.fillRect(399+scale*x,221+scale*y,scale+.3,scale+.3)
    }
    return [['沉积粒子',count],['随机种子',randomSeed]]
  },[seed],'每次增加一批粒子，保留相同种子可复现同一组随机游走'),
  terrain:levels(10,6,(p,n,[q,randomSeed])=>{
    const star=random(randomSeed)
    for(let i=0;i<132;i++)p.dot([star()*800,star()*220],white+'80',.25+star()*.7,false)
    p.circle([560,99],39,'#fff1d0',0,'#fff1d0')
    for(let layer=0;layer<4;layer++){
      const next=random(7919*randomSeed+layer*61)
      const height=162+layer*66
      // Breadth-first refinement preserves all old ridgeline points at n + 1.
      let series:Point[]=[[0,height],[800,height]]
      for(let j=0;j<n;j++){
        const refined=[series[0]]
        for(let i=1;i<series.length;i++){
          const point=lerp(series[i-1],series[i],.5)
          point[1]+=(next()*2-1)*95*q**j
          refined.push(point,series[i])
        }
        series=refined
      }
      const gradient=p.gradient([0,height-60],[0,440],[[purple,sky,mint,'#2a6478'][layer],'#102136'])
      p.path([...series,[800,446],[0,446]],line,.9,gradient)
    }
    return [['每层线段',2**n],['最小尺度偏移上限',n?trim(95*q**(n-1),2):0]]
  },[['起伏衰减',.25,.78,.56,.01],seed]),
  branching:levels(12,8,(p,n,[angle,q])=>{
    const branches:{d:number,a:Point,b:Point}[]=[]
    const branch=(a:Point,r:number,dir:number,d:number)=>{
      const b=polar(...a,r,dir)
      branches.push({a,b,d})
      if(d<n) for(const s of [-1,1])branch(b,q*r,dir+s*angle*DEG,d+1)
    }
    branch([0,0],1,-PI/2,0)
    const all=fit(branches.flatMap(b=>[b.a,b.b]),650)
    branches.forEach(({d},i)=>{
      p.edge(all[i*2],all[i*2+1],p.glow,Math.max(.85,9*.69**d))
      if(d===n)p.dot(all[i*2+1],mint+'ac',1.8,false)
    })
    return [['末梢数量',2**n],['枝条总数',2**(n+1)-1],['最末长度比',percent(q**n)]]
  },[['偏转角',8,62,24,1,'°'],['长度比例',.48,.83,.72,.01]]),
  vicsek:levels(5,3,(p,n,[style])=>{
    const pattern=style?[1,3,4,5,7]:[0,2,4,6,8]
    p.c.fillStyle=p.glow
    const tile=(x:number,y:number,w:number,d:number)=>{
      if(!d){p.c.fillRect(x,y,w,w);return}
      pattern.forEach(i=>tile(x+(i%3)*w/3,y+Math.floor(i/3)*w/3,w/3,d-1))
    }
    tile(206,28,388,n)
    return [['方格数',5**n],['面积保留',percent((5/9)**n)],['自相似维数',trim(Math.log(5)/Math.log(3),3)]]
  },[['保留位置',0,1,1,1,['四个角','四条边']]])
}
