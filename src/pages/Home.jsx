import React, { useContext, useEffect, useState } from "react";
import { useTrees } from "../useTrees";
import { celebrations } from "../tree";
import { familyEvents } from "../familyEvents";
import { Link,useSearchParams } from "react-router-dom";
import { onSnapshot, collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { Play, Archive, Hourglass, BookOpen, ArrowUpRight, ArrowDownLeft, ArrowRight, CalendarDays, ChevronRight, LockKeyhole, Compass, Eye, EyeOff, FileText, Globe2, House, Images, Landmark, LayoutGrid, LogOut, Menu, Plane, Plus, TreeDeciduous, Wallet, X } from "lucide-react";
import { db } from "../firebase";
import { AuthContext } from "../context/AuthContext";
import "../styles/home.css";

const sources = { travels: "createdBy", pictures: "uploaderId", documents: "uploadedByUid", incomeExpenses: "userId" };
const actions = [
  [Images, "Photo", "/pictures/add"], [Plane, "Trip", "/travel/add"],
  [FileText, "Document", "/documents"], [Wallet, "Transaction", "/finance/add"],
  [House, "Residence", "/residence/add"], [Landmark, "Asset", "/wealth/add"]
];
const sections = [
  ["Family", [[LayoutGrid,"Overview","/"],[TreeDeciduous,"Family tree","/tree"],[BookOpen,"Timeline","/tree?view=timeline"],[Archive,"Memory vault","/tree?view=vault"],[Hourglass,"Time capsules","/tree?view=legacy"],[Globe2,"World map","/tree?view=map"],[Play,"Family journey","/tree?view=journey"]]],
  ["My space", [[Images,"My album","/pictures/manage"],[Plane,"Travel","/travel/manage"],[FileText,"Documents","/manage-document"]]],
  ["Money", [[Wallet,"Income & expenses","/finance/view"],[Landmark,"My wealth","/wealth/timeline"]]],
  ["Explore", [[House,"My homes","/residence-journey"],[Compass,"Travel insights","/explore"]]]
];
const dayKey = date => [date.getFullYear(), ...[date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,"0"))].join("-");
const format = (date, options) => date.toLocaleDateString("en-US", options);
const byDate = (a,b) => a.date.localeCompare(b.date);

function useCollection(owner,path){
  const [feed,setFeed]=useState(null);
  useEffect(()=>{
    if(!owner)return;
    return onSnapshot(collection(db,"trees",owner,path),snap=>{
      setFeed({owner,items:snap.docs.map(d=>({...d.data(),id:d.id}))});
    },()=>setFeed({owner,error:true}));
  },[owner,path]);
  return feed?.owner===owner?feed:null;
}

export default function Home({ onLogout }) {
  const { user } = useContext(AuthContext);
  const {own,shared,error}=useTrees(user);
  const [params,setParams]=useSearchParams();
  const source=params.get("owner");
  const tree=source && shared.find(t=>t.id===source)||own;
  const owner=tree && (tree.id||user.uid);
  const vault=useCollection(owner,"memories");
  const legacy=useCollection(owner,"capsules");
  const [data,setData] = useState(null);
  const [retry,setRetry] = useState(0);
  useEffect(()=>{
    let active = true;
    const uid = user.uid;
    const reads = Object.entries(sources).map(async ([name,field]) => {
      const result = await getDocs(query(collection(db,name),where(field,"==",uid)));
      return [name,result.docs.map(d=>d.data())];
    });
    reads.push(getDoc(doc(db,"users",uid)).then(d=>["name",d.data()?.name]));
    Promise.allSettled(reads).then(results=>{
      if(active) setData({
        ...Object.fromEntries(results.filter(r=>r.status==="fulfilled").map(r=>r.value)),
        failed: results.some(r=>r.status==="rejected")
      });
    });
    return ()=>{active=false;};
  },[user.uid,retry]);
  return <Overview tree={tree} shared={shared} select={id=>setParams(id?{owner:id}:{})}
    familyError={error || ((vault?.error || legacy?.error) && "Some family records are unavailable.")}
    memories={vault?.items} capsules={legacy?.items?.map(c=>({...c,release:c.unlockAt.toMillis()}))}
    data={data} name={data?.name || user.displayName || user.email?.split("@")[0] || "Member"}
    onLogout={onLogout} retry={()=>{setData(null);setRetry(retry+1);}} />;
}

