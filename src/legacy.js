export const partSize=786432;
export const recordingLimit=partSize*8;

export function releaseDate(original,year){
  const day=year+original.slice(4);
  const ms=Date.parse(day+"T00:00:00Z");
  if(!Number.isFinite(ms))throw Error("Invalid milestone date.");
  // Observe leap-day celebrations on February 28 in non-leap years.
  return new Date(ms).toISOString().slice(0,10)===day?ms:ms-86400000;
}

export function nextYear(original,now){
  const year=now.getUTCFullYear();
  return releaseDate(original,year)>now.getTime()?year:year+1;
}

export function orderCapsules(list,now){
  const sealed=list.filter(c=>c.release>now).sort((a,b)=>a.release-b.release);
  const ready=list.filter(c=>c.release<=now).sort((a,b)=>b.release-a.release);
  return {sealed,ready};
}
