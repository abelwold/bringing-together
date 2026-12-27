import React,{useEffect,useMemo,useRef,useState} from "react";
import {geoInterpolate,geoNaturalEarth1,geoPath,geoGraticule10,select,zoom,zoomIdentity} from "d3";
import {House,Plane,Camera,MoveRight,Plus,Minus,Maximize2} from "lucide-react";
import {regions,countryCode,countryName} from "../places";

const projection=geoNaturalEarth1().scale(181).translate([500,266]);
const path=geoPath(projection);
const land=regions.map(f=>({code:countryCode(f),d:path(f)}));
const grid=path(geoGraticule10());
const icons={Home:House,Move:MoveRight,Memory:Camera,Trip:Plane};

const Geography=React.memo(function Geography({items,setHover}){
  const visited=new Set(items.flatMap(e=>[e.place.to.code,e.place.from?.code]));
  return <>
    <path d={grid} fill="none" stroke="#c6deda" strokeWidth=".7" vectorEffect="non-scaling-stroke"/>
    {land.map(({code,d},i)=><path key={i} d={d} fill={code && visited.has(code)?"#85b9a2":"#fffdf3"} stroke="#c1d3c8" strokeWidth=".75" vectorEffect="non-scaling-stroke"
      onMouseEnter={()=>setHover(code?countryName(code):"")} onMouseLeave={()=>setHover("")}/>)}
  </>;
});

function MovingRoute({place,progress,scale}){
  const along=geoInterpolate(place.from.xy,place.to.xy);
  const point=along(progress);
  const [x,y]=projection(point);
  return <g className="moving-route" pointerEvents="none">
    <path d={path({type:"LineString",coordinates:[place.from.xy,point]})} stroke="#e67936" strokeWidth="4" fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke"/>
    <g transform={"translate("+x+","+y+") scale("+1/scale+")"}>
      <circle r="16" fill="#e67936" opacity=".23"/>
      <circle r="7" stroke="white" fill="#d75c1b" strokeWidth="3"/>
    </g>
  </g>;
}

export default function Atlas({items,current,onSelect,playback=false,travel}){
  const svg=useRef(null),controls=useRef(null);
  const [transform,setTransform]=useState(zoomIdentity);
  const [size,setSize]=useState({w:1000,h:480});
  const [hover,setHover]=useState("");
  useEffect(()=>{
    const node=svg.current;
    const z=zoom().scaleExtent([1,60]).translateExtent([[-130,-100],[1130,600]])
      .filter(e=>e.type!=="wheel"||e.ctrlKey)
      .on("zoom",e=>setTransform(e.transform));
    controls.current=z;
    select(node).call(z);
    const observer=new ResizeObserver(()=>setSize({w:node.clientWidth,h:node.clientHeight}));
    observer.observe(node);
    return ()=>{observer.disconnect();select(node).on(".zoom",null);};
  },[]);
  const routes=useMemo(()=>items.filter(e=>e.place.from).map(e=>({id:e.id,type:e.place.type,
    d:path({type:"LineString",coordinates:[e.place.from.xy,e.place.to.xy]})})),[items]);
  const fit=Math.min(size.w/1000,size.h/480);
  function screen(xy){
    const [x,y]=transform.apply(projection(xy));
    return {left:(x-500)*fit+size.w/2,top:(y-240)*fit+size.h/2};
  }
  function focus(point,k){
    const [x,y]=projection(point.xy);
    select(svg.current).call(controls.current.transform,zoomIdentity.translate(500,240).scale(k).translate(-x,-y));
  }
  const points=[];
  for(const item of items){
    for(const point of [item.place.to,item.place.from].filter(Boolean)){
      const pos=screen(point.xy);
      const group=points.find(g=>Math.hypot(g.left-pos.left,g.top-pos.top)<27);
      if(!group)points.push({...pos,point,items:[item]});
      else if(!group.items.includes(item))group.items.push(item);
    }
  }
  const selected=current?.place.to;
  return <div className="atlas">
    <svg ref={svg} className="atlas-svg" viewBox="0 0 1000 480" aria-label="World map. Drag to pan, use the buttons to zoom.">
      <g transform={transform.toString()}>
        <Geography items={items} setHover={setHover}/>
        {routes.map(r=><path key={r.id} d={r.d} fill="none" stroke={r.type==="Move"?"#c26b30":"#287366"} opacity={playback&&current?.id!==r.id?0.45:1} strokeWidth={current?.id===r.id?3:2} strokeDasharray={r.type==="Move"?"7 4":"3 5"} vectorEffect="non-scaling-stroke" strokeLinecap="round"/>)}
        {travel!==undefined&&current?.place.from&&<MovingRoute place={current.place} progress={travel} scale={transform.k*fit||1}/>}
      </g>
    </svg>
    {points.map((group,i)=>{
      const active=group.items.includes(current)&&group.items.some(e=>e.place.to===selected)&&Math.hypot(group.left-screen(selected.xy).left,group.top-screen(selected.xy).top)<28;
      const item=active?current:group.items[0];
      const label=group.point.label;
      return <button key={i} className={"atlas-pin pin-"+item.place.type+(active?" pin-active":"")} style={{left:group.left,top:group.top}}
        title={label} aria-label={label+" · "+group.items.length+" events"} onClick={()=>{
          const next=group.items[(group.items.indexOf(current)+1)%group.items.length];
          onSelect(next.id);
          if(group.items.length>1)focus(group.point,Math.min(50,transform.k*2.7));
        }}>
        {React.createElement(icons[item.place.type])}
        {group.items.length>1&&<sup>{group.items.length}</sup>}
        <span>{active?selected.label:label}</span>
      </button>;
    })}
    <div className="atlas-controls">
      <button aria-label="Zoom in" onClick={()=>select(svg.current).call(controls.current.scaleBy,1.7)}><Plus/></button>
      <button aria-label="Zoom out" onClick={()=>select(svg.current).call(controls.current.scaleBy,1/1.7)}><Minus/></button>
      <button aria-label="Show entire world" onClick={()=>select(svg.current).call(controls.current.transform,zoomIdentity)}><Maximize2/></button>
    </div>
    {hover&&<span className="atlas-hover">{hover}</span>}
    {selected&&!playback&&<button className="atlas-find" onClick={()=>focus(selected,5)}>Locate {selected.label}</button>}
  </div>;
}
