import { initializeApp } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-auth.js";
import { getFirestore, collection, doc, getDoc, getDocs, setDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-firestore.js";
import { getStorage, ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-storage.js";
import { firebaseConfig } from "./firebase-config.js";

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[m]));

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

function showLoginError(message) {
  const box = $("loginError");
  if (!box) return;
  box.textContent = message;
  box.classList.remove("hidden");
}
function clearLoginError() {
  $("loginError")?.classList.add("hidden");
}

const defs = {
  homepage: [
    ["notes", "Notes", "https://lh3.googleusercontent.com/d/1vHhzh1ZuppXKRFLWwh5Pq5trYSe3sLek=w1000", "notes"],
    ["library", "Library", "https://lh3.googleusercontent.com/d/1aQ_I6VXKywkXTOm7v2WRsWDeopLE3XbK=w1000", "coming"],
    ["submit", "Submit Notes", "https://lh3.googleusercontent.com/d/1Vmms7xN4HivvJWtSaXEq4nyPl660zYKh=w1000", "https://forms.gle/z1DnbG3KztjHaXGw5"],
    ["special", "JTEC Special", "https://lh3.googleusercontent.com/d/1WXWlimOyWH2VixgcRzTeqsiq9EmChZ2D=w1000", "coming"],
    ["info", "Info", "https://lh3.googleusercontent.com/d/1Rn7jjYmuZ1ilTTcUQ7p-0mFd7Ve97qMB=w1000", "coming"],
    ["other", "Other NoteBot", "https://lh3.googleusercontent.com/d/10f4f2Hy_W_08wXPK0w8zlfrl0B0ABuMV=w1000", "other"]
  ],
  notes: [
    ["level1", "Level 1", "https://drive.google.com/drive/folders/1Ylkx9427epI0ufkXOrDnbqILgMUp6Ghq"],
    ["level2", "Level 2", "https://drive.google.com/drive/folders/1Jc1pebPDsLeCS41rs-7VwpOWJercJZli"],
    ["level3", "Level 3", "https://drive.google.com/drive/u/2/folders/1-YBO7tw75eUpwiAdx_9ktMOEnp6hz6xF"],
    ["level4", "Level 4", "https://drive.google.com/drive/u/2/folders/1fOD0Ot_-Ya5exdCh8LELNQc9YBw6KbhL"]
  ],
  other: [
    ["other1", "https://lh3.googleusercontent.com/d/1_xY7e8hqFovbifwAvUpWfx-gmgwF50-L=w1000", "https://notebot.netlify.app/", "NoteBot 1"],
    ["other2", "https://lh3.googleusercontent.com/d/1awU6sHNKEdvp5bvu-eazosnIJWDB9QYP=w1000", "https://www.facebook.com/profile.php?id=100084645552444", "NoteBot 2"],
    ["other3", "https://lh3.googleusercontent.com/d/1SwMo3yTTrpe7n3EvQTA3npXl1cZWgCbm=w1000", "https://www.facebook.com/tecnotebot", "NoteBot 3"]
  ],
  social: [
    ["jtec", "https://lh3.googleusercontent.com/d/13UTcd-zP3n4Uk4nYqS9HfOoWk5AZZb4U=w200", "https://jtec-jamalpurgovtex.com/", "JTEC"],
    ["facebook", "https://upload.wikimedia.org/wikipedia/commons/5/51/Facebook_f_logo_%282019%29.svg", "https://www.facebook.com/jtecnotebot/", "Facebook"]
  ]
};

async function seedOneCollection(name) {
  const snap = await getDocs(collection(db, name));
  const existing = new Set(snap.docs.map(d => d.id));
  const arr = defs[name] || [];
  for (let i = 0; i < arr.length; i++) {
    const x = arr[i];
    if (existing.has(x[0])) continue;
    let data;
    if (name === "homepage") data = { title: x[1], image: x[2], action: x[3] };
    else if (name === "notes") data = { title: x[1], link: x[2] };
    else data = { image: x[1], link: x[2], alt: x[3] };
    await setDoc(doc(db, name, x[0]), { ...data, order: i + 1, visible: true });
  }
}

