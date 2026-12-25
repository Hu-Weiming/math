import {
  TAU, PI, DEG, cos, sin, lerp, polar, scene, random, trim, clamp,
  mint, sky, purple, orange, ink, line, type Point, type Scene, type Control, type Painter
} from './pen'
import { dragon, fit, hilbert, packing, particles, sponge, drawFern } from './constructions'
import { escapes } from './escape'

type LayerPainter = (p: Parameters<Painter>[0], level:number, params:number[], progress:number)=>ReturnType<Painter>

function levels(max:number,start:number,paint:LayerPainter,controls:Control[]=[],hint?:string):Scene {
  const duration = max===3 ? 10.5 : max===24 ? 12 : max===6 ? 14 : 1.5*max
  return scene(controls,(p,t,values)=>{
    const target = Math.ceil(t)
    const f = 1+t-target
    return paint(p,target,values,f*f*(3-2*f))
  },{steps:max,start,duration,hint,paused:true})
}
const percent=(f:number)=> trim(f*100,2)+'%'
const seed:Control=['随机种子',1,100,42]
const turn=(q:Point,dir:number):Point=>[q[0]*cos(dir)-q[1]*sin(dir),q[0]*sin(dir)+q[1]*cos(dir)]

export const fractals:Record<string,Scene>={
  ...escapes,
  cantor: levels(8,2,(p,n,_,f)=>{
    for(let j=0;j<=n;j++){
      const y=59+(j===n&&n?j-1+f:j)*40
      const draw=(x:number,w:number,left:number)=>{
        if(!left) {p.c.fillStyle=mint;p.c.fillRect(x,y,w,13);return}
        draw(x,w/3,left-1)
        draw(x+w*2/3,w/3,left-1)
      }
      p.label(String(j),[42,y+6],ink)
      draw(72,666,j)
    }
    return [['线段数',2**n],['总长占比',percent((2/3)**n)]]
  }),
  'sierpinski-triangle':levels(7,1,(p,n,[method],f)=>{
    const corners:Point[]=[[400,25],[627,418],[173,418]]
    if(method){
      const next=random(53)
      let q=corners[0]
      const count=Math.round(72*3**n*(1+2*f)/3)
      p.c.fillStyle=mint
      p.c.beginPath()
      for(let i=0;i<count;i++){
        q=lerp(q,corners[Math.floor(next()*3)],.5)
        p.c.rect(...q,1.15,1.15)
        if(i%8000===7999){p.c.fill();p.c.beginPath()}
      }
      p.c.fill()
      return [['落点数量',count.toLocaleString()],['缩放倍率','1/2']]
    }
    p.path(corners,mint,0,mint)
    const draw=(a:Point,b:Point,c:Point,d:number)=>{
      if(!d)return
      const u=lerp(a,b,.5),v=lerp(b,c,.5),w=lerp(c,a,.5)
      const o=lerp(u,c,1/3)
      p.path(d===1?[lerp(o,u,f),lerp(o,v,f),lerp(o,w,f)]:[u,v,w],mint,0,'#edf5ef')
      draw(a,u,w,d-1);draw(u,b,v,d-1);draw(v,w,c,d-1)
    }
    draw(corners[0],corners[1],corners[2],n)
    return [['小三角形',3**n],['面积保留',percent(.75**n)]]
  },[['画法',0,1,0,1,['递归挖空','随机中点']]]),
  'sierpinski-carpet':levels(6,0,(p,n,[zoom],f)=>{
    const c=p.c,x=206,y=28,size=388
    c.save()
    c.beginPath();c.rect(x,y,size,size);c.clip()
    c.fillStyle=mint;c.fillRect(x,y,size,size)
    const lift=clamp((f-.32)/.53,0,1)
    const grid=Math.min(1,f*6,(1-f)*7)
    // Draw the old holes at their exact positions. Only this round's cutouts move.
    const holes=(a:number,b:number,w:number,d:number)=>{
      if(!d || a>=x+size || b>=y+size) return
      const r=w/3
      if(d===1){
        if(w>8 && grid>0){
          c.fillStyle='rgba(242,255,246,'+(grid*.8)+')'
          const line=Math.min(1.45,r*.08)
          for(const i of [1,2]){
            c.fillRect(a+i*r-line/2,b,line,w)
            c.fillRect(a,b+i*r-line/2,w,line)
          }
        }
        if(lift===0 && f<.18)return
        c.fillStyle='#edf5ef'
        c.fillRect(a+r,b+r,r,r)
        if(lift<1){
          const side=r*(1-lift)
          c.fillStyle=w>8?'#e3924a':mint
          c.fillRect(a+r+.68*r*lift,b+r+.18*r*lift,side,side)
        }
        return
      }
      c.fillStyle='#edf5ef'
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
  koch:levels(6,1,(p,n,[outline],f)=>{
    const corners=Array.from({length:3},(_,i)=>polar(400,222,193,-PI/2+TAU*i/3))
    if(outline)p.path([...corners,corners[0]],line,1.3)
    const path:Point[]=[corners[0]]
    function grow(a:Point,b:Point,depth:number){
      if(!depth){path.push(b);return}
      const u=lerp(a,b,1/3),v=lerp(a,b,2/3)
      const rot=turn([v[0]-u[0],v[1]-u[1]],-PI/3)
      const w=lerp(lerp(u,v,.5),[u[0]+rot[0],u[1]+rot[1]],depth===1?f:1)
      grow(a,u,depth-1);grow(u,w,depth-1);grow(w,v,depth-1);grow(v,b,depth-1)
    }
    corners.forEach((q,i)=>grow(q,corners[(i+1)%3],n))
    p.path(path,mint,Math.max(.85,2.9-n*.36),sky+'1d')
    return [['线段数',path.length-1],['周长倍数',trim((4/3)**n,3)],['面积倍数',trim(1.6-.6*(4/9)**n,4)]]
  },[['初始轮廓',0,1,1,1,['隐藏','显示']]]),
  dragon:levels(15,4,(p,n,[dir],f)=>{
    const path=dragon(n,dir?1:-1,f)
    p.path(path,mint,Math.max(1,4-n*.2))
    p.dot(path[0],orange,4); p.dot(path[path.length-1],mint,4)
    return [['对折次数',n],['线段数',2**n]]
  },[['折叠方向',0,1,0,1,['向左','向右']]]),
  hilbert:levels(6,1,(p,n,[part],f)=>{
    const path=hilbert(n+1)
    if(f<1){
      const previous=hilbert(n)
      path.forEach((q,i)=>path[i]=lerp(previous[Math.floor(i/4)],q,f))
    }
    const index=Math.round((path.length-1)*part/100)
    p.path(path,line,1)
    p.path(path.slice(0,index+1),mint,Math.max(.8,4.8-.72*n))
    p.dot(path[0],mint,4);p.dot(path[index],orange,4)
    return [['阶数',n+1],['访问格心',index+1],['全部格心',path.length]]
  },[['行走进度',0,100,86,1,'%']]),
  'pythagoras-tree':levels(11,3,(p,n,[degrees],f)=>{
    const boxes:{depth:number,pts:Point[]}[]=[]
    const a=degrees*DEG
    const branch=(left:Point,right:Point,d:number)=>{
      const dx=right[0]-left[0],dy=right[1]-left[1]
      const u:Point=[left[0]+dy,left[1]-dx], v:Point=[right[0]+dy,right[1]-dx]
      const delta=turn([dx*cos(a),dy*cos(a)],-a)
      const w:Point=[u[0]+delta[0],u[1]+delta[1]]
      boxes.push({depth:d,pts:d===n?[left,right,lerp(right,v,f),lerp(left,u,f)]:[left,right,v,u]})
      if(d<n){branch(u,w,d+1);branch(w,v,d+1)}
    }
    branch([0,0],[1,0],0)
    const pts=fit(boxes.flatMap(box=>box.pts))
    boxes.forEach(({depth},i)=>{
      const corners=pts.slice(i*4,i*4+4)
      const hue=195-8*depth
      p.path([...corners,corners[0]],'#edf5ef',.83,'hsl('+hue+' 56% 36% / 88%)')
    })
    return [['全部正方形',boxes.length],['左面积比',percent(cos(a)**2)],['右面积比',percent(sin(a)**2)]]
  },[['分叉角',20,70,40,1,'°']]),
  fern:levels(9,3,(p,n,[main],f)=>{
    const count=Math.round(64*2**n*(1+f))
    drawFern(p.c,main,count,p.preview)
    return [['散点数',count.toLocaleString()],['主枝概率',main+'%'],['单侧枝概率',(99-main)/2+'%']]
  },[['主枝概率',55,94,85,1,'%']]),
  apollonian:levels(6,1,(p,n,[b],f)=>{
    packing(p,n,b,f)
    return [['圆的数量（含外圆）',2*3**n+2],['两内圆半径比',Math.round(b*100)+' ∶ '+Math.round(100-b*100)]]
  },[['左圆半径',.2,.8,.5,.01]]),
  menger:levels(3,0,(p,n,[a,slice],f)=>{
    const count=sponge(p,n,a*DEG,slice,f)
    return [['剖面内方块',count.toLocaleString()],['全部方块',(20**n).toLocaleString()],['完整体积比',percent((20/27)**n)]]
  },[['视角',0,360,38,1,'°'],['保留高度',1,100,100,1,'%']],'转动视角，或逐层切开海绵观察通道'),
  aggregation:levels(24,6,(p,n,[randomSeed],f)=>{
    const dots=particles(randomSeed,p.preview)
    const scale=p.preview?7.6:2.65
    const count=1+Math.round((dots.length-1)*(n-1+f)/24)
    for(let i=0;i<count;i++){
      const [x,y]=dots[i]
      p.c.fillStyle=[mint,sky,purple,orange][Math.floor(4*i/dots.length)]
      p.c.fillRect(399+scale*x,221+scale*y,scale+.3,scale+.3)
    }
    return [['沉积粒子',count],['随机种子',randomSeed]]
  },[seed],'每次增加一批粒子，保留相同种子可复现同一组随机游走'),
  terrain:levels(10,3,(p,n,[q,randomSeed],f)=>{
    p.circle([560,99],39,'#f3bd63',0,'#f3bd63')
    for(let layer=0;layer<4;layer++){
      const next=random(7919*randomSeed+layer*61)
      const height=162+layer*66
      // Breadth-first refinement preserves all old ridgeline points at n + 1.
      let series:Point[]=[[0,height],[800,height]]
      for(let j=0;j<n;j++){
        const refined=[series[0]]
        for(let i=1;i<series.length;i++){
          const point=lerp(series[i-1],series[i],.5)
          point[1]+=(next()*2-1)*95*q**j*(j===n-1?f:1)
          refined.push(point,series[i])
        }
        series=refined
      }
      const color=['#afcebf','#73af9b','#438675','#215847'][layer]
      p.path([...series,[800,446],[0,446]],color,.9,color)
    }
    return [['每层线段',2**n],['最小尺度偏移上限',n?trim(95*q**(n-1),2):0]]
  },[['起伏衰减',.25,.78,.56,.01],seed]),
  branching:levels(12,4,(p,n,[angle,q],f)=>{
    const branches:{d:number,a:Point,b:Point}[]=[]
    const branch=(a:Point,r:number,dir:number,d:number)=>{
      const b=polar(...a,r*(d===n?f:1),dir)
      branches.push({a,b,d})
      if(d<n) for(const s of [-1,1])branch(b,q*r,dir+s*angle*DEG,d+1)
    }
    branch([0,0],1,-PI/2,0)
    const all=fit(branches.flatMap(b=>[b.a,b.b]),650)
    branches.forEach(({d},i)=>{
      p.edge(all[i*2],all[i*2+1],mint,Math.max(.85,9*.69**d))
      if(d===n)p.dot(all[i*2+1],mint+'ac',1.8,false)
    })
    return [['末梢数量',2**n],['枝条总数',2**(n+1)-1],['最末长度比',percent(q**n)]]
  },[['偏转角',8,62,24,1,'°'],['长度比例',.48,.83,.72,.01]]),
  vicsek:levels(5,1,(p,n,[style],f)=>{
    const pattern=style?[1,3,4,5,7]:[0,2,4,6,8]
    p.c.fillStyle=mint
    p.c.fillRect(206,28,388,388)
    p.c.fillStyle='#edf5ef'
    const tile=(x:number,y:number,w:number,d:number)=>{
      if(!d)return
      const s=w/3, side=d===1?s*f:s
      for(let i=0;i<9;i++){
        const a=x+(i%3)*s,b=y+Math.floor(i/3)*s
        if(pattern.includes(i))tile(a,b,s,d-1)
        else p.c.fillRect(a+(s-side)/2,b+(s-side)/2,side,side)
      }
    }
    tile(206,28,388,n)
    return [['方格数',5**n],['面积保留',percent((5/9)**n)],['自相似维数',trim(Math.log(5)/Math.log(3),3)]]
  },[['保留位置',0,1,1,1,['四个角','四条边']]])
}
