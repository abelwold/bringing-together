import {uploadsEnabled} from "../uploads";
import React,{useEffect,useRef,useState} from "react";
import {collection,doc,deleteDoc,setDoc,updateDoc} from "firebase/firestore";
import {ref,deleteObject,getBlob,uploadBytesResumable} from "firebase/storage";
import {Globe2,Hourglass,Camera,Clapperboard,Mail,Mic,Plus,Play,Square,X,Search,Download,Pencil,Trash2} from "lucide-react";
import {db,storage} from "../firebase";
import {dateKey} from "../tree";
import {pretty} from "../portrait";
import {Portrait} from "./Timeline";
import {filterMemories,formats,makeCover,maxBytes,mediaType} from "../media";
import "../styles/vault.css";

const icons={Photo:Camera,Video:Clapperboard,Voice:Mic,Letter:Mail};
const labels={Photo:"Photos",Video:"Videos",Voice:"Voice recordings",Letter:"Letters"};
const mediaRef=(uid,id)=>ref(storage,"vault/"+uid+"/"+id);
const entry=(uid,id)=>doc(db,"trees",uid,"memories",id);

export function Recorder({onFile,limit=maxBytes}){
  const [recording,setRecording]=useState(false),[error,setError]=useState("");
  const recorder=useRef(null),active=useRef(false);
  useEffect(()=>{
    active.current=true;
    return ()=>{
      active.current=false;
      recorder.current?.stream.getTracks().forEach(t=>t.stop());
    };
  },[]);
  async function start(){
    setError("");
    let stream;
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:true});
      const release=()=>stream.getTracks().forEach(t=>t.stop());
      if(!active.current)return release();
      const r=new MediaRecorder(stream);
      recorder.current=r;
      const chunks=[];
      let bytes=0;
      r.ondataavailable=e=>{
        chunks.push(e.data);
        bytes+=e.data.size;
        if(bytes>limit && r.state==="recording")r.stop();
      };
      r.onstop=()=>{
        release();
        if(!active.current)return;
        setRecording(false);
        if(bytes>limit)return setError("Recording exceeded "+limit/1048576+" MiB. Please record a shorter message.");
        onFile(new Blob(chunks,{type:r.mimeType||chunks[0]?.type}));
      };
      r.onerror=()=>{release();setRecording(false);setError("Recording failed. Try uploading audio instead.");};
      r.start(1000);
      setRecording(true);
    }catch{
      stream?.getTracks().forEach(t=>t.stop());
      setError("Microphone unavailable. Allow microphone access or upload an audio file.");
    }
  }
  return <><button type="button" className="record" onClick={()=>recording?recorder.current.stop():start()}>
    {recording?<><Square/>Stop recording</>:<><Mic/>Record a voice memory</>}
  </button>{error && <p role="alert">{error}</p>}</>;
}

export function AudioPreview({file}){
  const [src,setSrc]=useState();
  useEffect(()=>{const url=URL.createObjectURL(file);setSrc(url);return ()=>URL.revokeObjectURL(url);},[file]);
  return <audio controls src={src}/>;
}

