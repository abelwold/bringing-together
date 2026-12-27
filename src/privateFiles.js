import {ref,deleteObject} from "firebase/storage";
import {getDocs,limit,query,where} from "firebase/firestore";
import {storage} from "./firebase";
import {memberId,records} from "./private";

// Only remove an owned attachment once its last record has been removed or updated.
export async function releaseFile(table,field,category,url){
  if(!url)return;
  try{
    const path=decodeURIComponent(new URL(url).pathname.split("/o/")[1]||"");
    const prefix="private/"+memberId()+"/"+category+"/";
    if(!path.startsWith(prefix)||path.slice(prefix.length).includes("/"))throw Error("Unexpected attachment path");
    const remaining=await getDocs(query(records(table),where(field,"==",url),limit(1)));
    if(remaining.empty)await deleteObject(ref(storage,path));
  }catch(error){
    if(error.code!=="storage/object-not-found")alert("Record changed, but the old attachment could not be removed.");
  }
}
