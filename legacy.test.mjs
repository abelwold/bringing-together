import {test} from "node:test";
import assert from "node:assert/strict";
import {nextYear,releaseDate,orderCapsules} from "./src/legacy.js";

test("Midnight UTC moves a capsule from sealed to ready",()=>{
  const release=releaseDate("1994-08-18",2030);
  assert.equal(release,Date.UTC(2030,7,18));
  const capsule={release};
  assert.deepEqual(orderCapsules([capsule],release-1).sealed,[capsule]);
  assert.deepEqual(orderCapsules([capsule],release).ready,[capsule]);
  assert.equal(nextYear("1994-08-18",new Date(release)),2031);
  assert.equal(nextYear("1994-08-18",new Date(release-1)),2030);
});
test("Leap-day releases use February 28 in ordinary years",()=>{
  assert.equal(releaseDate("2000-02-29",2027),Date.UTC(2027,1,28));
  assert.equal(releaseDate("2000-02-29",2028),Date.UTC(2028,1,29));
});
