import Journey from "./Journey";
import React,{useEffect,useState} from "react";
import {getDocs} from "firebase/firestore";
import {Play,Plus,MapPin,Camera,MoveRight,Plane,House,ChevronRight,Pencil,Trash2,X,CalendarDays} from "lucide-react";
import {records} from "../private";
import {dateKey} from "../tree";
import {pretty} from "../portrait";
import {Portrait} from "./Timeline";
import {countries,countryPoint,countryName,types,findCities,matchingPlaces,tripPoint} from "../places";
import Atlas from "./Atlas";
import "../styles/map.css";

const icons={Home:House,Move:MoveRight,Memory:Camera,Trip:Plane};
const labels={Home:"Homes",Move:"Migrations",Memory:"Memories",Trip:"Trips"};
const pointTitle=p=>p.approx?p.label+" (country estimate)":p.label+", "+countryName(p.code);
const locationText=p=>(p.from?p.from.label+" → ":"")+p.to.label;

function Picker({title,value,onPick}){
  const [code,setCode]=useState(value?.code||""),[term,setTerm]=useState(""),[rows,setRows]=useState([]);
  const [warning,setWarning]=useState("");
  useEffect(()=>{
    let active=true;
    setRows([]);setWarning("");
    if(code)fetch("/city-index/"+code+".json").then(r=>r.json()).then(data=>{if(active)setRows(data);})
      .catch(()=>{if(active)setWarning("City index unavailable for this country.");});
    return ()=>{active=false;};
  },[code]);
  const hits=term?findCities(rows,term):[];
  return <div className="map-picker">
    <label>{title}<select required value={code} onChange={e=>{setCode(e.target.value);setTerm("");onPick(countryPoint(e.target.value));}}>
      <option value="">Select a country</option>{countries.map(c=><option key={c.code} value={c.code}>{c.name}</option>)}
    </select></label>
    {code&&<><label>City<input placeholder="Search for a town or city" value={term} onChange={e=>{setTerm(e.target.value);onPick(null);}}/></label>
      {term && <div className="map-options">{hits.map(([name,x,y,region],i)=><button type="button" key={i} onClick={()=>{onPick({label:name==="Awasa"&&code==="ET"?"Hawassa":name,code,xy:[x,y]});setTerm("");}}>{name} · {region} ({y.toFixed(2)}, {x.toFixed(2)})</button>)}{!hits.length&&<p>No match. Try another spelling.</p>}</div>}
      {warning&&<p>{warning}</p>}
      <p>{value?pointTitle(value):"Choose a location."}</p>
      {countryPoint(code)&&!value?.approx&&<button type="button" onClick={()=>{setTerm("");onPick(countryPoint(code));}}>Use country only</button>}
    </>}
  </div>;
}