function Editor({uid,people,initial,person,close,now}){
  const [draft,setDraft]=useState(initial||{kind:"Photo",title:"",date:dateKey(now),description:"",people:person?[person]:[]});
  const [file,setFile]=useState(null), [progress,setProgress]=useState(null),[error,setError]=useState("");
  const task=useRef(null);
  const saving=progress!==null;
  const change=fields=>setDraft(old=>({...old,...fields}));
  async function submit(e){
    e.preventDefault();
    if(saving||!draft.title.trim())return;
    setError("");setProgress(0);
    const fields={title:draft.title.trim(),date:draft.date,description:draft.description,people:draft.people};
    let uploaded;
    try{
      if(initial)await updateDoc(entry(uid,initial.id),fields);
      else {
        const mime=mediaType(draft.kind,file);
        const cover=await makeCover(file,mime);
        const record=doc(collection(db,"trees",uid,"memories"));
        const target=mediaRef(uid,record.id);
        const upload=uploadBytesResumable(target,file,{contentType:mime});
        task.current=upload;
        upload.on("state_changed",s=>setProgress(Math.round(s.bytesTransferred/s.totalBytes*100)),()=>{});
        await upload;
        uploaded=target;
        await setDoc(record,{...fields,kind:draft.kind,mime,cover});
      }
      close();
    }catch(err){
      let message=err.code==="storage/canceled"?"Upload canceled.":err.code?"Unable to save. Check your connection and permissions.":err.message;
      if(uploaded)try{await deleteObject(uploaded);}catch{message+=" The uploaded file may still be in storage.";}
      setError(message);
    }finally{setProgress(null);task.current=null;}
  }
  return <section className="vault-form"><h2>{initial?"Edit memory":"Add a memory"}<button disabled={saving} aria-label="Close form" onClick={close}><X/></button></h2>
    <p>Everyone who can view this tree will see this memory, even without tags.</p>
    <form onSubmit={submit}><fieldset disabled={saving}>
      {!initial && <>
        <div className="vault-filters">{Object.keys(icons).map(k=><button type="button" key={k} aria-pressed={draft.kind===k} onClick={()=>{change({kind:k});setFile(null);setError("");}}>{React.createElement(icons[k])}{k}</button>)}</div>
        <label>{draft.kind==="Letter"?"Photograph or PDF scan of a handwritten letter":"Choose a file"} · Up to 100 MB
          <input key={draft.kind} type="file" accept={formats[draft.kind].join(",")} onChange={e=>setFile(e.target.files[0])}/></label>
        {draft.kind==="Voice" && <><Recorder onFile={setFile}/>{file && <AudioPreview file={file}/>}</>}
      </>}
      <label>Title<input required maxLength={100} value={draft.title} onChange={e=>change({title:e.target.value})}/></label>
      <label>Memory date<input required type="date" max={dateKey(now)} value={draft.date} onChange={e=>change({date:e.target.value})}/></label>
      <label>What do you remember?<textarea rows="3" maxLength={2000} value={draft.description} onChange={e=>change({description:e.target.value})}/></label>
      <b>Tag family members</b>
      <div className="vault-tags">{people.map(p=><button type="button" key={p.id} aria-pressed={draft.people.includes(p.id)} onClick={()=>change({people:draft.people.includes(p.id)?draft.people.filter(id=>id!==p.id):[...draft.people,p.id]})}><Portrait person={p}/>{p.name}</button>)}</div>
      <button className="solid" disabled={!draft.title.trim()||(!initial&&!file)}>{saving?"Saving… "+progress+"%":"Save memory"}</button>
    </fieldset></form>
    {saving && task.current && <button onClick={()=>task.current.cancel()}>Cancel upload</button>}
    {error && <p role="alert">{error}</p>}
  </section>;
}

function Media({uid,item}){
  const [url,setUrl]=useState(""),[failed,setFailed]=useState(false);
  useEffect(()=>{
    let active=true,src;
    getBlob(mediaRef(uid,item.id),maxBytes).then(blob=>{
      if(active){src=URL.createObjectURL(blob);setUrl(src);}
    }).catch(()=>setFailed(true));
    return ()=>{active=false;if(src)URL.revokeObjectURL(src);};
  },[uid,item.id]);
  if(!url)return <p role="status">{failed?"Unable to load this file. Check access and storage settings.":"Loading memory…"}</p>;
  return <div className="vault-media">
    {item.kind==="Video"?<video controls playsInline src={url}/>:item.kind==="Voice"?<audio controls src={url}/>:
      item.mime==="application/pdf"?<iframe title="Scanned letter" src={url}/>:<img src={url} alt={item.title}/>}
    <a download={item.title+"."+item.mime.split("/")[1]} href={url}><Download/>Download original</a>
  </div>;
}

