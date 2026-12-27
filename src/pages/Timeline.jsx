import {familyEvents} from "../familyEvents";
import {pretty} from "../portrait";
import React,{useState} from "react";
import {Play,MapPin,Archive,Cake,Heart,BookOpen,Plus,Pencil,Trash2,X} from "lucide-react";
import {celebrations,dateKey} from "../tree";

export function Portrait({person,index=0}){
  return <i className={"portrait tone"+index%4}>{person.photo?<img alt="" src={person.photo}/>:person.name.trim().split(/\s+/).slice(0,2).map(s=>s[0]).join("").toUpperCase()}</i>;
}


export function Celebrations({people,now,choose}){
  const upcoming=celebrations(people,now);
  const [all,setAll]=useState(false);
  return <section className="occasions"><h2>Upcoming celebrations{upcoming.length>3 && <button onClick={()=>setAll(!all)}>{all?"Show less":"View all"}</button>}</h2>
    {!upcoming.length && <p>Birthdays and anniversaries appear here when you add dates to profiles.</p>}
    <div>{upcoming.slice(0,all?undefined:3).map(e=><button key={e.kind+e.members[0].id} onClick={()=>choose(e.members[0].id)}>
      <span className="faces">{e.members.map(p=><Portrait key={p.id} person={p}/>)}</span>
      <span><b>{e.title}</b><small>{e.kind==="Birth"?<Cake/>:<Heart/>}{pretty(e.next).split(",")[0]} · {e.kind==="Birth"?"Turns "+e.years:e.years+" years together"}</small></span>
    </button>)}</div>
  </section>;
}

export function Timeline({tree,save,editable,busy,now,choose,memories=[],openVault,openMap,focusedId}){
  const [draft,setDraft]=useState(null), [filter,setFilter]=useState("All");
  const events=tree.events||[];
  React.useEffect(()=>{
    if(typeof focusedId==="string")document.querySelector(".mapped-focus")?.scrollIntoView({block:"center"});
  },[focusedId]);
  const items=familyEvents(tree,memories)
    .filter(e=>filter==="All"||e.kind===filter).sort((a,b)=>b.date.localeCompare(a.date));
  async function submit(e){
    e.preventDefault();
    if(!draft.title.trim())return;
    const {id,date,title,story}=draft;
    if(await save({events:[...events.filter(item=>item.id!==draft.id),{id,date,title:title.trim(),story}]})){
      setDraft(null);setFilter("All");
    }
  }
  return <div className="history-layout">
    <section className="history">
      <h2>Family timeline{editable && <button onClick={()=>setDraft({id:crypto.randomUUID(),title:"",date:dateKey(now),story:""})}><Plus/>Add story</button>}</h2>
      <button className="solid timeline-play" onClick={()=>openMap({journey:{play:true}})}><Play/>Play journey</button>
      {draft && editable && <form onSubmit={submit}>
        <label>Title<input required maxLength={90} value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label>
        <label>Date<input required type="date" max={dateKey(now)} value={draft.date} onChange={e=>setDraft({...draft,date:e.target.value})}/></label>
        <label>Story<textarea rows="3" maxLength={1800} value={draft.story} onChange={e=>setDraft({...draft,story:e.target.value})}/></label>
        <p>Everyone with access to this tree can read this story.</p>
        <div><button disabled={busy||!draft.title.trim()} className="solid">Save story</button><button type="button" onClick={()=>setDraft(null)}><X/>Cancel</button></div>
      </form>}
      <div className="history-filters">{["All","Story","Birth","Wedding","Memory","Place"].map((kind,i)=><button key={kind} aria-pressed={kind===filter} onClick={()=>setFilter(kind)}>{["All events","Stories","Births","Weddings","Memories","Places"][i]}</button>)}</div>
      {!items.length && <p>No events yet. Add a story or enter a birth or wedding date in the tree.</p>}
      {items.map(e=><article className={(focusedId===e.key||focusedId===e.id)?"mapped-focus":""} key={e.key}>
        <i className={"event-"+e.kind}>{e.kind==="Place"?<MapPin/>:e.kind==="Memory"?<Archive/>:e.kind==="Story"?<BookOpen/>:e.kind==="Birth"?<Cake/>:<Heart/>}</i>
        <div><time>{pretty(e.date)}</time><h3>{e.title}{e.kind==="Birth"?" was born":e.kind==="Wedding"?" got married":""}</h3>
        {e.kind==="Memory" && <button className="history-memory" onClick={()=>openVault("",e.id)}>{e.cover && <img alt="" src={e.cover}/>}Open {e.media.toLowerCase()} in vault</button>}
        {e.kind==="Place" && <button className="history-memory" onClick={()=>openMap({id:e.id})}><MapPin/>Show on world map</button>}
        {e.story && <p>{e.story}</p>}<button className="history-memory" onClick={()=>openMap({journey:{play:true,key:e.key}})}><Play/>Play from here</button></div>
        {e.members?.map(p=><button aria-label={"Open "+p.name} key={p.id} onClick={()=>choose(p.id)}><Portrait person={p}/></button>)}
        {editable && e.kind==="Story" && <><button disabled={busy} aria-label="Edit story" onClick={()=>{setDraft(e);document.querySelector(".history")?.scrollIntoView();}}><Pencil/></button>
          <button disabled={busy} aria-label="Delete story" onClick={async()=>{if(confirm("Delete this story?")&&await save({events:events.filter(item=>item.id!==e.id)}))setDraft(null);}}><Trash2/></button></>}
      </article>)}
    </section>
    <Celebrations people={tree.people} now={now} choose={choose}/>
  </div>;
}