function Editor({tree,save,initial,close,memories,busy}){
  const [draft,setDraft]=useState(initial),[sources,setSources]=useState([]),[warning,setWarning]=useState("");
  const [origin,setOrigin]=useState(!!initial.place.from);
  const [sourceKey,setSourceKey]=useState("");
  const p=draft.place;
  const change=fields=>setDraft(old=>({...old,...fields}));
  const place=fields=>change({place:{...p,...fields}});
  const toggle=(list,id)=>place({[list]:p[list].includes(id)?p[list].filter(v=>v!==id):[...p[list],id]});
  useEffect(()=>{
    if(initial.id)return;
    let active=true;
    Promise.all(["travels","residences"].map(async name=>(await getDocs(records(name))).docs.map(d=>d.data()))).then(([trips,homes])=>{
      if(active)setSources([...trips.map(t=>({title:"Trip to "+t.destination,date:t.date,type:"Trip",to:tripPoint(t)})),
        ...homes.map(h=>({title:"Home in "+h.location,date:h.from,until:h.to||"",type:"Home",to:null}))].sort((a,b)=>String(b.date).localeCompare(String(a.date))));
    }).catch(()=>{if(active)setWarning("Private records unavailable. You can still add a place manually.");});
    return ()=>{active=false;};
  },[initial.id]);
  async function submit(e){
    e.preventDefault();
    if(!draft.title.trim()||!p.to||((p.type==="Move"||origin)&&!p.from))return;
    const event={...draft,id:draft.id||crypto.randomUUID(),title:draft.title.trim()};
    if(await save({events:[...(tree.events||[]).filter(v=>v.id!==event.id),event]}))close(event.id);
  }
  return <section className="map-editor vault-form">
    <h2>{draft.id?"Edit place":"Add to family map"}<button onClick={()=>close()}><X/>Cancel</button></h2>
    <p>Saving shares the details below on this tree and its timeline. Choose a town or country instead of entering a street address.</p>
    <form onSubmit={submit}><fieldset disabled={busy}>
      {sources.length>0&&<label>Start with a private record (optional)<select defaultValue="" onChange={e=>{
        const src=sources[e.target.value];
        setSourceKey(e.target.value);setOrigin(false);if(src)change({title:src.title,date:src.date||"",place:{...p,type:src.type,until:src.until||"",to:src.to,from:null}});
      }}><option value="">Choose a trip or home to review</option>{sources.map((s,i)=><option key={i} value={i}>{s.date} · {s.title}</option>)}</select></label>}
      {warning&&<p>{warning}</p>}
      <div className="vault-filters">{types.map(t=><button type="button" key={t} aria-pressed={p.type===t} onClick={()=>{setOrigin(false);place({type:t,from:null,until:""});}}>{React.createElement(icons[t])}{t}</button>)}</div>
      <label>Title<input required maxLength={90} value={draft.title} onChange={e=>change({title:e.target.value})}/></label>
      <div className="map-fields">
        <label>{p.type==="Home"?"From":"Date"}<input required type="date" value={draft.date} onChange={e=>change({date:e.target.value})}/></label>
        {p.type==="Home"&&<label>Until (blank for current home)<input type="date" min={draft.date} value={p.until||""} onChange={e=>place({until:e.target.value})}/></label>}
      </div>
      {p.type==="Trip"&&<button type="button" onClick={()=>{setOrigin(!origin);place({from:null});}}>{origin?"Remove origin":"Add departure country"}</button>}
      <div className="map-fields">
        {(p.type==="Move"||origin)&&<Picker key={"from"+sourceKey} title="From" value={p.from} onPick={from=>place({from})}/>}
        <Picker key={"to"+sourceKey} title={p.type==="Move"||origin?"Destination":"Location"} value={p.to} onPick={to=>place({to})}/>
      </div>
      <label>Story<textarea rows="2" maxLength={1800} value={draft.story} onChange={e=>change({story:e.target.value})}/></label>
      <b>Family members</b><div className="vault-tags">{tree.people.map(m=><button key={m.id} type="button" aria-pressed={p.people.includes(m.id)} onClick={()=>toggle("people",m.id)}><Portrait person={m}/>{m.name}</button>)}</div>
      <b>Photos and memories from this tree’s vault</b>
      <div className="vault-tags">{memories.map(m=><button key={m.id} type="button" aria-pressed={p.memories.includes(m.id)} onClick={()=>toggle("memories",m.id)}>{m.cover?<img src={m.cover} alt=""/>:<Camera/>}{m.title}</button>)}</div>
      {!memories.length&&<p>Add a file to the Memory vault to link it here.</p>}
      <button className="solid" disabled={!draft.title.trim()||!p.to||((p.type==="Move"||origin)&&!p.from)}>Save to shared map</button>
    </fieldset></form>
  </section>;
}

