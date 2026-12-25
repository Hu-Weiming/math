import {
  TAU,PI,DEG,cos,sin,sqrt,atan2,hypot,abs,polar,lerp,sample,trim,scene,
  mint,orange,purple,sky,line,fog,white,type Point,type Scene
} from './pen'

const center: Point = [400,222]
function gcd(a:number,b:number):number {return b ? gcd(b,a%b) : a}
const heart = (t:number):Point => [
  16*sin(t)**3, -13*cos(t)+5*cos(2*t)+2*cos(3*t)+cos(4*t)
]

// Resample a closed contour by distance before computing both signed frequencies.
function spectrum() {
  const points = sample(s=>heart(s*TAU),2048)
  const dist=[0]
  for(let i=1;i<points.length;i++) {
    dist.push(dist[i-1]+hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]))
  }
  let j=1
  const count=128
  const samples = Array.from({length:count}, (_,i)=>{
    const d = dist[dist.length-1]*i/count
    while(j<dist.length-1 && dist[j]<d) j++
    return lerp(points[j-1],points[j],(d-dist[j-1])/(dist[j]-dist[j-1]))
  })
  return samples.map((_,i)=>{
    const k=i>count/2 ? i-count : i
    let re=0, im=0
    samples.forEach(([x,y],idx)=>{
      const a=-k*TAU*idx/count
      re+=x*cos(a)-y*sin(a)
      im+=x*sin(a)+y*cos(a)
    })
    return {k,r:hypot(re,im)*10/count,phase:atan2(im,re)}
  }).sort((a,b)=>b.r-a.r)
}
const frequencies = spectrum()

