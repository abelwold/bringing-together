import {test} from "node:test";
import assert from "node:assert/strict";
import {mediaType,filterMemories,maxBytes} from "./src/media.js";

test("Vault accepts supported files and rejects mismatched or oversized uploads",()=>{
  for(const [kind,type] of Object.entries({Photo:"image/png",Video:"video/mp4",Voice:"audio/webm;codecs=opus",Letter:"application/pdf"})){
    assert.equal(mediaType(kind,{type,size:100}),type.split(";")[0]);
    assert.throws(()=>mediaType(kind,{type,size:maxBytes+1}));
  }
  assert.throws(()=>mediaType("Letter",{type:"text/html",size:5}));
  assert.throws(()=>mediaType("Video",{type:"image/jpeg",size:5}));
  assert.throws(()=>mediaType("Photo",{type:"image/jpeg",size:0}));
});
test("Filters intersect dates' original order with tagged people, title and description",()=>{
  const items=[{kind:"Photo",title:"Reunion",description:"Lake",people:["a","b"]},{kind:"Voice",title:"Lake",description:"",people:["b"]}];
  assert.deepEqual(filterMemories(items,"","a"," LAKE "),[items[0]]);
  assert.deepEqual(filterMemories(items,"Voice","b","lake"),[items[1]]);
  assert.deepEqual(filterMemories(items,"Voice","a",""),[]);
});