async function seedDefaults() {
  for (const name of Object.keys(defs)) await seedOneCollection(name);
  const site = await getDoc(doc(db, "settings", "site"));
  if (!site.exists()) {
    await setDoc(doc(db, "settings", "site"), {
      title: "JTEC NoteBot Web",
      logo: "https://lh3.googleusercontent.com/d/1XzH91F1w3KNrHbaL_L1g70nabutY4RgZ=w1000"
    });
  }
  const ads = await getDoc(doc(db, "settings", "ads"));
  if (!ads.exists()) {
    await setDoc(doc(db, "settings", "ads"), {
      masterOn: true,
      bottom: { on: true, image: "https://via.placeholder.com/728x90?text=728x90+Advertisement", link: "#" },
      side: { on: true, image: "https://via.placeholder.com/300x250?text=300x250+Advertisement", link: "#" }
    });
  }
}

async function readList(name) {
  const snap = await getDocs(collection(db, name));
  return snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
}

function showApp() {
  $("login").style.display = "none";
  $("app").style.display = "flex";
  $("appLoading")?.classList.add("show");
}

function showLogin() {
  $("login").style.display = "grid";
  $("app").style.display = "none";
}

async function loadAdminProfile() {
  try {
    const s = await getDoc(doc(db, "settings", "adminProfile"));
    const p = s.exists() ? s.data() : {};
    $("user").innerHTML = `<strong>${esc(p.name || "Admin")}</strong> <span style="opacity:.75">• ${esc(p.role || "Administrator")}</span>`;
    if ($("mobileUser")) $("mobileUser").textContent = p.name || "Admin";
  } catch (e) {
    $("user").textContent = "Admin";
  }
}

function setActiveNav(name) {
  document.querySelectorAll(".nav button").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.page === name);
  });
}

function showPage(name) {
  setActiveNav(name);
  document.querySelectorAll(".page").forEach(x => x.classList.add("hidden"));
  const target = $(name);
  if (target) target.classList.remove("hidden");
  $("pageTitle").textContent = name === "dashboard" ? "Dashboard" : name.charAt(0).toUpperCase() + name.slice(1);
  $("error").classList.add("hidden");
  const fn = renders[name];
  if (fn) {
    Promise.resolve().then(fn)
      .then(() => $("appLoading")?.classList.remove("show"))
      .catch(e => {
        if (target) target.innerHTML = `<div class="panel"><h3>⚠️ Could not load this section</h3><p class="small">${esc(e.message || e)}</p></div>`;
        showError("Could not load " + name + ": " + (e.message || e));
        $("appLoading")?.classList.remove("show");
      });
  } else {
    if (target) target.innerHTML = `<div class="panel"><h3>⚠️ Section not available</h3></div>`;
    $("appLoading")?.classList.remove("show");
  }
}

function showError(msg) {
  const e = $("error");
  e.textContent = msg;
  e.classList.remove("hidden");
}

