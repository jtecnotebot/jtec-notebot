import { db } from "./firebase.js";
import { collection, doc, getDoc, getDocs, setDoc, deleteDoc, query, orderBy } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js";

export async function readCollection(name){
  const snap=await getDocs(query(collection(db,name),orderBy("order")));
  return snap.docs.map(d=>({id:d.id,...d.data()}));
}
export async function readDoc(name,id){
  const s=await getDoc(doc(db,name,id)); return s.exists()?{id:s.id,...s.data()}:null;
}
export async function saveDoc(name,id,data){
  await setDoc(doc(db,name,id),data,{merge:true});
}
export async function removeDoc(name,id){ await deleteDoc(doc(db,name,id)); }
