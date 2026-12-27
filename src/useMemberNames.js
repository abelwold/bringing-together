import {useEffect,useState} from "react";
import {doc,onSnapshot} from "firebase/firestore";
import {auth,db} from "./firebase";

export function useMemberNames(){
  const user=auth.currentUser;
  const [names,setNames]=useState([]);
  useEffect(()=>{
    if(!user)return;
    return onSnapshot(doc(db,"trees",user.uid),snapshot=>{
      setNames(snapshot.data()?.people?.map(p=>p.name)||[]);
    },()=>setNames([]));
  },[user]);
  return names.length?[...new Set(names)]:[user?.displayName||"Me"];
}
