import React,{useEffect,useMemo,useRef,useState} from "react";
import {ArrowRight,CalendarDays,ChevronLeft,ChevronRight,House,MapPin,Pause,Play,RotateCcw,SkipBack,SkipForward,X} from "lucide-react";
import {buildJourney,frameIndex,frameDuration,mapAt} from "../journey";
import {pretty} from "../portrait";
import {Portrait} from "./Timeline";
import Atlas from "./Atlas";
import "../styles/journey.css";

function titleOf(frame){
  if(frame.kind==="Birth")return frame.title+" was born";
  if(frame.kind==="Wedding")return frame.title+" got married";
  return frame.title||"A year in between";
}

export default function Journey({tree,memories,start,close,choose,openVault,showTimeline}){
  const [person,setPerson]=useState(start.person||"");
  const frames=useMemo(()=>buildJourney(tree,memories,person),[tree,memories,person]);
  const [position,setPosition]=useState(()=>frameIndex(frames,start.key,start.year));
  const index=Math.max(0,Math.min(position,frames.length-1));
  const frame=frames[index];
  const [playing,setPlaying]=useState(!!start.play);
  const [speed,setSpeed]=useState(1);
  const [progress,setProgress]=useState(0);
  const [photoIndex,setPhotoIndex]=useState(0);
  const player=useRef(null);
  const elapsed=useRef(0);
  const end=index===frames.length-1&&progress>=1;
  const reduced=useMemo(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches,[]);
  const {items,active}=useMemo(()=>mapAt(frames,index,person),[frames,index,person]);
  const years=useMemo(()=>[...new Set(frames.map(f=>f.year))],[frames]);
  useEffect(()=>{
    player.current?.scrollIntoView({block:"start"});
    const hide=()=>{if(document.hidden)setPlaying(false);};
    document.addEventListener("visibilitychange",hide);
    return ()=>document.removeEventListener("visibilitychange",hide);
  },[]);
  useEffect(()=>{
    if(!playing||!frame)return;
    let last=performance.now(),request;
    function tick(time){
      const delta=time-last;
      if(delta>=32){
        last=time;
        elapsed.current+=delta*speed;
        const amount=Math.min(1,elapsed.current/frameDuration(frame));
        setProgress(amount);
        if(amount===1){
          if(index<frames.length-1){
            elapsed.current=0;
            setProgress(0);setPhotoIndex(0);setPosition(index+1);
          }else setPlaying(false);
          return;
        }
      }
      request=requestAnimationFrame(tick);
    }
    request=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(request);
  },[playing,frame,index,speed,frames.length]);
  function seek(target,resume=false){
    elapsed.current=0;
    setProgress(0);setPhotoIndex(0);
    setPlaying(resume);setPosition(Math.max(0,Math.min(frames.length-1,target)));
  }
  const filter=<select value={person} aria-label="Journey for" onChange={e=>{setPerson(e.target.value);seek(0);}}>
    <option value="">All family</option>{tree.people.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
  </select>;
  if(!frame)return <section className="journey"><h2>Family journey<button onClick={()=>close()}><X/>Close</button></h2>{filter}<p>No dated entries yet. Add a birthday, a story, a vault memory or a place on the map.</p></section>;
  const p=frame.place;
  const file=frame.photos[photoIndex]||frame.photos[0]||(frame.kind==="Year"&&active.at(-1)?.photos[0]);
  const members=frame.members||tree.people.filter(m=>(p?.people||frame.people||[]).includes(m.id));
  const homes=[...new Set(active.map(e=>e.place.to.label))];
  const heading=frame.kind==="Year"&&homes.length?"At home in "+homes.join(" & "):titleOf(frame);
  const route=!!p?.from;
  const travel=reduced?1:Math.min(1,progress*1.35);
  const shown=items.find(e=>e.key===frame.key)||active.at(-1)||items[0];
  const previousYear=years[years.indexOf(frame.year)-1];
  const nextYear=years[years.indexOf(frame.year)+1];
  return <section className="journey" ref={player}>
    <div className="journey-head">
      <h2>Family journey</h2>{filter}
      <button onClick={()=>close(p?frame.id:undefined)}><X/>Close</button>
    </div>
    <div className="journey-stage">
      <div className="journey-map">
        <Atlas items={items} current={shown} playback={true} travel={route?travel:undefined} onSelect={id=>seek(frames.findIndex(f=>f.id===id&&f.place))}/>
        <div className="journey-year">{frame.year}</div>
        <div className="journey-homes"><House/>{homes.length?homes.join(" · "):"No home recorded"}</div>
      </div>
      <article key={frame.key} className="journey-card">
        {file?.cover?<button className="journey-photo" aria-label={"Open "+file.title} onClick={()=>openVault("",file.id)}><img alt={file.title} src={file.cover}/></button>:
          <div className="journey-portraits">{members.slice(0,3).map(m=><Portrait key={m.id} person={m}/>)}</div>}
        <div className="journey-copy">
          <div className="journey-date">{frame.kind==="Year"?"No new entries":pretty(frame.date)+" · "+(p?.type||frame.media||frame.kind)}</div>
          <h3>{heading}</h3>
          {p&&<div className="journey-route"><MapPin/>{p.from&&<>{p.from.label}<ArrowRight/></>}{p.to.label}</div>}
          {(frame.story||frame.description)&&<p>{frame.story||frame.description}</p>}
          {frame.photos.length>1&&<div className="journey-files">{frame.photos.map((m,i)=><button key={m.id} aria-pressed={i===photoIndex} onClick={()=>{setPlaying(false);setPhotoIndex(i);}}>{i+1}</button>)}</div>}
          {file&&!file.cover&&<button onClick={()=>openVault("",file.id)}>Open {file.kind.toLowerCase()} in vault <ArrowRight/></button>}
          {file?.cover&&<div className="map-members">{members.map(m=><button key={m.id} aria-label={"Open "+m.name} onClick={()=>choose(m.id)}><Portrait person={m}/></button>)}</div>}
          {frame.kind!=="Year"&&<button className="journey-link" onClick={()=>showTimeline(frame.key)}><CalendarDays/>View on timeline<ArrowRight/></button>}
        </div>
      </article>
    </div>
    <div className="journey-controls">
      <button aria-label="Previous event" disabled={!index} onClick={()=>seek(index-1)}><SkipBack/></button>
      <button className="journey-play" aria-label={end?"Replay journey":playing?"Pause journey":"Play journey"} onClick={()=>end?seek(0,true):setPlaying(!playing)}>{end?<RotateCcw/>:playing?<Pause/>:<Play/>}</button>
      <button aria-label="Next event" disabled={index===frames.length-1} onClick={()=>seek(index+1)}><SkipForward/></button>
      <div className="journey-track">
        <input type="range" min="0" max={frames.length} step="any" value={index+progress} aria-label="Journey position" onKeyDown={e=>{if(["ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();seek(index+(e.key==="ArrowLeft"?-1:1));}}} aria-valuetext={frame.year+" "+titleOf(frame)} onChange={e=>{
          const value=Number(e.target.value),target=Math.min(Math.floor(value),frames.length-1);
          seek(target);elapsed.current=(value-target)*frameDuration(frames[target]);setProgress(value-target);
        }} style={{"--done":100*(index+progress)/frames.length+"%"}}/>
        <div><span>{years[0]}</span><b>{frame.year}</b><span>{years.at(-1)}</span></div>
      </div>
      <select aria-label="Playback speed" value={speed} onChange={e=>setSpeed(Number(e.target.value))}>{[.5,1,1.5,2,4].map(n=><option key={n} value={n}>{n}×</option>)}</select>
    </div>
    <div className="journey-years">
      <button aria-label="Previous year" disabled={!previousYear} onClick={()=>seek(frameIndex(frames,null,previousYear))}><ChevronLeft/></button>
      <select aria-label="Jump to year" value={frame.year} onChange={e=>seek(frameIndex(frames,null,e.target.value))}>{years.map(y=><option key={y}>{y}</option>)}</select>
      <button aria-label="Next year" disabled={!nextYear} onClick={()=>seek(frameIndex(frames,null,nextYear))}><ChevronRight/></button>
      <span>{index+1} of {frames.length}</span>
      <button onClick={()=>seek(0)}><RotateCcw/>Restart</button>
    </div>
  </section>;
}
