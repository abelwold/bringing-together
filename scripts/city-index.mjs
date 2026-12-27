import {createRequire} from "node:module";
import {mkdirSync,writeFileSync} from "node:fs";
// GeoNames via cities.json, CC BY 4.0. Group by country so editing one
// destination doesn't require loading the entire world gazetteer.
const cities=createRequire(import.meta.url)("cities.json");
const groups=new Map();
for(const {name,lat,lng,country,admin1} of cities){
  if(!/^[A-Z]{2}$/.test(country))continue;
  if(!groups.has(country))groups.set(country,[]);
  groups.get(country).push([name,Number(lng),Number(lat),admin1]);
}
mkdirSync("public/city-index",{recursive:true});
for(const [country,rows] of groups){
  rows.sort((a,b)=>a[0].localeCompare(b[0]));
  writeFileSync("public/city-index/"+country+".json",JSON.stringify(rows));
}
