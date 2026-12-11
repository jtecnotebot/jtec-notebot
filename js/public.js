import { db } from "./firebase.js";
import { collection, doc, getDoc, getDocs, query, orderBy } from "[https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js](https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js)";
import { recordVisitor } from "./visitors.js";

const fallback={
 homepage:[
  ["notes","Notes","[https://lh3.googleusercontent.com/d/1vHhzh1ZuppXKRFLWwh5Pq5trYSe3sLek=w1000](https://lh3.googleusercontent.com/d/1vHhzh1ZuppXKRFLWwh5Pq5trYSe3sLek=w1000)","notes"],
  ["library","Library","[https://lh3.googleusercontent.com/d/1aQ_I6VXKywkXTOm7v2WRsWDeopLE3XbK=w1000](https://lh3.googleusercontent.com/d/1aQ_I6VXKywkXTOm7v2WRsWDeopLE3XbK=w1000)","coming"],
  ["submit","Submit Notes","[https://lh3.googleusercontent.com/d/1Vmms7xN4HivvJWtSaXEq4nyPl660zYKh=w1000](https://lh3.googleusercontent.com/d/1Vmms7xN4HivvJWtSaXEq4nyPl660zYKh=w1000)","[https://forms.gle/z1DnbG3KztjHaXGw5](https://forms.gle/z1DnbG3KztjHaXGw5)"],
  ["special","JTEC Special","[https://lh3.googleusercontent.com/d/1WXWlimOyWH2VixgcRzTeqsiq9EmChZ2D=w1000](https://lh3.googleusercontent.com/d/1WXWlimOyWH2VixgcRzTeqsiq9EmChZ2D=w1000)","coming"],
  ["info","Info","[https://lh3.googleusercontent.com/d/1Rn7jjYmuZ1ilTTcUQ7p-0mFd7Ve97qMB=w1000](https://lh3.googleusercontent.com/d/1Rn7jjYmuZ1ilTTcUQ7p-0mFd7Ve97qMB=w1000)","coming"],
  ["other","Other NoteBot","[https://lh3.googleusercontent.com/d/10f4f2Hy_W_08wXPK0w8zlfrl0B0ABuMV=w1000](https://lh3.googleusercontent.com/d/10f4f2Hy_W_08wXPK0w8zlfrl0B0ABuMV=w1000)","other"]],
 notes:[
  ["level1","Level 1","[https://drive.google.com/drive/folders/1Ylkx9427epI0ufkXOrDnbqILgMUp6Ghq](https://drive.google.com/drive/folders/1Ylkx9427epI0ufkXOrDnbqILgMUp6Ghq)"],
  ["level2","Level 2","[https://drive.google.com/drive/folders/1Jc1pebPDsLeCS41rs-7VwpOWJercJZli](https://drive.google.com/drive/folders/1Jc1pebPDsLeCS41rs-7VwpOWJercJZli)"],
  ["level3","Level 3","[https://drive.google.com/drive/u/2/folders/1-YBO7tw75eUpwiAdx_9ktMOEnp6hz6xF](https://drive.google.com/drive/u/2/folders/1-YBO7tw75eUpwiAdx_9ktMOEnp6hz6xF)"],
  ["level4","Level 4","[https://drive.google.com/drive/u/2/folders/1fOD0Ot_-Ya5exdCh8LELNQc9YBw6KbhL](https://drive.google.com/drive/u/2/folders/1fOD0Ot_-Ya5exdCh8LELNQc9YBw6KbhL)"]],
 other:[
  ["other1","[https://lh3.googleusercontent.com/d/1_xY7e8hqFovbifwAvUpWfx-gmgwF50-L=w1000](https://lh3.googleusercontent.com/d/1_xY7e8hqFovbifwAvUpWfx-gmgwF50-L=w1000)","[https://notebot.netlify.app/](https://notebot.netlify.app/)","NoteBot 1"],
  ["other2","[https://lh3.googleusercontent.com/d/1awU6sHNKEdvp5bvu-eazosnIJWDB9QYP=w1000](https://lh3.googleusercontent.com/d/1awU6sHNKEdvp5bvu-eazosnIJWDB9QYP=w1000)","[https://www.facebook.com/profile.php?id=100084645552444](https://www.facebook.com/profile.php?id=100084645552444)","NoteBot 2"],
  ["other3","[https://lh3.googleusercontent.com/d/1SwMo3yTTrpe7n3EvQTA3npXl1cZWgCbm=w1000](https://lh3.googleusercontent.com/d/1SwMo3yTTrpe7n3EvQTA3npXl1cZWgCbm=w1000)","[https://www.facebook.com/tecnotebot](https://www.facebook.com/tecnotebot)","NoteBot 3"]],
 social:[
  ["jtec","[https://lh3.googleusercontent.com/d/13UTcd-zP3n4Uk4nYqS9HfOoWk5AZZb4U=w200](https://lh3.googleusercontent.com/d/13UTcd-zP3n4Uk4nYqS9HfOoWk5AZZb4U=w200)","[https://jtec-jamalpurgovtex.com/](https://jtec-jamalpurgovtex.com/)","JTEC"],
  ["facebook","[https://upload.wikimedia.org/wikipedia/commons/5/51/Facebook_f_logo_%282019%29.svg](https://upload.wikimedia.org/wikipedia/commons/5/51/Facebook_f_logo_%282019%29.svg)","[https://www.facebook.com/jtecnotebot/](https://www.facebook.com/jtecnotebot/)","Facebook"]]
};
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]));