export function Overview({ tree,shared=[],select,memories,capsules,familyError,data, name, onLogout, retry, now = new Date() }) {
  const [hidden,setHidden] = useState(false);
  const [unit,setUnit] = useState("");
  const [expanded,setExpanded] = useState(false);
  const today = dayKey(now);
  const {travels=[],pictures=[],documents=[],incomeExpenses=[]} = data || {};
  const trips = travels.filter(t=>t.date && t.date<=today);
  const upcoming = [
    ...travels.filter(t=>t.date>=today).map(t=>({date:t.date,title:"Trip to "+t.destination,detail:"Travel",to:"/travel/manage"})),
    ...documents.filter(d=>d.expirationDate>=today).map(d=>({date:d.expirationDate,title:d.title,detail:"Document expires",to:"/manage-document"}))
  ].sort(byDate);
  const photos = [...pictures].sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0)).slice(0,3);
  const entries = incomeExpenses.filter(e=>e.date?.slice(0,7)===today.slice(0,7) && e.date<=today);
  const currencies = [...new Set(entries.map(e=>e.currency))];
  const currency = currencies.includes(unit) ? unit : currencies[0];
  const total = type=>entries.filter(e=>e.currency===currency && e.type===type).reduce((sum,e)=>sum+Number(e.amount),0);
  const income=total("income"), spent=total("expense");
  const money = n=>hidden ? "••••••" : n.toLocaleString("en-US",{maximumFractionDigits:2})+" "+currency;
  const stats = [
    [Images,"Photos",data?.pictures?.length,"/pictures/manage"],
    [Plane,"Trips",data?.travels && trips.length,"/travel/manage"],
    [Globe2,"Countries",data?.travels && new Set(trips.map(t=>t.destination).filter(Boolean)).size,"/explore"],
    [FileText,"Documents",data?.documents?.length,"/manage-document"]
  ];
  const first=name.trim().split(" ")[0];
  const people=tree?.people||[];
  const owner=tree?.id;
  const link=(view,extra={})=>"/tree?"+new URLSearchParams({view,...(owner?{owner}:{}),...extra});
  const dates=celebrations(people,now).slice(0,3);
  const covers=[...(memories||[])].sort((a,b)=>byDate(b,a)).filter(m=>m.cover).slice(0,2);
  const next=capsules?.filter(c=>c.release>now).sort((a,b)=>a.release-b.release)[0];
  const familyStats=[
    [TreeDeciduous,"Family tree",tree && people.length,"tree"],
    [BookOpen,"Timeline",tree && memories && familyEvents(tree,memories).length,"timeline"],
    [Globe2,"World map",tree && (tree.events||[]).filter(e=>e.place).length,"map"],
    [Hourglass,"Time capsules",capsules?.length,"legacy"]
  ];
  return <MemberShell owner={owner} name={name} onLogout={onLogout}>
        <section className="bt-hero">
          <span><CalendarDays/>{format(now,{weekday:"long",month:"long",day:"numeric",year:"numeric"})}</span>
          <h1>Good {now.getHours()<12?"morning":now.getHours()<18?"afternoon":"evening"}, {first}.</h1>
          <Link to={link("journey")}><Play/>Play family journey <ArrowRight/></Link>
        </section>
        {familyError && <p role="alert">{familyError}</p>}
        {shared.length>0 && <label>Family history <select value={owner||""} onChange={e=>select(e.target.value)}><option value="">My tree</option>{shared.map(t=><option key={t.id} value={t.id}>{t.people[0].name} · Shared</option>)}</select></label>}
        <div className="bt-stats">{familyStats.map(([Icon,label,value,view])=><Link key={view} to={link(view)}><i>{React.createElement(Icon)}</i><div>{label}<strong>{value??"—"}</strong></div><ChevronRight/></Link>)}</div>
        <div className="bt-pair">
          <section>
            <h2>Memory vault<Link to={link("vault")}>View all <ArrowRight/></Link></h2>
            <div className="bt-gallery bt-covers">{covers.map(m=><Link key={m.id} to={link("vault",{memory:m.id})}><img src={m.cover} alt=""/><b>{m.title}</b></Link>)}</div>
            {!covers.length && <Link className="bt-row" to={link("vault")}>{!memories?"Open vault":memories.length?"Browse family memories":"Start a family collection"} <ArrowRight/></Link>}
            <Link className="bt-row bt-letter" to={link("legacy")}><Hourglass/><div><b>{next?.title||"Family time capsules"}</b>{next?"Unlocks "+format(new Date(next.release),{month:"long",day:"numeric",year:"numeric",timeZone:"UTC"}):"Letters, recordings and life stories"}</div><ChevronRight/></Link>
          </section>
          <section><h2>Celebrations<Link to={link("tree")}>Family tree <ArrowRight/></Link></h2>
            {dates.map(({next,title,kind,members,years})=><Link className="bt-row" key={kind+members[0].id} to={link("tree",{person:members[0].id})}>
              <time>{format(new Date(next+"T12:00"),{month:"short"})}<b>{next.slice(-2)}</b></time>
              {members[0].photo && <img className="bt-face" src={members[0].photo} alt=""/>}
              <div><b title={title}>{title}</b>{kind==="Birth"?"Birthday · Turns "+years:"Anniversary · "+years+" years"}</div><ChevronRight/>
            </Link>)}
            {!dates.length && <p>{tree?"Birthdays and anniversaries from the tree will appear here.":"Waiting for family dates…"}</p>}
          </section>
        </div>
        <h2 className="bt-private"><Link to="/space"><LockKeyhole/> My private space <ArrowRight/></Link><Link to="/pictures/add"><Plus/> Add photo</Link></h2>
        {data?.failed && <p role="alert">Some records could not be loaded. <button onClick={retry}>Try again</button></p>}
        <div className="bt-stats">{stats.map(([Icon,label,value,to])=><Link key={label} to={to}><i>{React.createElement(Icon)}</i><div>{label}<strong>{value??"—"}</strong></div><ChevronRight/></Link>)}</div>
        {!data ? <p role="status">Loading your overview…</p> : <>
        <div className="bt-pair">
          <section>
            <h2>Coming up {upcoming.length>3 && <button onClick={()=>setExpanded(!expanded)}>{expanded?"Show less":"View all"}</button>}</h2>
            {upcoming.slice(0,expanded?undefined:3).map(({date,title,detail,to},index)=><Link className="bt-row" to={to} key={index}>
              <time dateTime={date}>{format(new Date(date+"T12:00"),{month:"short"})}<b>{date.slice(-2)}</b></time>
              <div><b>{title}</b>{detail}</div><ChevronRight/>
            </Link>)}
            {!upcoming.length && <p>{data.travels && data.documents?"No upcoming trips or document expirations.":"Schedule unavailable."}</p>}
          </section>
          <section>
            <h2>My finances <button aria-label={hidden?"Show amounts":"Hide amounts"} onClick={()=>setHidden(!hidden)}>{hidden?<EyeOff/>:<Eye/>}</button></h2>
            <div className="bt-month">{format(now,{month:"long",year:"numeric"})} · Net income
              {currencies.length>1 && <select aria-label="Currency" value={currency} onChange={e=>setUnit(e.target.value)}>{currencies.map(c=><option key={c}>{c}</option>)}</select>}
            </div>
            {entries.length ? <>
              <strong>{money(income-spent)}</strong>
              {!hidden && <div className="bt-bar"><div style={{width:100*income/(income+spent||1)+"%"}}/></div>}
              <div className="bt-totals"><div><ArrowDownLeft/>Income<b>{money(income)}</b></div><div><ArrowUpRight/>Expenses<b>{money(spent)}</b></div></div>
            </> : <p>{data.incomeExpenses?"No transactions yet this month.":"Transactions unavailable."}</p>}
            <Link className="bt-more" to="/finance/view">View finances <ArrowRight/></Link>
          </section>
        </div>
        <section><h2>My recent photos<Link to="/pictures/manage">View album <ArrowRight/></Link></h2>
          <div className="bt-gallery">{photos.map(({title,url},index)=><Link key={index} to="/pictures/manage"><img src={url} alt=""/><b>{title}</b></Link>)}</div>
          {!photos.length && <p>{data.pictures?"Add a photo to start your album.":"Photos unavailable."}</p>}
        </section></>}
  </MemberShell>;
}

