(() => {
  const $ = id => document.getElementById(id);
  const grid = $("app-grid"), modal = $("detail-modal");
  $("year").textContent = new Date().getFullYear();
  let apps = [], category = "All";
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const validUrl = s => { try { const u = new URL(s); return ["https:","http:"].includes(u.protocol) ? u.href : ""; } catch { return ""; } };
  const icon = a => validUrl(a.icon) ? `<img class="app-icon" src="${esc(validUrl(a.icon))}" alt="" loading="lazy" onerror="this.style.display='none'">` : `<div class="app-icon placeholder">✦</div>`;
  function render() {
    const q = $("search").value.trim().toLowerCase();
    const shown = apps.filter(a => a.published === true && (category === "All" || a.category === category) && (!q || `${a.name} ${a.description} ${a.category}`.toLowerCase().includes(q)));
    grid.innerHTML = shown.length ? shown.map(a => `<article class="app-card" data-id="${esc(a.id)}"><div class="app-card-top">${icon(a)}<div><h3>${esc(a.name)}</h3><span class="tag">${esc(a.category || "Other")}</span></div></div><p>${esc(a.description || "")}</p><div class="card-foot"><span>Version ${esc(a.version || "—")}</span><b>View details ↗</b></div></article>`).join("") : `<div class="empty">No apps found. Try another search or category.</div>`;
    grid.querySelectorAll(".app-card").forEach(card => card.addEventListener("click", () => openDetail(card.dataset.id)));
  }
  function openDetail(id) {
    const a = apps.find(x => x.id === id); if (!a) return;
    const shots = Array.isArray(a.screenshots) ? a.screenshots.map(validUrl).filter(Boolean) : [];
    $("modal-content").innerHTML = `<div class="detail-head">${icon(a)}<div><h2>${esc(a.name)}</h2><span class="tag">${esc(a.category || "Other")}</span></div></div><p class="detail-desc">${esc(a.description || "")}</p><div class="detail-meta"><span>Version ${esc(a.version || "Not specified")}</span><span>Android app</span></div>${shots.length ? `<div class="screenshots">${shots.map(s => `<img src="${esc(s)}" alt="App screenshot" loading="lazy">`).join("")}</div>` : ""}<a class="button primary full" href="${esc(validUrl(a.downloadUrl))}" target="_blank" rel="noopener noreferrer">Download from MediaFire ↗</a><p class="muted">You will be redirected to the external download provider. Check files before installing.</p>`;
    modal.classList.remove("hidden");
  }
  $("close-modal").addEventListener("click", () => modal.classList.add("hidden"));
  modal.addEventListener("click", e => { if (e.target === modal) modal.classList.add("hidden"); });
  $("search").addEventListener("input", render);
  $("category-list").addEventListener("click", e => { const b = e.target.closest("[data-category]"); if (!b) return; category = b.dataset.category; document.querySelectorAll(".category").forEach(x => x.classList.toggle("active", x === b)); render(); });
  if (!window.firebaseReady) { grid.innerHTML = `<div class="empty">Firebase is not configured yet. Follow the setup guide in README.md.</div>`; return; }
  firebase.firestore().collection("apps").where("published", "==", true).onSnapshot(snap => { apps = snap.docs.map(d => ({id:d.id,...d.data()})); render(); }, err => { console.error(err); grid.innerHTML = `<div class="empty">Could not load apps. Check Firebase configuration and Firestore rules.</div>`; });
})();