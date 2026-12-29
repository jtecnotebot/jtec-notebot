import { initializeApp } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut, setPersistence, browserLocalPersistence } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-auth.js";
import { getFirestore, collection, doc, getDoc, getDocs, setDoc, deleteDoc, query, orderBy } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-storage.js";

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]));

let app, auth, db, storage;
let persistenceReady = Promise.resolve();
try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
  persistenceReady = setPersistence(auth,browserLocalPersistence).catch(e=>console.warn("Persistence setup:",e));
} catch (e) {
  showLoginError("Firebase could not start: " + e.message);
}

function showLoginError(message){
  const box=$("loginError");
  if(!box) return;
  box.textContent=message;
  box.classList.remove("hidden");
}
function clearLoginError(){ $("loginError")?.classList.add("hidden"); }

const defs={
 homepage:[
  ["notes","Notes","https://lh3.googleusercontent.com/d/1vHhzh1ZuppXKRFLWwh5Pq5trYSe3sLek=w1000","notes"],
  ["library","Library","https://lh3.googleusercontent.com/d/1aQ_I6VXKywkXTOm7v2WRsWDeopLE3XbK=w1000","coming"],
  ["submit","Submit Notes","https://lh3.googleusercontent.com/d/1Vmms7xN4HivvJWtSaXEq4nyPl660zYKh=w1000","https://forms.gle/z1DnbG3KztjHaXGw5"],
  ["special","JTEC Special","https://lh3.googleusercontent.com/d/1WXWlimOyWH2VixgcRzTeqsiq9EmChZ2D=w1000","coming"],
  ["info","Info","https://lh3.googleusercontent.com/d/1Rn7jjYmuZ1ilTTcUQ7p-0mFd7Ve97qMB=w1000","coming"],
  ["other","Other NoteBot","https://lh3.googleusercontent.com/d/10f4f2Hy_W_08wXPK0w8zlfrl0B0ABuMV=w1000","other"],
  ["thesis","Thesis & Industrial Attachment","icon:thesis","thesis"]
 ],
 notes:[
  ["level1","Level 1","https://drive.google.com/drive/folders/1Ylkx9427epI0ufkXOrDnbqILgMUp6Ghq"],
  ["level2","Level 2","https://drive.google.com/drive/folders/1Jc1pebPDsLeCS41rs-7VwpOWJercJZli"],
  ["level3","Level 3","https://drive.google.com/drive/u/2/folders/1-YBO7tw75eUpwiAdx_9ktMOEnp6hz6xF"],
  ["level4","Level 4","https://drive.google.com/drive/u/2/folders/1fOD0Ot_-Ya5exdCh8LELNQc9YBw6KbhL"]
 ],
 other:[
  ["other1","https://lh3.googleusercontent.com/d/1_xY7e8hqFovbifwAvUpWfx-gmgwF50-L=w1000","https://notebot.netlify.app/","NoteBot 1"],
  ["other2","https://lh3.googleusercontent.com/d/1awU6sHNKEdvp5bvu-eazosnIJWDB9QYP=w1000","https://www.facebook.com/profile.php?id=100084645552444","NoteBot 2"],
  ["other3","https://lh3.googleusercontent.com/d/1SwMo3yTTrpe7n3EvQTA3npXl1cZWgCbm=w1000","https://www.facebook.com/tecnotebot","NoteBot 3"]
 ],
 social:[
  ["jtec","https://lh3.googleusercontent.com/d/13UTcd-zP3n4Uk4nYqS9HfOoWk5AZZb4U=w200","https://jtec-jamalpurgovtex.com/","JTEC"],
  ["facebook","https://upload.wikimedia.org/wikipedia/commons/5/51/Facebook_f_logo_%282019%29.svg","https://www.facebook.com/jtecnotebot/","Facebook"]
 ]
};