export function MemberShell({owner,name,onLogout,title="Overview",children}) {
  const [panel,setPanel] = useState("");
  const close=()=>setPanel("");
  return <div className="bt" onKeyDown={e=>{if(e.key==="Escape")close();}}>
    {panel && <button className="bt-shade" aria-label="Close menu" onClick={close}/>}
    <aside className={panel==="nav"?"shown":""}>
      <div className="bt-brand"><i><TreeDeciduous/></i>Bringing Together</div>
      {sections.map(([heading,links])=><nav key={heading} aria-label={heading}>
        <small>{heading}</small>
        {links.map(([Icon,label,to])=><Link key={to} aria-current={label===title?"page":undefined} to={owner && (to==="/" || to.startsWith("/tree"))?to+(to.includes("?")?"&":"?")+"owner="+encodeURIComponent(owner):to} onClick={close}>{React.createElement(Icon)}{label}</Link>)}
      </nav>)}
      <footer><Link to="/space" aria-current={title==="Private space"?"page":undefined}><LockKeyhole/>Private space</Link><button onClick={onLogout}><LogOut/>Sign out</button></footer>
    </aside>
    <main>
      <header>
        <button className="bt-menu" aria-label="Open navigation" onClick={()=>setPanel("nav")}><Menu/></button>
        <b>{title}</b>
        <div className="bt-add">
          <button aria-expanded={panel==="add"} onClick={()=>setPanel(panel==="add"?"":"add")}>{panel==="add"?<X/>:<Plus/>} Add new</button>
          {panel==="add" && <div>{actions.map(([Icon,label,to])=><Link key={to} to={to} onClick={close}>{React.createElement(Icon)}{label}</Link>)}</div>}
        </div>
        <Link className="bt-avatar" aria-label="Private space" to="/space">{name.trim().split(/\s+/).slice(0,2).map(n=>n[0]).join("").toUpperCase()}</Link>
      </header>
      <div className="bt-body">
        {children}
      </div>
    </main>
  </div>;
}
