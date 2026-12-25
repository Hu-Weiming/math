import { preview } from 'vite'
import { chromium } from 'playwright-core'
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import assert from 'node:assert/strict'

// Build first. Use the installed browser, with isolated test state under the project.
const cache = path.resolve('.cache/test')
await mkdir(cache,{recursive:true})
process.env.TEMP = process.env.TMP = process.env.TMPDIR = cache
const server = await preview({ preview:{host:'127.0.0.1',port:4188,open:false} })
const root=server.resolvedUrls.local[0].replace(/\/$/,'')
let browser
const errors=[]
try {
  browser = await chromium.launch(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:process.platform==='win32'?'msedge':'chrome'})
  const context=await browser.newContext({baseURL:root,viewport:{width:1280,height:860},reducedMotion:'reduce'})
  context.on('page',page=>{
    page.on('pageerror',err=>errors.push(page.url()+' '+err.message))
    page.on('console',msg=>{if(msg.type()==='error')errors.push(page.url()+' '+msg.text())})
    page.setDefaultTimeout(6000)
  })
  const page=await context.newPage()
  await page.goto('/')
  const button=(name)=>page.getByRole('button',{name,exact:true})
  await button('播放动画').click()
  await button('暂停动画').click()
  await button('下一幅').click()
  await button('上一幅').click()
  await button('收藏汉诺塔').click()
  await page.goto('/favorites')
  await button('取消收藏汉诺塔').click()
  await page.getByText('还没有收藏作品').waitFor()
  await page.keyboard.press('/')
  const search=page.getByLabel('搜索名称或关键词')
  await search.fill('没有这样的三叶结')
  await page.getByText('没找到相关作品',{exact:false}).waitFor()
  await search.fill('三门')
  await search.press('Enter')
  await button('1 号门 选择').click()
  await button('换门').click()
  await button('模拟 1 万局').click()
  await page.getByText(/10,001 局/).waitFor()
  await button('全屏').click()
  await page.keyboard.press('Escape')
  await button('全屏').waitFor()
  await page.reload()
  await button('1 号门 选择').waitFor()
  await page.goto('/math/solid/cone')
  await button('转满一周').click()
  await page.getByText('360°',{exact:false}).first().waitFor()
  await page.goto('/math/games/prisoners-dilemma')
  await button('合作').click()
  await button('重玩').click()
  await page.goto('/math/curves/missing-topic')
  await page.getByText('回到数学馆').click()
  await page.getByRole('heading',{name:'数学馆',exact:true}).waitFor()
  const links=await page.locator('.row a').evaluateAll(nodes=>nodes.map(a=>a.getAttribute('href')))
  const counts={}
  for(const link of links){const category=link.split('/')[2];counts[category]=(counts[category]||0)+1}
  console.log('Topics:',links.length,counts)
  assert.equal(new Set(links).size,links.length)
  assert.equal(new Set(links.map(href=>href.split('/')[3])).size,links.length)
  assert.equal(Object.keys(counts).length,7)
  assert(Object.values(counts).every(n=>n>=15))
  assert(counts.games>=20&&counts.puzzles>=20)
  const midList=page.locator('.row a').nth(29)
  await midList.evaluate(link=>link.scrollIntoView({block:'center'}))
  await page.waitForFunction(()=>scrollY>1000)
  const oldY=await page.evaluate(()=>scrollY)
  await midList.click()
  await page.locator('.lab').waitFor()
  await page.goBack()
  await page.waitForFunction(y=>Math.abs(scrollY-y)<4,oldY)
  await page.getByLabel('筛选当前作品').fill('汉诺塔')
  assert.equal(await page.locator('.row').count(),1)
  await page.locator('.row a').first().click()
  await page.goBack()
  assert.equal(await page.locator('.row').count(),1)
  await page.setViewportSize({width:320,height:740})
  await button('展开导航').click()
  await page.getByRole('link',{name:'博弈与智力'}).click()
  await button('随机挑战').click()
  await page.locator('.mind-lab').waitFor()
  async function bounds(p){
    const state=await p.evaluate(()=>({
      width:document.documentElement.scrollWidth, viewport:innerWidth,
      text:document.querySelector('main')?.innerText,
      overflowing:[...document.querySelectorAll('.lab > *, .lab-wrap, .row, .filters, .tools')].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.className)
    }))
    if(state.width>state.viewport+1||state.overflowing.length) errors.push(p.url()+' overflow '+state.width+'/'+state.viewport+' '+state.overflowing.join(','))
    if(!state.text||/NaN|undefined|\[object Object\]/.test(state.text))errors.push(p.url()+' bad text')
  }
  for(const link of ['/','/math','/mind','/favorites']){
    await page.goto(link)
    await page.locator('main h1, main h2').first().waitFor()
    await bounds(page)
  }
  const queue=links.slice()
  await Promise.all(Array.from({length:3},async()=>{
    const p=await context.newPage()
    await p.setViewportSize({width:320,height:860})
    while(queue.length){
      const href=queue.shift()
      await p.goto(href)
      await p.locator('.lab > :not(.loading)').waitFor()
      if(href.includes('/probability/')&&!href.includes('monty-hall')){
        await p.getByRole('button',{name:'模拟 1 万次'}).click()
        await p.getByText(/10,100 次/).first().waitFor()
      }
      assert.equal(await p.locator('.step').count(),3,href)
      await bounds(p)
    }
    await p.close()
  }))
  assert.deepEqual(errors,[])
  console.log('Search, bookmarks, navigation, full screen, experiments and all narrow-screen topic pages passed.')
} finally {
  if(errors.length)console.log(errors)
  await browser?.close()
  await server.close()
}