async function seedOneCollection(name){
  const snap=await getDocs(collection(db,name));
  const existing=new Set(snap.docs.map(d=>d.id));
  const arr=defs[name]||[];
  for(let i=0;i<arr.length;i++){
    const x=arr[i];
    if(existing.has(x[0])) continue;
    let data;
    if(name==="homepage") data={title:x[1],image:x[2],action:x[3]};
    else if(name==="notes") data={title:x[1],link:x[2]};
    else data={image:x[1],link:x[2],alt:x[3]};
    await setDoc(doc(db,name,x[0]),{...data,order:i+1,visible:true});
  }
}
async function seedDefaults(){
  for(const name of Object.keys(defs)) await seedOneCollection(name);
  const site=await getDoc(doc(db,"settings","site"));
  if(!site.exists()) await setDoc(doc(db,"settings","site"),{
    title:"JTEC NoteBot Web",
    logo:"https://lh3.googleusercontent.com/d/1XzH91F1w3KNrHbaL_L1g70nabutY4RgZ=w1000"
  });
  const ads=await getDoc(doc(db,"settings","ads"));
  if(!ads.exists()) await setDoc(doc(db,"settings","ads"),{
    masterOn:true,
    bottom:{on:true,image:"",link:"#"},
    side:{on:true,image:"",link:"#"}
  });
}

async function readList(name){
  try{
    const snap=await getDocs(collection(db,name));
    return snap.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(a.order??999)-(b.order??999));
  }catch(e){ throw e; }
}

function showApp(){
  $("login").style.display="none";
  $("app").style.display="flex";
  $("appLoading")?.classList.add("show");
}
function showLogin(){
  $("login").style.display="grid";
  $("app").style.display="none";
}
async function loadAdminProfile(){
  try{
    const s=await getDoc(doc(db,"settings","adminProfile"));
    const p=s.exists()?s.data():{};
    $("user").innerHTML=`<strong>${esc(p.name||"Admin")}</strong> <span style="opacity:.75">• ${esc(p.role||"Administrator")}</span>`;
    if($("mobileUser")) $("mobileUser").textContent=p.name||"Admin";
  }catch(e){ $("user").textContent="Admin"; }
}

function showPage(name){
  document.querySelectorAll(".page").forEach(x=>x.classList.add("hidden"));
  const target=$(name);
  if(target) target.classList.remove("hidden");
  $("pageTitle").textContent=name==="dashboard"?"Dashboard":name.charAt(0).toUpperCase()+name.slice(1);
  $("error").classList.add("hidden");
  const fn=renders[name];
  if(fn){
    Promise.resolve().then(fn)
      .then(()=>$("appLoading")?.classList.remove("show"))
      .catch(e=>{
        const target=$(name);
        if(target) target.innerHTML=`<div class="panel"><h3>⚠️ Could not load this section</h3><p class="small">${esc(e.message||e)}</p></div>`;
        showError("Could not load "+name+": "+(e.message||e));
        $("appLoading")?.classList.remove("show");
      });
  } else {
    const target=$(name);
    if(target) target.innerHTML=`<div class="panel"><h3>⚠️ Section not available</h3></div>`;
    $("appLoading")?.classList.remove("show");
  }
}
function showError(msg){
  const e=$("error");
  e.textContent=msg;
  e.classList.remove("hidden");
}

