import Legacy from "./Legacy";
import Vault from "./Vault";
import {Archive,Hourglass,Globe2} from "lucide-react";
import {pretty,thumbnail} from "../portrait";
import {Portrait,Timeline,Celebrations} from "./Timeline";
import React, {useContext,useEffect,useState} from "react";
import {useTrees} from "../useTrees";
import {Link,useLocation,useSearchParams} from "react-router-dom";
import {collection,doc,onSnapshot,setDoc} from "firebase/firestore";
import {sendEmailVerification} from "firebase/auth";
import {Heart,ArrowRight, BadgeCheck, CalendarDays, ChevronRight, Copy, FileText, Images, KeyRound, LockKeyhole, MapPin, Minus, Pencil, Plane, Plus, Share2, TreeDeciduous, UserRound, Wallet, X} from "lucide-react";
import {AuthContext} from "../context/AuthContext";
import {db} from "../firebase";
import {MemberShell} from "./Home";
import {generations,validTree,linkPartner,dateKey} from "../tree";
import "../styles/member.css";

const FamilyMap=React.lazy(()=>import("./FamilyMap"));
const empty={name:"",year:"",place:"",story:"",parents:[]};


export default function MemberPages({tree,onLogout}){
  const {user}=useContext(AuthContext);
  const {own,shared,error,setError,pending}=useTrees(user);
  const {search,key}=useLocation();
  const [section,setSection]=useState("Family tree");
  const [busy,setBusy]=useState(false);
  const name=user.displayName || user.email?.split("@")[0] || "Member";
  async function save(changes){
    if(new Blob([JSON.stringify({...own,...changes})]).size>930000){setError("This tree is almost full. Remove a photo or shorten a story before saving.");return false;}
    setBusy(true);
    setError("");
    try {
      await setDoc(doc(db,"trees",user.uid),{...own,...changes,revision:own.revision+1});
      return true;
    } catch {
      setError("Changes were not saved. Refresh the page and try again.");
      return false;
    } finally {setBusy(false);}
  }
  return <MemberShell owner={tree && shared.find(t=>t.id===new URLSearchParams(search).get("owner"))?.id} title={tree?section:"Private space"} name={name} onLogout={onLogout}>
    {error && <p role="alert">{error}</p>}
    {tree ? own && !(pending && new URLSearchParams(search).has("owner")) ? <FamilyTree key={key} onSection={setSection} own={own} shared={shared} save={save} busy={busy} uid={user.uid}/> : !error && <p>Loading tree…</p>
      : <Space user={user} name={name} own={own}/>}
  </MemberShell>;
}

export function Space({user,name,own}){
  const [notice,setNotice]=useState("");
  const links=[[Images,"Memories","Photos and albums","/pictures/manage"],[FileText,"Documents","Files and expiration dates","/manage-document"],[Wallet,"Finances","Income and expenses","/finance/view"],[Plane,"Travel","Trips and destinations","/travel/manage"]];
  return <>
    <section className="bt-hero member-hero">
      <span><LockKeyhole/>Personal account</span><h1>{name}</h1>
      <span>{user.email}{user.emailVerified && <BadgeCheck aria-label="Verified email"/>}</span>
    </section>
    <div className="space-grid">
      <section><h2>My records</h2><p>Records saved under your account.</p>
        {links.map(([Icon,title,detail,to])=><Link className="bt-row" to={to} key={to}><i>{React.createElement(Icon)}</i><div><b>{title}</b>{detail}</div><ChevronRight/></Link>)}
      </section>
      <div>
        <section><h2>Account settings</h2>
          <Link className="bt-row" to="/account/edit"><UserRound/>Edit profile<ChevronRight/></Link>
          <Link className="bt-row" to="/account/password"><KeyRound/>Change password<ChevronRight/></Link>
          {!user.emailVerified && <button onClick={async()=>{try{await sendEmailVerification(user);setNotice("Check your inbox.");}catch{setNotice("Try sending again later.");}}}>Send verification email</button>}
          <button className="bt-row" onClick={async()=>{try{await navigator.clipboard.writeText(user.uid);setNotice("Member ID copied.");}catch{setNotice(user.uid);}}}><Copy/>Copy my member ID</button>
          <div role="status">{notice}</div>
        </section>
        <section><h2>Family tree <TreeDeciduous/></h2>
          <p>{!own?"Tree access unavailable":own.viewers.length?"Shared with "+own.viewers.length+" viewers":"Only you can see your tree."} Sharing a tree does not share your records.</p>
          <Link className="bt-more" to="/tree">Open family tree <ArrowRight/></Link>
        </section>
      </div>
    </div>
  </>;
}

