import {geoCentroid,geoContains,geoArea} from "d3";
import {feature} from "topojson-client";
import atlas from "world-atlas/countries-110m.json" with {type:"json"};
import iso from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json" with {type:"json"};

iso.registerLocale(en);
export const regions=feature(atlas,atlas.objects.countries).features.filter(f=>f.id!=="010");
export const countries=Object.entries(iso.getNames("en")).map(([code,name])=>({code,name})).sort((a,b)=>a.name.localeCompare(b.name));
export const countryName=code=>iso.getName(code,"en")||code;
export const countryCode=f=>iso.numericToAlpha2(f.id);
export const types=["Trip","Home","Move","Memory"];
const centers=new Map();
for(const f of regions){
  const code=countryCode(f);
  if(!code)continue;
  const polygons=f.geometry.type==="MultiPolygon"?f.geometry.coordinates.map(coordinates=>({type:"Polygon",coordinates})):[f.geometry];
  const land=polygons.sort((a,b)=>geoArea(b)-geoArea(a))[0];
  const center=geoCentroid(land);
  centers.set(code,{code,label:countryName(code),xy:geoContains(land,center)?center:land.coordinates[0][0],approx:true});
}
export const countryPoint=code=>centers.get(code)||null;
export function isPoint(p){
  return p && typeof p.code==="string" && /^[A-Z]{2}$/.test(p.code) && typeof p.label==="string" &&
    Array.isArray(p.xy) && p.xy.length===2 && p.xy.every((n,i)=>Number.isFinite(n)&&Math.abs(n)<=(i?90:180));
}
export function mapped(e){
  const p=e.place;
  return !!(p && types.includes(p.type) && isPoint(p.to) && (!p.from||isPoint(p.from)) &&
    (p.type!=="Move"||p.from) && (!p.until||typeof p.until==="string") &&
    [p.people,p.memories].every(list=>Array.isArray(list)&&list.every(id=>typeof id==="string")));
}
export function matchingPlaces(events,{person="",type="",year="",memory=""}={}){
  return events.filter(mapped).filter(e=>{
    const p=e.place;
    const end=p.type==="Home"?(p.until||"9999"):e.date;
    return (!person||p.people.includes(person))&&(!type||type===p.type)&&
      (!year||(e.date.slice(0,4)<=year&&end.slice(0,4)>=year))&&(!memory||p.memories.includes(memory));
  }).sort((a,b)=>b.date.localeCompare(a.date));
}
export function tripPoint(trip){
  return countryPoint(trip.countryCode?.toUpperCase()||iso.getAlpha2Code(trip.destination||"","en"));
}
export function normalize(text){
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim().replace(/^hawassa$/,"awasa");
}
export function findCities(rows,term){
  const q=normalize(term);
  const hits=[];
  for(const row of rows){
    if(normalize(row[0]).startsWith(q))hits.push(row);
    if(hits.length===40)break;
  }
  return hits;
}