const renders={
 profile:async()=>{
   const box=$("profile");
   box.innerHTML=`<div class="panel">
     <h3>👤 Admin Profile</h3>
     <p class="small">Set the display name and role shown in the admin panel.</p>
     <div class="grid2">
       <div>
         <label>Admin Name</label>
         <input id="profileName" type="text" placeholder="e.g. Zawad Hossen">
       </div>
       <div>
         <label>Admin Role</label>
         <input id="profileRole" type="text" placeholder="Administrator">
       </div>
     </div>
     <div class="item" style="margin-top:14px">
       <div class="small">Firebase Login Email</div>
       <strong id="profileEmail">Loading…</strong>
     </div>
     <div class="actions">
       <button id="saveProfile" class="btn primary">💾 Save Profile</button>
       <button id="resetProfile" class="btn muted">↺ Reset</button>
     </div>
     <div id="profileStatus" class="small" style="margin-top:10px"></div>
   </div>`;

   $("profileEmail").textContent=auth.currentUser?.email||"Not available";

   try{
     const snap=await getDoc(doc(db,"settings","adminProfile"));
     const p=snap.exists()?snap.data():{};
     $("profileName").value=p.name||"Zawad Hossen";
     $("profileRole").value=p.role||"Administrator";
   }catch(e){
     $("profileName").value="Zawad Hossen";
     $("profileRole").value="Administrator";
     $("profileStatus").textContent="Could not load saved profile. You can still save a new profile.";
   }

   $("saveProfile").onclick=async()=>{
     const btn=$("saveProfile");
     const status=$("profileStatus");
     btn.disabled=true; btn.textContent="Saving…";
     try{
       const name=$("profileName").value.trim()||"Admin";
       const role=$("profileRole").value.trim()||"Administrator";
       await setDoc(doc(db,"settings","adminProfile"),{name,role},{merge:true});
       await loadAdminProfile();
       status.textContent="✓ Profile saved successfully.";
       status.style.color="#16a34a";
     }catch(e){
       status.textContent="Could not save profile: "+e.message;
       status.style.color="#dc2626";
     }finally{
       btn.disabled=false; btn.textContent="💾 Save Profile";
     }
   };

   $("resetProfile").onclick=()=>{
     $("profileName").value="Zawad Hossen";
     $("profileRole").value="Administrator";
     $("profileStatus").textContent="Reset to default values. Click Save Profile to keep them.";
     $("profileStatus").style.color="";
   };
 },
 headline:async()=>{
   const h=(await getDoc(doc(db,"settings","headline"))).data()||{};
   $("headline").innerHTML=`<div class="panel"><h3>📰 Scrolling Notice</h3>
   <div class="grid2">
   <div class="full"><label>Notices: one per line (add a link after | if needed)</label><textarea id="hlText" rows="7" style="width:100%">${esc(h.text||"")}</textarea></div>
   <label><input id="hlOn" type="checkbox" ${h.on!==false?"checked":""}> Show my notices</label>
   <label><input id="hlButex" type="checkbox" ${h.butex!==false?"checked":""}> Show BUTEX notices</label>
   </div><div class="actions"><button id="saveHl" class="btn primary">Save Notices</button></div></div>`;
   $("saveHl").onclick=async()=>{
     await setDoc(doc(db,"settings","headline"),{text:$("hlText").value.trim(),link:"",on:$("hlOn").checked,butex:$("hlButex").checked});
     alert("Notices saved.");
   };
 },
 effects:async()=>{
   const c=(await getDoc(doc(db,"settings","effects"))).data()||{};
   const opts={auto:"Auto (by month)",summer:"Summer",rainy:"Rainy",autumn:"Autumn",winter:"Winter",off:"Off"};
   $("effects").innerHTML=`<div class="panel"><h3>🌦️ Season & Weather</h3>
   <label>Background animation</label><select id="fxSeason">${Object.entries(opts).map(([k,v])=>`<option value="${k}" ${(c.season||"auto")===k?"selected":""}>${v}</option>`).join("")}</select>
   <p><label><input id="fxWeather" type="checkbox" role="switch" class="switch" ${c.weather!==false?"checked":""}> Show Jamalpur weather</label></p>
   <button id="saveFx" class="btn primary">Save</button></div>`;
   $("saveFx").onclick=async()=>{
     await setDoc(doc(db,"settings","effects"),{season:$("fxSeason").value,weather:$("fxWeather").checked});
     alert("Saved.");
   };
 },
 notice:async()=>{
   const s=await getDoc(doc(db,"settings","notice"));
   const n=s.exists()?s.data():{};
   $("notice").innerHTML=`<div class="panel"><h3>🔔 Notice / Announcement</h3>
   <p class="small">When enabled, a bell button appears on the public website. Users can click it to read the notice.</p>
   <div class="grid2">
     <div><label>Status</label><select id="noticeOn"><option ${n.on!==false?"selected":""}>ON</option><option ${n.on===false?"selected":""}>OFF</option></select></div>
     <div><label>Title</label><input id="noticeTitle" value="${esc(n.title||"Announcement")}"></div>
     <div class="full"><label>Message</label><textarea id="noticeText" rows="4" style="width:100%;padding:11px;border:1px solid #d5dce8;border-radius:10px;background:var(--card);color:var(--text);resize:vertical">${esc(n.text||"")}</textarea></div>
     <div><label>Button Text (optional)</label><input id="noticeBtn" value="${esc(n.buttonText||"")}"></div>
     <div><label>Button Link (optional)</label><input id="noticeLink" value="${esc(n.buttonLink||"")}"></div>
   </div>
   <div class="notice-preview" style="margin-top:15px"><b>🔔 ${esc(n.title||"Announcement")}</b><div>${esc(n.text||"Your notice will appear here.")}</div></div>
   <div class="actions"><button id="saveNotice" class="btn primary">Save Notice</button></div></div>`;
   $("saveNotice").onclick=async()=>{
     await setDoc(doc(db,"settings","notice"),{
       on:$("noticeOn").value==="ON",title:$("noticeTitle").value.trim(),text:$("noticeText").value.trim(),
       buttonText:$("noticeBtn").value.trim(),buttonLink:$("noticeLink").value.trim()
     },{merge:true}); alert("Notice saved.");
   };
 },
 backup:async()=>{
   $("backup").innerHTML=`<div class="panel"><h3>💾 Backup & Restore</h3>
   <p class="small">Export your CMS content to a JSON file before making major changes.</p>
   <div class="actions"><button id="exportBackup" class="btn primary">⬇ Export Backup</button>
   <label class="btn muted" style="cursor:pointer">⬆ Restore Backup <input id="restoreFile" type="file" accept=".json" style="display:none"></label></div>
   <p class="hint" style="margin-top:12px">Restore merges the backup into Firebase. It does not delete existing documents.</p></div>`;
   $("exportBackup").onclick=async()=>{
     const data={exportedAt:new Date().toISOString(),collections:{}};
     for(const c of ["homepage","notes","thesis","otherNotebot","socialLinks"]){data.collections[c]=await readList(c);}
     data.collections.settings={};
     for(const c of ["site","ads","adminProfile","notice","headline","effects","thesis"]){
       const x=await getDoc(doc(db,"settings",c)); data.collections.settings[c]=x.exists()?x.data():null;
     }
     const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
     const a=document.createElement("a"); a.href=URL.createObjectURL(blob);
     a.download="jtec-notebot-backup-"+new Date().toISOString().slice(0,10)+".json"; a.click(); URL.revokeObjectURL(a.href);
   };
   $("restoreFile").onchange=async e=>{
     const f=e.target.files[0]; if(!f)return;
     try{
       const data=JSON.parse(await f.text());
       for(const [c,arr] of Object.entries(data.collections||{})){
         if(c==="settings"){for(const [id,val] of Object.entries(arr||{}))if(val)await setDoc(doc(db,"settings",id),val,{merge:true});}
         else for(const x of arr||[]){const id=x.id;if(!id)continue;const copy={...x};delete copy.id;await setDoc(doc(db,c,id),copy,{merge:true});}
       }
       alert("Backup restored.");
     }catch(err){showError("Restore failed: "+err.message);}
   };
 },
 security:async()=>{
   const u=auth.currentUser;
   $("security").innerHTML=`<div class="panel"><h3>🔐 Admin Security</h3>
   <p class="small">Current Firebase account</p><div class="item"><b>${esc(u?.email||"Unknown")}</b></div>
   <p class="small">Firebase UID</p><div class="item" style="word-break:break-all">${esc(u?.uid||"Unknown")}</div>
   <p class="hint">Current Firestore rules require authentication for CMS writes. For stronger production security, the rules can later be restricted to your exact Firebase UID.</p></div>`;
 },
dashboard:async()=>{
   $("dashboard").innerHTML=`<div class="stats">
     <div class="stat"><small>CMS</small><b>Ready</b></div>
     <div class="stat"><small>Firebase</small><b>Connected</b></div>
     </div>
   <div class="panel"><h3>Visitors, last 7 days</h3><div id="visits" class="small">Loading…</div></div>
   <div class="panel"><h3>Welcome 👋</h3><p class="small">Manage JTEC NoteBot without editing the public HTML.</p>
   <button id="initialize" class="btn primary">Initialize / Repair Default Content</button></div>`;
   const days=[...Array(7)].map((_,i)=>new Date(Date.now()-i*864e5).toLocaleDateString("en-CA",{timeZone:"Asia/Dhaka"}));
   Promise.all(days.map(d=>getDoc(doc(db,"visitorStats",d)))).then(r=>{
     $("visits").innerHTML=r.map((s,i)=>`<div class="row"><span>${days[i]}</span><b>${Number(s.data()?.count||0)}</b></div>`).join("");
   }).catch(e=>$("visits").textContent="Could not load visitors: "+e.message);
   $("initialize").onclick=async()=>{
     $("initialize").disabled=true;
     try{await seedDefaults();alert("Default content checked successfully.");}
     catch(e){showError("Could not initialize content: "+e.message)}
     finally{$("initialize").disabled=false}
   };
 },
 homepage:async()=>{
   const site=await getDoc(doc(db,"settings","site"));
   const s=site.exists()?site.data():{title:"JTEC NoteBot Web",logo:""};
   const arr=await readList("homepage");
   $("homepage").innerHTML=`<div class="panel"><h3>Site Identity</h3>
   <div class="grid2">
   <div><label>Title</label><input id="siteTitle" value="${esc(s.title)}"></div>
   <div><label>Logo <span class="hint">Recommended 512×512 PNG/WebP</span></label><input id="siteLogo" value="${esc(s.logo)}"></div>
   </div><div class="actions"><button id="saveSite" class="btn primary">Save</button></div></div>
   <div class="panel"><div class="row"><h3>Homepage Cards</h3><button id="addCard" class="btn primary">＋ Add Card</button></div><div id="cardItems"></div></div>`;
   $("saveSite").onclick=async()=>{await setDoc(doc(db,"settings","site"),{title:$("siteTitle").value.trim(),logo:$("siteLogo").value.trim()},{merge:true});alert("Saved.");};
   const box=$("cardItems");arr.forEach(x=>box.appendChild(cardEditor(x)));
   $("addCard").onclick=()=>box.prepend(cardEditor());
 },
 notes:async()=>{
   const arr=await readList("notes");
   $("notes").innerHTML=`<div class="panel"><div class="row"><h3>Notes / Google Drive</h3><button id="addNote" class="btn primary">＋ Add Level</button></div><div id="noteItems"></div></div>`;
   const box=$("noteItems");arr.forEach(x=>box.appendChild(noteEditor(x)));$("addNote").onclick=()=>box.prepend(noteEditor());
 },
 thesis:async()=>{
   const arr=await readList("thesis");
   $("thesis").innerHTML=`<div class="panel"><div class="row"><h3>Thesis & Industrial Attachment</h3><button id="addThesis" class="btn primary">＋ Add</button></div><div id="thesisItems"></div></div>`;
   $("thesis").insertAdjacentHTML("afterbegin",`<div class="panel"><label><input id="thShow" type="checkbox" role="switch" class="switch"> Show this section on the home page</label></div>`);
   $("thShow").checked=(await getDoc(doc(db,"settings","thesis"))).data()?.show!==false;
   $("thShow").onchange=e=>setDoc(doc(db,"settings","thesis"),{show:e.target.checked});
   const box=$("thesisItems");arr.forEach(x=>box.appendChild(thesisEditor(x)));
   $("addThesis").onclick=()=>box.prepend(thesisEditor());
 },
 other:async()=>{
   const arr=await readList("otherNotebot");
   $("other").innerHTML=`<div class="panel"><div class="row"><h3>Other NoteBot</h3><button id="addOther" class="btn primary">＋ Add</button></div><div id="otherItems"></div></div>`;
   const box=$("otherItems");arr.forEach(x=>box.appendChild(resourceEditor("otherNotebot",x)));$("addOther").onclick=()=>box.prepend(resourceEditor("otherNotebot"));
 },
 social:async()=>{
   const arr=await readList("socialLinks");
   $("social").innerHTML=`<div class="panel"><div class="row"><h3>Social Links</h3><button id="addSocial" class="btn primary">＋ Add</button></div><div id="socialItems"></div></div>`;
   const box=$("socialItems");arr.forEach(x=>box.appendChild(resourceEditor("socialLinks",x)));$("addSocial").onclick=()=>box.prepend(resourceEditor("socialLinks"));
 },
 ads:async()=>{
   const s=await getDoc(doc(db,"settings","ads"));
   const a=s.exists()?s.data():{};
   $("ads").innerHTML=`<div class="panel"><h3>Advertisement Control</h3><label><input id="masterAds" type="checkbox" ${a.masterOn!==false?"checked":""}> Master Ads ON</label></div>
   ${adEditor("bottom","Bottom Ad — 728×90",a.bottom)}
   ${adEditor("side","Side Ad — 300×250",a.side)}
   <div class="panel"><button id="saveAds" class="btn primary">Save Ads</button></div>`;
   $("saveAds").onclick=async()=>{await setDoc(doc(db,"settings","ads"),{masterOn:$("masterAds").checked,bottom:getAd("bottom"),side:getAd("side")});alert("Ads saved.");};
 }
};

