import { polar, type Pen, type Point, random, TAU, cos, sin, mint, sky, purple } from './pen'

export function fit(path:Point[],w=670,h=382):Point[]{
  let minX=Infinity, minY=Infinity, maxX=-Infinity,maxY=-Infinity
  for(const [x,y] of path){
    minX=Math.min(x,minX); minY=Math.min(y,minY)
    maxX=Math.max(x,maxX); maxY=Math.max(y,maxY)
  }
  const unit=Math.min(w/(maxX-minX),h/(maxY-minY))
  return path.map(([x,y])=>[400+(x-(minX+maxX)/2)*unit,222+(y-(minY+maxY)/2)*unit])
}
export function dragon(n:number,dir:number,f=1) {
  const path:Point[]=[[0,0],[1,0]]
  for(let i=0;i<n;i++){
    const [u,v]=path[path.length-1]
    for(let j=path.length-2;j>=0;j--){
      const [x,y]=path[j]
      const r=i===n-1?f:1
      path.push([u+r*dir*(y-v),v-r*dir*(x-u)])
    }
  }
  return fit(path)
}

export function hilbert(n:number) {
  let path:Point[]=[[0,0]]
  for(let i=0;i<n;i++){
    const s=2**i
    path=[
      ...path.map<Point>(([x,y])=>[y,x]),
      ...path.map<Point>(([x,y])=>[x,y+s]),
      ...path.map<Point>(([x,y])=>[x+s,y+s]),
      ...path.map<Point>(([x,y])=>[2*s-1-y,s-1-x])
    ]
  }
  return fit(path)
}

// A signed bend and a bend-weighted center obey the same reflection rule.
type Circle = [bend:number, bx:number, by:number]
export function packing(p:Pen, n:number, ratio:number,f=1){
  const b=ratio, c=1-ratio
  const initial:Circle[] = [[-1,0,0],[1/b,-c/b,0],[1/c,b/c,0],[1/b+1/c-1,b/c-c/b,2]]
  const paint=([k,x,y]:Circle,depth:number)=>{
    const color=[mint,sky,purple,'#bb5b27'][depth%4]
    p.circle([400+193*x/k,222+193*y/k],Math.abs(193/k)*(depth===n?f:1),color,Math.max(.55,1.8-depth*.22),depth?color+'15':undefined)
  }
  initial.forEach(r=>paint(r,0))
  function fill(group:Circle[],depth:number,last:number) {
    if(depth>n) return
    for(let i=0;i<4;i++){
      if(last===i)continue
      const next:Circle=[0,0,0]
      for(let j=0;j<4;j++){
        const factor=i===j ? -1:2
        for(const index of [0,1,2]) next[index]+=factor*group[j][index]
      }
      paint(next,depth)
      const copy=group.slice()
      copy[i]=next
      fill(copy,depth+1,i)
    }
  }
  fill(initial,1,-1)
}

