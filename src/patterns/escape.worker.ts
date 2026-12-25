import { sampleRegion, type Region } from './escape'

self.onmessage=({data}:MessageEvent<Region>)=>{
  const frame=sampleRegion(data)
  self.postMessage({frame,row:data.row},{transfer:[frame.data.buffer]})
}