async function uploadImage(file){
  if(!file) return "";
  if(!file.type.startsWith("image/")) throw new Error("Please choose an image file.");
  if(file.size>5*1024*1024) throw new Error("Image must be smaller than 5 MB.");
  const safe=file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
  const path="site-images/"+Date.now()+"_"+safe;
  const rr=ref(storage,path);
  await uploadBytes(rr,file,{contentType:file.type});
  return await getDownloadURL(rr);
}
function imageField(label,xValue){
  return `<div class="full upload-box"><label>${label} <span class="hint">Recommended 512×512 PNG/WebP • Google Drive link or image URL</span></label>
  <div class="upload-row"><img class="preview-img" data-preview src="${esc(xValue||"")}" onerror="this.style.visibility='hidden'">
  <input data-k="image" value="${esc(xValue||"")}" placeholder="Paste Image URL (optional)"></div>
  </div>`;
}
function wireUpload(d){
  const file=d.querySelector("[data-upload]"), btn=d.querySelector(".upload-btn"), input=d.querySelector('[data-k="image"]'), img=d.querySelector("[data-preview]");
  const preview=()=>{img.src=input.value.trim();img.style.visibility=input.value.trim()?"visible":"hidden"};
  input?.addEventListener("input",preview);
  btn?.addEventListener("click",async()=>{try{btn.disabled=true;btn.textContent="Uploading…";const url=await uploadImage(file.files[0]);input.value=url;preview();alert("Image uploaded.");}catch(e){showError(e.message)}finally{btn.disabled=false;btn.textContent="📤 Upload";}});
}
function editorBase(col,x,fields){
  const id=x.id||("new_"+Date.now()+"_"+Math.random().toString(36).slice(2));
  const d=document.createElement("div");d.className="item";
  d.innerHTML=`<div class="grid2">${fields}
  <div><label>Order</label><input data-k="order" type="number" value="${x.order??99}"></div>
  <div><label>Show on website</label><input type="checkbox" role="switch" class="switch" data-k="visible" ${x.visible!==false?"checked":""}></div></div>
  <div class="actions"><button class="btn primary save">Save</button><button class="btn danger delete">Delete</button></div>`;
  d.querySelector(".save").onclick=async()=>{
    const v={};d.querySelectorAll("[data-k]").forEach(i=>v[i.dataset.k]=i.type==="checkbox"?(i.checked?"ON":"OFF"):i.value);
    let data=col==="homepage"?{title:v.title,image:v.image,action:v.action}:col==="notes"||col==="thesis"?{title:v.title,link:v.link}:{image:v.image,link:v.link,alt:v.alt};
    await setDoc(doc(db,col,id),{...data,order:Number(v.order)||99,visible:v.visible==="ON"});
    showPage(col==="homepage"?"homepage":col==="notes"?"notes":col==="thesis"?"thesis":col==="otherNotebot"?"other":"social");
  };
  d.querySelector(".switch").onchange=async e=>{
    const r=doc(db,col,id);
    if((await getDoc(r)).exists()) await setDoc(r,{visible:e.target.checked},{merge:true});
  };
  d.querySelector(".delete").onclick=async()=>{if(confirm("Delete this item?")){await deleteDoc(doc(db,col,id));showPage(col==="homepage"?"homepage":col==="notes"?"notes":col==="thesis"?"thesis":col==="otherNotebot"?"other":"social");}};
  return d;
}
function cardEditor(x={id:"new_"+Date.now(),title:"",image:"",action:"coming",order:99,visible:true}){
  const d=editorBase("homepage",x,`<div><label>Title</label><input data-k="title" value="${esc(x.title)}"></div>
  ${imageField("Card Image",x.image)}
  <div class="full"><label>Action: notes / thesis / other / coming / URL</label><input data-k="action" value="${esc(x.action)}"></div>`);
wireUpload(d); return d;
}
function noteEditor(x={id:"new_"+Date.now(),title:"New Level",link:"",order:99,visible:true}){
  const d=editorBase("notes",x,`<div><label>Level Name</label><input data-k="title" value="${esc(x.title)}"></div>
  <div class="full"><label>Google Drive Link</label><input data-k="link" value="${esc(x.link)}"></div>`);
  d.querySelector(".actions").insertAdjacentHTML("beforeend",`<button class="btn muted open">↗ Open</button>`);
  d.querySelector(".open").onclick=()=>window.open(d.querySelector('[data-k="link"]').value,"_blank","noopener,noreferrer");
  return d;
}
function thesisEditor(x={id:"new_"+Date.now(),title:"",link:"",order:99,visible:true}){
  return editorBase("thesis",x,`<div><label>Title</label><input data-k="title" value="${esc(x.title)}"></div>
  <div class="full"><label>Link (Google Drive or any URL)</label><input data-k="link" value="${esc(x.link)}"></div>`);
}
function resourceEditor(col,x={id:"new_"+Date.now(),image:"",link:"",alt:"",order:99,visible:true}){
  const d=editorBase(col,x,`${imageField("Image",x.image)}
  <div class="full"><label>Link</label><input data-k="link" value="${esc(x.link)}"></div>
  <div><label>Name / Alt</label><input data-k="alt" value="${esc(x.alt)}"></div>`);
  wireUpload(d);
  d.querySelector(".actions").insertAdjacentHTML("beforeend",`<button class="btn muted open">↗ Open Link</button>`);
  d.querySelector(".open").onclick=()=>{const u=d.querySelector('[data-k="link"]').value.trim();if(u)window.open(u,"_blank","noopener,noreferrer");};
  return d;
}
function adEditor(k,title,x={}){
  return `<div class="panel" data-ad="${k}"><div class="row"><h3>${title}</h3><label><input data-on type="checkbox" ${x.on!==false?"checked":""}> ON</label></div>
  <label>Image URL</label><input data-img value="${esc(x.image||"")}">
  <label>Click URL</label><input data-link value="${esc(x.link||"")}"></div>`;
}
function getAd(k){const p=document.querySelector(`[data-ad="${k}"]`);return{on:p.querySelector("[data-on]").checked,image:p.querySelector("[data-img]").value.trim(),link:p.querySelector("[data-link]").value.trim()};}