const renders = {
  profile: async () => {
    const box = $("profile");
    box.innerHTML = `<div class="panel">
      <h3>👤 Admin Profile</h3>
      <p class="small">Set the display name and role shown in the admin panel.</p>
      <div class="grid2">
        <div><label>Admin Name</label><input id="profileName" type="text" placeholder="e.g. Zawad Hossen"></div>
        <div><label>Admin Role</label><input id="profileRole" type="text" placeholder="Administrator"></div>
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

    $("profileEmail").textContent = auth.currentUser?.email || "Not available";

    try {
      const snap = await getDoc(doc(db, "settings", "adminProfile"));
      const p = snap.exists() ? snap.data() : {};
      $("profileName").value = p.name || "Zawad Hossen";
      $("profileRole").value = p.role || "Administrator";
    } catch (e) {
      $("profileName").value = "Zawad Hossen";
      $("profileRole").value = "Administrator";
      $("profileStatus").textContent = "Could not load saved profile. You can still save a new profile.";
    }

    $("saveProfile").onclick = async () => {
      const btn = $("saveProfile");
      const status = $("profileStatus");
      btn.disabled = true;
      btn.textContent = "Saving…";
      try {
        const name = $("profileName").value.trim() || "Admin";
        const role = $("profileRole").value.trim() || "Administrator";
        await setDoc(doc(db, "settings", "adminProfile"), { name, role }, { merge: true });
        await loadAdminProfile();
        status.textContent = "✓ Profile saved successfully.";
        status.style.color = "#16a34a";
      } catch (e) {
        status.textContent = "Could not save profile: " + e.message;
        status.style.color = "#dc2626";
      } finally {
        btn.disabled = false;
        btn.textContent = "💾 Save Profile";
      }
    };

    $("resetProfile").onclick = () => {
      $("profileName").value = "Zawad Hossen";
      $("profileRole").value = "Administrator";
      $("profileStatus").textContent = "Reset to default values. Click Save Profile to keep them.";
      $("profileStatus").style.color = "";
    };
  },
  notice: async () => {
    const s = await getDoc(doc(db, "settings", "notice"));
    const n = s.exists() ? s.data() : {};
    $("notice").innerHTML = `<div class="panel"><h3>🔔 Notice / Announcement</h3>
      <p class="small">When enabled, a bell button appears on the public website. Users can click it to read the notice.</p>
      <div class="grid2">
        <div><label>Status</label><select id="noticeOn"><option ${n.on !== false ? "selected" : ""}>ON</option><option ${n.on === false ? "selected" : ""}>OFF</option></select></div>
        <div><label>Title</label><input id="noticeTitle" value="${esc(n.title || "Announcement")}"></div>
        <div class="full"><label>Message</label><textarea id="noticeText" rows="4" style="resize:vertical">${esc(n.text || "")}</textarea></div>
        <div><label>Button Text (optional)</label><input id="noticeBtn" value="${esc(n.buttonText || "")}"></div>
        <div><label>Button Link (optional)</label><input id="noticeLink" value="${esc(n.buttonLink || "")}"></div>
      </div>
      <div class="notice-preview" style="margin-top:15px"><b>🔔 ${esc(n.title \vert{}\vert{} "Announcement")}</b><div>${esc(n.text || "Your notice will appear here.")}</div></div>
      <div class="actions"><button id="saveNotice" class="btn primary">Save Notice</button></div></div>`;
    $("saveNotice").onclick = async () => {
      await setDoc(doc(db, "settings", "notice"), {
        on: $("noticeOn").value === "ON",
        title: $("noticeTitle").value.trim(),
        text: $("noticeText").value.trim(),
        buttonText: $("noticeBtn").value.trim(),
        buttonLink: $("noticeLink").value.trim()
      }, { merge: true });
      alert("Notice saved.");
    };
  },
  backup: async () => {
    $("backup").innerHTML = `<div class="panel"><h3>💾 Backup & Restore</h3>
      <p class="small">Export your CMS content to a JSON file before making major changes.</p>
      <div class="actions"><button id="exportBackup" class="btn primary">⬇ Export Backup</button>
      <label class="btn muted" style="cursor:pointer">⬆ Restore Backup <input id="restoreFile" type="file" accept=".json" style="display:none"></label></div>
      <p class="hint" style="margin-top:12px">Restore merges the backup into Firebase. It does not delete existing documents.</p></div>`;
    $("exportBackup").onclick = async () => {
      const data = { exportedAt: new Date().toISOString(), collections: {} };
      for (const c of ["homepage", "notes", "otherNotebot", "socialLinks"]) {
        data.collections[c] = await readList(c);
      }
      data.collections.settings = {};
      for (const c of ["site", "ads", "adminProfile", "notice"]) {
        const x = await getDoc(doc(db, "settings", c));
        data.collections.settings[c] = x.exists() ? x.data() : null;
      }
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "jtec-notebot-backup-" + new Date().toISOString().slice(0, 10) + ".json";
      a.click();
      URL.revokeObjectURL(a.href);
    };
    $("restoreFile").onchange = async e => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        const data = JSON.parse(await f.text());
        for (const [c, arr] of Object.entries(data.collections || {})) {
          if (c === "settings") {
            for (const [id, val] of Object.entries(arr || {})) {
              if (val) await setDoc(doc(db, "settings", id), val, { merge: true });
            }
          } else {
            for (const x of arr || []) {
              const id = x.id;
              if (!id) continue;
              const copy = { ...x };
              delete copy.id;
              await setDoc(doc(db, c, id), copy, { merge: true });
            }
          }
        }
        alert("Backup restored.");
      } catch (err) {
        showError("Restore failed: " + err.message);
      }
    };
  },
  security: async () => {
    const u = auth.currentUser;
    $("security").innerHTML = `<div class="panel"><h3>🔐 Admin Security</h3>
      <p class="small">Current Firebase account</p><div class="item"><b>${esc(u?.email || "Unknown")}</b></div>
      <p class="small">Firebase UID</p><div class="item" style="word-break:break-all">${esc(u?.uid || "Unknown")}</div>
      <p class="hint">Firestore rules restrict CMS writes to authenticated users.</p></div>`;
  },
  dashboard: async () => {
    $("dashboard").innerHTML = `<div class="stats">
      <div class="stat"><small>CMS</small><b>Ready</b></div>
      <div class="stat"><small>Firebase</small><b>Connected</b></div>
      <div class="stat"><small
