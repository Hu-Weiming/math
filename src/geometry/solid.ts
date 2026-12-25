import {Ink, type Point,type Evidence,type Control,mint,gold,violet,blue,pale,white,pi,tau,cos,sin,sqrt,hypot,abs,min,max,deg,lerp,pct,f,point,add,list} from './ink'

export const solidControls:Record<string,Control>={
  cone:['旋转角度','底面半径',.72,.55],
  'cone-area':['展开进度','底面半径',.5,.6],
  'cylinder-net':['展开进度','罐身高度',.65,.55],
  'cone-volume':['距锥顶高度',undefined,.62],
  'sphere-section':['切面位置','球的半径',.7,.68],
  'sphere-zone':['球带位置','球带高度',.43,.48],
  'sphere-volume':['距底面高度',undefined,.49],
  'sphere-cap':['顶冠高度','球的半径',.32,.68],
  'cube-net':['折叠角度',undefined,.66],
  'cube-section':['切面位置',undefined,.5],
  pyramid:['分离三块',undefined,.52],
  torus:['旋转角度','圆盘半径',.73,.53],
  euler:['底面边数',undefined,.32],
  dual:['连线进度',undefined,.87],
  'box-diagonal':['箱内高度','箱内长度',.51,.57],
  glass:['水位','杯口半径',.5,.61],
  water:['水位','水箱半径',.67,.59],
}
type V=[number,number,number]
type Surface=(u:number,v:number)=>V
const blend=(a:V,b:V,t:number):V=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]
const offset=([x,y,z]:V,[u,v,w]:V):V=>[x+u,y+v,z+w]
const ring=(r:number,y:number,a:number):V=>[r*cos(a),y,r*sin(a)]
const turn=(r:number,y:number,sweep=tau,a=0)=>list(85,i=>ring(r,y,a+sweep*i/84))
const O:V=[0,0,0]

// Orthographic projection is deliberately independent of WebGL availability.
// The two angles belong to the camera, so orbiting never changes model measurements.
class Orbit {
  ink:Ink
  ca:number
  sa:number
  cb:number
  sb:number
  dx=0
  dy=0
  scale=1
  constructor(ink:Ink,yaw:number,pitch:number){
    this.ink=ink
    this.ca=cos(yaw);this.sa=sin(yaw)
    this.cb=cos(pitch);this.sb=sin(pitch)
  }
  project=([x,y,z]:V):Point=>[
    this.dx+this.scale*(x*this.ca-z*this.sa),
    this.dy+this.scale*((x*this.sa+z*this.ca)*this.sb-y*this.cb)
  ]
  depth=([x,y,z]:V)=>this.sb*y+this.cb*(x*this.sa+z*this.ca)
  path(v:V[],color:string,width=1.5,dash=false){
    this.ink.path(v.map(this.project),color,width,undefined,dash)
  }
  face(v:V[],color=mint,alpha='1d',width=1.4){
    this.ink.poly(v.map(this.project),color,alpha,width)
  }
  mark(v:V,color=mint,r=3.8){this.ink.dot(this.project(v),color,r)}
  // Horizontal loops and meridians are sampled independently, keeping each
  // curve smooth even on a deliberately sparse, translucent wireframe.
  grid(fn:Surface,nU:number,nV:number,color=mint,alpha=.6) {
    const s=this.ink.ctx
    const columns=max(48,nU*2)
    const loops=list(nV+1,j=>list(columns+1,i=>fn(i/columns,j/nV)))
    s.save()
    s.globalAlpha*=alpha
    for(let j=1;j<=nV;j++){
      for(let i=1;i<=columns;i++){
        const v=loops[j][i]
        const near=this.depth(v)>0
        this.face([loops[j-1][i-1],loops[j][i-1],v,loops[j-1][i]],color,near?'19':'0e',0)
      }
    }
    for(let j=0;j<=nV;j++) this.path(loops[j],color+(j===0||j===nV?'ea':'9a'),j===0||j===nV?1.4:.84)
    for(let i=0;i<=nU;i++) {
      const meridian=list(33,j=>fn(i/nU,j/32))
      const near=this.depth(meridian[16])>0
      this.path(meridian,color+(near?'ae':'68'),near?.98:.78)
    }
    s.restore()
  }
}
const ringOnSphere=(r:number,y:number)=>sqrt(max(0,r*r-y*y))
const spherePatch=(r:number,lower=-r,upper=r):Surface=>(u,v)=>{
  const t=lerp(Math.asin(max(-1,lower/r)),Math.asin(min(1,upper/r)),v)
  return ring(r*cos(t),r*sin(t),tau*u)
}
function cuboid(a:number,b:number,c:number):V[] {
  return list(8,i=>[i&1?a:-a,i&2?b:-b,i&4?c:-c])
}
function cubeEdges(){
  return [1,2,4].flatMap(mask=>list(8,i=>i).filter(i=>(i&mask)===0).map(i=>[i,i|mask]))
}
const edges=cubeEdges()