$("loginForm").addEventListener("submit",async e=>{
  e.preventDefault();
  clearLoginError();
  const button=e.submitter||$("loginForm").querySelector("button[type=submit],button");
  button.disabled=true;button.textContent="Signing in…";
  $("loginStatus")?.classList.add("show");
  try{
    if(!auth) throw new Error("Firebase Authentication did not initialize.");
    await signInWithEmailAndPassword(auth,$("email").value.trim(),$("password").value);
  }catch(err){
    console.error(err);
    const messages={
      "auth/invalid-credential":"Email or password is incorrect.",
      "auth/invalid-email":"The email address is invalid.",
      "auth/user-not-found":"No Firebase user exists with this email.",
      "auth/wrong-password":"The password is incorrect.",
      "auth/too-many-requests":"Too many attempts. Please wait and try again.",
      "auth/network-request-failed":"Network error. Check your internet connection.",
      "auth/operation-not-allowed":"Email/Password sign-in is NOT enabled in Firebase Authentication."
    };
    showLoginError(messages[err.code]||("Login failed: "+(err.message||err.code)));
  }finally{
    button.disabled=false;button.textContent="Login";
    $("loginStatus")?.classList.remove("show");
  }
});

$("logout").onclick=()=>signOut(auth).catch(e=>showError(e.message));
const mobileMenu=$("mobileMenu"), sidebar=document.querySelector(".sidebar"), overlay=$("sidebarOverlay");
mobileMenu?.addEventListener("click",()=>{sidebar?.classList.toggle("open");overlay?.classList.toggle("show")});
overlay?.addEventListener("click",()=>{sidebar?.classList.remove("open");overlay?.classList.remove("show")});
document.querySelectorAll(".nav button").forEach(b=>b.addEventListener("click",()=>{
  sidebar?.classList.remove("open");overlay?.classList.remove("show");
}));

