import {milestones} from "./tree.js";

// Timeline and playback share stable identities, including events with no map pin.
export function familyEvents(tree,memories){
  return [
    ...memories.map(m=>({...m,media:m.kind,kind:"Memory",key:"memory:"+m.id})),
    ...milestones(tree.people).map(m=>({...m,key:m.kind+":"+m.members[0].id})),
    ...(tree.events||[]).map(e=>({...e,kind:e.place?"Place":"Story",key:"event:"+e.id}))
  ];
}
