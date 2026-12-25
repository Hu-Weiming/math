import { useEffect, useRef } from 'react'
import type { Topic } from './types'

type C = CanvasRenderingContext2D
const tau=2*Math.PI
function oval(c:C,x:number,y:number,rx:number,ry:number,fill:string|CanvasGradient,stroke?:string) {
  c.beginPath(); c.ellipse(x,y,rx,ry,0,0,tau)
  c.fillStyle=fill; c.fill()
  if(stroke){c.strokeStyle=stroke;c.stroke()}
}
function grid(c:C,color:string){
  c.strokeStyle=color;c.lineWidth=.5
  for(let i=-15;i<=15;i++){
    c.beginPath(); c.moveTo(i*27-300,133);c.lineTo(i*27+300,-65)
    c.moveTo(i*27+300,133);c.lineTo(i*27-300,-65);c.stroke()
  }
}
function hanoi(c:C){
  grid(c,'#ac80ff30')
  function disc(x:number,y:number,r:number,h:number,base:boolean){
    const g=c.createLinearGradient(x-r,y,x+r,y)
    const tones=base?['#37226e','#7452c3','#513487','#251d42','#755ba6']:['#7743ed','#d1aeff','#9f6cef','#522d9b','#9162ee']
    tones.forEach((s,i)=>g.addColorStop([0,.15,.42,.85,1][i],s))
    c.fillStyle=g
    c.beginPath()
    c.ellipse(x,y,r,r*.248,0,Math.PI,0,true)
    c.lineTo(x+r,y-h)
    c.ellipse(x,y-h,r,r*.248,0,0,Math.PI)
    c.fill()
    const a=c.createLinearGradient(x,y-h-r*.25,x,y-h+r*.25)
    a.addColorStop(0,base?'#34265b':'#7246db')
    a.addColorStop(1,base?'#614193':'#cd9cfe')
    oval(c,x,y-h,r,r*.248,a,'#d0a8ff')
  }
  c.translate(0,6)
  c.lineWidth=.85
  for(const [x,y,n] of [[-93,39,2],[0,57,5],[93,39,1]]){
    oval(c,x,y+6,65,18,'#06051b80')
    disc(x,y,51,6,true)
    disc(x,y-6,3.6,111,false)
    for(let i=0;i<n;i++){
      disc(x,y-7-i*14,44-5.9*i,12,false)
      oval(c,x,y-19-i*14,4,1.3,'#48306f')
      disc(x,y-19-i*14,3.1,98-i*14,false)
    }
  }
}
function spiral(c:C,id:string){
  const grad=c.createLinearGradient(-100,-70,100,70)
  grad.addColorStop(0,'#ffc578');grad.addColorStop(.5,'#fff1a9');grad.addColorStop(1,'#ff763b')
  c.globalCompositeOperation='lighter'
  c.strokeStyle=grad
  c.scale(1.07,1.07)
  for(let s=0;s<2;s++){
    c.lineWidth=s?.5:2.8
    c.globalAlpha=s?.86:.08
    c.beginPath()
    for(let i=0;i<=25000;i++){
      const t=tau*i/25000
      if(id==='lissajous')c.lineTo(108*Math.sin(5*t),65*Math.cos(7*t))
      else c.lineTo(47*Math.cos(17*t)+33*Math.cos(45*t),47*Math.sin(17*t)+33*Math.sin(45*t))
    }
    c.stroke()
  }
}
function fractal(c:C){
  const w=c.canvas.width,h=c.canvas.height
  const img=c.createImageData(w,h)
  for(let py=0;py<h;py++)for(let px=0;px<w;px++){
    const x=(px-w*.5)*.0058/w,y=(py-h*.5)*.0058/w
    const a=-.743643887 + x*.96-y*.28, b=.131825904 +x*.28+y*.96
    let zx=0,zy=0,n=0
    for(;n<145 && zx*zx+zy*zy<64;n++){
      const v=zx*zx-zy*zy+a;zy=2*zx*zy+b;zx=v
    }
    const v=n-Math.log2(Math.log(Math.hypot(zx,zy)))
    const s=n<145?Math.abs(Math.sin(v*.54))**5:0
    const l=Math.min(1,s*.88+(n%9)*.014)
    const k=(py*w+px)*4
    img.data[k]=5+109*l*l
    img.data[k+1]=19+227*l
    img.data[k+2]=26+177*l
    img.data[k+3]=255
  }
  c.putImageData(img,0,0)
}
function sphere(c:C){
  c.rotate(-.34)
  const r=81
  const g=c.createRadialGradient(-16,-32,2,0,0,r)
  g.addColorStop(0,'#276de49c');g.addColorStop(.78,'#103b8d80');g.addColorStop(1,'#5cbaffb0')
  oval(c,0,0,r,r,g,'#b6ddff')
  c.lineWidth=.68;c.strokeStyle='#90c9ffbf'
  for(let i=0;i<28;i++){
    c.beginPath()
    for(let j=0;j<=64;j++){
      const t=Math.PI*j/64,a=i*tau/28
      c.lineTo(r*Math.cos(a)*Math.sin(t),r*Math.sin(a)*Math.sin(t)*.32+r*Math.cos(t)*.947)
    }c.stroke()
  }
  for(let i=-11;i<12;i++){
    const t=i*Math.PI/24
    oval(c,0,r*.947*Math.sin(t),r*Math.cos(t),r*.32*Math.cos(t),'transparent','#92dfffdb')
  }
  c.beginPath();c.moveTo(-125,-14);c.lineTo(63,-14);c.lineTo(125,36);c.lineTo(-63,36);c.closePath()
  c.strokeStyle='#87ceff';c.fillStyle='#62beff50';c.fill();c.stroke()
  c.shadowColor='#68faff';c.shadowBlur=12;c.lineWidth=1.8
  oval(c,0,11,80,25.6,'#6bc9ff47','#94ffff')
}
function pawns(c:C){
  grid(c,'#ff75852e')
  c.translate(0,4)
  for(const side of [1,-1]){
    const x=side*44,y=side*7
    const g=c.createLinearGradient(x-30,0,x+30,0)
    const palette=side>0?['#913a43','#ffaf94','#e66261','#681c35','#d35367']:['#67739a','#e1eaff','#aebbd7','#404978','#92a1be']
    palette.forEach((v,i)=>g.addColorStop(i*.25,v))
    oval(c,x,y+52,49,13,'#07071795')
    oval(c,x,y+42,39,11,g,palette[2]);oval(c,x,y+36,36,11,g,palette[1])
    c.fillStyle=g;c.beginPath();c.moveTo(x-34,y+32)
    c.bezierCurveTo(x-9,y+10,x-11,y-1,x-13,y-21)
    c.lineTo(x+13,y-21);c.bezierCurveTo(x+11,y-1,x+9,y+10,x+34,y+32)
    c.ellipse(x,y+32,34,10,0,0,Math.PI);c.fill()
    oval(c,x,y-19,23,6,g,palette[2]);oval(c,x,y-23,21,6,g)
    const ball=c.createRadialGradient(x-9,y-54,0,x,y-45,24)
    ball.addColorStop(0,'#fff');ball.addColorStop(.33,palette[1]);ball.addColorStop(.86,palette[3]);ball.addColorStop(1,palette[2])
    oval(c,x,y-45,23,23,ball,palette[2])
  }
}
function triangle(c:C){
  c.lineWidth=1.3;c.lineJoin='round'
  for(const j of [0,1]){
    c.beginPath()
    c.moveTo(-65,-58);c.lineTo(69,58)
    if(j===0)c.lineTo(-118,58);else c.lineTo(122,-58)
    c.closePath();c.strokeStyle=j?'#96bfff':'#78ffdb';c.fillStyle=j?'#4087ff57':'#43e7be60'
    c.fill();c.stroke()
  }
  c.setLineDash([4,5]);c.beginPath();c.moveTo(-65,-58);c.lineTo(-65,58);c.stroke()
  for(const [x,y] of [[-65,-58],[69,58],[-118,58],[122,-58]]) oval(c,x,y,3.5,3.5,'#e0fbff')
}
function carpet(c:C){
  c.rotate(-.11);c.fillStyle='#8ff4dc'
  function fill(x:number,y:number,w:number,n:number){
    if(!n){c.fillRect(x,y,w,w);return}
    for(let i=0;i<9;i++)if(i!==4)fill(x+(i%3)*w/3,y+Math.floor(i/3)*w/3,w/3,n-1)
  }
  fill(-74,-74,148,3)
}
function doors(c:C){
  grid(c,'#ffcb5525')
  for(let i=-1;i<=1;i++){
    c.save();c.translate(i*86,0)
    c.shadowBlur=18;c.shadowColor='#ffa93685'
    c.fillStyle='#ffcd6b';c.fillRect(-31,-54,62,113)
    const g=c.createLinearGradient(-30,-53,30,58)
    g.addColorStop(0,'#f5bd63');g.addColorStop(1,'#632d18')
    c.shadowBlur=0;c.fillStyle=g;c.fillRect(-30,-53,60,111)
    c.strokeStyle='#ffdf9c';c.strokeRect(-24,-47,48,98)
    oval(c,18,10,3,3,'#fff1bb')
    c.fillStyle='#fff3c8';c.textAlign='center';c.font='bold 30px Georgia';c.fillText(String(i+2),0,-6)
    c.restore()
  }
}

const pictures:Record<string,(ctx:C,id:string)=>void>={
  hanoi, 'prisoners-dilemma':pawns, spirograph:spiral, 'sphere-section':sphere, mandelbrot:fractal,
  'sierpinski-carpet':carpet, 'triangle-area':triangle, 'monty-hall':doors, lissajous:spiral
}
function paint(canvas:HTMLCanvasElement,id:string){
  const c=canvas.getContext('2d')!
  canvas.width=800;canvas.height=480
  c.setTransform(2.38,0,0,2.38,400,240)
  pictures[id]?.(c,id)
}
export function Cover({topic}:{topic:Topic}) {
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const canvas=ref.current!
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){observer.disconnect();paint(canvas,topic.id)}
    },{rootMargin:'250px'})
    observer.observe(canvas)
    return ()=>observer.disconnect()
  },[topic])
  return <div className={'cover cover-'+topic.id}><canvas ref={ref} aria-hidden="true"/></div>
}
