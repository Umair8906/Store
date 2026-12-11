(() => {
  const $ = id => document.getElementById(id);
  let db, auth, isAdmin = false;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const safeUrl = s => { try { const u=new URL(s); return ["https:","http:"].includes(u.protocol)?u.href:""; } catch{return "";} };
  const message = (id, text) => $(id).textContent = text;
  function showLogin() { $("login-panel").classList.remove("hidden"); $("dashboard").classList.add("hidden"); }
  function showDashboard(user) { $("login-panel").classList.add("hidden"); $("dashboard").classList.remove("hidden"); $("admin-email").textContent = user.email || ""; loadApps(); }
  async function checkAdmin(user) {
    const doc = await db.collection("admins").doc(user.uid).get();
    if (!doc.exists || doc.data().active !== true) { await auth.signOut(); message("login-error","This account is not authorized as a store administrator."); return false; }
    isAdmin = true; showDashboard(user); return true;
  }
  function loadApps() {
    db.collection("apps").orderBy("updatedAt","desc").onSnapshot(s => {
      const rows = s.docs.map(d => ({id:d.id,...d.data()}));
      $("app-count").textContent = rows.length; $("published-count").textContent = rows.filter(a=>a.published).length;
      $("admin-app-list").innerHTML = rows.length ? rows.map(a=>`<div class="admin-app"><div class="app-icon placeholder">✦</div><div class="admin-app-info"><strong>${esc(a.name)}</strong><small>${esc(a.category)} · ${a.published?"Published":"Draft"}</small></div><div class="mini-actions"><button data-edit="${esc(a.id)}">Edit</button><button class="delete" data-delete="${esc(a.id)}">Delete</button></div></div>`).join("") : `<p class="muted">No apps added yet.</p>`;
    },e=>console.error(e));
  }
  function reset() { $("app-form").reset(); $("doc-id").value=""; $("form-title").textContent="Add an app"; $("published").checked=true; }
  $("login-form").addEventListener("submit", async e => { e.preventDefault(); message("login-error",""); if (!window.firebaseReady) return message("login-error","Add your Firebase configuration first."); try { await auth.signInWithEmailAndPassword($("email").value.trim(),$("password").value); } catch(err) { message("login-error",err.message); } });
  $("logout").addEventListener("click",()=>auth.signOut());
  $("reset-form").addEventListener("click",reset);
  $("app-form").addEventListener("submit",async e=>{
    e.preventDefault(); if(!isAdmin)return;
    const name=$("name").value.trim(), downloadUrl=safeUrl($("download").value.trim());
    if(!downloadUrl || !/^https?:\/\/(www\.)?mediafire\.com\//i.test(downloadUrl)) return message("form-message","Enter a valid MediaFire download URL.");
    const iconUrl=$("icon").value.trim(); if(iconUrl && !safeUrl(iconUrl)) return message("form-message","Icon must be a valid HTTP or HTTPS URL.");
    const screenshots=$("screenshots").value.split(/\n/).map(x=>x.trim()).filter(Boolean);
    if(screenshots.some(x=>!safeUrl(x))) return message("form-message","Every screenshot must be a valid HTTP or HTTPS URL.");
    const data={name,category:$("category").value,version:$("version").value.trim(),description:$("description").value.trim(),icon:iconUrl,screenshots,downloadUrl,featured:$("featured").checked,published:$("published").checked,updatedAt:firebase.firestore.FieldValue.serverTimestamp()};
    try { const id=$("doc-id").value; if(id) await db.collection("apps").doc(id).update(data); else { data.createdAt=firebase.firestore.FieldValue.serverTimestamp(); await db.collection("apps").add(data); } message("form-message","Saved successfully."); reset(); } catch(err) { message("form-message",err.message); }
  });
  $("admin-app-list").addEventListener("click",async e=>{
    const edit=e.target.dataset.edit, del=e.target.dataset.delete;
    if(edit){ const d=await db.collection("apps").doc(edit).get(); if(!d.exists)return; const a=d.data(); $("doc-id").value=edit; $("name").value=a.name||""; $("category").value=a.category||"Other"; $("version").value=a.version||""; $("description").value=a.description||""; $("icon").value=a.icon||""; $("screenshots").value=(a.screenshots||[]).join("\n"); $("download").value=a.downloadUrl||""; $("featured").checked=!!a.featured; $("published").checked=!!a.published; $("form-title").textContent="Edit app"; window.scrollTo({top:0,behavior:"smooth"}); }
    if(del && confirm("Permanently delete this app?")){ try{await db.collection("apps").doc(del).delete();}catch(err){alert(err.message);} }
  });
  if(!window.firebaseReady){message("login-error","Configure Firebase in firebase-config.js first.");return;}
  auth=firebase.auth(); db=firebase.firestore();
  auth.onAuthStateChanged(async user=>{ if(!user){isAdmin=false;showLogin();return;} try{await checkAdmin(user);}catch(err){console.error(err);await auth.signOut();message("login-error","Could not verify admin access. Check Firestore rules.");} });
})();