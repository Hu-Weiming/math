import {Ink, type Point, type Evidence, type Control, mint,gold,violet,blue,pale,white,pi,tau,cos,sin,sqrt,hypot,abs,min,max,deg,lerp,pct,f,clamp,point,add,angle,dist,polar,list} from './ink'

export const flatControls: Record<string,Control> = {
  'triangle-area':['转动纸片','移动顶点',.85,.4],
  'triangle-perimeter':['沿边行走','移动顶点',.69,.72],
  'triangle-angles':['拼合角度','移动顶点',.66,.37],
  pi:['多边形边数',undefined,.08],
  pythagoras:['直角边 a',undefined,.375],
  'circle-area':['展开圆片','扇形数量',.83,.32],
  parallelogram:['平移切块','偏移距离',.66,.48],
  trapezoid:['转动纸片','上底长度',.75,.5],
  polygon:['边数',undefined,.4],
  similar:['太阳高度角','标杆高度',.51,.5],
  centroid:['顶点位置',undefined,.24],
  incircle:['顶点位置',undefined,.62],
  circumcircle:['顶点高度',undefined,.71],
  'inscribed-angle':['观察位置','圆心角',.61,.46],
  reflection:['取水点','营地高度',.38,.5],
  thales:['圆周位置',undefined,.27],
  clock:['整点之后','起始小时',.25,3/11],
  pizza:['切片角度','披萨半径',.285,.5],
  paper:['长宽比',undefined,.46],
  track:['跑线距离','增加道数',.57,.5],
}
const origin:Point=[0,0]
export const mirrorRoute=(q:number)=>{
  const A:Point=[-218,-123],B:Point=[213,-58-78*q],mirror:Point=[213,-B[1]]
  const optimal=point(A,mirror,-A[1]/(mirror[1]-A[1]))
  return {A,B,mirror,optimal,parameter:(optimal[0]+254)/508}
}
const rotate=(P:Point,about:Point,a:number)=>polar(about,dist(P,about),angle(about,P)+a)
const markSides=(ink:Ink,A:Point,B:Point,C:Point)=>{
  ink.dot(A);ink.dot(B);ink.dot(C,gold)
  ink.label(add(A,[-14,16]),'A')
  ink.label(add(B,[14,16]),'B')
  ink.label(add(C,[0,-21]),'C',gold)
}
const regular=(o:Point,r:number,n:number,a:number) => list(n,i=>polar(o,r,a+i*tau/n))