type Cube=[number,number,number]
function cells(n:number,slice:number){
  const list:Cube[]=[]
  function build(x:number,y:number,z:number,size:number){
    if(z>=slice)return
    if(size===1) {list.push([x,y,z]);return}
    const side=size/3
    for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++){
      if(Number(i===1)+Number(j===1)+Number(k===1)>1)continue
      build(x+i*side,y+j*side,z+k*side,side)
    }
  }
  build(0,0,0,3**n)
  return list
}
type Surface = {key:string,canvas:HTMLCanvasElement,count:number}
const cachedSponge=new WeakMap<CanvasRenderingContext2D,Surface>()
export function sponge(p: Pen, n:number, a:number, percent:number,f=1){
  const count=3**n, slice=Math.ceil(count*percent/100)
  const c=p.c, key=[n,a,slice,c.canvas.width,c.canvas.height].join('/')
  let cached=cachedSponge.get(c)
  const size=241/count
  const C=cos(a),S=sin(a), tilt=.56
  const depth=([x,y,z]:Cube)=> (x*S+y*C)*cos(tilt)+z*sin(tilt)
  const project=(x:number,y:number,z:number):Point=>[
    400+size*(x*C-y*S),
    222+size*((x*S+y*C)*sin(tilt)-z*cos(tilt))
  ]
  const orientX=S>=0?1:-1,orientY=C>=0?1:-1
  if(!cached||cached.key!==key){
    const canvas=document.createElement('canvas')
    canvas.width=c.canvas.width;canvas.height=c.canvas.height
    const surface=canvas.getContext('2d')!
    surface.setTransform(c.getTransform())
    const list=cells(n,slice)
    list.sort((a,b)=>depth(a)-depth(b))
    drawFaces(surface,list)
    cached={key,canvas,count:list.length}
    cachedSponge.set(c,cached)
  }
  c.save()
  c.resetTransform()
  c.drawImage(cached.canvas,0,0)
  c.restore()
  // Extrude the visible blocks along their face normals as they slide out.
  if(f<1 && n>0){
    const move=Math.min(1,Math.max(0,(f-.28)/.64))
    const gap=move*size*.84
    const remove=cells(n-1,Math.ceil(slice/3))
    remove.sort((a,b)=>depth(a)-depth(b))
    const seen=new Set(remove.map(([x,y,z])=>x+y*32+z*1024))
    const front=(o:Point,u:Point,v:Point,base:string,delta:Point)=>{
      const path=[o,u,[u[0]+v[0]-o[0],u[1]+v[1]-o[1]] as Point,v,o]
      if(move>0){
        c.globalAlpha=1-move**3
        const back=path.map<Point>(([x,y])=>[x-delta[0],y-delta[1]])
        for(let i=0;i<4;i++){
          const j=i+1
          p.path([path[i],path[j],back[j],back[i],path[i]],'#ffeed6',.42,i%2?'#bd602b':'#cd7538')
        }
      }
      c.globalAlpha=1-move
      p.path(path,'#f7fffa',.8,base)
      c.globalAlpha=Math.min(1,f*5)*(1-move)
      p.path(path,'#ffeed6',.8,'#e48a40')
    }
    for(const [i,j,k] of remove){
      const index=i+j*32+k*1024
      const x=i*3-count/2+1.5,y=j*3-count/2+1.5,z=k*3-count/2+1.5
      const h=.5-move*.22, off=1.5+gap/size
      if(k*3+1<slice){
        if(!seen.has(index+orientX)){
          const u=x+orientX*off
          front(project(u,y-h,z+h),project(u,y+h,z+h),project(u,y-h,z-h),'#27645d',[gap*C*orientX,gap*S*orientX*sin(tilt)])
        }
        if(!seen.has(index+orientY*32)){
          const v=y+orientY*off
          front(project(x-h,v,z+h),project(x+h,v,z+h),project(x-h,v,z-h),'#459f86',[-gap*S*orientY,gap*C*orientY*sin(tilt)])
        }
      }
      if(!seen.has(index+1024)){
        const w=Math.min(z+1.5,slice-count/2)+gap/size
        front(project(x-h,y-h,w),project(x+h,y-h,w),project(x-h,y+h,w),'#98d8bb',[0,-gap*cos(tilt)])
      }
    }
    c.globalAlpha=1
  }
  return cached.count
  function drawFaces(surface:CanvasRenderingContext2D,list:Cube[]){
  const present=new Set(list.map(([x,y,z])=>x+y*count+z*count**2))
  for(const [i,j,k] of list) {
    const x=i-count/2+(orientX===1?1:0)
    const y=j-count/2+(orientY===1?1:0)
    const z=k-count/2+1
    const key=i+j*count+k*count**2
    const o=project(x,y,z)
    const X=project(x-orientX,y,z),Y=project(x,y-orientY,z),Z=project(x,y,z-1)
    const face=(u:Point,v:Point,fill:string)=>{
      surface.beginPath()
      surface.moveTo(...o);surface.lineTo(...u)
      surface.lineTo(u[0]+v[0]-o[0],u[1]+v[1]-o[1])
      surface.lineTo(...v);surface.closePath()
      surface.fillStyle=fill;surface.fill()
      surface.strokeStyle=n<3?'#edf5ef':'#255c5066'
      surface.lineWidth=n<2?1:.52;surface.stroke()
    }
    if(i+orientX<0 || i+orientX>=count || !present.has(key+orientX))face(Y,Z,'#27645d')
    if(j+orientY<0 || j+orientY>=count || !present.has(key+orientY*count))face(X,Z,'#459f86')
    if(!present.has(key+count**2))face(X,Y,'#98d8bb')
  }
  }
}