async function items(name){
 try{
  const s=await getDocs(query(collection(db,name),orderBy("order")));
  return s.docs.map(d=>({id:d.id,...d.data()})).filter(x=>x.visible!==false);
 }catch(e){return[]}
}
export function showPage(id){
  const el=$(id);
  if(!el) return;
  document.querySelectorAll(".page").forEach(x=>x.classList.remove("active"));
  el.classList.add("active");
  scrollTo(0,0);
}
window.showPage=showPage;

async function load(){
 try{const s=await getDoc(doc(db,"settings","site"));if(s.exists()){const x=s.data();if($("siteTitle"))$("siteTitle").textContent=x.title||"JTEC NoteBot Web";if(x.logo&&$("mainLogo"))$("mainLogo").src=x.logo}}catch(e){}
 const [c,n,o,s]=await Promise.all([items("homepage"),items("notes"),items("otherNotebot"),items("socialLinks")]);
 try{
   const ns=await getDoc(doc(db,"settings","notice"));
   if(ns.exists()&&ns.data().on!==false){
     const a=ns.data();
     let bell=document.getElementById("noticeBell");
     if(!bell){
       bell=document.createElement("button");
       bell.id="noticeBell"; bell.className="notice-bell"; bell.setAttribute("aria-label","Notifications");
       bell.innerHTML='🔔<span class="notice-dot"></span>';
       document.body.appendChild(bell);
     }
     bell.onclick=()=>{
       let modal=document.getElementById("noticeModal");
       if(!modal){
         modal=document.createElement("div"); modal.id="noticeModal"; modal.className="notice-modal";
         modal.innerHTML=`<div class="notice-card"><button class="notice-close" aria-label="Close">×</button><div class="notice-icon">🔔</div><h3 id="noticeModalTitle"></h3><p id="noticeModalText"></p><a id="noticeModalLink" target="_blank" rel="noopener"></a></div>`;
         document.body.appendChild(modal);
         modal.querySelector(".notice-close").onclick=()=>modal.classList.remove("show");
         modal.onclick=e=>{if(e.target===modal)modal.classList.remove("show")};
       }
       document.getElementById("noticeModalTitle").textContent=a.title||"Announcement";
       document.getElementById("noticeModalText").textContent=a.text||"";
       const link=document.getElementById("noticeModalLink");
       link.textContent=a.buttonLink?(a.buttonText||"Open"):"";
       link.href=a.buttonLink||"#"; link.style.display=a.buttonLink?"inline-block":"none";
       modal.classList.add("show");
     };
   }
 }catch(e){console.warn("Notice:",e)}
 const cards=c.length?c:fallback.homepage.map(x=>({id:x[0],title:x[1],image:x[2],action:x[3],visible:true,order:1}));
 if($("homeCards")){
   $("homeCards").innerHTML=cards.map(x=>`<div class="card"><img src="${esc(x.image)}" alt="${esc(x.title||"")}"><p>${esc(x.title||"")}</p></div>`).join("");
   document.querySelectorAll("#homeCards .card").forEach((el,i)=>el.onclick=()=>{const a=cards[i].action;if(a==="notes")showPage("notesPage");else if(a==="other")showPage("otherNoteBotPage");else if(a==="coming")alert("Coming Soon");else window.open(a,"_blank","noopener")});
 }
 const notes=n.length?n:fallback.notes.map(x=>({title:x[1],link:x[2],visible:true}));
 if($("notesList")){
   $("notesList").innerHTML=notes.map(x=>`<div class="level-card" data-link="${esc(x.link||"")}">${esc(x.title||"")}</div>`).join("");
   document.querySelectorAll("#notesList .level-card").forEach(el=>el.onclick=()=>{if(el.dataset.link)window.open(el.dataset.link,"_blank","noopener")});
 }
 const other=o.length?o:fallback.other.map(x=>({image:x[1],link:x[2],alt:x[3],visible:true}));
 if($("otherList")){
   $("otherList").innerHTML=other.map(x=>`<a class="circle-link" href="${esc(x.link||"#")}" target="_blank" rel="noopener"><img src="${esc(x.image)}" alt="${esc(x.alt||"NoteBot")}"></a>`).join("");
 }
 const social=s.length?s:fallback.social.map(x=>({image:x[1],link:x[2],alt:x[3],visible:true}));
 if($("socialLinks")){
   $("socialLinks").innerHTML=social.map(x=>`<a href="${esc(x.link||"#")}" target="_blank" rel="noopener"><img src="${esc(x.image)}" alt="${esc(x.alt||"Social")}"></a>`).join("");
 }
 try{
  const a=(await getDoc(doc(db,"settings","ads"))).data();
  if(a){const master=a.masterOn!==false;
   if(!master||a.bottom?.on===false){if($("bottomAd"))$("bottomAd").style.display="none";} else {if(a.bottom?.image&&$("bottomAdImg"))$("bottomAdImg").src=a.bottom.image;if(a.bottom?.link&&$("bottomAdLink"))$("bottomAdLink").href=a.bottom.link}
   if(!master||a.side?.on===false){if($("sideAd"))$("sideAd").style.display="none";} else {if(a.side?.image&&$("sideAdImg"))$("sideAdImg").src=a.side.image;if(a.side?.link&&$("sideAdLink"))$("sideAdLink").href=a.side.link}
  }
 }catch(e){}
 recordVisitor();
 finishUserLoading();
}
function finishUserLoading(){
 const el=document.getElementById("userLoading");
 if(!el)return;
 const started=Number(el.dataset.started||Date.now());
 const wait=Math.max(0,900-(Date.now()-started));
 setTimeout(()=>el.classList.add("hide"),wait);
}
load().catch(e=>{console.warn("Public page load:",e);finishUserLoading();});
