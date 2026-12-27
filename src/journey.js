import {familyEvents} from "./familyEvents.js";
import {mapped} from "./places.js";

export function buildJourney(tree,memories,person=""){
  const events=familyEvents(tree,memories).filter(e=>!e.place||mapped(e))
    .filter(e=>!person||e.members?.some(m=>m.id===person)||e.people?.includes(person)||e.place?.people.includes(person))
    .sort((a,b)=>a.date.localeCompare(b.date));
  // A file already shown with a place on the same day needs only one stop.
  const linked=new Map();
  for(const event of events)for(const id of event.place?.memories||[]){
    linked.set(event.date+":"+id,event);
  }
  const frames=[];
  const files=new Map(memories.map(m=>[m.id,m]));
  for(const event of events){
    const paired=event.kind==="Memory"&&linked.get(event.date+":"+event.id);
    if(paired)continue;
    const year=Number(event.date.slice(0,4));
    const previous=frames.at(-1)?.year;
    // Large gaps may come from incomplete historical records.
    if(previous && year-previous<=150){
      for(let y=previous+1;y<year;y++){
        frames.push({year:y,date:y+"-12-31",key:"year:"+y,kind:"Year",photos:[]});
      }
    }
    const photos=event.kind==="Memory"?[event]:(event.place?.memories||[]).map(id=>files.get(id)).filter(Boolean);
    frames.push({...event,year,photos});
  }
  return frames;
}

export function frameIndex(frames,key,year){
  const found=frames.findIndex(f=>f.key===key||f.photos.some(m=>"memory:"+m.id===key&&m.date===f.date));
  if(found>=0)return found;
  if(year)return Math.max(0,frames.findIndex(f=>f.year>=Number(year)));
  return 0;
}

export function mapAt(frames,index,person=""){
  const date=frames[index]?.date;
  const homes=new Map(),history=[];
  for(const e of frames.slice(0,index+1)){
    if(!e.place)continue;
    const p=e.place;
    if(p.type==="Home"||p.type==="Move"){
      const ids=person?[person]:p.people.length?p.people:["family"];
      for(const id of ids)homes.set(id,e);
    }
    if(p.type!=="Home")history.push(e);
  }
  const active=[...new Set(homes.values())].filter(e=>!e.place.until||e.place.until>=date);
  const items=[...new Set([frames[index],...active,...history.reverse()])].filter(e=>e?.place);
  return {items,active};
}

export const frameDuration=frame=>frame.kind==="Year"?420:frame.place?.from?4600:3600;
