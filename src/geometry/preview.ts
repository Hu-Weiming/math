import { drawFlat, flatControls } from './flat'
import { drawSolid, solidControls } from './solid'
import { Ink } from './ink'

// Art-directed stills use the same construction as each experiment.
// The first three numbers are the visible model height and its center.
type Frame = [height:number,x:number,y:number,p?:number,q?:number,yaw?:number,pitch?:number]
const stills: Record<string, Frame> = {
  'triangle-area':[317,-24,12,.875,.5],
  'triangle-perimeter':[420,0,0,.78,.7],
  'triangle-angles':[354,0,0,1,.35],
  pi:[430,-6,0,0],
  pythagoras:[340,0,0,.36],
  'circle-area':[342,0,0,.43,.215],
  parallelogram:[365,0,0,.71],
  trapezoid:[342,-16,0,.89,.48],
  polygon:[350,0,0,.5],
  similar:[415,0,0,.45,.72],
  centroid:[345,0,0,.3],
  incircle:[345,0,0,.71],
  circumcircle:[326,0,-5,.53],
  'inscribed-angle':[352,0,0,.33,.42],
  reflection:[394,0,0,.62],
  thales:[348,0,0,.33],
  clock:[365,0,0,.18,.91],
  pizza:[315,0,0,.27,.76],
  paper:[336,-31,0,.47],
  track:[401,0,0,.98,.68],
  cone:[352,0,8,.62,.86,-.28,.45],
  'cone-area':[273,0,-9,.64,.66,.39,.88],
  'cylinder-net':[310,0,0,.61,.73],
  'cone-volume':[348,0,0,.62],
  'sphere-section':[328,0,0,.64,.79],
  'sphere-zone':[328,0,0,.39,.37],
  'sphere-volume':[413,0,2,.62],
  'sphere-cap':[328,0,0,.47,.79],
  'cube-net':[310,0,0,.55,.5,.52,.85],
  'cube-section':[356,0,0,.52],
  pyramid:[336,0,0,.6],
  torus:[267,0,0,.81,.67,.33,.5],
  euler:[348,0,0,.33],
  dual:[390,0,0,1],
  'box-diagonal':[292,0,0,.63,.81],
  glass:[351,0,0,.67],
  water:[351,0,0,.55]
}

class ThumbnailInk extends Ink {
  // Tiny type competes with the geometry at a card's thumbnail size.
  label() {}
}

export function drawGeometryPreview(canvas:HTMLCanvasElement,id:string):void {
  const frame=stills[id]
  const ctx=canvas.getContext('2d')
  if(!frame||!ctx)return
  const {width,height}=canvas
  const solid=Object.hasOwn(solidControls,id)
  const controls=solid?solidControls[id]:flatControls[id]
  const [size,x,y,p=controls[2]??.5,q=controls[3]??.5,yaw=.58,pitch=.38]=frame
  const scale=Math.min(height,width*.65)/size
  const ink=new ThumbnailInk(ctx,solid?1.48:2.08)
  ctx.save()
  ctx.setTransform(1,0,0,1,0,0)
  ctx.clearRect(0,0,width,height)
  ctx.translate(width/2,height/2)
  ctx.scale(scale,scale)
  ctx.translate(-x,-y)
  ctx.lineCap='round'
  ctx.lineJoin='round'
  if(solid)drawSolid(ink,id,p,q,yaw,pitch)
  else drawFlat(ink,id,p,q)
  ctx.restore()
}
