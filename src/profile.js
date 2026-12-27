import {doc,runTransaction,serverTimestamp} from "firebase/firestore";
import {GoogleAuthProvider,signInWithPopup} from "firebase/auth";
import {auth,db} from "./firebase";

export async function saveProfile(user,changes={}){
  const profile=doc(db,"users",user.uid);
  await runTransaction(db,async transaction=>{
    const existing=await transaction.get(profile);
    if(!existing.exists()){
      transaction.set(profile,{
        name:user.displayName||"Member",email:user.email,role:"user",createdAt:serverTimestamp(),...changes
      });
    }else if(Object.keys(changes).length)transaction.update(profile,changes);
  });
}

export async function googleLogin(){
  const {user}=await signInWithPopup(auth,new GoogleAuthProvider());
  await saveProfile(user);
}
