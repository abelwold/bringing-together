import React,{useEffect,useState} from "react";
import {getDocs} from "firebase/firestore";
import {Link} from "react-router-dom";
import {WorldMap} from "react-svg-worldmap";
import {records} from "../private";
import DashboardReminders from "./DashboardReminders";
import ResidenceHistory from "./ResidenceHistory";

export default function TravelInsights(){
  const [trips,setTrips]=useState(null);
  const [person,setPerson]=useState("");
  const [chart,setChart]=useState("Map");
  useEffect(()=>{
    let active=true;
    getDocs(records("travels")).then(result=>{
      if(active)setTrips(result.docs.map(d=>d.data()));
    }).catch(()=>{if(active)setTrips(false);});
    return ()=>{active=false;};
  },[]);
  if(!trips)return <p role="status">{trips===null?"Loading trips…":"Travel records unavailable."}</p>;
  const filtered=trips.filter(t=>!person||t.traveler===person);
  const countries=new Map();
  for(const t of filtered){
    const value=(countries.get(t.destination)?.value||0)+(Number(t.visits)||1);
    countries.set(t.destination,{name:t.destination,country:t.countryCode,value});
  }
  const data=[...countries.values()].sort((a,b)=>b.value-a.value);
  const total=data.reduce((sum,d)=>sum+d.value,0);
  let edge=0;
  const colors=data.map((d,i)=>{
    const start=edge;
    edge+=100*d.value/total;
    d.color="hsl("+((162+i*137)%360)+" 39% 43%)";
    return d.color+" "+start+"% "+edge+"%";
  });
  return <>
    <h2>My destinations</h2>
    <p>{filtered.length} trips · {countries.size} countries</p>
    <div className="d-flex flex-wrap gap-2 mb-3">
      <select className="form-select w-auto" aria-label="Traveler" value={person} onChange={e=>setPerson(e.target.value)}>
        <option value="">All travelers</option>
        {[...new Set(trips.map(t=>t.traveler).filter(Boolean))].map(name=><option key={name}>{name}</option>)}
      </select>
      {["Map","Bar","Pie"].map(label=><button key={label} aria-pressed={chart===label} onClick={()=>setChart(label)} className={chart===label?"btn btn-success":"btn btn-outline-success"}>{label}</button>)}
    </div>
    {!data.length?<p><Link to="/travel/add">Add your first trip</Link> to see your destinations.</p>:<>
      {chart==="Map" && <WorldMap color="#164f42" size="responsive" data={data.filter(d=>d.country)}/>}
      {chart==="Pie" && <div style={{margin:"20px auto",width:"min(240px,90%)",aspectRatio:1,borderRadius:"50%",background:"conic-gradient("+colors.join(",")+")"}}/>}
      {data.map(d=><div key={d.name} className="my-2">
        <span style={{borderLeft:"8px solid "+d.color,paddingLeft:8}}>{d.name} · {d.value}</span>
        {chart==="Bar"&&<div style={{width:100*d.value/data[0].value+"%",height:12,borderRadius:6,background:d.color}}/>}
      </div>)}
    </>}
    <details className="mt-4"><summary>Residence history and reminders</summary><ResidenceHistory/><DashboardReminders/></details>
  </>;
}
