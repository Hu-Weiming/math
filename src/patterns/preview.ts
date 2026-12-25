import { curves } from './curves'
import { fractals } from './fractals'
import { focalPoints } from './escape'
import { Pen } from './pen'

// Use a representative frame rather than the animation's first, nearly empty step.
const frame: Record<string,number> = {
  sine:.88, parabola:.81, ellipse:.86, hyperbola:.36, cycloid:.95, spirograph:1,
  archimedes:1, 'log-spiral':1, rose:1, lissajous:1, bezier:.59, fourier:.97,
  derivative:.47, integral:.31, pursuit:.91, pendulum:.04, projectile:.91,
  catenary:.72, cardioid:.92, 'standing-wave':.08, doppler:.45, epicycloid:.98,
  cantor:7, 'sierpinski-triangle':4, 'sierpinski-carpet':3, koch:3, dragon:8,
  hilbert:3,'pythagoras-tree':7,fern:7,apollonian:3,mandelbrot:.02,julia:0,
  newton:.04,menger:2,aggregation:24,terrain:8,branching:9,vicsek:3
}

export function drawPatternPreview(canvas:HTMLCanvasElement,id:string):void {
  const scene=curves[id]??fractals[id]
  const ctx=canvas.getContext('2d')
  if(!scene||!ctx)return
  ctx.save()
  ctx.setTransform(1,0,0,1,0,0)
  ctx.fillStyle='#edf5ef'
  ctx.fillRect(0,0,canvas.width,canvas.height)
  const pen=new Pen(ctx,true,true,true)
  const scale=Math.min(canvas.width/800,canvas.height/444)
  ctx.setTransform(scale,0,0,scale,canvas.width/2-400*scale,canvas.height/2-222*scale)
  const values=scene.controls.map(c=>c[3])
  if(id==='spirograph') values[0]=48
  if(id==='lissajous') values[2]=33
  if(id==='projectile') values[1]=24
  if(id==='catenary') values[0]=120
  if(id==='derivative') values[0]=.45
  if(id==='hilbert') values[0]=100
  scene.paint(pen,frame[id],values,{
    points:[[100,341],[202,44],[553,390],[700,81]],
    center:focalPoints[id]??[0,0],dragging:false
  })
  ctx.restore()
}
