import { collection, query, where } from "firebase/firestore";
import { auth, db } from "./firebase";

export const ownerFields = {
  travels: "createdBy", pictures: "uploaderId", documents: "uploadedByUid",
  incomeExpenses: "userId", residences: "ownerId", familyAssets: "ownerId"
};

export function memberId() {
  if (!auth.currentUser) throw new Error("Please sign in again.");
  return auth.currentUser.uid;
}

export function records(name) {
  return query(collection(db, name), where(ownerFields[name], "==", memberId()));
}