export function FamilyTree({onSection,own,shared,save,busy,uid,now=new Date(),initialTimeline=false,previewMemories,initialVault=false,initialLegacy=false,previewCapsules,initialMap=false}){
  const [params,setParams]=useSearchParams();
  const view=params.get("view");
  if(view==="journey")initialMap={journey:{play:true}};
  if(view==="map")initialMap=true;
  const [map,setMap]=useState(initialMap===true?{}:initialMap||null);
  function openMap(start={}){
    setTimeline(false);setVault(null);setLegacy(null);setMap(start);
    document.querySelector(".bt main")?.scrollTo(0,0);
  }
  function showTimeline(id=true){
    setMap(null);setLegacy(null);setVault(null);setTimeline(id);
    document.querySelector(".bt main")?.scrollTo(0,0);
  }
  const [timeline,setTimeline]=useState(view==="timeline" || initialTimeline), [uploading,setUploading]=useState(false);
  const source=params.get("owner")||"";
  const [focus,setFocus]=useState(params.get("person")||"self"), [zoom,setZoom]=useState(null);
  const [draft,setDraft]=useState(null), [sharing,setSharing]=useState(false), [viewer,setViewer]=useState("");
  const [warning,warn]=useState("");
  const current=shared.find(t=>t.id===source)||own;
  const [vault,setVault]=useState(view==="vault"||initialVault?{person:"",selected:params.get("memory")||""}:null);
  const [feed,setFeed]=useState(null);
  const owner=current===own?uid:source;
  const [legacy,setLegacy]=useState(view==="legacy"||initialLegacy?"":null);
  const [envelopes,setEnvelopes]=useState(null);
  const [,refresh]=useState(0);
  useEffect(()=>{
    if(previewCapsules)return;
    const timer=setInterval(()=>refresh(n=>n+1),30000);
    const stop=onSnapshot(collection(db,"trees",owner,"capsules"),snap=>{
      const items=snap.docs.map(d=>({...d.data(),id:d.id,release:d.data().unlockAt.toMillis()}));
      setEnvelopes({owner,items});
    },()=>setEnvelopes({owner,error:true,items:[]}));
    return ()=>{clearInterval(timer);stop();};
  },[owner,previewCapsules]);
  const capsules=previewCapsules||(envelopes?.owner===owner?envelopes.items:[]);
  function openLegacy(person=""){setMap(null);
    setTimeline(false);setVault(null);setLegacy(person);
    document.querySelector(".bt main")?.scrollTo(0,0);
  }
  useEffect(()=>{
    if(previewMemories)return;
    return onSnapshot(collection(db,"trees",owner,"memories"),snap=>{
      const items=snap.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>b.date.localeCompare(a.date));
      setFeed({owner,items});
    },()=>setFeed({owner,error:true,items:[]}));
  },[owner,previewMemories]);
  const memories=previewMemories||(feed?.owner===owner?feed.items:[]);
  function openVault(person="",selected=""){setMap(null);
    setLegacy(null);setTimeline(false);setVault({person,selected});
    document.querySelector(".bt main")?.scrollTo(0,0);
  }
  useEffect(()=>{
    if(!map)onSection?.(timeline?"Timeline":vault?"Memory vault":legacy!==null?"Time capsules":"Family tree");
  },[map,timeline,vault,legacy,onSection]);
  const editable=current===own && !source;
  if(source && current===own) return <button onClick={()=>{setParams({});}}>Shared tree unavailable. Return to my tree</button>;
  const people=current.people, rows=generations(people);
  const selected=people.find(p=>p.id===focus)||people[0];
  const relatives=people.filter(p=>selected.parents.includes(p.id)||p.parents.includes(selected.id));
  const width=Math.max(...rows.map(row=>row.length))*178, height=rows.length*175;
  const scale=zoom??(window.innerWidth<550?Math.min(1,Math.max(.4,Math.floor((window.innerWidth*.92-5)/width*100)/100)):1);
  const positions=new Map();
  rows.forEach((row,r)=>row.forEach((p,c)=>positions.set(p.id,{x:width/2+(c-(row.length-1)/2)*178,y:r*175+86})));
  function choose(id){setMap(null);setLegacy(null);setVault(null);setTimeline(false);setFocus(id);setDraft(null);warn("");}
  async function submit(e){
    e.preventDefault();
    const person={...draft,name:draft.name.trim(),parents:draft.parents.filter(Boolean)};
    if(!person.name || new Set(person.parents).size!==person.parents.length) return warn("Enter a name and choose distinct parents.");
    if(person.birthday)person.year=person.birthday.slice(0,4);
    let next;
    try{next=linkPartner(people,person);}catch(err){return warn(err.message);}
    if(next.some(p=>p.wedding && p.birthday && p.wedding<p.birthday))return warn("Wedding date must follow both birth dates.");
    if(!validTree({people:next,viewers:[]}))return warn("Check the parent links. A person cannot be their own ancestor.");
    if(await save({people:next}))choose(person.id);
  }
  async function remove(){
    if(!window.confirm("Remove this profile, their marriage and their parent links? Timeline stories will remain."))return;
    if(await save({people:people.filter(p=>p.id!==selected.id).map(p=>({...p,...(p.spouse===selected.id?{spouse:"",wedding:""}:{}),parents:p.parents.filter(id=>id!==selected.id)}))}))choose("self");
  }
  return <>
    <div className="tree-top">
      <div><h1>{editable?"My family":"Shared family tree"}</h1><p>{people.length} {people.length===1?"person":"people"} · {rows.length} {rows.length===1?"generation":"generations"} · {editable?own.viewers.length?"Shared":"Private":"View only"}</p></div>
      {shared.length>0 && <select aria-label="Choose tree" value={current.id||""} onChange={e=>{setParams({view:view||"tree",...(e.target.value?{owner:e.target.value}:{})});}}><option value="">My tree</option>{shared.map(t=><option key={t.id} value={t.id}>{t.people[0].name} · Shared</option>)}</select>}
      {editable && <><button onClick={()=>setSharing(!sharing)}><Share2/>Share</button>
        {!map && !timeline && !vault && legacy===null && <button className="solid" disabled={busy||uploading} onClick={()=>{warn("");setDraft({...empty,id:crypto.randomUUID(),parents:[]});requestAnimationFrame(()=>document.querySelector(".person")?.scrollIntoView({block:"nearest"}));}}><Plus/>Add person</button>}</>}
    </div>
    {editable && sharing && <section><h2>Share this tree <button onClick={()=>setSharing(false)}><X/></button></h2>
      <p>Ask a relative to copy their member ID from Private space. Confirm their ID before sharing. They can view all profiles, portraits, birthdays, marriages, shared places, migration routes, timeline stories and all vault files in this tree. They can also see capsule titles and read messages after release.</p>
      <form className="share-line" onSubmit={async e=>{e.preventDefault();if(await save({viewers:[...own.viewers,viewer.trim()]}))setViewer("");}}>
        <input aria-label="Member ID" required maxLength={128} placeholder="Member ID" value={viewer} onChange={e=>setViewer(e.target.value)}/>
        <button className="solid" disabled={busy||!viewer.trim()||viewer.trim()===uid||own.viewers.includes(viewer.trim())}>Allow viewing</button>
      </form>
      {own.viewers.map(id=><div key={id} className="share-line">{id}<button disabled={busy} onClick={()=>save({viewers:own.viewers.filter(v=>v!==id)})}>Revoke</button></div>)}
    </section>}
    <div className="tree-tabs">
      {[[TreeDeciduous,"tree","Tree"],[CalendarDays,"timeline","Timeline"],[Archive,"vault","Memory vault"],[Hourglass,"legacy","Time capsules"],[Globe2,"map","World map"]].map(([Icon,id,label])=>
        <button key={id} aria-pressed={id===(map?"map":timeline?"timeline":vault?"vault":legacy!==null?"legacy":"tree")} onClick={()=>setParams({view:id,...(source?{owner:source}:{})})}>{React.createElement(Icon)}{label}</button>)}
    </div>
    {envelopes?.owner===owner && envelopes.error && <p role="alert">Could not load time capsules. Check account access.</p>}
    {feed?.owner===owner && feed.error && <p role="alert">Could not load the vault. Check permissions and reload.</p>}
    {map ? <React.Suspense fallback={<p>Loading world map…</p>}><FamilyMap onSection={onSection} key={owner} tree={current} editable={editable} busy={busy} save={save} memories={memories} choose={choose} openVault={openVault} showTimeline={showTimeline} now={now} start={map}/></React.Suspense> : legacy!==null ? <Legacy key={owner} uid={owner} people={people} items={capsules} person={legacy} editable={editable} choose={choose} now={now} viewAll={()=>openLegacy()}/> : vault ? <Vault openMap={openMap} openLegacy={openLegacy} capsules={capsules} key={owner} uid={owner} people={people} items={memories} editable={editable} choose={choose} now={now} open={openVault} {...vault}/> : timeline ? <Timeline openMap={openMap} focusedId={timeline} memories={memories} openVault={openVault} key={source} tree={current} editable={editable} busy={busy} save={save} now={now} choose={choose}/> : <>
    <div className="tree-grid">
      <section className="tree-board">
        <div className="tree-tools"><TreeDeciduous/>Generations<button aria-label="Zoom out" onClick={()=>setZoom(Math.max(.4,scale-.2))}><Minus/></button><button onClick={()=>setZoom(zoom===null?1:null)}>{Math.round(scale*100)}%</button><button aria-label="Zoom in" onClick={()=>setZoom(Math.min(2,scale+.2))}><Plus/></button></div>
        <div className="tree-scroll"><div className="tree-map" style={{width,height,zoom:scale.toFixed(2)}}>
          <svg width={width} height={height} aria-hidden="true">{people.map(p=>p.parents.map(parent=>{
            const a=positions.get(parent),b=positions.get(p.id),mid=(a.y+b.y)/2;
            return <path key={parent+p.id} d={`M${a.x} ${a.y} V${mid} H${b.x} V${b.y}`} fill="none" stroke="#90b4a1" strokeWidth="2"/>;
          }))}</svg>
          {people.filter(p=>p.spouse && p.id<p.spouse).map(p=>{
            const a=positions.get(p.id),b=positions.get(p.spouse);
            return <span className="wedding-line" key={p.id} style={{left:(a.x+b.x)/2,top:a.y}} title={p.wedding?pretty(p.wedding):"Married"}><Heart/></span>;
          })}
          {people.map((p,index)=>{const {x,y}=positions.get(p.id);return <button key={p.id} aria-pressed={p.id===selected.id} style={{left:x,top:y}} onClick={()=>choose(p.id)}>
            <Portrait person={p} index={index}/><b>{p.name}</b><span>{p.id==="self"&&editable?"You":p.year?"Born "+p.year:"Family"}</span>
          </button>;})}
        </div></div>
      </section>
      <section className="person">
        {draft && editable ? <form onSubmit={submit}>
          <h2>{people.some(p=>p.id===draft.id)?"Edit person":"Add person"}<button type="button" aria-label="Cancel" onClick={()=>setDraft(null)}><X/></button></h2>
          <Portrait person={draft}/>
          <label>Profile photo<input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={async e=>{
            const file=e.target.files[0],id=draft.id;
            if(!file)return;
            setUploading(true);
            try{
              const photo=await thumbnail(file);
              setDraft(old=>old?.id===id?{...old,photo}:old);
              warn("");
            }catch{warn("Use a JPEG, PNG or WebP under 12 MB.");}finally{setUploading(false);}
          }}/></label>
          {draft.photo && <button type="button" onClick={()=>setDraft({...draft,photo:""})}>Remove photo</button>}
          <label>Birthday<input type="date" max={dateKey(now)} value={draft.birthday||""} onChange={e=>setDraft({...draft,birthday:e.target.value,year:e.target.value.slice(0,4)})}/></label>
          <label>Spouse<select value={draft.spouse||""} onChange={e=>setDraft({...draft,spouse:e.target.value,wedding:""})}>
            <option value="">No spouse linked</option>
            {people.filter(p=>p.id!==draft.id && (!p.spouse||p.spouse===draft.id)).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
          </select></label>
          {draft.spouse && <label>Wedding date<input type="date" max={dateKey(now)} value={draft.wedding||""} onChange={e=>setDraft({...draft,wedding:e.target.value})}/></label>}
          {["name","year","place","story"].map((key,i)=>key==="year"&&draft.birthday?null:<label key={key}>{["Full name","Birth year","Home town","Story"][i]}
            <input required={!i} maxLength={i===3?500:80} value={draft[key]} pattern={i===1?"[0-9]{4}":undefined} onChange={e=>setDraft({...draft,[key]:e.target.value})}/></label>)}
          {[0,1].map(i=><label key={i}>Parent {i+1}<select value={draft.parents[i]||""} onChange={e=>{const parents=[...draft.parents];parents[i]=e.target.value;setDraft({...draft,parents});}}>
            <option value="">None selected</option>{people.filter(p=>p.id!==draft.id).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>)}
          {warning && <p role="alert">{warning}</p>}
          <button disabled={busy||uploading} className="solid">Save person</button>
        </form> : <>
          <h2>Profile {editable && <button onClick={()=>{warn("");setDraft(selected);}}><Pencil/>Edit</button>}</h2>
          <Portrait person={selected} index={people.indexOf(selected)}/>
          <h3>{selected.name}</h3>
          {selected.year && <span><CalendarDays/>Born {selected.birthday?pretty(selected.birthday):selected.year}</span>}
          {selected.spouse && <button className="spouse" onClick={()=>choose(selected.spouse)}><Heart/> {people.find(p=>p.id===selected.spouse).name} · {selected.wedding?pretty(selected.wedding):"Married"}</button>}
          {selected.place && <span><MapPin/>{selected.place}</span>}
          <p>{selected.story}</p>
          <button className="profile-vault" onClick={()=>openVault(selected.id)}><Archive/>Memories ({memories.filter(m=>m.people.includes(selected.id)).length})<ChevronRight/></button>
          <button className="profile-vault" onClick={()=>openLegacy(selected.id)}><Hourglass/>Time capsules ({capsules.filter(c=>c.people.includes(selected.id)).length})<ChevronRight/></button>
          <button className="profile-vault" onClick={()=>openMap({person:selected.id})}><Globe2/>Places on the map<ChevronRight/></button>
          <h4>Parents & children</h4>
          {relatives.map(p=><button key={p.id} className="relation" onClick={()=>choose(p.id)}>{p.name}<span>{selected.parents.includes(p.id)?"Parent":"Child"}</span><ChevronRight/></button>)}
          {!relatives.length && <p>No links yet. {editable && "Add a child or edit this profile to select parents."}</p>}
          {editable && selected.id!=="self" && <button className="remove-person" disabled={busy} onClick={remove}>Remove person</button>}
        </>}
      </section>
    </div>
    <Celebrations people={people} now={now} choose={choose}/>
    </>}
  </>;
}
