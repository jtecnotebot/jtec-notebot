import { db } from "./firebase.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js";

const $ = id => document.getElementById(id);

/* ---------- seasonal animation (Bangladesh months) ---------- */
function seasonNow(){
  const m = Number(new Date().toLocaleString("en-US",{month:"numeric",timeZone:"Asia/Dhaka"}));
  return m<=2||m===12 ? "winter" : m<=5 ? "summer" : m<=9 ? "rainy" : "autumn";
}
function effects(season){
  if(season==="off" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if(season==="summer"){ const s=document.createElement("div"); s.id="sun"; document.body.append(s); }
  const c=document.createElement("canvas"), x=c.getContext("2d"); c.id="sky"; document.body.append(c);
  const fit=()=>{c.width=innerWidth;c.height=innerHeight}; fit(); addEventListener("resize",fit);
  const R=Math.random;
  const p=Array.from({length:season==="rainy"?70:season==="autumn"?18:45},()=>({x:R()*innerWidth,y:R()*innerHeight,s:R(),a:R()*7}));
  (function draw(){
    x.clearRect(0,0,c.width,c.height);
    for(const d of p){
      d.a+=.02;
      if(season==="winter"){ d.y+=.4+d.s; d.x+=Math.sin(d.a)*.5; x.fillStyle="#8ecdf0"; x.beginPath(); x.arc(d.x,d.y,1.5+d.s*2.5,0,7); x.fill(); }
      else if(season==="rainy"){ d.y+=7+d.s*5; d.x-=1; x.strokeStyle="#4a90d999"; x.beginPath(); x.moveTo(d.x,d.y); x.lineTo(d.x-2,d.y+12); x.stroke(); }
      else if(season==="autumn"){ d.y+=.5+d.s; d.x+=Math.sin(d.a); x.fillStyle=d.s>.5?"#e8862ecc":"#c9a227cc"; x.beginPath(); x.ellipse(d.x,d.y,7,3.500,d.a,0,7); x.fill(); }
      else { d.y-=.3+d.s*.6; d.x+=Math.sin(d.a)*.4; x.fillStyle="#ffb02066"; x.beginPath(); x.arc(d.x,d.y,1+d.s*2,0,7); x.fill(); }
      if(d.y>c.height+15){d.y=-15;d.x=R()*c.width}
      if(d.y<-15){d.y=c.height+15;d.x=R()*c.width}
      if(d.x<-15) d.x=c.width;
    }
    requestAnimationFrame(draw);
  })();
}

/* ---------- live weather, Jamalpur Sadar (Open-Meteo) ---------- */
const API="https://api.open-meteo.com/v1/forecast?latitude=24.92&longitude=89.94&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day&timezone=Asia%2FDhaka";
function show(w){
  const k=w.weather_code;
  const [icon,text,anim] = k>=95?["⛈️","Thunderstorm","shake"] : k>=51?["🌧️","Rain","bob"] : k>=45?["🌫️","Fog","drift"]
    : k>=2?["☁️","Cloudy","drift"] : w.is_day?["☀️",k?"Mostly sunny":"Sunny","spin"]:["🌙","Clear night","bob"];
  $("weather").innerHTML=`<span class="wicon ${anim}">${icon}</span><b>${Math.round(w.temperature_2m)}°C</b>
  <span>Jamalpur Sadar, ${text}<br><small>Feels ${Math.round(w.apparent_temperature)}°C, humidity ${w.relative_humidity_2m}%, at ${String(w.time).slice(11,16)}</small><br>
  <small><a href="https://open-meteo.com/" target="_blank" rel="noopener">Weather data by Open-Meteo</a></small></span>`;
  $("weather").hidden=false;
}
async function weather(){
  try{
    const r=await fetch(API); if(!r.ok) throw new Error(r.status);
    const w=(await r.json()).current; show(w); localStorage.setItem("jtec-weather",JSON.stringify(w));
  }catch(e){
    const old=localStorage.getItem("jtec-weather"); if(old) show(JSON.parse(old));
  }
}

let cfg={};
try{ cfg=(await getDoc(doc(db,"settings","effects"))).data()||{}; }catch(e){ console.warn("Effects:",e); }
effects(!cfg.season||cfg.season==="auto" ? seasonNow() : cfg.season);
if(cfg.weather!==false){ weather(); setInterval(weather,600000); }
