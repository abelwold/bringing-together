import {useEffect,useState} from "react";
import {collection,doc,onSnapshot,query,where} from "firebase/firestore";
import {db} from "./firebase";
import {validTree} from "./tree";

export function useTrees(user){
  const [own,setOwn]=useState(null), [shared,setShared]=useState(null);
  const [error,setError]=useState("");
  useEffect(()=>{
    const fail=()=>setError("Could not load your tree. Check your connection and account permissions.");
    const stop=onSnapshot(doc(db,"trees",user.uid),snap=>{
      const data=snap.data() || {people:[{parents:[],year:"",place:"",story:"",id:"self",name:user.displayName || "Me"}],viewers:[],revision:0};
      if(validTree(data)) setOwn(data);
      else fail();
    },()=>{setOwn(null);fail();});
    const stopShared=onSnapshot(query(collection(db,"trees"),where("viewers","array-contains",user.uid)),snap=>{
      setShared(snap.docs.filter(d=>validTree(d.data())).map(d=>({...d.data(),id:d.id})));
    },()=>{setShared([]);fail();});
    return ()=>{stop();stopShared();};
  },[user.uid,user.displayName]);

  return {own,shared:shared||[],pending:shared===null,error,setError};
}
