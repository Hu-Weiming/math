import { createContext, lazy, Suspense, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Bookmark, ChevronDown, ChevronRight, Maximize, Menu, Minimize, Search, Shuffle, X } from 'lucide-react'
import { Link, Route, Routes, useLocation, useNavigate, useNavigationType, useParams, useSearchParams } from 'react-router-dom'
import { byId, categories, categoryKeys, catalogTopics, displayName, featured, levels, search, topics, url } from './catalog'
import type { Category, Topic } from './types'
import Cake from './Cake'
import { Cover } from './Cover'

const KnotLab=lazy(()=>import('./Knot').then(m=>({default:m.KnotLab})))
const Geometry=lazy(()=>import('./geometry/Geometry'))
const Patterns=lazy(()=>import('./patterns/Patterns'))
const Mind=lazy(()=>import('./mind/Mind'))
const Probability=lazy(()=>import('./probability/Probability'))
const Saved=createContext<{saved:string[];toggle:(id:string)=>void}>({saved:[],toggle:()=>{}})
const savedKey='math-bookmarks-v1'
const nav=[['/','首页'],['/math','全部作品'],['/mind','博弈与智力'],['/favorites','我的收藏']]

function loadSaved():string[]{
  try {
    const ids=JSON.parse(localStorage.getItem(savedKey)||'[]')
    return Array.isArray(ids)?ids.filter(id=>!!byId(id)):[]
  }catch{return []}
}

function Save({t}:{t:Topic}){
  const {saved,toggle}=useContext(Saved)
  const yes=saved.includes(t.id)
  const label=(yes?'取消收藏':'收藏')+displayName(t)
  return <button aria-label={label} aria-pressed={yes} title={label} className={'save icon-btn'+(yes?' saved':'')} onClick={()=>toggle(t.id)}>
    <Bookmark fill={yes?'currentColor':'none'}/><span>{yes?'已收藏':'收藏'}</span>
  </button>
}

interface Origin { from:string; label:string; order:string[] }
function Header(){
  const [menu,openMenu]=useState(false)
  const [params]=useSearchParams()
  const {pathname,state}=useLocation()
  const navigate=useNavigate()
  const source=(state as Origin|null)?.from?.split('?')[0]||pathname
  const current=source.startsWith('/math')?'/math':source
  const inCatalog=pathname==='/favorites'||pathname==='/mind'||/^\/math(\/[^/]+)?$/.test(pathname)
  function openSearch(){
    openMenu(false)
    const input=inCatalog?document.getElementById('query'):null
    if(input)input.focus()
    else navigate('/math?search=1')
  }
  useEffect(()=>{
    openMenu(false)
    const key=(e:KeyboardEvent)=>{
      if(document.querySelector('.full'))return
      if(e.key==='Escape')openMenu(false)
      if((e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key==='k'))&&!/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement)?.tagName)){
        e.preventDefault();openSearch()
      }
    }
    document.addEventListener('keydown',key)
    return ()=>document.removeEventListener('keydown',key)
  },[pathname,params])
  return <header className="header">
    <div className="shell bar">
      <Link to="/" className="brand" aria-label="Math 首页"><img src="/math.svg" width="39" height="39" alt=""/>Math</Link>
      {inCatalog&&<span className="mobile-section">{nav.find(([href])=>href===current)?.[1]}</span>}
      <nav className={menu?'open':''} id="main-nav" aria-label="主导航" onClick={()=>openMenu(false)}>
        {nav.map(([href,item])=><Link key={href} to={href} aria-current={current===href?'page':undefined}>{item}</Link>)}
      </nav>
      {!inCatalog&&<button className="search-trigger" aria-label="搜索作品" onClick={openSearch}><Search/><span>搜索作品</span></button>}
      <button className="icon-btn menu" aria-expanded={menu} aria-controls="main-nav" aria-label={menu?'关闭导航':'展开导航'} onClick={()=>openMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
    </div>
    {menu&&<div className="scrim" onClick={()=>openMenu(false)}/>}
  </header>
}

function Tile({t,origin}:{t:Topic;origin:Origin}){
  return <article className="tile">
    <Link to={url(t)} state={origin}>
      <Cover topic={t}/>
      <h3>{displayName(t)}<ChevronRight/></h3>
    </Link>
  </article>
}

function Home(){
  const origin={from:'/',label:'首页',order:featured.map(t=>t.id)}
  return <div className="shell home">
    <Cake home/>
    <section>
      <h2>精选作品</h2>
      <div className="gallery">{featured.map(t=><Tile key={t.id} t={t} origin={origin}/>)}</div>
    </section>
  </div>
}