export function drawFlat(ink:Ink,id:string,p:number,q:number): Evidence {
  const {ctx} = ink
  if(id==='triangle-area'||id==='trapezoid') {
    const tri = id==='triangle-area', base=220, top=tri?0:60+130*q
    const A:Point=[-210,68],B:Point=[10,68],C:Point=[tri?-180+148*q:-197+top,-72]
    const D:Point=tri? C : [-197,-72]
    const O=point(B,C,.5)
    const shape=tri?[A,B,C]:[A,B,C,D]
    const spin=(u:number)=>shape.map(v=>rotate(v,O,-pi*u))
    const mirror=spin(p), end=spin(1)
    // Keep the whole sheet in view, including the corner that swings below the base.
    const vertices=[...shape,...mirror]
    const x0=min(...vertices.map(v=>v[0]))-42,x1=max(...vertices.map(v=>v[0]))+32
    const y0=min(...vertices.map(v=>v[1]))-34,y1=max(...vertices.map(v=>v[1]))+34
    const zoom=min(1.42,494/(x1-x0),326/(y1-y0))
    ctx.save()
    ctx.scale(zoom,zoom)
    ctx.translate(-(x0+x1)/2,-(y0+y1)/2)
    ink.guide([x0,D[1]],[x1,D[1]])
    ink.guide([x0,A[1]],[x1,A[1]])
    ink.path(shape,mint,2.1,'#8dcdb4')
    if(p>0){
      ctx.save()
      ctx.globalAlpha=clamp(p*9)
      ink.path(mirror,gold,2.1,'#f4a055d9')
      ctx.restore()
    }
    ink.guide(D,[D[0],A[1]],white)
    ink.right([D[0],A[1]],-pi/2)
    ink.arc(O,32,angle(O,C),-pi*p,gold)
    ink.dot(O,gold)
    ink.dot(D,mint)
    if(p>0)ink.dot(mirror[0],gold)
    ink.label([D[0]-27,-2],'高 7',white,14)
    if(p<.08||p>.8)ink.label([-100,91],'底 11',mint)
    if(!tri)ink.label([(D[0]+C[0])/2,-95],'底 '+f(top/20),mint)
    if(p>.98){
      if(tri)ink.label([C[0]+base/2,-95],'底 11',gold)
      else ink.label([(B[0]+end[3][0])/2,91],'底 '+f(top/20),gold)
    }
    ctx.restore()
    const area=(11+top/20)*7/2
    return {value:deg(pi*p),value2:tri?pct(q):String(f(top/20)),metrics:[['垂直高',7],['单块面积',f(area,3)],['两块总面积',f(area*2)]]}
  }
  if(id==='triangle-perimeter') {
    const A:Point=[-140,54],B:Point=[140,54],C:Point=[-126+252*q,-125]
    const lengths=[dist(A,C),dist(C,B),dist(B,A)], path=[A,C,B,A]
    const total = lengths.reduce((a,b)=>a+b,0)
    const colors=[mint,gold,blue]
    // The ruler keeps a fixed scale when the apex moves. The endpoint
    // slides as the perimeter changes, even though the area stays fixed.
    const scale=.74
    let walked=0
    ink.poly([A,B,C],pale,'0d',0)
    ink.line([-285,112],[295,112],pale+'55',.9)
    for(let i=0;i<=28;i++){
      const x=-285+i*28*scale
      ink.line([x,112],[x,i%5?107:101],pale+'8c',1)
    }
    let pos=A
    lengths.forEach((d,i)=>{
      const t=clamp((total*p-walked)/d)
      const start=path[i],end=path[i+1],now=point(start,end,t)
      const x=walked*scale-285
      ink.line(start,end,colors[i]+'66',2)
      ink.line([x,124],[x+d*scale,124],colors[i]+'44',5)
      if(t>0){
        ink.line(start,now,colors[i],3.6)
        ink.line([x,124],[x+d*scale*t,124],colors[i],5)
        pos=now
      }
      ink.label([x+d*scale/2,151],String(f(d/28)),colors[i])
      ink.label(add(point(start,end,.5),[[ -32,-8 ],[ 32,-8 ],[ 0,20 ]][i] as Point),['a','b','c'][i],colors[i],18)
      walked+=d
    })
    ink.dot(C,gold)
    ink.dot(pos,white,6)
    return {value:pct(p),value2:pct(q),metrics:[['两条斜边',f((total-280)/28)],['底边',10],['周长',f(total/28)]]}
  }
  if(id==='triangle-angles') {
    const A:Point=[-215,125],B:Point=[215,125],C:Point=[-154+q*308,-85]
    const a=-angle(A,C),b=pi+angle(B,C), c=pi-a-b
    ink.guide([-254,-85],[254,-85])
    ink.poly([A,B,C],mint,'14')
    const left=clamp(p*2),right=clamp(2*p-1)
    ink.mark(C,64,b,pi-a,mint)
    const u=rotate(A,point(A,C,.5),pi*left)
    const v=rotate(B,point(B,C,.5),-pi*right)
    ink.mark(u,64,pi*left-a,pi*left,blue)
    ink.mark(v,64,pi-pi*right,pi+b-pi*right,gold)
    ink.label([A[0]+32,150],deg(a),blue)
    ink.label([B[0]-32,150],deg(b),gold)
    ink.label(add(C,[0,-31]),deg(c),mint)
    return {value:pct(p),value2:pct(q),metrics:[['左底角',deg(a)],['右底角',deg(b)],['顶角',deg(c)]]}
  }
  if(id==='pi') {
    const step=p*9, level=Math.floor(step+1e-7),n=6*2**level
    const t=clamp((step-level-.27)/.73)
    const split=t*t*(3-2*t)
    let s=.5
    for(let i=0;i<level;i++)s/=sqrt(2+2*sqrt(1-s*s))
    const c=sqrt(1-s*s),O:Point=[-145,0],R=132
    // Bisect each central angle. The moving edge touches the circle throughout.
    const a=pi/n,b=a*split/2
    const inner:Point[]=[],outer:Point[]=[]
    for(let i=0;i<n;i++){
      const angle=2*a*i
      inner.push(polar(O,R,angle-a+b),polar(O,R,angle+a-b))
      outer.push(polar(O,R/cos(b),angle-a),polar(O,R/cos(a-b),angle))
    }
    ink.poly(outer,gold,'32',2.1)
    ink.circle(O,R,white,undefined,2.2)
    ink.path(inner,mint,2.1,'#a5d8c3')
    ink.guide([O[0]-R,0],[O[0]+R,0],white+'80')
    ink.dot(O,pale,3)
    ink.label([O[0],26],'直径 1')
    // The lens tracks the edge crossing the horizontal diameter. Its scale
    // increases during each hold, then the actual gap shrinks as the sides split.
    const lens:Point=[158,-14],size=101
    const half=a-b, chord=sin(half),normal=cos(half)
    const gap=1/normal-normal
    const fullGap=1/c-c
    const zoom=level===0?1:.25+.75*clamp((step-level)/.27)
    const span=R*chord, wide=86*zoom*gap/fullGap
    ink.guide([O[0]+R*normal,-span],[lens[0]-50,-96])
    ink.guide([O[0]+R*normal,span],[lens[0]-50,68])
    ink.circle(lens,size,pale+'70','#ffffff')
    ctx.save()
    ctx.clip()
    ctx.translate(158,-14)
    const L=-wide/2
    const scale=wide/gap
    const curve=list<Point>(101,i=>{
      const y=(i/50-1)*1.35
      return [L+scale*(sqrt(max(0,1-chord*chord*y*y))-normal),y*76]
    })
    ink.line([L,-112],[L,112],mint,2.4)
    ink.path(curve,white,2.2)
    ink.path([[L+wide-100*wide/76,-100],[L+wide,0],[L+wide-100*wide/76,100]],gold,2.4)
    ink.dot([L,76],mint,3)
    ink.dot([L,-76],mint,3)
    ink.dot([L+wide,0],gold,3)
    ctx.restore()
    // Nonuniform sides during the split still give valid lower and upper bounds.
    const sides=split>0?2*n:n
    const lower=split>0?n*(chord+sin(b)):n*s
    const upper=split>0?n*(chord/normal+Math.tan(b)):n*s/c
    const innerText=(Math.floor(lower*1e7)/1e7).toFixed(7)
    const outerText=(Math.ceil(upper*1e7)/1e7).toFixed(7)
    ink.label([158,116],'外圈 '+outerText,gold,17)
    ink.label([158,151],'里圈 '+innerText,mint,17)
    ink.label([-145,166],sides+' 边形',white)
    return {value:sides+' 边',metrics:[['内接周长',innerText],['外切周长',outerText],['上下界之差',(upper-lower).toPrecision(4)]]}
  }
  if(id==='pythagoras'){
    const a=1+5*p,b=7-a,c=hypot(a,b),size=268,unit=size/7
    const shape:Point[]=[[-134,-134],[134,-134],[134,134],[-134,134]]
    const inside=shape.map((v,i)=>point(v,shape[(i+1)%4],a/7))
    ink.poly(shape,mint,'10')
    for(let i=0;i<4;i++){
      ink.poly([shape[i],inside[i],inside[(i+3)%4]],i%2?blue:mint,'24',1.8)
      ink.right(shape[i],i*pi/2)
    }
    ink.poly(inside,gold,'25')
    ink.label([-134+a*unit/2,-156],String(f(a)),mint,18)
    ink.label([134-b*unit/2,-156],String(f(b)),blue,18)
    ink.label([0,0],'面积 '+f(c*c),gold,18)
    return {value:String(f(a)),metrics:[['a²',f(a*a)],['b²',f(b*b)],['c²',f(c*c)]]}
  }
  if(id==='circle-area'){
    const n=2*(3+Math.round(29*q)),w=tau/n,R=125, cell=2*R*sin(w/2),h=R*cos(w/2)
    // Each semicircle fans into one row. The arcs preserve their radii
    // throughout, and the two rows are staggered by half a chord.
    for(let i=0;i<n;i++){
      const top=i<n/2, sign=top?1:-1
      const slot=top?i:n-i-1
      const dx=(slot-(n/2-1)/2-sign*.25)*cell
      const center:Point=[dx*p,sign*(h*p/2-72*sin(pi*p))]
      const a=lerp((i+.5)*w-pi,top?-pi/2:pi/2,p)
      const slice=list(13,j=>polar(center,R,a-w/2+j*w/12))
      ink.poly([center,...slice],top?mint:blue,'4a',n>32?1:1.65)
    }
    if(p>.92){
      ink.guide([-n*cell/4,92],[n*cell/4,92])
      ink.label([0,117],'宽度趋近 πr',white)
      ink.label([245,0],'r',blue,20)
    }
    return {value:pct(p),value2:n+' 份',metrics:[['扇形角',deg(w)],['半周长', 'πr'],['面积','πr²']]}
  }
  if(id==='parallelogram'){
    const offset=40+144*q, x=-150-offset/2
    const A:Point=[x,90],B:Point=[x+300,90],C:Point=[x+300+offset,-90],D:Point=[x+offset,-90],F:Point=[D[0],90]
    ink.path([F,B,C,D],mint,2,'#9fd5be')
    ink.path([D,A,F],gold+'77',1,undefined,true)
    ink.guide(C,[C[0],90])
    ink.path([A,D,F].map((v):Point=>[v[0]+300*p,v[1]]),gold,2,'#f3aa62')
    ink.right(F,-pi/2)
    ink.label([0,-116],'底 10',mint)
    ink.label([D[0]-30,0],'高 6',white)
    return {value:pct(p), value2:String(f(offset/30)),metrics:[['底边',10],['垂直高',6],['面积',60]]}
  }
  if(id==='polygon'){
    const n=3+Math.round(12*p), vertices=regular(origin,147,n,-pi/2)
    for(let i=1;i<n-1;i++)ink.poly([vertices[0],vertices[i],vertices[i+1]],i%2?blue:mint,'20',1.4)
    ink.path([...vertices,vertices[0]],mint,2.3)
    vertices.forEach((v,i)=>ink.dot(v,i===0?gold:mint,i===0?5:3))
    return {value:n+' 条',metrics:[['三角形',n-2],['内角和',(n-2)*180+'°'],['每个内角',f((n-2)*180/n)+'°']]}
  }
  if(id==='similar'){
    const elevation=(28+34*p)*pi/180,rod=1+2*q
    const shadow=(height:number)=>height/Math.tan(elevation)
    ink.guide([-290,95],[290,95])
    const vertical=(x:number,h:number,color:string)=>{
      const A:Point=[x,95],B:Point=[x,95-h*15],C:Point=[x+shadow(h)*15,95]
      ink.poly([A,B,C],color,'12',1.4)
      ink.line(A,B,color,h>4?14:5)
      ink.line(A,C,color,4)
      ink.mark(C,min(23,shadow(h)*6),pi,pi+elevation,color)
      ink.label([x-35,95-h*7.5],f(h)+' m',color)
      ink.label([(C[0]+x)/2,122],f(shadow(h))+' m',white)
    }
    vertical(-222,11,mint);vertical(155,rod,gold)
    return {value:deg(elevation),value2:f(rod)+' m',metrics:[['楼影',f(shadow(11))+' m'],['杆影',f(shadow(rod))+' m'],['楼高','11 m']]}
  }

  if(['centroid','incircle','circumcircle'].includes(id)){
    const ext = id==='circumcircle'
    const A:Point=ext?[-119,22]:[-202,105],B:Point=ext?[119,22]:[202,105],C:Point=ext?[0,-62-114*p]:[-168+336*p,-115]
    const a=dist(B,C),b=dist(A,C),c=dist(A,B),s=(a+b+c)/2
    const vertices=[A,B,C]
    const feet=vertices.map((v,i)=>point(v,vertices[(i+1)%3],.5))
    ink.poly(vertices,mint,'14')
    if(id==='centroid') {
      const G=point(C,feet[0],2/3)
      feet.forEach((v,i)=>{
        ink.line(v,vertices[(i+2)%3],blue,1.4)
        ink.dot(v,blue,3)
      })
      ink.line(C,G,gold,3)
      ink.line(G,feet[0],mint,3)
      ink.dot(G,gold)
      ink.label(add(G,[22,-18]),'G',gold)
      ink.label(add(feet[0],[0,22]),'D',blue)
      markSides(ink,A,B,C)
      return {value:pct(p),metrics:[['CG',f(dist(C,G)/20)],['GD',f(dist(G,feet[0])/20)],['比值','2 : 1']]}
    }
    if(id==='incircle'){
      const G=point(point(A,B,b/(a+b)),C,c/(2*s)),r=A[1]-G[1]
      ink.circle(G,r,gold,gold+'14')
      vertices.forEach((v,i)=>{
        const e=vertices[(i+1)%3]
        const d=point(v,e,((G[0]-v[0])*(e[0]-v[0])+(G[1]-v[1])*(e[1]-v[1]))/dist(v,e)**2)
        ink.guide(v,G,blue)
        ink.line(G,d,gold)
        ink.dot(d,white,3)
      })
      ink.dot(G,gold)
      ink.label(add(G,[-18,0]),'I',gold)
      markSides(ink,A,B,C)
      return {value:pct(p),metrics:[['三角形面积',f(r*s/400)],['周长',f(s/10)],['内切圆半径',f(r/20)]]}
    }
    const G:Point=[0,(A[0]**2+A[1]**2-C[1]**2)/(2*(A[1]-C[1]))],r=dist(G,A)
    ink.circle(G,r,gold,gold+'0a')
    vertices.forEach((v,i)=>{
      const theta=angle(v,vertices[(i+1)%3])+pi/2
      ink.guide(polar(feet[i],-130,theta),polar(feet[i],130,theta),blue)
      ink.line(v,G,gold+'af',1.2)
      ink.dot(v,mint)
    })
    ink.dot(G,gold)
    ink.label(add(G,[19,15]),'O',gold)
    const topAngle=angle(C,A)-angle(C,B)
    return {value:String(f((A[1]-C[1])/20)),metrics:[['顶角',deg(topAngle)],['外心位置',abs(G[1]-A[1])<.1?'边上':G[1]>A[1]?'外部':'内部'],['外接圆半径',f(r/20)]]}
  }
  if(id==='inscribed-angle'){
    const theta=(40+110*q)*pi/180
    const A=polar(origin,146,pi/2+theta/2),B=polar(origin,146,pi/2-theta/2)
    const phi=pi/2+theta/2+.24+p*(tau-theta-.48),P=polar(origin,146,phi)
    ink.circle(origin,146,pale+'9c')
    ink.arc(origin,146,pi/2-theta/2,theta,gold,3.5)
    ink.poly([A,P,B],mint,'13')
    ink.line(A,origin,gold)
    ink.line(B,origin,gold)
    ink.mark(origin,33,pi/2-theta/2,pi/2+theta/2,gold)
    ink.mark(P,min(34,dist(P,A)*.65,dist(P,B)*.65),angle(P,B),angle(P,B)+theta/2,mint)
    ink.dot(origin,gold)
    ink.dot(P,mint)
    ink.dot(A,gold);ink.dot(B,gold)
    ink.label(polar(origin,170,phi),'P',mint)
    return {value:pct(p),value2:deg(theta),metrics:[['圆心角',deg(theta)],['圆周角',deg(theta/2)],['角度比','2 : 1']]}
  }
  if(id==='reflection'){
    const {A,B,mirror,optimal}=mirrorRoute(q),P:Point=[-254+p*508,0]
    ink.poly([[-360,0],[360,0],[360,230],[-360,230]],blue,'0f',0)
    ink.line([-360,0],[360,0],blue,2)
    ink.guide(B,mirror)
    ink.guide(A,mirror,mint)
    ink.line(A,P,gold,2.6);ink.line(P,B,gold,2.6)
    ink.guide(P,mirror,gold+'99')
    ink.dot(optimal,mint);ink.dot(A);ink.dot(B);ink.dot(P,gold,5)
    ink.dot(mirror,blue)
    ink.label(add(A,[0,-22]),'家 A')
    ink.label(add(B,[0,-22]),'营地 B')
    ink.label(add(mirror,[0,22]),'镜像 B′',blue)
    ink.label(add(optimal,[0,25]),'最短路径交点',mint)
    return {value:pct(p),value2:String(f(-B[1]/20)),metrics:[['实际路程',f((dist(A,P)+dist(B,P))/20)],['最短路程',f(dist(A,mirror)/20)],['额外距离',f((dist(A,P)+dist(B,P)-dist(A,mirror))/20)]]}
  }
  if(id==='thales'){
    const O:Point=[0,95],A:Point=[-220,95],B:Point=[220,95]
    const phi=pi+.25+(pi-.5)*p,P=polar(O,220,phi)
    ink.arc(O,220,pi,pi,blue,2.1)
    ink.poly([A,B,P],mint,'25')
    ink.right(P,angle(P,B),18)
    ink.line(O,P,gold)
    ink.dot(O,gold); ink.dot(A); ink.dot(B); ink.dot(P,mint)
    ink.label(add(O,[0,26]),'O',gold)
    ink.label(add(A,[0,26]),'A')
    ink.label(add(B,[0,26]),'B')
    ink.label(polar(O,245,phi),'P',mint)
    return {value:pct(p),metrics:[['∠A',deg(-angle(A,P))],['∠P','90°'],['∠B',deg(pi+angle(B,P))]]}
  }
  if(id==='clock'){
    const h=Math.round(11*q),m=f(60*p,1),hour=(h+m/60)*pi/6,minute=m*pi/30
    const delta=((minute-hour+3*pi)%tau)-pi
    ink.circle(origin,155,pale+'80',mint+'08')
    for(let i=0;i<60;i++){
      const a=i*pi/30-pi/2
      ink.line(polar(origin,i%5?143:137,a),polar(origin,149,a),i%5?pale+'77':white,i%5?1:2)
      if(i%5===0)ink.label(polar(origin,118,a),String(i/5||12))
    }
    ink.mark(origin,47,hour-pi/2,hour-pi/2+delta,violet)
    ink.line(origin,polar(origin,84,hour-pi/2),gold,7)
    ink.line(origin,polar(origin,116,minute-pi/2),mint,4)
    ink.dot(origin,white,5)
    return {value:m+' 分',value2:(h||12)+' 时',metrics:[['分针',deg(minute)],['时针',deg(hour)],['较小夹角',deg(abs(delta))]]}
  }
  if(id==='pizza'){
    const theta=(15+330*p)*pi/180,r=8+12*q,R=r*7
    const O:Point=[-18,0],S:Point=[17,0]
    ink.path([O,...list(121,i=>polar(O,R,theta/2+i*(tau-theta)/120))],gold,2,'#ffcc76')
    ink.arc(O,R,theta/2,tau-theta,gold+'ae',6)
    ink.path([S,...list(121,i=>polar(S,R,-theta/2+i*theta/120))],mint,2,'#93cead')
    ink.arc(S,R,-theta/2,theta,mint,6)
    ink.mark(S,33,-theta/2,theta/2,mint)
    ink.label([R*.7+21,0],deg(theta),white)
    return {value:deg(theta),value2:f(r)+' cm',metrics:[['扇形占比',pct(theta/tau)],['切片面积',f(r*r*theta/2)+' cm²'],['弧长',f(r*theta)+' cm']]}
  }
  if(id==='paper'){
    const ratio=1+1.0*p,w=142,h=w*ratio
    const A:Point=[-147,-h/2],B:Point=[-147,h/2],M=point(A,B,.5)
    const rect=(P:Point,W:number,H:number):Point[]=>[[P[0]-W/2,P[1]-H/2],[P[0]+W/2,P[1]-H/2],[P[0]+W/2,P[1]+H/2],[P[0]-W/2,P[1]+H/2]]
    ink.poly(rect(M,w,h),mint,'22')
    ink.guide([-240,0],[-50,0],white)
    ink.label([-147,-h/2-24],'1',mint)
    ink.label([-264,0],String(f(ratio,3)),mint)
    const small:Point=[132,0]
    ink.poly(rect(small,h/2,w),gold,'36')
    const outline=rect(small,w*w/h,w)
    ink.path([...outline,outline[0]],mint,2,undefined,true)
    ink.label([132,-100],'转过的小纸片',gold)
    ink.label([132,104],'虚线是缩小的大纸',mint,15)
    ink.line([-28,0],[7,0],pale)
    ink.path([[0,-6],[7,0],[0,6]],pale)
    return {value:f(ratio,3)+' : 1',metrics:[['原纸比例',f(ratio,3)],['小纸比例',f(2/ratio,3)],['理想比例','√2 ≈ 1.414']]}
  }
  const gap=.8+.8*p, lanes=1+Math.round(q*5),baseline=80
  const left:Point=[-128,0],right:Point=[128,0]
  for(let i=0;i<=lanes;i++){
    const r=baseline+i*gap*3.8,color=i===0?mint:i===lanes?gold:pale+'70'
    const pts=[...list(65,j=>polar(right,r,-pi/2+j*pi/64)),...list(65,j=>polar(left,r,pi/2+j*pi/64))]
    ink.path([...pts,pts[0]],color,i===0||i===lanes?2.5:1.1)
    const start:Point=[-125+tau*i*gap*3.8,-r]
    ink.line([start[0],start[1]-5],[start[0],start[1]+5],color,2.5)
    if(i===0||i===lanes)ink.dot(start,color,3.5)
  }
  ink.label([0,-12],'外道起点前移',pale)
  ink.label([0,19],f(lanes*tau*gap)+' m',gold,23)
  return {value:f(gap)+' m',value2:lanes+' 道',metrics:[['相邻间隔',f(gap)+' m'],['总间距',f(gap*lanes)+' m'],['一圈长度差',f(lanes*tau*gap)+' m']]}
}
