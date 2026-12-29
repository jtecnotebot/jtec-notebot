import { db } from "./firebase.js";
import { collection, doc, getDoc, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js";
import { recordVisitor } from "./visitors.js";
import { ICONS } from "./icons.js";

const fallback={
 homepage:[
  ["notes","Notes","https://lh3.googleusercontent.com/d/1vHhzh1ZuppXKRFLWwh5Pq5trYSe3sLek=w1000","notes"],
  ["library","Library","https://lh3.googleusercontent.com/d/1aQ_I6VXKywkXTOm7v2WRsWDeopLE3XbK=w1000","coming"],
  ["submit","Submit Notes","https://lh3.googleusercontent.com/d/1Vmms7xN4HivvJWtSaXEq4nyPl660zYKh=w1000","https://forms.gle/z1DnbG3KztjHaXGw5"],
  ["special","JTEC Special","https://lh3.googleusercontent.com/d/1WXWlimOyWH2VixgcRzTeqsiq9EmChZ2D=w1000","coming"],
  ["info","Info","https://lh3.googleusercontent.com/d/1Rn7jjYmuZ1ilTTcUQ7p-0mFd7Ve97qMB=w1000","coming"],
  ["other","Other NoteBot","https://lh3.googleusercontent.com/d/10f4f2Hy_W_08wXPK0w8zlfrl0B0ABuMV=w1000","other"],
  ["thesis","Thesis & Industrial Attachment","icon:thesis","thesis"]],
 notes:[
  ["level1","Level 1","https://drive.google.com/drive/folders/1Ylkx9427epI0ufkXOrDnbqILgMUp6Ghq"],
  ["level2","Level 2","https://drive.google.com/drive/folders/1Jc1pebPDsLeCS41rs-7VwpOWJercJZli"],
  ["level3","Level 3","https://drive.google.com/drive/u/2/folders/1-YBO7tw75eUpwiAdx_9ktMOEnp6hz6xF"],
  ["level4","Level 4","https://drive.google.com/drive/u/2/folders/1fOD0Ot_-Ya5exdCh8LELNQc9YBw6KbhL"]],
 other:[
  ["other1","https://lh3.googleusercontent.com/d/1_xY7e8hqFovbifwAvUpWfx-gmgwF50-L=w1000","https://notebot.netlify.app/","NoteBot 1"],
  ["other2","https://lh3.googleusercontent.com/d/1awU6sHNKEdvp5bvu-eazosnIJWDB9QYP=w1000","https://www.facebook.com/profile.php?id=100084645552444","NoteBot 2"],
  ["other3","https://lh3.googleusercontent.com/d/1SwMo3yTTrpe7n3EvQTA3npXl1cZWgCbm=w1000","https://www.facebook.com/tecnotebot","NoteBot 3"]],
 social:[
  ["jtec","https://lh3.googleusercontent.com/d/13UTcd-zP3n4Uk4nYqS9HfOoWk5AZZb4U=w200","https://jtec-jamalpurgovtex.com/","JTEC"],
  ["facebook","https://upload.wikimedia.org/wikipedia/commons/5/51/Facebook_f_logo_%282019%29.svg","https://www.facebook.com/jtecnotebot/","Facebook"]]
};
const $=id=>document.getElementById(id);
async function items(name){
 try{const s=await getDocs(query(collection(db,name),orderBy("order")));
  return s.empty?null:s.docs.map(d=>d.data()).filter(x=>x.visible!==false);
 }catch(e){console.warn(name,e);return null}
}
const esc=s=>String(s??"").replace(/[&<>"']/g,m=>"&#"+m.charCodeAt(0)+";");
const url=u=>/^https?:\/\//i.test(String(u||"").trim())?esc(String(u).trim()):"";
const ext=u=>`href="${url(u)||"#mainPage"}"${url(u)?' target="_blank" rel="noopener"':""}`;
function route(){
 const id=["notesPage","otherNoteBotPage","thesisPage"].includes(location.hash.slice(1))?location.hash.slice(1):"mainPage";
 document.querySelectorAll(".page").forEach(x=>x.hidden=x.id!==id);scrollTo(0,0);
}
addEventListener("hashchange",route);route();

const icon=x=>{
 const d=fallback.homepage.find(f=>f[2]===x.image||(!x.image&&f[1]===x.title));
 return d?ICONS[d[0]]:url(x.image);
};
$("homeCards").onclick=e=>{
 const b=e.target.closest("[data-soon]"); if(!b)return;
 $("soonText").textContent=b.textContent.trim()+" will be available soon.";$("soon").showModal();
};
function home(list){
 $("homeCards").innerHTML=list.filter(x=>x.action!=="thesis").map(x=>{
  const inner=`<img src="${icon(x)}" alt="">${esc(x.title)}`;
  const to={notes:"#notesPage",other:"#otherNoteBotPage",thesis:"#thesisPage"}[x.action];
  if(to)return `<a class="card" href="${to}">${inner}</a>`;
  return url(x.action)?`<a class="card" ${ext(x.action)}>${inner}</a>`:`<button class="card" data-soon>${inner}</button>`;
 }).join("");
}
const notes=list=>$("notesList").innerHTML=list.map(x=>`<a class="card" ${ext(x.link)}>${esc(x.title)}</a>`).join("");
const pics=(id,list)=>$(id).innerHTML=list.map(x=>`<a ${ext(x.link)}><img src="${url(x.image)}" alt="${esc(x.alt||"NoteBot")}"></a>`).join("");

const fb={
 home:fallback.homepage.map(x=>({title:x[1],image:x[2],action:x[3]})),
 notes:fallback.notes.map(x=>({title:x[1],link:x[2]})),
 other:fallback.other.map(x=>({image:x[1],link:x[2],alt:x[3]})),
 social:fallback.social.map(x=>({image:x[1],link:x[2],alt:x[3]}))
};
// default content shows at once; saved content replaces it when it arrives
home(fb.home);notes(fb.notes);pics("otherList",fb.other);pics("socialLinks",fb.social);

const setting=async id=>{try{return (await getDoc(doc(db,"settings",id))).data()}catch(e){return null}};
items("homepage").then(x=>x&&home(x));
items("notes").then(x=>x&&notes(x));
Promise.all([items("thesis"),setting("thesis")]).then(([x,c])=>{
 if(c?.show===false)return;
 $("thesisList").innerHTML=x?.length?x.map(i=>`<a class="card" ${ext(i.link)}>${esc(i.title)}</a>`).join(""):"<p>Nothing has been added yet.</p>";
 $("thesisBox").hidden=false;
});
items("otherNotebot").then(x=>x&&pics("otherList",x));
items("socialLinks").then(x=>x&&pics("socialLinks",x));
setting("site").then(x=>{if(x?.title)$("siteTitle").textContent=x.title;if(url(x?.logo))$("mainLogo").src=x.logo});
setting("notice").then(a=>{
 if(!a||a.on===false)return;
 $("noticeTitle").textContent=a.title||"Announcement";$("noticeText").textContent=a.text||"";
 const l=$("noticeLink");l.hidden=!url(a.buttonLink);if(!l.hidden){l.href=a.buttonLink;l.textContent=a.buttonText||"Open"}
 $("noticeBell").hidden=false;$("noticeBell").onclick=()=>$("notice").showModal();
});
async function headline(){
 const h=await setting("headline")||{};
 let list=h.on!==false&&h.text?h.text.split("\n").filter(t=>t.trim()).map(t=>{const [title,link]=t.split("|");return {title:title.trim(),link:(link||h.link||"").trim()}}):[];
 if(h.butex!==false){
  try{const r=await fetch("/api/butex");if(r.ok){
   const news=await r.json();
   if(news.length){$("butexList").innerHTML=news.map(x=>`<li><a ${ext(x.link)}>${esc(x.title)}</a></li>`).join("");$("butexBox").hidden=false}
   list=list.concat(news.map(x=>({title:"BUTEX: "+x.title,link:x.link})));
  }}catch(e){console.warn("BUTEX:",e)}
 }
 if(!list.length)return;
 const box=$("headlineText");
 box.innerHTML=list.map(x=>`<a ${url(x.link)?ext(x.link):""}>● ${esc(x.title)}</a>`).join("");
 $("headline").hidden=false;
 box.style.animationDuration=Math.max(12,box.offsetWidth/80)+"s";
}
headline();
setting("ads").then(a=>{
 if(!a||a.masterOn===false)return;
 for(const k of ["bottom","side"]){
  const x=a[k];
  if(!x||x.on===false||!url(x.image)||x.image.includes("via.placeholder"))continue;
  $(k+"AdImg").src=x.image;if(url(x.link))$(k+"AdLink").href=x.link;$(k+"Ad").hidden=false;
 }
});
recordVisitor();
