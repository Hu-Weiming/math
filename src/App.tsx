import { createContext, lazy, Suspense, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, Check, ChevronLeft, ChevronRight, CodeXml, Copy, Maximize, Menu, Minimize, Pause, Play, Search, Shuffle, Sparkles, X } from 'lucide-react'
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useNavigationType, useParams, useSearchParams } from 'react-router-dom'
import { wantsMotion } from './trefoil'
import { Cover } from './Cover'
import { Thumbnail } from './Thumbnail'
import { mindIcons } from './mind/Icons'
import { byId, categories, categoryKeys, catalogTopics, featured, levels, matches, topics, url } from './catalog'
import type { Category, Topic } from './types'

const MotionArt=lazy(()=>import('./Knot').then(m=>({default:m.MotionArt})))
const KnotLab=lazy(()=>import('./Knot').then(m=>({default:m.KnotLab})))
const Geometry=lazy(()=>import('./geometry/Geometry'))
const Patterns=lazy(()=>import('./patterns/Patterns'))
const Mind=lazy(()=>import('./mind/Mind'))
const Probability=lazy(()=>import('./probability/Probability'))
const Saved=createContext<{saved:string[];toggle:(id:string)=>void}>({saved:[],toggle:()=>{}})
const savedKey='math-bookmarks-v1'
function loadSaved():string[]{
  try{
    const ids=JSON.parse(localStorage.getItem(savedKey)||'[]')
    return Array.isArray(ids)?ids.filter(id=>!!byId(id)):[]
  }catch{return []}
}
function Logo(){
  return <Link to="/" className="brand" aria-label="Math 首页"><img src="/math.svg" width="39" height="39" alt=""/>Math</Link>
}
function Save({t}:{t:Topic}){
  const {saved,toggle}=useContext(Saved)
  const yes=saved.includes(t.id)
  const label=(yes?'取消收藏':'收藏')+t.title
  return <button aria-label={label} aria-pressed={yes} title={label} className={'save icon-btn'+(yes?' saved':'')} onClick={()=>toggle(t.id)}><Bookmark fill={yes?'currentColor':'none'}/></button>
}
function Random({list=topics,label='随机探索'}:{list?:Topic[];label?:string}){
  const navigate=useNavigate()
  return <button className="secondary random" onClick={()=>navigate(url(list[Math.floor(Math.random()*list.length)]))}><Shuffle/>{label}</button>
}
function Header(){
  const [menu,openMenu]=useState(false)
  const ref=useRef<HTMLDialogElement>(null)
  const {pathname}=useLocation()
  useEffect(()=>{
    openMenu(false)
    ref.current?.close()
    const listener=(e:KeyboardEvent)=>{
      if(e.key==='Escape')openMenu(false)
      if((e.key==='/' || ((e.ctrlKey||e.metaKey)&&e.key==='k'))&&!/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement)?.tagName)){
        e.preventDefault();ref.current?.showModal()
      }
    }
    document.addEventListener('keydown',listener)
    return ()=>document.removeEventListener('keydown',listener)
  },[pathname])
  return <header className="header">
    <div className="shell bar">
      <Logo/>
      <nav className={menu?'open':''} id="main-nav" aria-label="主导航" onClick={()=>openMenu(false)}>
        <NavLink to="/">首页</NavLink>
        <NavLink to="/math">数学馆</NavLink>
        <NavLink to="/mind">博弈与智力</NavLink>
        <NavLink to="/favorites">我的收藏</NavLink>
      </nav>
      <button className="search-trigger" aria-label="搜索作品" onClick={()=>{openMenu(false);ref.current?.showModal()}}><Search/><span>搜索作品</span><kbd>/</kbd></button>
      <button className="icon-btn menu" aria-expanded={menu} aria-controls="main-nav" aria-label={menu?'关闭导航':'展开导航'} onClick={()=>openMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
    </div>
    {menu&&<div className="scrim" onClick={()=>openMenu(false)}/>}
    <SearchDialog dialog={ref}/>
  </header>
}
function SearchDialog({dialog}:{dialog:React.RefObject<HTMLDialogElement|null>}){
  const [q,query]=useState('')
  const [selected,select]=useState(0)
  const navigate=useNavigate()
  const results=q.trim()?topics.filter(t=>matches(t,q)):featured
  const close=()=>dialog.current?.close()
  function choose(t:Topic){close();navigate(url(t))}
  useEffect(()=>{dialog.current?.querySelector('[data-selected=true]')?.scrollIntoView({block:'nearest'})},[selected])
  return <dialog ref={dialog} className="search-dialog" aria-label="搜索作品" onClose={()=>{query('');select(0)}} onClick={e=>{if(e.target===dialog.current)close()}}>
    <div>
      <div className="search-line"><Search/><input autoFocus aria-label="搜索名称或关键词" placeholder="输入名称或关键词…" value={q} onChange={e=>{query(e.target.value);select(0)}} onKeyDown={e=>{
        if(e.nativeEvent.isComposing || !results.length)return
        if(e.key==='Enter')choose(results[selected])
        if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();select((selected+results.length+(e.key==='ArrowDown'?1:-1))%results.length)}
      }}/><button className="icon-btn" aria-label="关闭搜索" onClick={close}><X/></button></div>
      <div className="search-results">
        <small>{q?'找到 '+results.length+' 件作品':'推荐探索'}</small>
        {!results.length&&<p>没找到相关作品，试试「三角形」或「博弈」。</p>}
        {results.map((t,i)=>{
          const cat=categories[t.category]
          return <button key={t.id} data-selected={i===selected} onClick={()=>choose(t)}><cat.icon color={cat.color}/>{t.title}<small>{cat.name}</small></button>
        })}
      </div>
    </div>
  </dialog>
}
const slides=['trefoil','spirograph','lissajous']
function Hero(){
  const [slide,show]=useState(0)
  const [playing,play]=useState(wantsMotion)
  const t=byId(slides[slide])
  return <section className={'hero hero-'+slide}>
    <div className="shell hero-inner">
      <div className="hero-copy">
        <div className="eyebrow"><i/>MATHEMATICS IN MOTION</div>
        <h1>用代码展示数学，<br/>展示<em>图形之美</em>。</h1>
        <p>从几何与分形到概率与博弈，在交互中探索数学的奥秘。</p>
        <div className="actions">
          <Link className="primary" to="/math">开始探索 <ArrowRight/></Link>
          <Random/>
        </div>
      </div>
      <div className="hero-art">
        <div className="field" aria-hidden="true"/>
        <div className="stage">
          <Suspense fallback={null}><MotionArt playing={playing} kind={slides[slide]}/></Suspense>
        </div>
        <div className="transport">
          <button aria-label={playing?'暂停动画':'播放动画'} onClick={()=>play(!playing)} className="icon-btn">{playing?<Pause fill="currentColor"/>:<Play fill="currentColor"/>}</button>
          <span className="sep"/>
          <button aria-label="上一幅" className="icon-btn" onClick={()=>show((slide+slides.length-1)%slides.length)}><ChevronLeft/></button>
          <Link to={url(t)} aria-live="polite">{t.title}<ArrowUpRight/></Link>
          <button aria-label="下一幅" className="icon-btn" onClick={()=>show((slide+1)%slides.length)}><ChevronRight/></button>
        </div>
      </div>
    </div>
  </section>
}
function Feature({t}:{t:Topic}){
  const cat=categories[t.category]
  return <article className="feature">
    <Link to={url(t)}>
      <Cover topic={t}/>
      <div className="feature-body">
        <div className="meta"><span style={{color:cat.color}}><i/>{cat.name}</span><b/> {levels[t.level]}</div>
        <h3>{t.title}<ArrowUpRight/></h3>
        <p>{t.summary}</p>
      </div>
    </Link>
    <Save t={t}/>
  </article>
}
function Home(){
  return <>
    <Hero/>
    <section className="shell featured">
      <div className="section-title">
        <h2><Sparkles/>精选作品</h2>
        <Link to="/math">查看全部 <ArrowRight/></Link>
      </div>
      <div className="feature-grid">{featured.map(t=><Feature key={t.id} t={t}/>)}</div>
    </section>
    <section className="shell category-section">
      <div className="section-title"><h2>按主题探索</h2><span>{categoryKeys.length} 个类目 · {topics.length} 件作品</span></div>
      <div className="category-list">{categoryKeys.map(key=>{
        const cat=categories[key]
        return <Link key={key} to={'/math/'+key}><cat.icon color={cat.color}/>{cat.name}<small>{topics.filter(t=>t.category===key).length} 件</small><ChevronRight/></Link>
      })}</div>
    </section>
  </>
}
function Row({t}:{t:Topic}){
  const c=categories[t.category]
  const Icon=mindIcons[t.id]||c.icon
  const visual=['geometry','solid','fractals','curves'].includes(t.category)
  return <article className="row">
    <Link to={url(t)}>
      {visual?<Thumbnail t={t}/>:<span className="topic-icon" style={{'--topic':c.color} as CSSProperties}><Icon/></span>}
      <div><h3>{t.title}</h3><p>{t.summary}</p><small>{c.name}<b/>{levels[t.level]}</small></div>
    </Link>
    <Save t={t}/>
  </article>
}
function Catalog({section='math'}:{section?:'math'|'mind'|'favorites'}){
  const {category}=useParams()
  const [params,update]=useSearchParams()
  const {saved}=useContext(Saved)
  const isMind=section==='mind', isSaved=section==='favorites'
  const allKeys=isMind?categoryKeys.slice(0,2):categoryKeys
  const active=(category||params.get('category')) as Category|undefined
  if(active&&!allKeys.includes(active))return <Missing/>
  const cat=active?categories[active]:null
  const source=isSaved?saved.map(byId):catalogTopics.filter(t=>allKeys.includes(t.category))
  const group=source.filter(t=>!active||active===t.category)
  const q=params.get('q')||'', level=Number(params.get('level'))||0
  const list=group.filter(t=>(!level||t.level===level)&&matches(t,q))
  const title=isMind?'博弈与智力':isSaved?'我的收藏':cat?.name||'数学馆'
  const intro=isMind?'下一步，你会怎么选？挑战策略、尝试反例，或解开一道经典谜题。':isSaved?'保存在这台设备上的作品，按最近收藏的时间排列。':cat?.intro||'选一个感兴趣的问题，从动手试一试开始。'
  const path=(key?:Category)=>section==='math'?'/math'+(key?'/'+key:''):'/'+section+(key?'?category='+key:'')
  function filter(k:string,v:string) {
    const next=new URLSearchParams(params)
    if(v)next.set(k,v);else next.delete(k)
    update(next,{replace:true})
  }
  return <section className="shell catalog">
    <div className="section-title">
      <div><div className="eyebrow"><i/>{isSaved?'BOOKMARKS':isMind?'STRATEGY & LOGIC':'MATH COLLECTION'}</div><h1>{title}</h1><p>{intro}</p></div>
      {list.length>0&&<Random list={list} label={isMind?'随机挑战':'随机探索'}/>}
    </div>
    {source.length===0?<Empty><Bookmark/><h2>还没有收藏作品</h2><p>点击作品上的书签，就可以在这里找到它。</p><Link className="primary" to="/math">浏览数学馆 <ArrowRight/></Link></Empty>:<>
      <div className="filters">
        <Link className={!active?'chosen':''} to={path()}>全部 <small>{source.length}</small></Link>
        {allKeys.map(key=>{
          const n=source.filter(t=>t.category===key).length
          return n>0||key===active?<Link className={active===key?'chosen':''} key={key} to={path(key)}>{categories[key].name} <small>{n}</small></Link>:null
        })}
      </div>
      <div className="tools"><span>{list.length} 件作品</span>
        <label><Search/><input value={q} onChange={e=>filter('q',e.target.value)} placeholder="筛选当前作品" aria-label="筛选当前作品"/></label>
        <select value={level} aria-label="按难度筛选" onChange={e=>filter('level',e.target.value)}>{levels.map((l,i)=><option key={l} value={i}>{l}</option>)}</select>
      </div>
      {list.length?<div className="rows">{list.map(t=><Row t={t} key={t.id}/>)}</div>:<Empty><p>当前条件下没有匹配的作品。</p><Link className="secondary" to={path()}>清除筛选</Link></Empty>}
    </>}
  </section>
}