// The same seeded walk supplies every frame. Rasterize only the new points.
const fernLayers=new WeakMap<CanvasRenderingContext2D,{main:number,points:Point[],canvas:HTMLCanvasElement,shown:number}>()
export function drawFern(c:CanvasRenderingContext2D,main:number,count:number,preview=false){
  let layer=fernLayers.get(c)
  if(!layer||layer.main!==main){
    const next=random(17),t=main/100,points:Point[]=[]
    // Draw batches from the stem towards the tips. At each complete level
    // the points are exactly those of the original seeded random walk.
    const bins:Point[][]=Array.from({length:32},()=>[])
    let end=128
    let x=0,y=0
    const limit=preview?count:65536
    for(let i=0;i<limit;i++){
      const r=next()
      if(r<.01){x=0;y*=.16}
      else if(r<.01+t){[x,y]=[.85*x+.04*y,-.04*x+.85*y+1.6]}
      else if(r<(.01+t+1)/2){[x,y]=[.2*x-.26*y,.23*x+.22*y+1.6]}
      else {[x,y]=[-.15*x+.28*y,.26*x+.24*y+.44]}
      const distance=Math.abs(x-.02*y*y)
      bins[Math.min(31,Math.floor(distance*12))].push([389+x*40,420-y*40])
      if(i+1===end){
        for(const bin of bins){
          points.push(...bin)
          bin.length=0
        }
        end*=2
      }
    }
    const canvas=document.createElement('canvas')
    canvas.width=1600;canvas.height=888
    layer={main,points,canvas,shown:0}
    fernLayers.set(c,layer)
  }
  const ctx=layer.canvas.getContext('2d')!
  if(count<layer.shown){ctx.clearRect(0,0,1600,888);layer.shown=0}
  for(; layer.shown<count;layer.shown++){
    const [x,y]=layer.points[layer.shown]
    ctx.fillStyle=x<389?'#087459c7':'#216d47c7'
    ctx.fillRect(x*2,y*2,3,3)
  }
  c.drawImage(layer.canvas,0,0,800,444)
}

let previousSeed = -1
let previousCluster:Point[]=[]
export function particles(seed:number,preview:boolean) {
  if(!preview && seed===previousSeed)return previousCluster
  const next=random(seed)
  const occupied=new Uint8Array(256*256)
  const zero=128*256+128
  occupied[zero]=1
  const cluster:Point[]=[[0,0]]
  let maxRadius=0
  const limit=preview?25:72
  // A finite lattice with re-release beyond the kill radius bounds the walk.
  for(let i=0;i<30000 && cluster.length<1750 && maxRadius<limit;i++){
    const a=next()*TAU,start=maxRadius+6,kill=(start+18)**2
    let [x,y]=polar(0,0,start,a)
    x=Math.round(x); y=Math.round(y)
    for(let j=0;j<5000;j++){
      const k=zero+x+y*256
      if(occupied[k-1]||occupied[k+1]||occupied[k+256]||occupied[k-256]){
        occupied[k]=1;cluster.push([x,y])
        maxRadius=Math.max(Math.hypot(x,y),maxRadius)
        break
      }
      const d=Math.floor(next()*4)
      if(d===0)x++; else if(d===1)x--; else if(d===2)y++; else y--
      if(x*x+y*y>kill)break
    }
  }
  if(!preview){
    previousSeed=seed
    previousCluster=cluster
  }
  return cluster
}