export default function Vault({uid,people,items,editable,choose,person,selected,open,now,openLegacy,capsules,openMap}){
  const [kind,setKind]=useState(""),[search,setSearch]=useState(""),[editing,setEditing]=useState(false);
  const [error,setError]=useState("");
  const item=items.find(m=>m.id===selected);
  const results=filterMemories(items,kind,person,search);
  async function remove(){
    if(!confirm("Delete this memory and its file from the shared vault?"))return;
    try{
      try{await deleteObject(mediaRef(uid,item.id));}catch(e){if(e.code!=="storage/object-not-found")throw e;}
      await deleteDoc(entry(uid,item.id));
      open(person);
    }catch{setError("Could not finish deleting the memory. Try again.");}
  }
  if(editing && editable)return <Editor uid={uid} people={people} initial={item} person={person} now={now} close={()=>setEditing(false)}/>;
  if(item)return <section className="vault-detail">
    <h2>{item.title}<button onClick={()=>open(person)}><X/>Close</button></h2>
    <p>{item.kind} · {pretty(item.date)}</p><Media key={item.id} uid={uid} item={item}/>
    <p>{item.description}</p>
    <button className="profile-vault" onClick={()=>openMap({memory:item.id})}><Globe2/>Find on family map</button>
    <div className="vault-tags">{people.filter(p=>item.people.includes(p.id)).map(p=><button key={p.id} onClick={()=>choose(p.id)}><Portrait person={p}/>{p.name}</button>)}</div>
    {editable && <div className="vault-filters"><button onClick={()=>setEditing(true)}><Pencil/>Edit</button><button onClick={remove}><Trash2/>Delete</button></div>}
    {error&&<p role="alert">{error}</p>}
  </section>;
  return <div className="vault">
    <div className="vault-heading"><h2>Family memory vault</h2><button className="vault-legacy" onClick={()=>openLegacy(person)}><Hourglass/>Time capsules ({capsules.filter(c=>!person||c.people.includes(person)).length})</button>{editable && (uploadsEnabled ? <button className="solid" onClick={()=>setEditing(true)}><Plus/>Add memory</button> : <span>Uploads are awaiting file storage setup.</span>)}</div>
    <div className="vault-tools">
      <div className="vault-filters">{["",...Object.keys(icons)].map(k=><button key={k} aria-pressed={k===kind} onClick={()=>setKind(k)}>{k?labels[k]:"All memories"}</button>)}</div>
      <label><Search/><input placeholder="Search memories" aria-label="Search memories" value={search} onChange={e=>setSearch(e.target.value)}/></label>
      <select aria-label="Filter by person" value={person} onChange={e=>open(e.target.value)}><option value="">All people</option>{people.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
    </div>
    <div className="vault-gallery">{results.map(m=>{
      const tagged=people.filter(p=>m.people.includes(p.id));
      return <button className="vault-card" key={m.id} onClick={()=>open(person,m.id)}>
        <div className={"vault-cover "+m.kind}>
          {m.cover?<img src={m.cover} alt=""/>:m.kind==="Voice"?<div className="sound-bars" aria-hidden="true">{Array.from({length:48},(_,i)=><span key={i} style={{height:9+Math.abs(Math.sin(i*.33)*Math.cos(i*1.12))*65}}/>)}</div>:React.createElement(icons[m.kind])}
          <span>{React.createElement(icons[m.kind])}{m.kind}</span>
          {["Voice","Video"].includes(m.kind)&&<i><Play/></i>}
        </div>
        <div className="vault-caption"><b>{m.title}</b><div>{pretty(m.date)}<span className="faces">{tagged.slice(0,3).map(p=><Portrait key={p.id} person={p}/>)}{tagged.length>3&&<i>+{tagged.length-3}</i>}</span></div></div>
      </button>;
    })}</div>
    {!results.length && <p>{items.length?"No matching memories. Try another person or filter.":"No memories yet. Photos, videos, voice recordings and handwritten letters will appear here."}</p>}
  </div>;
}
