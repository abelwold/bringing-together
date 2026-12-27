export function generations(people) {
  const depths=new Map(), byId=new Map(people.map(p=>[p.id,p]));
  if (!people.length || byId.size!==people.length || people.length>500) throw Error("Invalid tree");
  const groups=new Map();
  for(const p of people){
    if(groups.has(p.id)) continue;
    const pair=[p];
    if(p.spouse){
      const partner=byId.get(p.spouse);
      if(!partner || partner===p || partner.spouse!==p.id || partner.wedding!==p.wedding) throw Error("Invalid spouse");
      pair.push(partner);
    }
    for(const member of pair) groups.set(member.id,pair);
  }
  function depth(pair,path){
    if(!pair || path.has(pair)) throw Error("Invalid parent links");
    if(depths.has(pair))return depths.get(pair);
    path.add(pair);
    const level=Math.max(0,...pair.flatMap(p=>p.parents.map(id=>1+depth(groups.get(id),path))));
    path.delete(pair);
    depths.set(pair,level);
    return level;
  }
  const rows=[];
  for(const pair of new Set(groups.values())){
    const level=depth(pair,new Set());
    (rows[level]??=[]).push(...pair);
  }
  return rows;
}

export function linkPartner(people,person){
  const partner=people.find(p=>p.id===person.spouse);
  if(person.spouse && (!partner || partner.id===person.id || (partner.spouse && partner.spouse!==person.id)))throw Error("Choose an available spouse.");
  const updated={...person,spouse:partner?.id||"",wedding:partner?person.wedding||"":""};
  const next=people.map(p=>{
    if(p.id===person.id)return updated;
    if(p===partner)return {...p,spouse:person.id,wedding:updated.wedding};
    if(p.spouse===person.id)return {...p,spouse:"",wedding:""};
    return p;
  });
  if(!people.some(p=>p.id===person.id))next.push(updated);
  return next;
}

export function dateKey(date){
  return [date.getFullYear(),date.getMonth()+1,date.getDate()].map(n=>String(n).padStart(2,"0")).join("-");
}
const validDate=value=>typeof value==="string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && dateKey(new Date(value+"T12:00"))===value;
export function validTree(data) {
  try {
    if(!Array.isArray(data.people) || !Array.isArray(data.viewers)) return false;
    if(!data.viewers.every(id=>typeof id==="string") || data.people.length>500) return false;
    if(!data.people.every(p=>typeof p.id==="string" && typeof p.name==="string" &&
      typeof p.year==="string" && typeof p.place==="string" && typeof p.story==="string" &&
      (!p.photo || (typeof p.photo==="string" && p.photo.startsWith("data:image/jpeg;base64,"))) &&
      (!p.birthday || validDate(p.birthday)) && (!p.wedding || validDate(p.wedding)) &&
      Array.isArray(p.parents) && p.parents.length<=2)) return false;
    if(!(data.events??[]).every(e=>validDate(e.date) && [e.id,e.title,e.story].every(v=>typeof v==="string")))return false;
    generations(data.people);
    return true;
  } catch {return false;}
}

export function milestones(people){
  const result=[];
  for(const p of people){
    if(p.birthday)result.push({date:p.birthday,title:p.name,kind:"Birth",members:[p]});
    if(p.wedding && p.id<p.spouse){
      const partner=people.find(q=>q.id===p.spouse);
      result.push({date:p.wedding,title:p.name+" & "+partner.name,kind:"Wedding",members:[p,partner]});
    }
  }
  return result;
}

export function celebrations(people,now){
  const today=dateKey(now);
  return milestones(people).map(event=>{
    let year=now.getFullYear();
    const monthDay=event.date.slice(4);
    if(year+monthDay<today)year++;
    const next=year+monthDay;
    return {...event,next:validDate(next)?next:year+"-02-28",years:year-Number(event.date.slice(0,4))};
  }).sort((a,b)=>a.next.localeCompare(b.next));
}
