import { db } from "./firebase.js";
import { doc, setDoc, getDoc, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js";

export async function recordVisitor(){
  try{
    const day=new Date().toISOString().slice(0,10);
    const localKey="jtec_visitor_"+day;
    if(localStorage.getItem(localKey)) return;
    const dayRef=doc(db,"visitorStats",day);
    const snap=await getDoc(dayRef);
    const current=snap.exists()?Number(snap.data().count||0):0;
    await setDoc(dayRef,{date:day,count:current+1,updatedAt:serverTimestamp()},{merge:true});
    await addDoc(collection(db,"visitorEvents"),{dayKey:day,visitorId:crypto.randomUUID?.()||String(Date.now()),createdAt:serverTimestamp()});
    localStorage.setItem(localKey,"1");
  }catch(e){console.warn("Visitor tracking:",e);}
}