import {test} from "node:test";
import assert from "node:assert/strict";
import {generations,validTree} from "./src/tree.js";

const person=(id,...parents)=>({id,name:id,year:"",story:"",place:"",parents});
test("Two parents, siblings and a grandchild",()=>{
  const people=[person("me","a","b"),person("a"),person("b"),person("sibling","a","b"),person("child","me")];
  assert.deepEqual(generations(people).map(row=>row.map(p=>p.id)),[["a","b"],["me","sibling"],["child"]]);
  assert.ok(validTree({people,viewers:["member"]}));
});
test("Reject circular relationships, unknown parents and duplicate IDs",()=>{
  for(const people of [[person("a","b"),person("b","a")],[person("a","missing")],[person("a"),person("a")]]){
    assert.equal(validTree({people,viewers:[]}),false);
  }
});
import {linkPartner,celebrations,milestones} from "./src/tree.js";
test("Spouses align, share a wedding, and unlink together",()=>{
  const people=[person("a","parent"),person("parent"),person("b")];
  const paired=linkPartner(people,{...people[0],spouse:"b",wedding:"2016-01-03"});
  assert.equal(paired[2].spouse,"a");
  assert.deepEqual(generations(paired)[1].map(p=>p.id),["a","b"]);
  assert.equal(milestones(paired).length,1);
  assert.equal(celebrations(paired,new Date(2026,11,30))[0].next,"2027-01-03");
  const single=linkPartner(paired,{...paired[0],spouse:""});
  assert.equal(single[2].wedding,"");
  assert.equal(milestones(single).length,0);
  assert.throws(()=>generations(linkPartner(people,{...people[0],spouse:"parent"})));
});
test("Birthdays include today, skip unknown days and handle leap days",()=>{
  const people=[{...person("a"),birthday:"2000-02-29"},person("b")];
  assert.equal(celebrations(people,new Date(2027,1,28))[0].next,"2027-02-28");
  assert.equal(celebrations(people,new Date(2027,2,1))[0].next,"2028-02-29");
  assert.equal(validTree({people,viewers:[],events:[{date:"2026-02-30"}]}),false);
});
