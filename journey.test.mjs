import {test} from "node:test";
import assert from "node:assert/strict";
import {buildJourney,mapAt,frameIndex} from "./src/journey.js";

const point=(label,xy)=>({label,xy,code:"ET"});
const old=point("Hawassa",[38.47,7.06]),town=point("Addis Ababa",[38.74,9]);
const event=(id,date,type,to,from,people,memories=[])=>({id,date,story:"",title:id,place:{to,from,people,type,memories}});
const family={people:[{id:"a",name:"A",birthday:"2000-02-04",spouse:"b",wedding:"2022-03-05"},
  {id:"b",name:"B",spouse:"a",wedding:"2022-03-05"}],
 events:[event("home","2019-01-01","Home",old,null,["a","b"]),
 event("move","2021-01-01","Move",town,old,["a"],["m"]),
 event("visit","2021-09-10","Trip",old,null,["a"])]};
const photos=[{kind:"Photo",id:"m",date:"2021-01-01",people:["a"]}];
test("Milestones, quiet years and same-day memory links appear in sequence",()=>{
 const frames=buildJourney(family,photos);
 assert.equal(frames[0].kind,"Birth");
 assert.equal(frames.at(-1).kind,"Wedding");
 assert.equal(frames.filter(f=>f.year===2021).length,2);
 assert.equal(frames[frameIndex(frames,null,2020)].kind,"Year");
 const index=frameIndex(frames,"memory:m");
 assert.equal(frames[index].id,"move");
 assert.equal(frames[index].photos[0],photos[0]);
 assert.deepEqual(mapAt(frames,index-1).items.map(e=>e.id),["home"]);
 assert.equal(mapAt(frames,index+1).active.length,2);
});
test("People who stay behind keep their homes and a trip is not a move",()=>{
 const a=buildJourney(family,photos,"a"),b=buildJourney(family,photos,"b");
 assert.equal(mapAt(a,a.length-1,"a").active[0].id,"move");
 assert.equal(mapAt(b,b.length-1,"b").active[0].id,"home");
 assert.equal(b.some(e=>e.id==="move"),false);
 assert.equal(b.at(-1).kind,"Wedding");
});
test("An ended residence disappears, no invented locations for empty trees",()=>{
 const residence=event("h","2019-01-01","Home",town,null,[]);
 residence.place.until="2019-10-25";
 const frames=buildJourney({people:[],events:[residence,{id:"s",date:"2021-01-01",story:""}]},[]);
 assert.equal(mapAt(frames,1).active.length,0);
 assert.deepEqual(buildJourney({people:[]},[]),[]);
});