function Lab({topic}:{topic:Topic}){
  if(topic.id==='trefoil')return <KnotLab/>
  switch(topic.category){
    case 'games':case 'puzzles':return <Mind topic={topic}/>
    case 'solid':case 'geometry':return <Geometry topic={topic}/>
    case 'fractals':case 'curves':return <Patterns topic={topic}/>
    case 'probability':return <Probability topic={topic}/>
  }
}
function Detail({t}:{t:Topic}){
  const cat=categories[t.category], related=topics.filter(it=>it.category===t.category)
  const i=related.indexOf(t), next=related[(i+1)%related.length], prev=related[(i-1+related.length)%related.length]
  const [full,expand]=useState(false)
  const [copied,copy]=useState(false)
  const [fallback,showLink]=useState(false)
  useEffect(()=>{
    if(!full)return
    document.body.style.overflow='hidden'
    const key=(e:KeyboardEvent)=>{if(e.key==='Escape')expand(false)}
    document.addEventListener('keydown',key)
    return ()=>{document.body.style.overflow='';document.removeEventListener('keydown',key)}
  },[full])
  async function share(){
    try{await navigator.clipboard.writeText(location.href);copy(true);setTimeout(()=>copy(false),1600)}catch{showLink(true)}
  }
  return <article className="shell detail">
    <div className="crumb"><Link to="/math">数学馆</Link><ChevronRight/><Link to={'/math/'+t.category}>{cat.name}</Link><ChevronRight/>{t.title}</div>
    <div className="detail-heading">
      <div><h1>{t.title}<small style={{color:cat.color}}>{levels[t.level]}</small></h1><p>{t.summary}</p></div>
      <div className="actions"><Save t={t}/><button className="icon-btn" title="复制链接" aria-label="复制作品链接" onClick={share}>{copied?<Check color="#51e2bc"/>:<Copy/>}</button></div>
    </div>
    {fallback&&<input className="share" aria-label="分享链接" readOnly value={location.href} onFocus={e=>e.target.select()}/>}
    <div className={full?'lab-wrap full':'lab-wrap'}>
      <div className="lab-title"><span><i/>{full?t.title:'互动演示'}</span>
        <button onClick={()=>expand(!full)}>{full?<Minimize/>:<Maximize/>}{full?'退出全屏':'全屏'}</button>
      </div>
      <div className="lab"><Suspense fallback={<p className="loading">正在绘制…</p>}><Lab topic={t}/></Suspense></div>
    </div>
    <section className="explanation">
      <h2>原理与推演</h2>
      {t.steps.map((s,j)=><div className="step" key={j}><span>0{j+1}</span><h3>{['问题','推演','结论'][j]}</h3><p>{s}</p></div>)}
      {t.formula&&<div className="formula">{t.formula}</div>}
      {t.code&&<details><summary><CodeXml/> 核心代码 <ArrowDown/></summary><pre><code>{t.code}</code></pre></details>}
    </section>
    <div className="neighbors"><Link to={url(prev)}><ArrowLeft/>{prev.title}</Link><Link to={url(next)}>{next.title}<ArrowRight/></Link></div>
  </article>
}
function TopicPage(){
  const {category,id}=useParams()
  const t=topics.find(x=>x.category===category&&x.id===id)
  return t?<Detail key={t.id} t={t}/>:<Missing/>
}
function Empty({children}:{children:ReactNode}){return <div className="empty">{children}</div>}
function Missing(){return <Empty><h1>找不到这个作品</h1><Link className="primary" to="/math">回到数学馆 <ArrowRight/></Link></Empty>}