document.querySelectorAll(".nav button").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));

$("themeBtn").onclick=()=>{
  document.body.classList.toggle("dark");
  localStorage.setItem("admin-theme",document.body.classList.contains("dark")?"dark":"light");
};
if(localStorage.getItem("admin-theme")==="dark")$("themeBtn").click();

if(auth){
  onAuthStateChanged(auth, u => {
    if(u){
      showApp();
      $("user").textContent = u.email || "";
      // Never block authentication on Firestore/profile loading.
      loadAdminProfile().catch(()=>{});
      showPage("dashboard");
    }else{
      $("appLoading")?.classList.remove("show");
      showLogin();
    }
  }, e => {
    console.error("Auth state error:",e);
    $("appLoading")?.classList.remove("show");
    showLoginError("Firebase Authentication error: "+(e.message||e));
  });
}else{
  showLoginError("Firebase could not initialize. Check firebase-config.js.");
}

// failed saves and deletes must be visible
addEventListener("unhandledrejection",e=>showError(e.reason?.code==="permission-denied"?"Permission denied. Add your UID to the admins collection in Firestore (see Security page).":String(e.reason?.message||e.reason)));

// A pasted Google Drive share link becomes a direct image link
export function driveImage(u){
  const m=String(u).match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=)([\w-]{10,})/);
  return m?`https://lh3.googleusercontent.com/d/${m[1]}=w1000`:u;
}
document.addEventListener("input",e=>{
  if(!e.target.matches('[data-k="image"],[data-img],#siteLogo')) return;
  const v=driveImage(e.target.value.trim());
  if(v!==e.target.value.trim()) e.target.value=v;
},true);