const pageSize=12
function Catalog({section='math'}:{section?:'math'|'mind'|'favorites'}){
  const {category}=useParams()
  const [params,update]=useSearchParams()
  const location=useLocation()
  const navigate=useNavigate()
  const {saved}=useContext(Saved)
  const isMind=section==='mind', isSaved=section==='favorites'
  const allKeys=isMind?categoryKeys.slice(0,2):categoryKeys
  const active=(category||params.get('category')) as Category|undefined
  const source=isSaved?saved.map(byId):catalogTopics.filter(t=>allKeys.includes(t.category))
  const q=params.get('q')||''
  const level=levels[Number(params.get('level'))]?Number(params.get('level')):0
  const scope=source.filter(t=>(!active||t.category===active)&&(!level||t.level===level))
  const list=search(scope,q)
  const shown=Math.max(pageSize,Number(params.get('limit'))||pageSize)
  const title=isMind?'博弈与智力':isSaved?'我的收藏':active?categories[active]:'全部作品'
  const origin={from:location.pathname+location.search,label:q?'搜索结果':title,order:list.map(t=>t.id)}
  const [cursor,select]=useState<number>(-1)
  const input=useRef<HTMLInputElement>(null)
  const focusSearch=params.has('search')
  const direction=useNavigationType()
  useEffect(()=>{if(focusSearch&&direction==='PUSH')input.current?.focus()},[focusSearch])
  if(active&&!allKeys.includes(active))return <Missing/>
  function filter(k:string,v:string){
    const next=new URLSearchParams(params)
    select(-1)
    if(k!=='limit')next.delete('limit')
    if(k==='category'&&!isMind&&!isSaved){
      next.delete('category')
      navigate({pathname:'/math'+(v?'/'+v:''),search:next.toString()});return
    }
    if(v)next.set(k,v);else next.delete(k)
    update(next,{replace:k!=='category'})
  }
  function open(t:Topic){navigate(url(t),{state:origin})}
  return <section className="shell catalog">
    <h1 className="sr">{title}</h1>
    {source.length===0?<Empty><h2>还没有收藏作品</h2><Link className="primary" to="/math">浏览全部作品 <ArrowRight/></Link></Empty>:<>
      <div className="tools">
        <div className="query">
          <Search/><input id="query" ref={input} value={q} onChange={e=>filter('q',e.target.value)}
            placeholder="搜索作品" aria-label="搜索作品" onKeyDown={e=>{
              if(e.nativeEvent.isComposing)return
              if(e.key==='Escape'){if(q)filter('q','');else e.currentTarget.blur()}
              const n=Math.min(shown,list.length)
              if(!n)return
              if(e.key==='Enter'&&(q.trim()||cursor>=0))open(list[cursor]||list[0])
              if(e.key==='ArrowDown'||e.key==='ArrowUp'){
                e.preventDefault()
                const ix=e.key==='ArrowDown'?(cursor+1)%n:cursor<1?n-1:cursor-1
                select(ix)
                document.querySelectorAll('.catalog .tile')[ix]?.scrollIntoView({block:'nearest'})
              }
            }}/>
          {q&&<button aria-label="清空搜索" onClick={()=>{filter('q','');input.current?.focus()}}><X/></button>}
        </div>
        <label className="pick">
          <select value={active||''} aria-label="分类" onChange={e=>filter('category',e.target.value)}>
            <option value="">全部分类</option>
            {allKeys.filter(k=>!isSaved||source.some(t=>t.category===k)||k===active).map(k=><option key={k} value={k}>{categories[k]}</option>)}
          </select><ChevronDown/>
        </label>
        <label className="pick"><select value={level} aria-label="难度" onChange={e=>filter('level',e.target.value)}>
          {levels.map((l,i)=><option key={l} value={i}>{l}</option>)}</select><ChevronDown/></label>
        {list.length>1&&<button className="random" aria-label={isMind?'随机挑战':'随机选题'} title={isMind?'随机挑战':'随机选题'} onClick={()=>open(list[Math.floor(Math.random()*list.length)])}>
          <Shuffle/><span>{isMind?'随机挑战':'随机选题'}</span>
        </button>}
      </div>
      {list.length?<><div className="gallery" onMouseMove={()=>{if(cursor>=0)select(-1)}}>
        {list.slice(0,shown).map((t,i)=><div key={t.id} className={cursor===i?'highlight':''}><Tile t={t} origin={origin}/></div>)}
      </div>
      {shown<list.length&&<button className="more" onClick={()=>filter('limit',String(shown+pageSize))}>显示更多 <ChevronDown/></button>}</>:
        <Empty><p>没找到相关作品</p><Link className="secondary" to={'/'+section}>清除筛选</Link></Empty>}
    </>}
  </section>
}
function Lab({topic}:{topic:Topic}){
  if(topic.id==='trefoil')return <KnotLab/>
  if(topic.id==='cake')return <Cake/>
  switch(topic.category){
    case 'games':case 'puzzles':return <Mind topic={topic}/>
    case 'solid':case 'geometry':return <Geometry topic={topic}/>
    case 'fractals':case 'curves':return <Patterns topic={topic}/>
    case 'probability':return <Probability topic={topic}/>
  }
}