export function drawSolid(ink:Ink,id:string,p:number,q:number,yaw:number,pitch:number):Evidence {
  const cam=new Orbit(ink,yaw,pitch)
  const label=(a:V,b:V,name:string,color:string,off:Point)=>{
    ink.label(add(point(cam.project(a),cam.project(b),.5),off),name,color)
  }
  if(id==='cone'){
    const R=58+62*q,H=205,t=tau*p,top:V=[0,H/2,0],bottom:V=[0,-H/2,0]
    const hand=ring(R,-H/2,t),initial=ring(R,-H/2,0)
    cam.path([[0,-142,0],[0,151,0]],pale+'c8',1.1,true)
    cam.path(turn(R,-H/2),blue+'8f',1.1,true)
    if(p>0)cam.face([top,bottom,initial],gold,'30',1.6)
    if(p>.0001){
      const surface:Surface=(u,v)=>ring(R*v,H*(.5-v),u*t)
      const meridians=24
      for(let j=0;j<Math.ceil(meridians*p);j++){
        const low=j/(meridians*p),high=min(1,(j+1)/(meridians*p))
        const front=cam.depth(surface((low+high)/2,.5))>0
        ink.path([top,...list(6,i=>surface(lerp(low,high,i/5),1))].map(cam.project),gold,.65,front?'#dd742faf':'#f0aa584b')
      }
      for(let j=1;j<=7;j++)cam.path(list(81,i=>surface(i/80,j/7)),'#fff2dc',1.2)
      cam.face([bottom,...turn(R,-H/2,t)],gold,'36',1.8)
    }
    cam.face([top,bottom,hand],mint,'8f',2.6)
    cam.mark(hand,mint,5)
    cam.mark(top,white,3)
    label(hand,bottom,'半径',mint,[6,20])
    label(top,bottom,'高',white,[-18,0])
    return {value:deg(t),value2:String(f(R/20)),metrics:[['底面半径',f(R/20)],['高',H/20],['扫过的体积',f(p*pi*(R/20)**2*(H/20)/3)]]}
  }
  if(id==='cone-area'){
    const R=43+50*q,L=190,a=Math.asin(R/L)
    const theta=lerp(a,pi/2,p),arc=tau*sin(a)/sin(theta)
    const h=L*cos(theta),r=L*sin(theta)
    const pivot:V=[0,h/2,-r*(1+cos(arc/2))*.5]
    const model:Surface=(u,v)=>offset(ring(r*v,-v*h,(u-.5)*arc+pi/2),pivot)
    cam.scale=1.38-.43*p
    cam.grid(model,26,9,mint,.84)
    cam.path(list(80,i=>model(i/79,1)),gold,3.5)
    cam.path([model(0,1),pivot,model(1,1)],white,2)
    label(pivot,model(0,1),'l',gold,[-17,-6])
    return {value:pct(p),value2:String(f(R/20)),metrics:[['母线长',L/20],['展开圆心角',deg(tau*R/L)],['侧面积',f(pi*R*L/400)]]}
  }
  if(id==='cylinder-net'){
    const radius=56,height=100+94*q,angle=tau*(1-p)
    const shell:Surface=(u,v)=>{
      const d=u-.5
      return angle<.0001?[radius*tau*d,(v-.5)*height,0]:
        [radius*tau/angle*sin(angle*d),(v-.5)*height,radius*tau/angle*((1+cos(angle*.5))*.5-cos(angle*d))]
    }
    cam.scale=1.35-.35*p
    cam.grid(shell,27,9,mint,.85)
    cam.path([shell(0,1),shell(0,0)],gold,3)
    cam.path([shell(1,1),shell(1,0)],gold,3)
    cam.path(list(86,i=>shell(i/85,1)),blue,2.8)
    label(shell(0,1),shell(0,0),'h',gold,[-20,-4])
    ink.label(add(cam.project(shell(.5,1)),[0,-21]),'2πr',blue)
    return {value:pct(p),value2:f(height/10)+' cm',metrics:[['标签宽',f(tau*radius/10)+' cm'],['标签高',f(height/10)+' cm'],['面积',f(tau*radius*height/100)+' cm²']]}
  }
  if(id==='cone-volume'){
    const R=107,H=196,y=H*(.5-p)
    cam.grid((u,v)=>ring(R,H*(.5-v),u*tau),14,5,blue,.36)
    cam.grid((u,v)=>ring(R*v,H*(.5-v),u*tau),24,12,mint,.73)
    cam.face(turn(R,y),blue,'26',2.3)
    cam.face(turn(R*p,y),gold,'59',2.3)
    cam.path([[0,H/2,0],[0,-H/2,0]],white+'9d',1,true)
    cam.mark([0,y,0],white)
    return {value:pct(p),metrics:[['圆锥截面占比',pct(p*p)],['圆柱截面','100%'],['整体体积比','1 : 3']]}
  }
  if(id==='sphere-section'||id==='sphere-zone'||id==='sphere-cap'){
    const zone=id==='sphere-zone', cap=id==='sphere-cap'
    const R=zone?135:89+61*q, H=zone?28+110*q:0
    const y=zone?(2*R-H)*p-R:(cap?1-2*p:2*p-1)*R
    const upper=zone?y+H:R
    const r=ringOnSphere(R,y),h=R-y
    const m=R/20,s=r/20
    ink.circle([0,0],R,blue+'87',blue+'08',1.1)
    cam.grid(spherePatch(R),22,17,blue,.4)
    if((zone||cap)&&upper-y>.05){
      cam.grid(spherePatch(R,max(-R,y),min(R,upper)),28,9,mint,.95)
      cam.path(turn(ringOnSphere(R,upper),upper),mint,2.4)
    }
    if(!zone){
      const tip=ring(r,y,-yaw)
      cam.face(turn(r,y),mint,'4d',2.3)
      const anchor:V=cap?[0,R,0]:O
      cam.path([anchor,[0,y,0],tip],gold,1.9)
      if(!cap)cam.path([tip,O],gold,1.9)
      cam.mark(tip,gold)
      cam.mark(O,white,3)
      if(r>20)label([0,y,0],tip,'r',gold,[0,-17])
      if(abs(y-anchor[1])>37)label(anchor,[0,y,0],cap?'h':'d',gold,[-16,0])
    } else {
      cam.path(turn(r,y),gold,2.3)
      cam.path(turn(ringOnSphere(R,upper),upper),gold,2.3)
      const a:V=[0,y,0],b:V=[0,upper,0]
      cam.path([a,b],gold,2.8)
      cam.mark(a,gold,3);cam.mark(b,gold,3)
      label(a,b,'h',white,[19,0])
      return {value:pct(p),value2:String(f(H/20)),metrics:[['球半径',m],['垂直带高',f(H/20)],['球带面积',f(tau*m*H/20)]]}
    }
    if(cap)return {value:String(f(h/20)),value2:String(f(m)),metrics:[['顶冠高度',f(h/20)],['底面半径',f(s)],['球冠体积',f(pi*(h/20)**2*(m-h/60))]]}
    return {value:pct(p),value2:String(f(m)),metrics:[['距球心',f(abs(y)/20)],['截面半径',f(s)],['截面面积',f(pi*s*s)]]}
  }
  if(id==='sphere-volume'){
    const R=113,y=R*p
    cam.dx=-151
    cam.dy=36
    cam.grid(spherePatch(R,0),22,11,blue,.75)
    cam.face(turn(ringOnSphere(R,y),y),gold,'58',2.2)
    cam.dx=151
    cam.grid((u,v)=>ring(R,R*v,u*tau),14,5,blue,.38)
    cam.grid((u,v)=>ring(R*v,R*v,u*tau),20,9,violet,.6)
    const outer=turn(R,y),inner=turn(y,y)
    const projected=[...outer,...inner.slice().reverse()].map(cam.project)
    ink.path(projected,gold,0,gold+'58')
    cam.path(outer,gold,2.1)
    cam.path(inner,gold,2.1)
    ink.label([-151,132],'半球',blue)
    ink.label([151,132],'圆柱减圆锥',violet)
    return {value:pct(p),metrics:[['圆截面积',f(pi*(1-p*p))+' R²'],['圆环面积',f(pi*(1-p*p))+' R²'],['半球体积','⅔ πR³']]}
  }

  if(id==='cube-net'){
    const t=p*pi/2, a=33+20*p,d=2*a
    const base:V[]=[[-a,0,-a],[a,0,-a],[a,0,a],[-a,0,a]]
    const faces:{verts:V[],color:string}[]=[{verts:base,color:gold}]
    for(let i=0;i<4;i++){
      const left=base[i],right=base[(i+1)%4]
      const outward=(turn:number):V=>ring(d*cos(turn),d*sin(turn),-pi/2+i*pi/2)
      const upperLeft=offset(left,outward(t)),upperRight=offset(right,outward(t))
      faces.push({verts:[left,right,upperRight,upperLeft],color:i%2===0?mint:blue})
      if(i===1)faces.push({verts:[upperLeft,upperRight,offset(upperRight,outward(t*2)),offset(upperLeft,outward(t*2))],color:gold})
    }
    const center:V=[a*(1-p),a*sin(t),0]
    const aligned=faces.map(({verts,color})=>({verts:verts.map(v=>offset(v,[-center[0],-center[1],0])),color}))
    const depth=(verts:V[])=>cam.depth(blend(verts[0],verts[2],.5))
    aligned.sort((a,b)=>depth(a.verts)-depth(b.verts))
    aligned.forEach(({verts,color})=>cam.face(verts,color,'80',2.3))
    return {value:deg(t),metrics:[['正方形',6],['相对面组数',3],['相邻面内角',deg(pi-t)]]}
  }
  if(id==='cube-section'){
    const a=95, k=4.8*a*(p-.5), verts=cuboid(a,a,a)
    const dots:V[]=[]
    const sum=([x,y,z]:V)=>x+y+z
    for(const [i,j] of edges){
      const x=verts[i],y=verts[j],h=(k-sum(x))/(sum(y)-sum(x))
      if(h>=0&&h<=1)dots.push(blend(x,y,h))
      cam.path([x,y],blue+'9e',1.35)
    }
    const theta=([x,y,z]:V)=>Math.atan2((2*z-x-y)/sqrt(3),x-y)
    const clean=dots.filter((v,i)=>!dots.slice(0,i).some(w=>hypot(v[0]-w[0],v[1]-w[1],v[2]-w[2])<.0001))
    clean.sort((a,b)=>theta(a)-theta(b))
    cam.face(clean,mint,'57',2.7)
    clean.forEach(v=>cam.mark(v,gold,4.4))
    cam.path([verts[0],verts[7]],pale,1,true)
    cam.mark([k/3,k/3,k/3],white,3)
    return {value:pct(p),metrics:[['截面顶点',clean.length],['切面形状',clean.length===3?'三角形':abs(k)<.001?'正六边形':'六边形'],['切面偏移',f(k/(a*sqrt(3)))+' a']]}
  }
  if(id==='pyramid'){
    const a=72, verts=cuboid(a,a,a)
    const bases=[[1,3,7,5],[2,6,7,3],[4,5,7,6]]
    const parts=bases.map((base,i)=>{
      const shift=blend(O,[[52,-26,-26],[-26,52,-26],[-26,-26,52]][i] as V,p)
      const [top,...quad]=[0,...base].map(j=>offset(verts[j],shift))
      return {top,quad,c:[mint,gold,blue][i],depth:cam.depth(shift)}
    })
    cam.scale=1-.1*p
    for(const {top,quad,c} of parts.sort((a,b)=>a.depth-b.depth)){
      cam.face(quad,c,'47',2)
      quad.forEach((v,i)=>cam.face([v,quad[(i+1)%4],top],c,'22',1.4))
      cam.mark(top,c)
    }
    return {value:pct(p),metrics:[['全等方锥',3],['底面积','a²'],['每块体积','a³ / 3']]}
  }
  if(id==='torus'){
    const R=102,r=23+31*q, t=tau*p
    const model:Surface=(u,v)=>ring(R+r*cos(v*tau),r*sin(v*tau),t*u)
    cam.path([[0,-122,0],[0,122,0]],pale,1.3,true)
    cam.path(turn(R,0),gold+'9f',1.2,true)
    if(p>.001)cam.grid(model,Math.ceil(46*p),16,mint,.65)
    const ctr=ring(R,0,t)
    cam.face(list(64,i=>model(1,i/64)),gold,'54',2.7)
    cam.path([O,ctr,model(1,.25)],gold,2)
    cam.mark(ctr,gold,3.1)
    cam.mark(O,white,2.4)
    return {value:deg(t),value2:String(f(r/20)),metrics:[['环半径',R/20],['管半径',f(r/20)],['扫过的体积',f(p*2*pi*pi*(R/20)*(r/20)**2)]]}
  }
  if(id==='euler'){
    const n=3+Math.round(9*p),v=list(n,i=>ring(106,-96,tau*i/n))
    const w=list(n,i=>ring(106,96,tau*i/n))
    v.forEach((a,i)=>{
      const j=(i+1)%n
      cam.face([a,v[j],w[j],w[i]],blue,'1b')
    })
    cam.face(v,mint,'20');cam.face(w,mint,'3e')
    for(const o of [...v,...w])cam.mark(o,gold,3.8)
    return {value:n+' 条',metrics:[['顶点 V',2*n],['棱 E',3*n],['面 F',n+2],['V − E + F',2]]}
  }
  if(id==='dual'){
    const a=97, verts=cuboid(a,a,a)
    for(const [i,j] of edges)cam.path([verts[i],verts[j]],blue+'a1',1.4)
    const pairs:V[][]=[[[a,0,0],[-a,0,0]],[[0,a,0],[0,-a,0]],[[0,0,a],[0,0,-a]]]
    const chords:[V,V][]=[]
    for(let i=0;i<3;i++)for(const v of pairs[i])for(const w of pairs[(i+1)%3])chords.push([v,w])
    if(p>=.95)for(const u of pairs[0])for(const v of pairs[1])for(const w of pairs[2])cam.face([u,v,w],mint,'25',0)
    chords.forEach(([v,w],i)=>{
      if(p*12>i)cam.path([v,blend(v,w,min(1,p*12-i))],mint,2)
    })
    pairs.flat().forEach(v=>cam.mark(v,gold,4))
    return {value:pct(p),metrics:[['原面数',6],['新顶点',6],['已连新棱',Math.floor(p*12)+' / 12']]}
  }
  if(id==='box-diagonal'){
    const a=75+54*q,b=20+65*p,c=60,verts=cuboid(a,b,c)
    for(const [i,j] of edges)cam.path([verts[i],verts[j]],blue+'92',1.5)
    cam.face([verts[0],verts[1],verts[5]],mint,'24',2)
    cam.face([verts[0],verts[5],verts[7]],gold,'26',2.1)
    cam.path([verts[0],verts[7]],gold,3.6)
    cam.mark(verts[0],gold);cam.mark(verts[7],gold)
    label(verts[0],verts[1],'a',mint,[0,16])
    label(verts[1],verts[5],'b',mint,[5,12])
    label(verts[5],verts[7],'c',gold,[18,0])
    return {value:f(b/2)+' cm',value2:f(a/2)+' cm',metrics:[['箱内宽度',c/2+' cm'],['底面对角线',f(hypot(a,c)/2)+' cm'],['最长直杆',f(hypot(a,b,c)/2)+' cm']]}
  }
  const glass=id==='glass',R=glass?75+39*q:64+48*q,r=glass?51:R,H=210
  const layer=(t:number)=>lerp(r,R,t)
  const vessel:Surface=(u,v)=>ring(layer(v),H*(v-.5),u*tau)
  cam.grid(vessel,14,10,blue,.48)
  if(p>0)cam.grid((u,v)=>vessel(u,p*v),28,9,mint,.8)
  if(p>0)cam.face(turn(layer(p),H*(p-.5)),mint,'63',2.4)
  cam.path(turn(R,H/2),white+'c8',1.9)
  const gauge=(t:number)=>ring(layer(t),H*(t-.5),-yaw)
  cam.path([gauge(0),gauge(1)],gold,2)
  for(let i=0;i<=10;i++){
    const pos=cam.project(gauge(i/10))
    ink.line(pos,add(pos,[i%5?9:17,0]),gold,1.5)
  }
  cam.mark(gauge(p),gold)
  const unit=glass?18:44
  const volume=(t:number)=>pi*H*t*(r*r+r*layer(t)+layer(t)**2)/(3*unit**3)
  const suffix=glass?' mL':' L'
  return {value:pct(p),value2:f(R/unit)+(glass?' cm':' dm'),metrics:[['水量',f(volume(p))+suffix],['容量',f(volume(1))+suffix],['已装比例',pct(volume(p)/volume(1))]]}
}
