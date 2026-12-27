import React,{useEffect,useState} from "react";
import {Bytes,Timestamp,collection,doc,getDocFromServer,writeBatch} from "firebase/firestore";
import {BookOpen,CalendarDays,ChevronRight,Heart,LockKeyhole,Mail,MailOpen,Mic,Plus,Trash2,X} from "lucide-react";
import {db} from "../firebase";
import {milestones} from "../tree";
import {mediaType,formats} from "../media";
import {nextYear,orderCapsules,partSize,recordingLimit,releaseDate} from "../legacy";
import {Portrait} from "./Timeline";
import {Recorder,AudioPreview} from "./Vault";
import "../styles/legacy.css";

const types={Letter:Mail,Recording:Mic,"Life story":BookOpen};
const dateLabel=ms=>new Date(ms).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric",timeZone:"UTC"});
const path=uid=>collection(db,"trees",uid,"capsules");
const partRef=(root,i)=>doc(root,"parts",String(i));

function Compose({uid,people,person,now,close}){
  const dates=milestones(people);
  const [index,setIndex]=useState(Math.max(0,dates.findIndex(d=>d.members.some(p=>p.id===person))));
  const [year,setYear]=useState(null), [type,setType]=useState("Letter");
  const [title,setTitle]=useState(""), [body,setBody]=useState(""), [audio,setAudio]=useState(null);
  const [busy,setBusy]=useState(false), [error,setError]=useState("");
  const event=dates[index];
  if(!event)return <section><h2>Add a celebration first<button onClick={close}>Close</button></h2><p>Open Tree and edit a profile to enter a birthday or wedding date.</p></section>;
  const first=nextYear(event.date,now);
  const target=year??first;
  const release=releaseDate(event.date,target);
  const occasion=event.kind==="Birth"?"Birthday":"Anniversary";
  async function seal(e){
    e.preventDefault();
    if(busy||!title.trim())return;
    setError("");
    setBusy(true);
    try{
      const voice=type==="Recording";
      if(voice && (!audio || audio.size>recordingLimit))throw Error("Choose a recording up to 6 MiB.");
      const mime=voice?mediaType("Voice",audio):"text/plain";
      const bytes=voice?new Uint8Array(await audio.arrayBuffer()):new TextEncoder().encode(body.trim());
      if(!bytes.length)throw Error("Add a message before sealing.");
      const parts=Math.ceil(bytes.length/partSize);
      const root=doc(path(uid)),batch=writeBatch(db),unlockAt=Timestamp.fromMillis(release);
      batch.set(root,{title:title.trim(),type,people:event.members.map(p=>p.id),occasion,unlockAt,parts,mime});
      for(let i=0;i<parts;i++){
        const payload=Bytes.fromUint8Array(bytes.slice(i*partSize,(i+1)*partSize));
        batch.set(partRef(root,i),{unlockAt,payload});
      }
      await batch.commit();
      close("Capsule sealed until "+dateLabel(release)+".");
    }catch(err){
      setError(err.code?"Could not seal this capsule. Check your connection, access and release date.":err.message);
    }finally{setBusy(false);}
  }
  return <section className="legacy-compose vault-form">
    <h2>New time capsule<button disabled={busy} aria-label="Close" onClick={()=>close("")}><X/></button></h2>
    <form onSubmit={seal}><fieldset disabled={busy}>
      <div className="vault-filters">{Object.keys(types).map(t=><button type="button" key={t} aria-pressed={type===t} onClick={()=>setType(t)}>{React.createElement(types[t])}{t}</button>)}</div>
      <label>Title visible on the envelope<input value={title} required maxLength={100} onChange={e=>setTitle(e.target.value)}/></label>
      <div className="legacy-dates">
        <label>Family occasion<select value={index} onChange={e=>{setIndex(Number(e.target.value));setYear(null);}}>
          {dates.map((d,i)=><option key={i} value={i}>{d.title} · {d.kind==="Birth"?"Birthday":"Anniversary"}</option>)}
        </select></label>
        <label>Unlock on<select value={target} onChange={e=>setYear(Number(e.target.value))}>
          {Array.from({length:101},(_,i)=>first+i).map(y=><option key={y} value={y}>{dateLabel(releaseDate(event.date,y))} · {occasion==="Birthday"?"Age ":"Year "}{y-Number(event.date.slice(0,4))}</option>)}
        </select></label>
      </div>
      {type==="Recording"?<>
        <Recorder onFile={setAudio} limit={recordingLimit}/>
        <label>Or upload audio · 6 MiB maximum<input type="file" accept={formats.Voice.join(",")} onChange={e=>setAudio(e.target.files[0])}/></label>
        {audio && <AudioPreview file={audio}/>}
      </>:<label>{type==="Letter"?"Your letter":"Your life story"}<textarea rows="7" maxLength={40000} required value={body} placeholder={type==="Letter"?"Dear family,":"One memory I hope you keep…"} onChange={e=>setBody(e.target.value)}/></label>}
      <p className="legacy-note">The title and occasion are visible to everyone with tree access. The message opens for you and all tree viewers on {dateLabel(release)} at 00:00 UTC. Sealing fixes this date even if the profile changes. You can delete a capsule but cannot edit it.</p>
      {error && <p role="alert">{error}</p>}
      <button className="solid" disabled={busy||!title.trim()||(type==="Recording"?!audio:!body.trim())}><LockKeyhole/>{busy?"Sealing…":"Seal capsule"}</button>
    </fieldset></form>
  </section>;
}

