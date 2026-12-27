export const formats={
  Photo:["image/jpeg","image/png","image/webp"],
  Video:["video/mp4","video/webm","video/quicktime"],
  Voice:["audio/mpeg","audio/mp4","audio/webm","audio/ogg","audio/wav","audio/x-wav","audio/x-m4a","audio/aac"],
  Letter:["image/jpeg","image/png","image/webp","application/pdf"]
};
export const maxBytes=100*1024*1024;
export function mediaType(kind,file){
  const mime=file?.type.split(";")[0];
  if(!file?.size || !formats[kind]?.includes(mime))throw Error("Choose a supported file for this memory type.");
  if(file.size>maxBytes)throw Error("Choose a file up to 100 MB.");
  return mime;
}
export function filterMemories(items,kind,person,search){
  return items.filter(m=>(!kind||m.kind===kind)&&(!person||m.people.includes(person))&&
    (m.title+" "+m.description).toLowerCase().includes(search.trim().toLowerCase()));
}
export async function makeCover(file,mime){
  if(!/^(image|video)\//.test(mime))return "";
  let source,url;
  try{
    if(mime.startsWith("image/"))source=await createImageBitmap(file);
    else {
      source=document.createElement("video");
      source.muted=true;
      url=URL.createObjectURL(file);
      await new Promise((resolve,reject)=>{
        const timeout=setTimeout(reject,7000);
        source.onloadeddata=()=>{clearTimeout(timeout);resolve();};
        source.onerror=()=>{clearTimeout(timeout);reject();};
        source.src=url;
      });
    }
    const w=source.videoWidth||source.width,h=source.videoHeight||source.height;
    const canvas=document.createElement("canvas");
    canvas.width=540;canvas.height=300;
    const scale=Math.max(540/w,300/h);
    canvas.getContext("2d").drawImage(source,(540-w*scale)/2,(300-h*scale)/2,w*scale,h*scale);
    const cover=canvas.toDataURL("image/jpeg",.74);
    return cover.length<=100000?cover:"";
  }catch{return "";}
  finally{source?.close?.();if(url)URL.revokeObjectURL(url);}
}
