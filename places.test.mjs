import {test} from "node:test";
import assert from "node:assert/strict";
import {countryPoint,tripPoint,matchingPlaces,findCities,isPoint} from "./src/places.js";
test("Travel country hints remain approximate",()=>{
 const point=tripPoint({countryCode:"pl"});
 assert.equal(point.approx,true);
 assert.equal(point.label,"Poland");
 assert.equal(isPoint(point),true);
 assert.equal(countryPoint("ZZ"),null);
 assert.equal(findCities([["Awasa",38,7]],"Hawassa").length,1);
});
test("Year filter includes homes spanning that year and preserves separate migrations",()=>{
 const place={type:"Home",to:countryPoint("ET"),until:"2016-09-10",people:["self"],memories:["m"]};
 const a={id:"a",date:"2011-06-02",place};
 const b={id:"b",date:"2016-09-11",place:{...place,type:"Move",from:place.to,to:countryPoint("PL")}};
 const events=[a,b,{date:"2020-01-01",title:"Story"}];
 assert.deepEqual(matchingPlaces(events,{year:"2015"}),[a]);
 assert.deepEqual(matchingPlaces(events,{type:"Move"}),[b]);
 assert.deepEqual(matchingPlaces(events,{memory:"m",person:"self"}),[b,a]);
 assert.deepEqual(matchingPlaces(events,{person:"other"}),[]);
 assert.deepEqual(matchingPlaces([{...b,place:{...b.place,from:null}}]),[]);
});