function ReadMessage({uid,item}){
  const [message,setMessage]=useState(null),[failed,setFailed]=useState(false);
  useEffect(()=>{
    let active=true;
    const root=doc(path(uid),item.id);
    Promise.all(Array.from({length:item.parts},(_,i)=>getDocFromServer(partRef(root,i))))
      .then(docs=>{
        const parts=docs.map(d=>d.data().payload.toUint8Array());
        if(active)setMessage(item.type==="Recording"?new Blob(parts,{type:item.mime}):new TextDecoder().decode(parts[0]));
      }).catch(()=>{if(active)setFailed(true);});
    return ()=>{active=false;};
  },[uid,item.id,item.parts,item.mime,item.type]);
  if(failed)return <p role="alert">Cannot open yet. Check the release time, connection and tree access.</p>;
  if(message===null)return <p>Checking release time…</p>;
  return item.type==="Recording"?<AudioPreview file={message}/>:<div className="legacy-letter">{message}</div>;
}

export default function Legacy({uid,people,items,editable,person,now,choose,viewAll}){
  const [compose,setCompose]=useState(false),[selected,setSelected]=useState("");
  const [filter,setFilter]=useState("All"),[status,setStatus]=useState("");
  const list=items.filter(c=>!person||c.people.includes(person));
  const {sealed,ready}=orderCapsules(list,now.getTime());
  const shown=filter==="Sealed"?sealed:filter==="Unlocked"?ready:[...sealed,...ready];
  const next=sealed[0],item=list.find(c=>c.id===selected);
  const members=c=>c.people.map(id=>people.find(p=>p.id===id)).filter(Boolean);
  const names=c=>members(c).map(p=>p.name).join(" & ")||"Family";
  async function remove(){
    if(!confirm("Permanently delete this capsule and its message?"))return;
    const batch=writeBatch(db),root=doc(path(uid),item.id);
    for(let i=0;i<item.parts;i++)batch.delete(partRef(root,i));
    batch.delete(root);
    try{await batch.commit();setSelected("");}catch{setStatus("Could not delete the capsule.");}
  }
  if(compose && editable)return <Compose uid={uid} people={people} person={person} now={now} close={msg=>{setCompose(false);setStatus(msg);setFilter("All");}}/>;
  if(item)return <section className="legacy-open">
    <h2>{item.title}<button onClick={()=>setSelected("")}><X/>Close</button></h2>
    <p>{item.occasion} · {dateLabel(item.release)} at 00:00 UTC</p>
    {item.release>now.getTime()?<div className="legacy-note"><LockKeyhole/> Sealed until {dateLabel(item.release)}</div>:<ReadMessage key={item.id} uid={uid} item={item}/>}
    <div className="vault-tags">{members(item).map(p=><button key={p.id} onClick={()=>choose(p.id)}><Portrait person={p}/>{p.name}</button>)}</div>
    {editable && <button onClick={remove}><Trash2/>Delete capsule</button>}
    {status && <p role="status">{status}</p>}
  </section>;
  const days=next?Math.ceil((next.release-now.getTime())/86400000):0;
  return <>
    <section className="legacy-banner">
      <small><Heart/>Family legacy</small>
      <h1>Time capsules</h1>
      <p>Save a letter, a voice message or a life story for a birthday or wedding anniversary.</p>
      {editable && <button onClick={()=>{setStatus("");setCompose(true);}}><Plus/>New capsule</button>}
    </section>
    {status && <p role="status">{status}</p>}
    <div className="legacy-grid">
      <section>
        <h2>{person?people.find(p=>p.id===person)?.name+"’s capsules":"Family capsules"}{person && <button onClick={viewAll}>View all</button>}</h2>
        <div className="history-filters">{["All","Sealed","Unlocked"].map((key,i)=><button key={key} aria-pressed={filter===key} onClick={()=>setFilter(key)}>{key} {[list,sealed,ready][i].length}</button>)}</div>
        {!shown.length && <p>{!list.length?"No capsules yet. Add a birthday or wedding date to a profile to get started.":"No capsules in this view."}</p>}
        {shown.map(c=><button className="legacy-row" key={c.id} onClick={()=>{setStatus("");setSelected(c.id);}}>
          <i className={"legacy-"+c.type.split(" ")[0]}>{React.createElement(types[c.type])}</i>
          <div><b>{c.title}</b><span>{names(c)} · {c.occasion}</span></div>
          <div className={c.release>now.getTime()?"locked":"released"}><span>{c.release>now.getTime()?<><LockKeyhole/>Sealed</>:<><MailOpen/>Unlocked</>}</span>{dateLabel(c.release)}</div><ChevronRight/>
        </button>)}
      </section>
      <section className="legacy-next">
        <h2><CalendarDays/>Next to open</h2>
        {next?<><div className="legacy-faces">{members(next).map(p=><Portrait key={p.id} person={p}/>)}</div>
          <h3>{next.title}</h3><p>{names(next)} · {next.occasion}</p>
          <b>{days} {days===1?"day":"days"} left</b>
          <p>{dateLabel(next.release)} · 00:00 UTC</p>
        </>:<p>No upcoming releases.</p>}
        <div className="legacy-info"><LockKeyhole/>Messages open for everyone with access to this tree on the chosen date.</div>
      </section>
    </div>
  </>;
}