export const curves:Record<string,Scene> = {
  sine:scene([['振幅 A',0.3,1.5,1,0.1]], (p,t,[amplitude])=>{
    const a=t*TAU, r=94*amplitude, o:Point=[176,222]
    const f=(s:number):Point=>[344+394*s,222-r*sin(TAU*s)]
    const q=polar(...o,r,-a)
    p.axes(...o)
    p.edge([344,48],[344,396])
    p.circle(o,r,p.glow,2)
    p.edge(o,q,mint,2)
    p.edge([q[0],222],q,orange,2)
    p.dash(q,f(t),orange)
    p.dot(q,mint)
    p.dot(o,white,3,false)
    for(let i=0;i<=4;i++) {
      const x=344+394*i/4
      p.edge([x,217],[x,227],fog)
      p.label(['0','π/2','π','3π/2','2π'][i],[x,245])
    }
    p.trace(f,t)
    return [['转角',trim(360*t,1)+'°'],['sin θ',trim(sin(a),3)],['相对高度',trim(amplitude*sin(a),3)]]
  },{drag:true,hint:'拖动圆周上的点，或在波形上定位转角'}),
  parabola:scene([['焦距 f',24,92,50]],(p,t,[f])=>{
    const base=298, focus:Point=[400,base-f]
    const x=(t-.5)*4*sqrt(f*260)
    const q:Point=[400+x,base-x*x/(4*f)], foot:Point=[400+x,base+f]
    p.axes(400,base)
    p.edge([42,base+f],[758,base+f],purple,2)
    p.label('准线',[80,base+f+23],purple)
    p.path(sample(v=>[400+v,base-v*v/(4*f)],300,-2*sqrt(f*280),2*sqrt(f*280)),p.glow,3)
    p.edge(focus,q,orange,2); p.edge(foot,q,mint,2)
    p.dot(foot,mint); p.dot(focus,orange); p.dot(q,white)
    p.label('F',[420,focus[1]-14],orange)
    return [['到焦点',trim(foot[1]-q[1])],['到准线',trim(foot[1]-q[1])]]
  }),
  ellipse:scene([['半焦距 c',0,243,201]],(p,t,[c])=>{
    const a=250, b=sqrt(a*a-c*c), scale=Math.min(1,193/b)
    const A=a*scale, B=b*scale, C=c*scale
    const focus1:Point=[400-C,222], focus2:Point=[400+C,222]
    const f=(s:number):Point=>[400+A*cos(s*TAU),222-B*sin(s*TAU)]
    const q=f(t)
    p.axes(); p.edge(q,focus1,orange,2); p.edge(q,focus2,mint,2)
    p.dot(focus1,orange); p.dot(focus2,mint)
    p.label('F₁',[400-C-16,246],orange); p.label('F₂',[400+C+16,246],mint)
    p.trace(f,t)
    return [['左段',trim(a+c*cos(t*TAU))],['右段',trim(a-c*cos(t*TAU))],['绳长',2*a]]
  }),
  hyperbola:scene([['距离差',20,350,236,2]],(p,t,[delta])=>{
    const a=delta/2,c=192,b=sqrt(c*c-a*a)
    const f=(sign:number,s:number):Point=>[400+sign*a*Math.cosh(s),222-b*Math.sinh(s)]
    const max=Math.min(Math.asinh(189/b),Math.acosh(345/a))
    const q=f(1,max*sin(TAU*t))
    p.axes()
    for(const sign of [-1,1]){
      p.path(sample(s=>f(sign,s),200,-max,max),p.glow,2.8)
      const focus:Point=[400+sign*c,222], ink=sign>0?mint:orange
      p.edge(focus,q,ink,2);p.dot(focus,ink)
    }
    p.dot(q,white)
    return [['到左侧',trim(hypot(q[0]-208,q[1]-222))],['到右侧',trim(hypot(q[0]-592,q[1]-222))],['差值',delta]]
  }),
  cycloid:scene([['标记半径',0,100,100,1,'%']],(p,t,[ratio])=>{
    const r=52,d=r*ratio/100,w=TAU*r*2
    const o:Point=[400+(t-.5)*w,222]
    const f=(s:number):Point=>[400+(s-.5)*w-d*sin(s*TAU*2),222+d*cos(s*TAU*2)]
    p.edge([22,274],[778,274],fog)
    for(let x=30;x<=778;x+=16)p.edge([x,274],[x-8,284])
    p.circle(o,r,sky,2,sky+'12')
    for(let i=0;i<8;i++)p.edge(o,polar(...o,r,t*TAU*2+i*PI/4))
    p.edge(o,f(t),orange,2)
    p.dot(o,white,3)
    p.trace(f,t,700)
    return [['车轮圈数',trim(t*2)],['水平位移',trim(t*w/r)+' R']]
  }),
  spirograph:scene([['大轮齿数',36,96,64],['小轮齿数',8,35,21],['笔孔位置',0,100,82,1,'%']],(p,t,[R,r,hole])=>{
    const n=r/gcd(R,r), radius=193, unit=radius/R
    const k=(R-r)/r,d=r*unit*hole/100
    const wheel=(s:number)=>polar(...center,(R-r)*unit,s*TAU*n)
    const f=(s:number)=>polar(...wheel(s),d,-s*TAU*n*k)
    p.circle(center,radius,line)
    for(let i=0;i<R;i++)p.edge(polar(...center,radius,i*TAU/R),polar(...center,radius+4,i*TAU/R))
    const o=wheel(t)
    p.trace(f,t,Math.max(880,70*R/gcd(R,r)))
    p.circle(o,r*unit,sky+'cc',1.55,sky+'0a'); p.edge(o,f(t),orange,1.85)
    p.dot(o,white,3,false);p.dot(f(t),orange)
    return [['复位公转',n+' 圈'],['当前圈数',trim(t*n)],['自转次数',(R-r)/gcd(R,r)+' 次']]
  },{duration:16,start:.68}),
  archimedes:scene([['圈数',2,16,7]],(p,t,[n])=>{
    const f=(s:number)=>polar(...center,190*s,-TAU*s*n)
    p.axes()
    p.edge(center,f(t),orange,1.6)
    for(let i=1;i<=n;i++)p.dot([400+190*i/n,222],sky,2.8,false)
    p.trace(f,t,1100)
    return [['当前半径',trim(190*t)],['每圈间距',trim(190/n)]]
  }),
  'log-spiral':scene([['每圈倍率',1.3,4,2.3,0.1,'×']],(p,t,[q])=>{
    const n=Math.log(95)/Math.log(q)
    const f=(s:number)=>polar(...center,2*q**(n*s),TAU*n*(1-s))
    for(let i=0;i<n;i++)p.circle(center,190/q**i,line,1)
    p.edge(center,f(t),orange,1.5)
    p.trace(f,t,1600)
    return [['当前半径',trim(2*q**(n*t))],['增长系数 b',trim(Math.log(q)/TAU,3)]]
  }),
  rose:scene([['参数 k',1,19,7]],(p,t,[k])=>{
    const n=k%2?k:k*2
    const f=(s:number)=>polar(...center,188*cos(n*PI*s),s*PI*n/k)
    for(const r of [47,94,141,188])p.circle(center,r,line,1)
    p.axes()
    p.edge(center,f(t),orange)
    p.trace(f,t,1600)
    return [['花瓣数',n],['参数角',trim(180*t*n/k)+'°']]
  }),
  lissajous:scene([['横向频率',1,13,5],['纵向频率',1,13,4],['相位差',0,360,67,1,'°']],(p,t,[a,b,phase])=>{
    const f=(s:number):Point=>[400+173*sin(a*TAU*s+phase*DEG),222-173*sin(b*TAU*s)]
    const q=f(t)
    p.axes()
    p.dash([q[0],29],[q[0],416],line)
    p.dash([204,q[1]],[596,q[1]],line)
    p.edge([227,28],[573,28])
    p.edge([205,49],[205,395])
    p.dot([q[0],28],mint,4)
    p.dot([205,q[1]],purple,4)
    p.trace(f,t,1700)
    return [['频率比',a/gcd(a,b)+' ∶ '+b/gcd(a,b)],['横坐标',trim((q[0]-400)/173)],['纵坐标',trim((222-q[1])/173)]]
  },{start:.68,duration:12}),
  bezier:scene([], (p,t,_,hand)=>{
    const points=hand.points
    const level=(a:Point[],s:number)=>a.slice(1).map((b,i)=>lerp(a[i],b,s))
    const one=level(points,t),two=level(one,t)
    p.path(points,fog,1.25)
    p.path(one,sky,2); p.path(two,purple,2)
    one.forEach(q=>p.dot(q,sky,4,false));two.forEach(q=>p.dot(q,purple,4,false))
    p.trace(s=>level(level(level(points,s),s),s)[0],t)
    points.forEach((q,i)=>{
      p.circle(q,13,mint+'70',1.5,mint+'12')
      p.dot(q,mint,6)
      p.label('P'+i,[q[0]+18,q[1]-20],white)
    })
    return [['插值参数 t',trim(t,3)],['控制点',4]]
  },{drag:true,hint:'拖动任意青色控制点，改变曲线形状'}),
  fourier:scene([['向量数量',1,48,9]],(p,t,[n])=>{
    const list=frequencies.slice(0,n)
    const f=(s:number, guide=false):Point=>{
      let x=400,y=198
      for(const {k,r,phase} of list) {
        const [vx,vy]=polar(x,y,r,phase+TAU*s*k)
        if(guide) {
          if(k!==0)p.circle([x,y],r,line,1.15)
          p.edge([x,y],[vx,vy],k>0?sky:purple,1.6)
          p.dot([vx,vy],white,2,false)
        }
        x=vx;y=vy
      }
      return [x,y]
    }
    p.c.setLineDash([3,6])
    p.path(sample(s=>{const [x,y]=heart(TAU*s);return [400+x*10,198+y*10]}),fog,1.2)
    p.c.setLineDash([])
    f(t,true)
    p.trace(s=>f(s),t,470,p.warm)
    return [['轮廓采样','128 点'],['保留向量',n],['绘制进度',Math.floor(t*100)+'%']]
  },{duration:10,start:.55}),
  derivative:scene([['起点 x',-1.3,1.3,0,0.05],['函数',0,1,0,1,['x²','|x|']]],(p,t,[x,kind])=>{
    const f=(a:number)=>kind?abs(a):a*a
    const h=1.08*cos(TAU*t)
    const slope = abs(h)<1e-8 ? kind?Math.sign(x):2*x : (f(x+h)-f(x))/h
    const pt=(a:number,b:number):Point=>[400+130*a,352-49*b]
    const q=pt(x,f(x)),q2=pt(x+h,f(x+h))
    p.axes(400,352)
    p.path(sample(v=>pt(v,f(v)),300,-2.64,2.64),p.glow,3)
    const edge=(a:number)=>pt(a,f(x)+slope*(a-x))
    const undefinedSlope=kind&&x===0&&abs(h)<1e-8
    if(!undefinedSlope)p.edge(edge(-3),edge(3),orange,1.8)
    p.dash(q,[q2[0],q[1]])
    p.dash(q2,[q2[0],q[1]])
    p.dot(q,mint);p.dot(q2,orange)
    return [['间隔 h',trim(h,3)],['斜率',undefinedSlope?'无定义':trim(slope,3)],['导数',kind&&x===0?'不存在':trim(kind?Math.sign(x):2*x)]]
  }),
  integral:scene([['分段上限',2,100,36],['采样位置',0,2,2,1,['左端点','中点','右端点']]],(p,t,[max,position])=>{
    const n=1+Math.round((max-1)*t),w=530/n
    let area=0
    p.axes(135,385)
    for(let i=0;i<n;i++){
      const y=((i+position/2)/n)**2, left=135+i*w, h=310*y
      p.c.fillStyle=sky+'32';p.c.fillRect(left,385-h,w,h)
      p.c.strokeStyle=sky+'b0';p.c.lineWidth=1;p.c.strokeRect(left,385-h,w,h)
      area+=y/n
    }
    p.path(sample(s=>[135+530*s,385-310*s*s]),mint,3)
    p.label('0',[119,403]);p.label('1',[665,406]);p.label('1',[117,75]);p.label('v = t²',[660,43],mint)
    return [['矩形数',n],['面积和',trim(area,5)],['绝对误差',trim(abs(area-1/3),5)]]
  },{start:.23}),
  pursuit:scene([['追逐者',3,10,5]],(p,t,[n])=>{
    const group:Point[]=[]
    for(let i=0;i<n;i++){
      const f=(s:number)=>polar(...center,188*(1-s),i*TAU/n-PI/2-Math.log(Math.max(.0001,1-s))/Math.tan(PI/n))
      p.path(sample(f,480),line,1.4)
      p.path(sample(f,330,0,t),i%2?p.warm:p.glow,2.6)
      group.push(f(t))
    }
    p.path([...group,group[0]],fog,1.4)
    group.forEach((q,i)=>p.dot(q,i%2?orange:mint))
    return [['剩余半径',trim((1-t)*100)+'%'],['向内速度',trim(sin(PI/n),3)+' v']]
  },{duration:8}),
  pendulum:scene([['青色摆长',0.3,2,1.45,0.05,' m'],['初始摆角',2,14,12,1,'°']],(p,t,[len,a])=>{
    const period=(l:number)=>TAU*sqrt(l/9.81)
    for(const [x,l,ink] of [[250,len,mint],[550,1,orange]] as const){
      const o:Point=[x,60],r=l*157
      p.edge([x-57,60],[x+57,60],fog,3);p.dash(o,[x,389],line)
      p.path(sample(s=>polar(x,60,r,PI/2+a*DEG*s),60,-1,1),line,2)
      const q=polar(x,60,r,PI/2-a*DEG*cos(TAU*t*12/period(l)))
      p.edge(o,q,ink,2);p.dot(o,white,4,false);p.dot(q,ink,13)
      p.label(trim(l)+' m',[x,411],ink)
    }
    return [['青色周期',trim(period(len))+' 秒'],['橙色周期',trim(period(1))+' 秒']]
  },{duration:12}),
  projectile:scene([['发射角',10,80,52,1,'°'],['初速度',8,24,20,1,' m/s']],(p,t,[deg,v])=>{
    const a=deg*DEG,g=9.81,time=2*v*sin(a)/g,range=v*v*sin(2*a)/g
    const f=(s:number):Point=>[70+range*s*11,379-11*g*time*time*s*(1-s)/2]
    p.axes(70,379)
    for(let i=0;i<6;i++)p.label(10*i+' m',[70+110*i,404])
    p.edge([70,379],[70+3*v*cos(a),379-3*v*sin(a)],orange,2)
    p.trace(f,t,200)
    p.dot(f(t),orange,8)
    return [['飞行时间',trim(time)+' s'],['射程',trim(range)+' m'],['最高点',trim(g*time*time/8)+' m']]
  },{duration:5}),
  catenary:scene([['水平张力参数 a',116,480,146]],(p,t,[a])=>{
    const h=a*(Math.cosh(240/a)-1)
    const x=240*(2*t-1)
    const f=(s:number):Point=>[400+s,55+h-a*(Math.cosh(s/a)-1)]
    const g=(s:number):Point=>[400+s,55+h*(1-(s/240)**2)]
    p.path(sample(g,340,-240,240),orange,1.6)
    p.path(sample(f,340,-240,240),p.glow,3)
    for(const v of [-240,240])p.dot(f(v),white)
    p.edge(f(x),g(x),white,2);p.dot(f(x),mint);p.dot(g(x),orange)
    return [['下垂量',trim(h)],['与抛物线高度差',trim(abs(f(x)[1]-g(x)[1]),3)]]
  }),
  cardioid:scene([['光线数量',24,540,240,4]],(p,t,[n])=>{
    const at=(s:number)=>polar(...center,190,s*TAU)
    p.circle(center,190,sky+'aa',2)
    for(let i=0;i<n;i++)p.edge(at(i/n),at(2*i/n),i/n<=t?mint+'63':sky+'32',.95)
    p.edge(at(0),at(t),orange,2)
    p.edge(at(t),at(2*t),orange,2)
    p.dot(at(0),white);p.dot(at(t),orange)
    return [['入射点极角',trim(360*t,1)+'°'],['下一落点',trim((720*t)%360,1)+'°']]
  }),
  'standing-wave':scene([['振动阶数',1,8,3],['振幅',25,153,102]],(p,t,[n,A])=>{
    p.edge([70,222],[730,222])
    const wave=(c:number)=>sample(s=>[70+660*s,222+A*c*sin(n*PI*s)])
    for(const c of [-1,1])p.path(wave(c),line,1.4)
    p.path(wave(cos(TAU*n*t*2)),p.glow,3)
    for(let i=0;i<=n;i++)p.dot([70+660*i/n,222],orange,4)
    return [['波节',n+1],['波腹',n],['频率',n+' 倍基频']]
  },{duration:12,start:.31}),
  doppler:scene([['速度与声速比',0,0.9,0.52,0.01],['发射周期',0.4,1.5,0.8,0.1,' s']],(p,t,[ratio,T])=>{
    const v=70*ratio,time=t*10
    const point=(s:number):Point=>[400+v*(s-5),222]
    for(let s=Math.floor(time/T)*T; s>time-13;s-=T){
      const r=(time-s)*70
      p.circle(point(s),r,p.glow,1.7)
    }
    p.edge([0,222],[800,222])
    p.dot(point(time),orange,9)
    p.label('声源',[point(time)[0],187],white)
    return [['前方频率',trim(1/T/(1-ratio))+' Hz'],['后方频率',trim(1/T/(1+ratio))+' Hz']]
  }),
  epicycloid:scene([['大圆与小圆半径比',1,12,4]],(p,t,[k])=>{
    const r=188/(k+2)
    const o=(s:number)=>polar(...center,r*(k+1),s*TAU)
    const f=(s:number)=>polar(...o(s),-r,(k+1)*s*TAU)
    p.circle(center,k*r,sky+'b0',2)
    p.circle(o(t),r,mint,1.8,mint+'16')
    p.edge(o(t),f(t),orange,2)
    p.dot(o(t),white,4)
    p.trace(f,t,800)
    return [['公转',trim(t)+' 圈'],['自转',trim(t*(k+1))+' 圈'],['尖点数',k]]
  })
}