function Detail({t}:{t:Topic}){
  const {state}=useLocation()
  const origin=state as Origin|null
  const navigate=useNavigate()
  const [full,expand]=useState(false)
  const action=useRef<HTMLButtonElement>(null)
  const {saved}=useContext(Saved)
  const order=origin?.order??catalogTopics.filter(it=>it.category===t.category).map(it=>it.id)
  const inFavorites=origin?.from.startsWith('/favorites')
  const nextId=order.slice(order.indexOf(t.id)+1).find(id=>!inFavorites||saved.includes(id))
  const next=nextId&&byId(nextId)
  const title=displayName(t)
  useEffect(()=>{
    if(!full)return
    const previous=document.body.style.overflow
    document.body.style.overflow='hidden'
    const outside=document.querySelectorAll<HTMLElement>('.header, .home, .reading, .continue')
    outside.forEach(el=>{el.inert=true})
    const key=(e:KeyboardEvent)=>{if(e.key==='Escape')expand(false)}
    document.addEventListener('keydown',key)
    return ()=>{
      document.body.style.overflow=previous
      outside.forEach(el=>{el.inert=false})
      document.removeEventListener('keydown',key)
      action.current?.focus({preventScroll:true})
    }
  },[full])
  const mathName=t.title!==title&&['sierpinski-carpet','sphere-section','cone'].includes(t.id)
  return <article className="shell detail">
    <div className={'lab-wrap'+(full?' full':'')}>
      <div className="detail-bar">
        {!full&&(origin?
          <button className="back" onClick={()=>navigate(-1)}><ArrowLeft/>返回{origin.label}</button>:
          <Link className="back" to={'/math/'+t.category}><ArrowLeft/>{categories[t.category]}</Link>)}
        <h1>{title}</h1>
        <div className="actions">
          {!full&&<Save t={t}/>}
          <button ref={action} className="icon-btn" aria-label={full?'退出全屏':'全屏'} title={full?'退出全屏':'全屏'} onClick={()=>expand(!full)}>{full?<Minimize/>:<Maximize/>}</button>
        </div>
      </div>
      <div className="lab"><Suspense fallback={<div className="skeleton" role="status" aria-label="正在加载"><div/><span/></div>}><Lab topic={t}/></Suspense></div>
    </div>
    <section className="reading">
      <details>
        <summary>{t.category==='puzzles'?'看解法':t.id==='sierpinski-carpet'?'还剩多少纸？':'为什么？'}<ChevronDown/></summary>
        <div className="story">
          {mathName&&<h2>{t.title}</h2>}
          {t.steps.slice((t.category==='games'||t.category==='puzzles')&&t.id!=='cake'?1:0).map((s,i)=><p key={i}>{s}</p>)}
          {t.formula&&<p className="formula">{t.formula}</p>}
        </div>
      </details>
      {t.code&&<details><summary>查看代码<ChevronDown/></summary><pre><code>{t.code}</code></pre></details>}
    </section>
    {next&&<nav className="continue"><Link to={url(next)} replace={!!origin} state={origin}>下一题<ArrowRight/>{displayName(next)}</Link></nav>}
  </article>
}
function TopicPage(){
  const {category,id}=useParams()
  const t=topics.find(x=>x.category===category&&x.id===id)
  return t?<Detail key={t.id} t={t}/>:<Missing/>
}
function Empty({children}:{children:ReactNode}){return <div className="empty">{children}</div>}
function Missing(){return <Empty><h1>找不到这个作品</h1><Link className="primary" to="/math">浏览全部作品 <ArrowRight/></Link></Empty>}

export default function App(){
  const [saved,setSaved]=useState(loadSaved)
  const {pathname,key}=useLocation()
  const navigation=useNavigationType()
  const scroll=useRef(new Map<string,number>())
  function toggle(id:string){
    const next=saved.includes(id)?saved.filter(s=>s!==id):[id,...saved]
    setSaved(next)
    try{localStorage.setItem(savedKey,JSON.stringify(next))}catch{/* A blocked local store still allows session bookmarks. */}
  }
  useLayoutEffect(()=>{
    const before=history.scrollRestoration
    history.scrollRestoration='manual'
    return ()=>{history.scrollRestoration=before}
  },[])
  useLayoutEffect(()=>{
    const positions=scroll.current
    if(navigation!=='REPLACE'||pathname.split('/').length>3)window.scrollTo(0,navigation==='POP'?positions.get(key)||0:0)
    const remember=()=>positions.set(key,window.scrollY)
    remember()
    window.addEventListener('scroll',remember,{passive:true})
    return ()=>{
      window.removeEventListener('scroll',remember)
      if(positions.size>120)positions.delete(positions.keys().next().value!)
    }
  },[key,navigation,pathname])
  useEffect(()=>{
    const [,section,cat,id]=pathname.split('/')
    const item=id&&byId(id)
    const name=item?displayName(item):cat?categories[cat as Category]:nav.find(([path])=>path==='/'+section)?.[1]
    document.title=section?(name||'找不到作品')+' — Math':'Math'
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
  </Saved.Provider>
}