export default function FamilyMap({onSection,tree,save,editable,busy,memories,choose,openVault,showTimeline,start,now}){
  const [filters,setFilters]=useState({person:start.person||"",memory:start.memory||"",type:"",year:""});
  const [journey,setJourney]=useState(start.journey||null);
  useEffect(()=>{onSection?.(journey?"Family journey":"World map");},[journey,onSection]);
  const [selected,setSelected]=useState(start.id||"");
  const [editing,setEditing]=useState(null);
  const items=matchingPlaces(tree.events||[],filters);
  const current=items.find(e=>e.id===selected)||items[0];
  const p=current?.place;
  const linked=memories.filter(m=>p?.memories.includes(m.id));
  const members=tree.people.filter(m=>p?.people.includes(m.id));
  const countryCount=new Set(items.flatMap(e=>[e.place.to.code,e.place.from?.code]).filter(Boolean)).size;
  const years=Array.from(new Set(matchingPlaces(tree.events||[]).flatMap(e=>{
    const year=Number(e.date.slice(0,4)),end=e.place.type==="Home"?Number((e.place.until||dateKey(now)).slice(0,4)):year;
    return Array.from({length:Math.max(1,Math.min(500,end-year+1))},(_,i)=>String(year+i));
  }))).sort().reverse();
  function filter(fields){setFilters({...filters,...fields});setSelected("");}
  function add(){
    const m=memories.find(m=>m.id===filters.memory);
    setEditing({title:m?.title||"",story:"",date:m?.date||dateKey(now),place:{
      type:m?"Memory":filters.type||"Trip",from:null,to:null,until:"",
      people:filters.person?[filters.person]:m?.people||[],memories:m?[m.id]:[]
    }});
  }
  async function remove(){
    if(!confirm("Remove this map entry and its timeline story? Linked vault files will stay."))return;
    if(await save({events:tree.events.filter(e=>e.id!==current.id)}))setSelected("");
  }
  if(journey)return <Journey tree={tree} memories={memories} start={journey} choose={choose} openVault={openVault} showTimeline={showTimeline} close={id=>{
    if(id){setSelected(id);setFilters({person:"",type:"",year:"",memory:""});}
    setJourney(null);
  }}/>;
  if(editing&&editable)return <Editor tree={tree} initial={editing} save={save} memories={memories} busy={busy} close={id=>{
    if(id){setSelected(id);setFilters({person:"",type:"",year:"",memory:""});}
    setEditing(null);
  }}/>;
  return <div className="family-atlas">
    <div className="atlas-heading"><div><h2>Our world</h2><p>{countryCount} {countryCount===1?"country":"countries"} · {items.length} {items.length===1?"event":"events"} · {new Set(items.flatMap(e=>e.place.memories).filter(id=>memories.some(m=>m.id===id))).size} linked memories</p></div>
      <button className="solid map-play" onClick={()=>setJourney({play:true,person:filters.person,year:filters.year})}><Play/>Play journey</button>
      {editable&&<button className="solid" onClick={add}><Plus/>Add place</button>}
    </div>
    <section className="map-panel">
      <div className="map-tools">
        <div className="map-layers">{["",...types].map(type=><button key={type} aria-pressed={filters.type===type} onClick={()=>filter({type})}>{type&&React.createElement(icons[type])}{labels[type]||"All places"}</button>)}</div>
        <select value={filters.person} aria-label="Family member" onChange={e=>filter({person:e.target.value})}><option value="">All family</option>{tree.people.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select>
        <select value={filters.year} aria-label="Year" onChange={e=>filter({year:e.target.value})}><option value="">All years</option>{years.map(year=><option key={year}>{year}</option>)}</select>
      </div>
      {filters.memory&&<button className="map-chip" onClick={()=>filter({memory:""})}>{memories.find(m=>m.id===filters.memory)?.title||"Linked memory"}<X/></button>}
      <Atlas items={items} current={current} onSelect={setSelected}/>
      <div className="atlas-key">{types.map(t=><span key={t} className={"pin-"+t}>{labels[t]}</span>)}
        <span>Natural Earth · <a href="https://www.geonames.org/" target="_blank" rel="noreferrer">GeoNames</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a></span>
      </div>
    </section>
    {!current?<section><h2>No places in this view</h2><p>{editable?"Use Add place to review an existing trip or home, mark a move, or link a photo. Private records stay off the shared map until you save.":"Try another filter or ask the tree owner to add a place."}</p></section>:
    <div className="atlas-bottom">
      <section className="atlas-list"><h2>Journey by date</h2>
        <div>{items.map(e=><button key={e.id} aria-pressed={current.id===e.id} onClick={()=>setSelected(e.id)}><i className={"pin-"+e.place.type}>{React.createElement(icons[e.place.type])}</i><span><b>{locationText(e.place)}</b>{pretty(e.date)}{e.place.type==="Home"?" – "+(e.place.until?pretty(e.place.until):"Present"):""}</span><ChevronRight/></button>)}</div>
      </section>
      <section className="place-detail">
        {linked.length>0&&<div className="place-photos">{linked.map(m=><button key={m.id} onClick={()=>openVault("",m.id)}>{m.cover?<img src={m.cover} alt={m.title}/>:<Camera/>}<span>{m.title}</span></button>)}</div>}
        <div className="place-info">
          <div className="place-sub"><MapPin/>{p.from&&pointTitle(p.from)+" → "}{pointTitle(p.to)}</div>
          <h2>{current.title}</h2><p>{current.story}</p>
          <div className="map-members">{members.map(m=><button key={m.id} title={m.name} aria-label={"Open "+m.name} onClick={()=>choose(m.id)}><Portrait person={m}/></button>)}</div>
          <div className="place-actions"><button title="Play from here" onClick={()=>setJourney({play:true,key:"event:"+current.id})}><Play/>Play from here</button><button onClick={()=>showTimeline(current.id)}><CalendarDays/>View on timeline</button>
            {editable&&<><button aria-label="Edit place" onClick={()=>setEditing(current)}><Pencil/></button><button disabled={busy} aria-label="Delete place" onClick={remove}><Trash2/></button></>}
          </div>
        </div>
      </section>
    </div>}
  </div>;
}
