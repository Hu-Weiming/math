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
export function dragon(n:number,dir:number) {
  const path:Point[]=[[0,0],[1,0]]
  for(let i=0;i<n;i++){
    const [u,v]=path[path.length-1]
    for(let j=path.length-2;j>=0;j--){
      const [x,y]=path[j]
      path.push([u+dir*(y-v),v-dir*(x-u)])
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
export function packing(p:Pen, n:number, ratio:number){
  const b=ratio, c=1-ratio
  const initial:Circle[] = [[-1,0,0],[1/b,-c/b,0],[1/c,b/c,0],[1/b+1/c-1,b/c-c/b,2]]
  const paint=([k,x,y]:Circle,depth:number)=>{
    const color=[mint,sky,purple,'#ffa581'][depth%4]
    p.circle([400+193*x/k,222+193*y/k],Math.abs(193/k),color,Math.max(.55,1.8-depth*.22),depth?color+'09':undefined)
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
export function sponge(p: Pen, n:number, a:number, percent:number){
  const count=3**n, slice=Math.ceil(count*percent/100)
  const list=cells(n,slice), size=277/count
  const C=cos(a),S=sin(a), tilt=.56
  const depth=([x,y,z]:Cube)=> (x*S+y*C)*cos(tilt)+z*sin(tilt)
  list.sort((a,b)=>depth(a)-depth(b))
  const project=(x:number,y:number,z:number):Point=>[
    400+size*(x*C-y*S),
    222+size*((x*S+y*C)*sin(tilt)-z*cos(tilt))
  ]
  const orientX=S>=0?1:-1,orientY=C>=0?1:-1
  const present=new Set(list.map(([x,y,z])=>x+y*count+z*count**2))
  for(const [i,j,k] of list) {
    const x=i-count/2+(orientX===1?1:0)
    const y=j-count/2+(orientY===1?1:0)
    const z=k-count/2+1
    const key=i+j*count+k*count**2
    const o=project(x,y,z)
    const X=project(x-orientX,y,z),Y=project(x,y-orientY,z),Z=project(x,y,z-1)
    const face=(u:Point,v:Point,fill:string)=>p.path([o,u,[u[0]+v[0]-o[0],u[1]+v[1]-o[1]],v,o],'#061a3054',.54,fill)
    if(i+orientX<0 || i+orientX>=count || !present.has(key+orientX))face(Y,Z,'#4375a9')
    if(j+orientY<0 || j+orientY>=count || !present.has(key+orientY*count))face(X,Z,'#38bbab')
    if(!present.has(key+count**2))face(X,Y,'#a3f5df')
  }
  return list.length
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