export default function App(){
  const [saved,setSaved]=useState(loadSaved)
  const {pathname,key}=useLocation()
  const navigation=useNavigationType()
  const scroll=useRef(new Map<string,number>())
  function toggle(id:string){
    const next=saved.includes(id)?saved.filter(s=>s!==id):[id,...saved]
    setSaved(next)
    try{localStorage.setItem(savedKey,JSON.stringify(next))}catch{/* In private storage mode bookmarks last until reload. */}
  }
  useLayoutEffect(()=>{
    const before=history.scrollRestoration
    history.scrollRestoration='manual'
    return ()=>{history.scrollRestoration=before}
  },[])
  useLayoutEffect(()=>{
    // Going back to a long catalog should restore both filters and position.
    const positions=scroll.current
    if(navigation!=='REPLACE')window.scrollTo(0,navigation==='POP'?positions.get(key)||0:0)
    // Capture scroll before the shorter destination replaces the long list.
    const remember=()=>positions.set(key,window.scrollY)
    remember()
    window.addEventListener('scroll',remember,{passive:true})
    return ()=>{
      window.removeEventListener('scroll',remember)
      if(positions.size>120)positions.delete(positions.keys().next().value!)
    }
  },[key,navigation])
  useEffect(()=>{
    const [,section,cat,id]=pathname.split('/')
    const name=id?byId(id)?.title:cat?categories[cat as Category]?.name:section==='math'?'数学馆':section==='mind'?'博弈与智力':section==='favorites'?'我的收藏':'数学可视化'
    document.title=(name||'找不到作品')+' · Math'
  },[pathname])
  return <Saved.Provider value={{saved,toggle}}>
    <Header/>
    <main>
      <Routes>
        <Route path="/" element={<Home/>}/>
        <Route path="/math" element={<Catalog/>}/>
        <Route path="/math/:category" element={<Catalog/>}/>
        <Route path="/math/:category/:id" element={<TopicPage/>}/>
        <Route path="/mind" element={<Catalog section="mind"/>}/>
        <Route path="/favorites" element={<Catalog section="favorites"/>}/>
        <Route path="*" element={<Missing/>}/>
      </Routes>
    </main>
    <footer className="shell"><Logo/><span>用代码展示数学，展示图形之美。</span></footer>
  </Saved.Provider>
}
