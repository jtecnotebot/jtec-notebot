import { db } from "./firebase.js";
import { doc, setDoc, increment, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js";

export const dayKey=(d=new Date())=>d.toLocaleDateString("en-CA",{timeZone:"Asia/Dhaka"});

export async function recordVisitor(){
  try{
    const day=dayKey();
    await setDoc(doc(db,"visitorStats",day),{date:day,count:increment(1),updatedAt:serverTimestamp()},{merge:true});
  }catch(e){console.warn("Visitor tracking:",e);}
}
