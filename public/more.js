// Snowline: the parts that load on first use (see loadMore in app.js). Everything here can use app.js's names directly.
(() => {
async function openMorning(){
  const L0 = S.loc, C = S.ctx?.C, SIM = S.ctx?.SIM; if(!L0 || !C || !SIM) return;
  const vm = document.querySelector(".verdict .v-main"), head = vm?.querySelector("b")?.textContent || "", why = vm?.querySelector("em")?.childNodes[0]?.textContent || "", chip = document.querySelector(".verdict .v-sc")?.innerHTML || "";
  const i = C.nowIdx, c = C.cons[i], hNow = new Date().getHours(), td = todayStr(), q9 = hNow < 9? at(C, SIM, td, 9) : null;
  const nordic = !isAlp(), w = nordic? (q9?.sim? wax(q9.sim, q9.c) : wax(SIM[i], c)) : null;
  const ob = resortObs() || plotObs() || nearObs(), n24 = ob && isNum(ob.new24)? [ob.new24, "measured"] : isNum(C.past24)? [C.past24, "estimate"] : null;
  const G = extrasFor(L0).groom, np = NP_PAGES[L0.name], D = nordic? G?.nordic : null;
  const lifts = !nordic && S.mode==="alpine"? (G?.lifts||[]) : [], open = lifts.filter(l=>l.status==="open").length;
  const row = (ic, k, v, extra = "") => `<div class="am-r"><span class="am-i">${ico(ic, 20)}</span><span class="am-k">${k}</span><span class="am-v">${v}</span>${extra}</div>`;
  const groomV = nordic? (D?.groomed? `${D.groomed} of ${D.total} trails · ${D.latest? grWhen(D.latest) : ""}` : np? "See where the groomers went" : "")
    : lifts.length? (open? `${open} of ${lifts.length} lifts spinning` : "Lifts not running yet") : "";
  const d = document.createElement("div"); d.className = "gp-sheet am-sheet";
  d.innerHTML = `<div class="np-bar"><span class="cv-t"><b>${new Date().getHours() < 12? "Good morning" : "Today"}</b><small>${esc(SHORT_NAMES[L0.name] || L0.name.replace(/,\s*\w\w$/,""))} · ${new Date().toLocaleDateString([], {weekday:"long", month:"short", day:"numeric"})}</small></span><span><button class="np-x" aria-label="Close">Done</button></span></div>
    <div class="am-b">
      ${head? `<div class="am-h"><div><b>${esc(head)}</b><span>${esc(why)}</span></div></div>` : ""}
      <div class="am-l">
        ${n24? row(ICONS.snow, "Last 24 h", `${fmtSnow(n24[0], 0)} <small>· ${n24[1]}</small>`) : ""}
        ${row(ICONS.thermo, "Temperature", `${fmtT(c.Te)} now${q9?.c? ` → ${fmtT(q9.c.Te)} at 9am` : ""}`)}
        ${w? row(ICONS.tool, "Wax", `${esc((S.mode==="classic"? w.kick : w.glide).split(" (")[0])}${S.mode==="classic"? "" : " glide"} <small>· estimate</small>`) : ""}
        ${groomV? row(ICONS.ski, nordic? "Grooming" : "Lifts", esc(groomV), nordic && np? `<button class="am-go" data-np="${np}">Live map ›</button>` : "") : ""}
        <div id="amRoad">${DRIVE_SPOTS.includes(L0.name) || OREGON(L0.name)? row(ICONS.car, "Road", `<span class="muted">Checking ODOT…</span>`) : ""}</div>
      </div>
      <div class="row am-btns"><button class="btn primary am-open" type="button">Full forecast</button></div>
    </div>`;
  const close = () => { d.classList.add("out"); setTimeout(() => d.remove(), 220); document.body.style.overflow = ""; removeEventListener("popstate", close); };
  d.querySelector(".np-x").onclick = d.querySelector(".am-open").onclick = () => history.state?.am? history.back() : close();
  d.querySelectorAll(".am-go").forEach(b => b.onclick = () => npOpen(b.dataset.np));
  const ams = d.querySelector(".am-share"); if(ams) ams.onclick = () => shareMorning(d, L0, chip);
  history.pushState({...(history.state||{}), am:1}, ""); addEventListener("popstate", close);
  document.body.appendChild(d); document.body.style.overflow = "hidden";
  if(OREGON(L0.name)){ try{ const r = await api(`/roads?spot=${encodeURIComponent(L0.name)}&lat=${L0.lat}&lon=${L0.lon}`); const st = (r?.stations||[])[0], el = d.querySelector("#amRoad"); if(!el) return;
    el.innerHTML = st? row(ICONS.car, "Road", st.restriction? `<b class="am-w">${esc(st.restriction)}</b>` : `${esc(st.comments || "No restrictions")}${isNum(st.tempC)? ` · ${fmtT(st.tempC)}` : ""}`, `<button class="am-go" data-road>Drive ›</button>`) : r?.configured? row(ICONS.car, "Road", "No restrictions reported") : "";
    const rb = el.querySelector("[data-road]"); if(rb) rb.onclick = () => { d.querySelector(".np-x").click(); setTimeout(() => { const g = $("#roadCard"); g?.closest("details")?.setAttribute("open", ""); g?.scrollIntoView({behavior:"smooth", block:"start"}); }, 300); };
  }catch(e){ d.querySelector("#amRoad").innerHTML = ""; } }
}

// The morning card as one tall picture for the group text: drawn from the card's own rows, so it says exactly what the card says.
async function shareMorning(d, L0, chip){
  const btn = d.querySelector(".am-share"); btn.disabled = true;
  try{
    const W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d");
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#0f1a2b"); bg.addColorStop(1, "#06090f"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const F = (w, s) => `${w} ${s}px Inter, -apple-system, system-ui, sans-serif`, txt = (t, x, y, f, c, al = "left") => { g.font = f; g.fillStyle = c; g.textAlign = al; g.fillText(t, x, y); };
    const fit = (t, f, max) => { g.font = f; while(t.length > 3 && g.measureText(t).width > max) t = t.slice(0, -2) + "…"; return t; };
    txt("SNOWLINE", 80, 120, F(700, 30), "#7dd3fc"); txt(new Date().toLocaleDateString([], {weekday:"long", month:"short", day:"numeric"}), W-80, 120, F(500, 30), "#9fb0cc", "right");
    txt(fit(SHORT_NAMES[L0.name] || L0.name.replace(/,\s*\w\w$/,""), F(800, 76), W-160), 80, 230, F(800, 76), "#ffffff");
    const head = d.querySelector(".am-h b")?.textContent || "", why = d.querySelector(".am-h span:not(.v-sc)")?.textContent || "", sc = (chip||"").replace(/<[^>]+>/g, "").trim();
    let y = 300;
    if(head){ g.fillStyle = "rgba(255,255,255,.06)"; g.beginPath(); g.roundRect(60, y, W-120, 200, 32); g.fill();
      txt(fit(head, F(700, 54), W-200), 100, y+90, F(700, 54), "#fff"); txt(fit(why, F(500, 34), W-200), 100, y+150, F(500, 34), "#a3aebd");
      y += 240; }
    d.querySelectorAll(".am-r").forEach(r => { const k = r.querySelector(".am-k")?.textContent?.trim(), v = r.querySelector(".am-v")?.textContent?.replace(/\s+/g, " ").trim(); if(!k || !v || /Checking/.test(v)) return;
      g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(80, y, W-160, 2); y += 78; txt(k.toUpperCase(), 80, y, F(600, 26), "#7f8a9b"); txt(fit(v, F(600, 40), W-420), W-80, y, F(600, 40), "#eef2f7", "right"); y += 30; });
    txt("snowline-forecast.netlify.app", W/2, H-80, F(500, 30), "#64728a", "center");
    const blob = await new Promise(r => cv.toBlob(r, "image/png")), file = new File([blob], "snowline-morning.png", {type:"image/png"});
    const send = async () => { try{
        if(navigator.canShare?.({files:[file]})) await navigator.share({files:[file], text: `${SHORT_NAMES[L0.name] || L0.name} this morning · Snowline`});
        else { const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); toast("Picture saved"); }
      }catch(e){ if(e?.name !== "AbortError") toast("Sharing didn't open. Try again."); } };
    await send(); btn.onclick = send;
  }catch(e){ toast("Couldn't make the picture. Try again."); }
  btn.disabled = false;
}

async function radarView(){
  const L0 = S.loc; if(!L0) return;
  const d = document.createElement("div"); d.className = "gp-sheet rv-sheet";
  d.innerHTML = `<div class="np-bar"><span class="cv-t"><b>Radar</b></span><span><button class="np-x" aria-label="Close">Done</button></span></div>
    <div class="gp-stage"><div id="rvMap" style="position:absolute;inset:0"></div><div class="rv-t" id="rvT" aria-live="polite">Loading…</div></div>
    <div class="rv-c"><button class="rv-p" id="rvP" aria-label="Pause">❚❚</button><div class="rv-sl"><input type="range" id="rvS" min="0" max="0" value="0" aria-label="Radar time"><div class="rv-ax"><span id="rvA0"></span><span>Now</span></div></div><span class="rv-k"><i></i>${esc(SHORT_NAMES[L0.name] || L0.name.replace(/,\s*\w\w$/,""))}</span></div>
    <div class="gp-f">Radar can miss light snow on the peaks</div>`;
  let timer = null, m = null;
  const close = () => { clearTimeout(timer); try{ m?.remove(); }catch(e){} d.classList.add("out"); setTimeout(() => d.remove(), 220); document.body.style.overflow = ""; removeEventListener("popstate", close); };
  d.querySelector(".np-x").onclick = () => history.state?.rv? history.back() : close();
  history.pushState({...(history.state||{}), rv:1}, ""); addEventListener("popstate", close);
  document.body.appendChild(d); document.body.style.overflow = "hidden";
  const T = d.querySelector("#rvT");
  try{
    await needMap(); const j = await getJSON("https://api.rainviewer.com/public/weather-maps.json");
    const frames = [...(j.radar?.past||[]), ...(j.radar?.nowcast||[])].slice(-14), nNow = (j.radar?.past||[]).length; if(!frames.length) throw 0;
    m = L.map(d.querySelector("#rvMap"), {zoomControl:false, attributionControl:true, zoomSnap:0.5}).setView([L0.lat, L0.lon - 0.45], 7.5); m.attributionControl.setPrefix(false);
    const light = document.documentElement.dataset.theme === "light";
    L.tileLayer(`https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_${light? "Light" : "Dark"}_Gray_Base/MapServer/tile/{z}/{y}/{x}`, {maxZoom:12, attribution:"Esri"}).addTo(m);
    L.tileLayer(`https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_${light? "Light" : "Dark"}_Gray_Reference/MapServer/tile/{z}/{y}/{x}`, {maxZoom:12, zIndex:5}).addTo(m);
    const layers = frames.map(f => L.tileLayer(`${j.host}${f.path}/256/{z}/{x}/{y}/2/1_1.png`, {opacity:0, maxNativeZoom:7, maxZoom:12, zIndex:3, attribution:"Radar © RainViewer"}).addTo(m));
    L.circleMarker([L0.lat, L0.lon], {radius:7, color:"#fff", weight:3, fillColor:tk("glacier"), fillOpacity:1}).addTo(m);
    const sl = d.querySelector("#rvS"); sl.max = frames.length - 1;
    let k = Math.max(0, nNow - 1);
    const show = i => { k = i; layers.forEach((l, q) => l.setOpacity(q === k? .8 : 0)); sl.value = k;
      const t = new Date(frames[k].time*1000), fut = k >= nNow, ago = Math.round((Date.now() - t) / 60e3);
      const rel = fut? `in ${Math.max(1, -ago)} min · estimate` : k === nNow - 1? "latest" : ago >= 90? `${Math.round(ago/6)/10} h ago` : `${ago} min ago`;
      T.innerHTML = `<b>${t.toLocaleTimeString([], {hour:"numeric", minute:"2-digit"})}</b> ${rel}`; T.classList.toggle("now", k === nNow - 1); T.classList.toggle("fut", fut); };
    { const a = Math.round((Date.now() - frames[0].time*1000) / 60e3); d.querySelector("#rvA0").textContent = a >= 90? `${Math.round(a/6)/10} h ago` : `${a} min ago`; }
    const play = () => { clearTimeout(timer); const tick = () => { show((k + 1) % frames.length); timer = setTimeout(tick, k === nNow - 1 || k === frames.length - 1? 1600 : 550); }; timer = setTimeout(tick, 550); d.querySelector("#rvP").textContent = "❚❚"; d.querySelector("#rvP").setAttribute("aria-label","Pause"); };
    const pause = () => { clearTimeout(timer); timer = null; d.querySelector("#rvP").textContent = "▶"; d.querySelector("#rvP").setAttribute("aria-label","Play"); };
    d.querySelector("#rvP").onclick = () => timer? pause() : play();
    sl.oninput = () => { pause(); show(+sl.value); };
    show(0); play(); setTimeout(() => m.invalidateSize(), 250);
  }catch(e){ console.warn("radar", e); T.textContent = "Radar isn't available right now"; T.classList.add("err"); }
}

function openWelcome(){ W.step = 0; W.picks = new Set(S.favs.map(f=>f.name)); W.touched = W.picks.size > 0; W.mode = S.mode==="bc"? "alpine" : S.mode; renderWelcome(); openSheet("welcomeSheet"); }

function renderWelcome(){
  const box = $("#welcomeBox"), steps = wlSteps(), pos = Math.max(0, steps.indexOf(W.step)), last = steps.length - 1;
  const dots = `<div class="wl-dots">${steps.map(i=>`<i class="${i===W.step?"on":""}"></i>`).join("")}</div>`;
  if(W.step===0) box.innerHTML = `<div class="wl-hero"><img src="/icon-192.png" alt="" width="64" height="64"><h2>Welcome to Snowline</h2>
      <p>Free snow forecasts from nine weather models, by elevation. No account, no ads.</p></div>
      <div class="wl-q">What do you ski most?</div>
      <div class="wl-modes wl-one">${[["alpine","Alpine","Mt. Bachelor"],["skate","Skate","Bachelor Nordic & Meissner"],["classic","Classic","Bachelor Nordic & Meissner"]].map(([k,n,s])=>`<button data-wq="${k}"><b>${n}</b><small>${s}</small></button>`).join("")}</div>
      <p class="muted" style="font-size:12px;margin:10px 0 0;text-align:center">One tap and you're in. Switch anytime at the top.</p>
      <button class="link" id="wlMore" style="display:block;margin:10px auto 0">Pick other spots ›</button>`;
  if(W.step===1) box.innerHTML = `<div class="wl-hero sm"><h2>Star your spots</h2><p>They'll be one tap away in <b>Favorites</b>, side by side.</p></div>
      <div class="wl-spots">${WELCOME_SPOTS.map(n=>{ const p = PRESETS.find(x=>x.name===n); if(!p) return ""; const on = W.picks.has(n);
        return `<button data-wp="${encodeURIComponent(n)}" class="${on?"on":""}"><span class="wl-star">${on?"★":"☆"}</span><span><b>${esc(n.replace(/, OR$/,""))}</b><small>${p.bc? "Backcountry tour" : /Nordic|Trails|Birkie/i.test(n)? "Nordic" : "Resort"} · ${fmtEl(p.base/FT).replace(/ ?(ft|m)$/,"")}–${fmtEl(p.top/FT)}</small></span></button>`; }).join("")}</div>
      <p class="muted" style="font-size:12px;margin:8px 0 0">Somewhere else? Tap the spot name at the top and search any town, peak or resort, then tap ★.</p>
      ${dots}<div class="row" style="gap:8px"><button class="btn" id="wlBack" style="flex:0 0 auto">Back</button><button class="btn primary" id="wlNext" style="flex:1">${W.picks.size? `Next · ${W.picks.size} starred` : "Skip for now"}</button></div>`;
  if(W.step===2) box.innerHTML = `<div class="wl-hero sm"><h2>Want a heads-up?</h2><p>Snowline only pings you when it matters. No daily noise.</p></div>
      <div class="wl-al">${[[ico(ICONS.snow,18), "Powder mornings", "Mt. Bachelor's morning report, around 7am, when it snowed"], [ico(ICONS.moon,18), "Night-before call", `When ${fmtSnow(4,0)}+ will fall by morning at your spots`], [ico(ICONS.trend,18), "Storm watch", "When a big storm shows up in the forecast"]].map(([e,t,d])=>`<div><span>${e}</span><span><b>${t}</b><small>${d}</small></span></div>`).join("")}</div>
      ${dots}<div class="row" style="gap:8px;margin-top:8px"><button class="btn" id="wlBack" style="flex:0 0 auto">Back</button><button class="btn primary" id="wlAlerts" style="flex:1">Turn on alerts</button></div>
      <button class="link" id="wlSkip" style="display:block;margin:12px auto 0">Not now</button>`;
  if(W.step===3) box.innerHTML = `<div class="wl-hero sm"><h2>Put it on your Home Screen</h2></div>${installGuideHTML()}
      ${dots}<div class="row" style="gap:8px;margin-top:8px"><button class="btn" id="wlBack" style="flex:0 0 auto">Back</button><button class="btn primary" id="wlNext" style="flex:1">I'm all set</button></div>
      <button class="link" id="wlLater" style="display:block;margin:12px auto 0">Maybe later</button>`;
  // one tap: that sport, its spots starred, straight to the forecast (alerts and Home Screen live under the bell and Settings)
  box.querySelectorAll("[data-wq]").forEach(b=>b.onclick=()=>{ W.mode = b.dataset.wq; W.picks = new Set(WL_PICKS[W.mode] || []); W.touched = true; finishWelcome(); });
  const more = $("#wlMore"); if(more) more.onclick = ()=>{ if(!W.touched) W.picks = new Set(WL_PICKS[W.mode] || []); W.step = 1; renderWelcome(); };
  // picking Skate or Classic pre-stars the Nordic spots (and Alpine the resort), until someone stars things themselves
  box.querySelectorAll("[data-wm]").forEach(b=>b.onclick=()=>{ W.mode=b.dataset.wm; if(!W.touched) W.picks = new Set(WL_PICKS[W.mode] || []); renderWelcome(); });
  box.querySelectorAll("[data-wp]").forEach(b=>b.onclick=()=>{ W.touched = true; const n=decodeURIComponent(b.dataset.wp); W.picks.has(n)? W.picks.delete(n) : W.picks.add(n); renderWelcome(); });
  const go = d => { W.step = steps[Math.min(last, Math.max(0, pos + d))]; renderWelcome(); };
  const back = $("#wlBack"); if(back) back.onclick = ()=>go(-1);
  const skip = $("#wlSkip"); if(skip) skip.onclick = ()=>{ if(pos < last) go(1); else finishWelcome(); };
  const al = $("#wlAlerts"); if(al) al.onclick = async ()=>{ al.disabled = true; al.textContent = "Turning on…"; await enableAlerts(true); if(pos < last) go(1); else finishWelcome(); };
  const later = $("#wlLater"); if(later) later.onclick = ()=>{ store.set("a2hsSnooze", Date.now()+7*864e5); finishWelcome(); };
  const nx = $("#wlNext"); if(nx) nx.onclick = ()=>{ if(W.step===0 && !W.touched && !W.picks.size) W.picks = new Set(WL_PICKS[W.mode] || []); if(pos < last) go(1); else finishWelcome(); };
}

function finishWelcome(){
  store.set("welcomed", 1); closeSheet("welcomeSheet");
  const add = [...W.picks].filter(n=>!S.favs.some(f=>f.name===n)).map(n=>PRESETS.find(p=>p.name===n)).filter(Boolean);
  S.favs = S.favs.filter(f=>W.picks.has(f.name) || !WELCOME_SPOTS.includes(f.name)).concat(add.map(p=>({...p})));
  store.set("favs", S.favs); try{ pushSync(); }catch(e){}
  const modeChanged = W.mode && W.mode!==S.mode; if(modeChanged) setMode(W.mode);
  const first = S.favs[0]; const go = first && (!S.loc || !S.favs.some(f=>f.name===S.loc.name)) ? first : null;
  if(go) load(go); else { updateTop(); if(modeChanged && S.data) render(); }
  toast(add.length? `★ ${add.length} spot${add.length>1?"s":""} saved to Favorites` : "You're all set");
}

function npOpen(nameOrUrl){
  let name = npName(nameOrUrl) || nameOrUrl; if(!NP_PAGES[name]) return;
  let view = store.get("npView", "map"); if(!["map","trails","report"].includes(view)) view = "map";
  const near = NP_BEND.includes(name)? NP_BEND.filter(n => NP_PAGES[n]) : [name];
  const d = document.createElement("div"); d.className = "np-sheet";
  d.innerHTML = `<div class="np-bar"><b>Live grooming</b><span><a class="np-ext" target="_blank" rel="noopener">Nordic Pulse ↗</a><button class="np-x" aria-label="Close">Done</button></span></div>
    ${near.length > 1? `<div class="np-ar" role="tablist" aria-label="Area">${near.map(n => `<button role="tab" data-n="${esc(n)}">${NP_SHORT[n] || esc(n)}</button>`).join("")}</div>` : ""}
    <div class="np-vw" role="tablist" aria-label="View"><button role="tab" data-v="map">Map</button><button role="tab" data-v="trails">Trails</button><button role="tab" data-v="report">Report</button></div>
    <div class="np-body"><div class="np-ph"><div class="spin"></div><span>Loading live grooming…</span></div><iframe title="Live grooming from Nordic Pulse"></iframe></div>`;
  const fr = d.querySelector("iframe"), ph = d.querySelector(".np-ph span");
  const show = () => {
    d.classList.remove("ok"); ph.textContent = "Loading live grooming…";
    d.querySelectorAll(".np-ar button").forEach(b => b.setAttribute("aria-selected", b.dataset.n === name));
    d.querySelectorAll(".np-vw button").forEach(b => b.setAttribute("aria-selected", b.dataset.v === view));
    d.querySelector(".np-ext").href = NP_PAGES[name];
    const t = setTimeout(() => { if(!d.classList.contains("ok")) ph.innerHTML = `Taking a while. <a href="${NP_PAGES[name]}" target="_blank" rel="noopener">Open in Nordic Pulse ↗</a>`; }, 15000);
    fr.onload = () => { clearTimeout(t); d.classList.add("ok"); };
    fr.src = npUrl(name, view);
  };
  d.querySelectorAll(".np-ar button").forEach(b => b.onclick = () => { if(b.dataset.n === name) return; name = b.dataset.n; show(); });
  d.querySelectorAll(".np-vw button").forEach(b => b.onclick = () => { if(b.dataset.v === view) return; view = b.dataset.v; store.set("npView", view); show(); });
  const esc_ = e => { if(e.key === "Escape") d.querySelector(".np-x").click(); };
  const close = () => { d.classList.add("out"); setTimeout(() => d.remove(), 220); document.body.style.overflow = ""; removeEventListener("popstate", close); removeEventListener("keydown", esc_); };
  addEventListener("keydown", esc_);
  d.querySelector(".np-x").onclick = () => history.state?.np? history.back() : close();
  history.pushState({...(history.state||{}), np:1}, ""); addEventListener("popstate", close);
  document.body.appendChild(d); document.body.style.overflow = "hidden"; show();
}

// a short video of the time-lapse with the running total burned in, shared through the phone's share sheet
async function shareLapse(j, F){
  const btn = $("#lpShare"), lab = btn.textContent; btn.disabled = true; btn.textContent = "Making the clip…";
  try{
    const imgs = await Promise.all(F.map(f => new Promise(res => { const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => res(im); im.onerror = () => res(null); im.src = f.src; })));
    const W = 720, H0 = imgs.find(Boolean); if(!H0) throw new Error("no pictures"); const H = Math.round(W * H0.naturalHeight / H0.naturalWidth / 2) * 2;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d");
    const draw = k => { const im = imgs[k] || imgs[k-1] || H0; g.drawImage(im, 0, 0, W, H);
      g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(0, H-92, W, 92); g.fillStyle = "#fff"; g.font = "700 40px system-ui,-apple-system,sans-serif"; g.fillText(new Date(F[k].t).toLocaleString([], {weekday:"short", hour:"numeric", minute:"2-digit"}), 24, H-40);
      g.font = "500 22px system-ui,-apple-system,sans-serif"; g.fillStyle = "#cbd5e1"; g.fillText("Mt. Bachelor snow stake", 24, H-12);
      g.textAlign = "right"; g.fillStyle = "#93c5fd"; g.fillText("Snowline", W-24, H-12); g.textAlign = "left"; };
    const types = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"], type = window.MediaRecorder && types.find(t => MediaRecorder.isTypeSupported(t));
    let file;
    if(type && cv.captureStream){
      const rec = new MediaRecorder(cv.captureStream(30), {mimeType: type, videoBitsPerSecond: 3e6}), parts = []; rec.ondataavailable = e => e.data.size && parts.push(e.data);
      const done = new Promise(r => rec.onstop = r); draw(0); rec.start();
      for(let k = 0; k < F.length; k++){ draw(k); await new Promise(r => setTimeout(r, 220)); } await new Promise(r => setTimeout(r, 900)); rec.stop(); await done;
      const ext = type.includes("mp4")? "mp4" : "webm"; file = new File([new Blob(parts, {type: type.split(";")[0]})], `snowline-overnight.${ext}`, {type: type.split(";")[0]});
    } else { draw(F.length-1); const b = await new Promise(r => cv.toBlob(r, "image/jpeg", .9)); file = new File([b], "snowline-overnight.jpg", {type: "image/jpeg"}); }
    const link = `${location.origin}/${S.loc?.name?.includes("Nordic")? "nordic" : "bachelor"}`, text = `❄️ Last night at Mt. Bachelor's snow stake, on Snowline:`;
    // Phones only open the share sheet straight from a tap, and making the clip takes several seconds. So the finished clip
    // waits on the button: the next tap shares it at once, with nothing left to build.
    const send = async () => {
      try{
        if(navigator.canShare?.({files:[file]})) await navigator.share({files:[file], text: `${text} ${link}`});
        else { const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); toast("Clip saved"); }
      }catch(e){ if(e?.name !== "AbortError") toast("Couldn't open sharing. Tap Share clip again"); }
    };
    btn.disabled = false; btn.textContent = "Share clip · ready"; btn.onclick = send;
    try{ if(navigator.userActivation?.isActive) await send(); }catch(_){}   // where the tap still counts (most desktops, some phones), share right away
    return;
  }catch(e){ if(e?.name !== "AbortError") toast("Couldn't make the clip right now"); }
  btn.disabled = false; btn.textContent = lab;
}

function tfOpen(name){ const T = TF_REGIONS[name]; if(!T) return;
  const th = document.documentElement.dataset.theme === "light"? "light" : "dark";
  embedSheet(`${T.name} · Trailforks`, [
    ["Map", `https://www.trailforks.com/widgets/region_map/?rid=${T.rid}&activitytype=13&w=100%25&h=${Math.max(400, innerHeight - 130)}&m=region&maptype=trailforks&hide_trails=0&show_pois=1`],
], T.page, "tfView"); }

// A full-screen sheet around someone else's official embed, with tabs between its views
function embedSheet(title, tabs, link, key){
  let k = Math.max(0, tabs.findIndex(t => t[0] === store.get(key, ""))); 
  const d = document.createElement("div"); d.className = "np-sheet";
  d.innerHTML = `<div class="np-bar"><b>${esc(title)}</b><span><a href="${link}" target="_blank" rel="noopener">Open ↗</a><button class="np-x" aria-label="Close">Done</button></span></div>
    ${tabs.length > 1? `<div class="np-vw" role="tablist">${tabs.map((t, i) => `<button role="tab" data-i="${i}">${esc(t[0])}</button>`).join("")}</div>` : ""}
    <div class="np-body"><div class="np-ph"><div class="spin"></div><span>Loading…</span></div><iframe title="${esc(title)}"></iframe></div>`;
  const fr = d.querySelector("iframe");
  const show = () => { d.classList.remove("ok"); d.querySelectorAll(".np-vw button").forEach(b => b.setAttribute("aria-selected", +b.dataset.i === k)); fr.onload = () => d.classList.add("ok"); fr.src = tabs[k][1]; };
  d.querySelectorAll(".np-vw button").forEach(b => b.onclick = () => { if(+b.dataset.i === k) return; k = +b.dataset.i; if(key) store.set(key, tabs[k][0]); show(); });
  const esc_ = e => { if(e.key === "Escape") d.querySelector(".np-x").click(); };
  const close = () => { d.classList.add("out"); setTimeout(() => d.remove(), 220); document.body.style.overflow = ""; removeEventListener("popstate", close); removeEventListener("keydown", esc_); };
  d.querySelector(".np-x").onclick = () => history.state?.es? history.back() : close();
  history.pushState({...(history.state||{}), es:1}, ""); addEventListener("popstate", close); addEventListener("keydown", esc_);
  document.body.appendChild(d); document.body.style.overflow = "hidden"; show();
}

async function gpsOpen(name){
  const A = GPS_AREAS[name]; if(!A) return;
  const d = document.createElement("div"); d.className = "gp-sheet";
  d.innerHTML = `<div class="np-bar"><span class="cv-t"><b>${esc(A.name)} · live map</b><small>Works with no signal</small></span><span><button class="np-x" aria-label="Close">Done</button></span></div>
    <div class="gp-stage"><div class="np-ph"><div class="spin"></div><span>Drawing the trails…</span></div><svg class="gp-svg" xmlns="http://www.w3.org/2000/svg"></svg>
      <div class="gp-ctl"><button class="gp-me" aria-label="Center on me"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg></button><button class="gp-fit" aria-label="Show all trails"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div></div>
    <div class="gp-r" aria-live="polite"><b>Finding you…</b><small>Allow location to see yourself on the trails.</small></div>
    <div class="gp-f">Trails © OpenStreetMap · may differ from today's grooming</div>`;
  let watch = null;
  const close = () => { if(watch != null) navigator.geolocation?.clearWatch(watch); d.classList.add("out"); setTimeout(() => d.remove(), 220); document.body.style.overflow = ""; removeEventListener("popstate", close); };
  d.querySelector(".np-x").onclick = () => history.state?.gp? history.back() : close();
  history.pushState({...(history.state||{}), gp:1}, ""); addEventListener("popstate", close);
  document.body.appendChild(d); document.body.style.overflow = "hidden";
  const runs = await gpsTrails(A, navigator.onLine !== false), svg = d.querySelector(".gp-svg"), out = d.querySelector(".gp-r");
  if(!runs?.length){ d.querySelector(".np-ph span").textContent = "Couldn't load the trails. Open this once with signal and it'll be saved for next time."; d.querySelector(".spin")?.remove(); return; }
  d.querySelector(".gp-stage").classList.add("ok");
  // flat projection in km around the trailhead (fine over a few km)
  const H0 = A.home, kx = 111.32*Math.cos(H0.lat*Math.PI/180), ky = 110.57, P = ([la, lo]) => [(lo - H0.lon)*kx, -(la - H0.lat)*ky];
  const R = runs.map(r => ({n: r.n, xy: r.p.map(P)})), all = R.flatMap(r => r.xy);
  const xs = all.map(p => p[0]), ys = all.map(p => p[1]), b0 = {x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys)};
  const len = xy => xy.reduce((a, p, i) => i? a + Math.hypot(p[0] - xy[i-1][0], p[1] - xy[i-1][1]) : 0, 0);
  const seen = new Set(), labels = R.filter(r => r.n && len(r.xy) > 0.5).sort((a, b) => len(b.xy) - len(a.xy)).filter(r => !seen.has(r.n) && seen.add(r.n)).slice(0, 40);
  const path = xy => "M" + xy.map(p => p[0].toFixed(4) + "," + p[1].toFixed(4)).join("L");
  const hp = P([H0.lat, H0.lon]);
  svg.innerHTML = `<g class="gp-t">${R.map((r, i) => `<path d="${path(r.xy)}" class="gp-l"/><path d="${path(r.xy)}" class="gp-hit" data-i="${i}"/>`).join("")}</g>
    <g class="gp-lab">${labels.map(r => { const m = r.xy[Math.floor(r.xy.length/2)]; return `<text x="${m[0].toFixed(3)}" y="${m[1].toFixed(3)}">${esc(r.n)}</text>`; }).join("")}</g>
    <g class="gp-home"><circle cx="${hp[0]}" cy="${hp[1]}"/><text x="${hp[0]}" y="${hp[1]}">${esc(H0.name)}</text></g>
    <g class="gp-you" style="display:none"><circle class="gp-acc"/><circle class="gp-dot"/></g>`;
  let vb = {}, me = null, follow = true, note = null; const rect = () => svg.getBoundingClientRect();
  const setVB = v => { const r = rect(), asp = r.height/(r.width||1); v.h = v.w*asp; vb = v; svg.setAttribute("viewBox", `${v.x} ${v.y} ${v.w} ${v.h}`);
    const u = v.w/Math.max(1, r.width); svg.style.setProperty("--u", u); svg.querySelector(".gp-lab").setAttribute("font-size", (11*u).toFixed(4)); svg.querySelector(".gp-lab").style.display = v.w > 4.5? "none" : ""; svg.querySelector(".gp-lab").setAttribute("stroke-width", (3*u).toFixed(4));
    const hc = svg.querySelector(".gp-home circle"); hc.setAttribute("r", 6*u); const ht = svg.querySelector(".gp-home text"); ht.setAttribute("font-size", 11*u); ht.setAttribute("dy", -10*u); ht.setAttribute("stroke-width", 3*u);
    const dot = svg.querySelector(".gp-dot"); dot.setAttribute("r", 7*u); dot.setAttribute("stroke-width", 3*u); if(me) svg.querySelector(".gp-acc").setAttribute("r", Math.max(me.acc/1000, 9*u)); };
  const fit = () => { const r = rect(), pad = 0.08*Math.max(b0.w, b0.h), asp = r.height/(r.width||1); let w = b0.w + 2*pad, h = b0.h + 2*pad; if(h/w > asp) w = h/asp; setVB({x: b0.x + b0.w/2 - w/2, y: b0.y + b0.h/2 - w*asp/2, w}); };
  fit(); addEventListener("resize", fit, {once:true});
  // pan with one finger, pinch with two, wheel on a computer
  const pts = new Map(); let moved = false;
  const zoomAt = (f, cx, cy) => { const r = rect(), w = Math.max(0.15, Math.min(b0.w*3 + 2, vb.w*f)), k = w/vb.w, px = vb.x + (cx - r.left)/r.width*vb.w, py = vb.y + (cy - r.top)/r.height*vb.h; setVB({x: px - (px - vb.x)*k, y: py - (py - vb.y)*k, w}); };
  svg.addEventListener("pointerdown", e => { pts.set(e.pointerId, [e.clientX, e.clientY]); moved = false; svg.setPointerCapture?.(e.pointerId); });
  svg.addEventListener("pointermove", e => { if(!pts.has(e.pointerId)) return; const old = pts.get(e.pointerId), r = rect();
    if(pts.size === 1){ const dx = e.clientX - old[0], dy = e.clientY - old[1]; if(Math.abs(dx) + Math.abs(dy) > 2) moved = true; setVB({x: vb.x - dx/r.width*vb.w, y: vb.y - dy/r.height*vb.h, w: vb.w}); }
    else if(pts.size === 2){ const [a, b] = [...pts.values()], other = a === old? b : a, d0 = Math.hypot(old[0] - other[0], old[1] - other[1]), d1 = Math.hypot(e.clientX - other[0], e.clientY - other[1]); if(d0 > 0 && d1 > 0){ moved = true; zoomAt(d0/d1, (e.clientX + other[0])/2, (e.clientY + other[1])/2); } }
    pts.set(e.pointerId, [e.clientX, e.clientY]); follow = false; });
  const up = e => { pts.delete(e.pointerId); if(!moved && e.target.classList?.contains("gp-hit")){ const r = R[+e.target.dataset.i]; tapNote(r.n || "Unnamed trail"); } };
  svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", e => pts.delete(e.pointerId));
  svg.addEventListener("wheel", e => { e.preventDefault(); zoomAt(e.deltaY > 0? 1.2 : 1/1.2, e.clientX, e.clientY); }, {passive:false});
  d.querySelector(".gp-fit").onclick = () => { follow = false; fit(); };
  const tapNote = t => { note = t; render(); clearTimeout(tapNote.t); tapNote.t = setTimeout(() => { note = null; render(); }, 2500); };
  const segD = (p, a, b) => { const vx = b[0]-a[0], vy = b[1]-a[1], L2 = vx*vx + vy*vy, t = L2? Math.max(0, Math.min(1, ((p[0]-a[0])*vx + (p[1]-a[1])*vy)/L2)) : 0; return Math.hypot(p[0] - a[0] - t*vx, p[1] - a[1] - t*vy); };
  const dirs = ["north","northeast","east","southeast","south","southwest","west","northwest"];
  const fmtD = k => imp()? (k < 0.3? Math.round(k*3281/10)*10 + " ft" : (k*0.621371).toFixed(1) + " mi") : (k < 1? Math.round(k*100)*10 + " m" : k.toFixed(1) + " km");
  const render = () => {
    if(note){ out.innerHTML = `<b>${esc(note)}</b><small>Tap any trail for its name</small>`; return; }
    if(!me){ return; }
    const p = P([me.lat, me.lon]), g = svg.querySelector(".gp-you"); g.style.display = "";
    svg.querySelector(".gp-dot").setAttribute("cx", p[0]); svg.querySelector(".gp-dot").setAttribute("cy", p[1]);
    const acc = svg.querySelector(".gp-acc"); acc.setAttribute("cx", p[0]); acc.setAttribute("cy", p[1]); acc.setAttribute("r", Math.max(me.acc/1000, 9*(vb.w/Math.max(1, rect().width))));
    const home = Math.hypot(p[0] - hp[0], p[1] - hp[1]);
    if(home > 15){ out.innerHTML = `<b>You're ${fmtD(home)} from ${esc(A.name)}</b><small>The map follows you once you're on the trails.</small>`; return; }
    let best = null; R.forEach(r => { for(let i = 1; i < r.xy.length; i++){ const dd = segD(p, r.xy[i-1], r.xy[i]); if(!best || dd < best.d) best = {d: dd, n: r.n}; } });
    const ang = (Math.atan2(hp[0] - p[0], -(hp[1] - p[1]))*180/Math.PI + 360) % 360, dir = dirs[Math.round(ang/45) % 8];
    const on = best && best.d <= 0.06;
    out.innerHTML = `<b>${on? `On ${esc(best.n || "a mapped trail")}` : best? `${fmtD(best.d)} from ${esc(best.n || "the nearest trail")}` : "Off the mapped trails"}</b>
      <small>${esc(H0.name)}: ${fmtD(home)} ${dir} as the crow flies · GPS ±${fmtD(me.acc/1000)}</small>`;
    if(follow){ setVB({x: p[0] - vb.w/2, y: p[1] - vb.h/2, w: vb.w}); }
  };
  d.querySelector(".gp-me").onclick = () => { follow = true; if(me){ const p = P([me.lat, me.lon]); setVB({x: p[0] - 0.9, y: p[1] - 0.9*(vb.h/vb.w), w: 1.8}); render(); } else out.innerHTML = `<b>Finding you…</b><small>Allow location to see yourself on the trails.</small>`; };
  if(!navigator.geolocation){ out.innerHTML = `<b>Location isn't available on this device</b><small>The trails are still here to read.</small>`; return; }
  let first = true;
  watch = navigator.geolocation.watchPosition(pos => { me = {lat: pos.coords.latitude, lon: pos.coords.longitude, acc: pos.coords.accuracy || 30};
      const p = P([me.lat, me.lon]); if(first){ first = false; follow = Math.hypot(p[0] - hp[0], p[1] - hp[1]) <= 15; if(follow) setVB({x: p[0] - 1, y: p[1] - (vb.h/vb.w), w: 2}); } render(); },
    err => { out.innerHTML = `<b>${err.code === 1? "Location is off for Snowline" : "Can't find you right now"}</b><small>${err.code === 1? "Turn it on in your phone's settings to see yourself on the map." : "GPS works without signal; step into the open and give it a minute."}</small>`; },
    {enableHighAccuracy: true, maximumAge: 5000, timeout: 30000});
}

async function drawRecapCard(fmt="post"){
  const R = recapData(), W=1080, H = fmt==="story"? 1920 : 1350, top = fmt==="story"? 240 : 0;
  const cv=document.createElement("canvas"); cv.width=W; cv.height=H; const g=cv.getContext("2d"); try{ await document.fonts.ready; }catch(_){}
  const good = R.close || R.st.obsSnow > R.said;
  const sky=g.createLinearGradient(0,0,0,H); sky.addColorStop(0, good? "#0f3b3a" : "#2a1d4f"); sky.addColorStop(.55,"#0a1220"); sky.addColorStop(1,"#030508"); g.fillStyle=sky; g.fillRect(0,0,W,H);
  let seed = 11; const rnd = () => (seed = (seed*16807) % 2147483647) / 2147483647;
  for(let i=0;i<120;i++){ g.globalAlpha=.2+rnd()*.5; g.fillStyle="#fff"; g.beginPath(); g.arc(rnd()*W, rnd()*H, .8+rnd()*rnd()*4, 0, 7); g.fill(); } g.globalAlpha=1;
  try{ const logo=new Image(); logo.src="/icon.svg"; await logo.decode(); g.drawImage(logo,72,top+64,76,76); }catch(_){}
  g.fillStyle="#fff"; g.font="700 40px 'Space Grotesk', Inter, sans-serif"; g.fillText("Snowline", 166, top+116);
  g.fillStyle="#9fb0cc"; g.font="700 34px Inter, sans-serif"; g.fillText("STORM RECAP", 72, top+230);
  g.fillStyle="#fff"; g.font="800 76px 'Space Grotesk', Inter, sans-serif"; g.fillText(R.verdict, 72, top+320, 940);
  g.fillStyle="#c7d2e4"; g.font="600 40px Inter, sans-serif"; g.fillText(`${S.loc.name} · ${R.range}`, 72, top+385, 940);
  // two big numbers side by side
  const col = (x, label, val, c1, c2) => { g.fillStyle=tk("text-2"); g.font="600 34px Inter, sans-serif"; g.fillText(label, x, top+500);
    const gr=g.createLinearGradient(0,top+520,0,top+760); gr.addColorStop(0,c1); gr.addColorStop(1,c2); g.fillStyle=gr; g.font="800 230px 'Space Grotesk', Inter, sans-serif"; g.fillText(fmtSnow(val,0).replace('"',"″"), x-8, top+740, 470); };
  col(72, R.who, R.said, "#e0f2fe", "#38bdf8"); col(580, R.fell || "What fell", R.st.obsSnow, "#ffffff", good? "#6ee7b7" : "#c4b5fd");
  // bars
  const mx = Math.max(R.said, R.st.obsSnow, 1), by = top+900, bh = 46, bwMax = 936;
  [[R.said,"#38bdf8"],[R.st.obsSnow, good? "#6ee7b7" : "#a78bfa"]].forEach(([v,c],i)=>{ g.fillStyle="#1b2438"; g.beginPath(); g.roundRect(72, by+i*76, bwMax, bh, 23); g.fill(); g.fillStyle=c; g.beginPath(); g.roundRect(72, by+i*76, Math.max(46, v/mx*bwMax), bh, 23); g.fill(); });
  g.fillStyle="#9fb0cc"; g.font="500 30px Inter, sans-serif"; g.fillText(R.source? `As reported in ${R.source}` : `Measured at the ${R.station} snow gauge${isNum(R.st.obsWater)? ` · ${R.st.obsWater.toFixed(2)}″ of water` : ""}`, 72, by+200, 940);
  if(R.record && R.record.storms>1){ g.fillStyle="#fff"; g.font="700 40px 'Space Grotesk', Inter, sans-serif"; g.fillText(`${R.record.within} of ${R.record.storms} storms within 2″ this season`, 72, by+280, 940); }
  g.fillStyle="#6b7a94"; g.font="500 26px Inter, sans-serif"; g.fillText(`Free snow forecasts · ${location.host}`, 72, H-(fmt==="story"? 150 : 52));
  return cv;
}

async function openRecapSheet(){
  const R = recapData(); if(!R) return; if(!recapShareable(R)){ location.href = "/accuracy.html"; return; } openSheet("shareSheet"); const box=$("#shareBox"); let fmt = "post", url=null, file=null;
  const place = S.loc.name.replace(/, [A-Z]{2}$/,""), link = location.origin + location.pathname + `?s=${encodeURIComponent(S.loc.name)}`;
  const msg = R.st.obsSnow > R.said + 2? `${fmtSnow(R.st.obsSnow,0)} fell at ${place}! Even more than the ${fmtSnow(R.said,0)} forecast ❄️` : `${R.who} ${fmtSnow(R.said,0)} for ${place}, and ${fmtSnow(R.st.obsSnow,0)} fell. ${R.close? "Called it 🎯" : ""}`.trim();
  const draw = async () => { box.innerHTML = `<div class="loading"><div class="spin"></div>Making your recap…</div>`;
    const cv = await drawRecapCard(fmt); const blob = await new Promise(r=>cv.toBlob(r,"image/png")); if(url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob); file = new File([blob], "snowline-storm-recap.png", {type:"image/png"});
    box.innerHTML = `
      <img src="${url}" alt="Storm recap" style="width:100%;${fmt==="story"? "max-height:58vh;object-fit:contain;" : ""}border-radius:16px;display:block;background:${tk("ink-000")}">
      <textarea id="shMsg" rows="2" class="sh-msg">${esc(msg)}</textarea>
      <div class="row" style="gap:8px;flex-wrap:nowrap;margin-top:8px"><button class="btn primary" id="shImg" style="flex:1">Send to friends</button><button class="btn" id="shLink" style="flex:0 0 auto">Copy link</button></div>`;
    
    $("#shImg").onclick = async () => { const text = `${$("#shMsg").value.trim()}\n${link}`; try{ if(navigator.canShare && navigator.canShare({files:[file]})) await navigator.share({files:[file], text}); else if(navigator.share) await navigator.share({text, url:link}); else { const a=document.createElement("a"); a.href=url; a.download=file.name; a.click(); } }catch(e){} };
    $("#shLink").onclick = async () => { try{ await navigator.clipboard.writeText(`${$("#shMsg").value.trim()} ${link}`); toast("Message and link copied"); }catch(e){ toast(link); } }; };
  draw();
}

/* The Snow Summary share card. Honest the way the app is: ranges, not one number, for the days ahead; days 6–10 faded
   and called rough; the time it was made (screenshots travel for days); proper inch marks; the one fact worth
   sharing (the biggest day, snow in Bend) in the space between the numbers and the chart. Post (4:5) or Story (9:16). */
function summaryFacts(){
  const {C, e} = S.ctx, L0 = S.loc;
  const daily = C.consDays.map(d => d.n? d.day + d.night : 0).slice(0, 10);
  const ob0 = resortObs() || plotObs() || nearObs(), ob = ob0 && (!isNum(ob0.elevFt) || Math.abs(ob0.elevFt - e*FT) <= 1500) && isNum(ob0.new24)? ob0 : null;
  const approx = !ob || (ob.near && !ob.confirmed);
  const l24 = ob? ob.new24 : C.past24, l24src = ob? (ob.reported? "Bachelor report" : ob.near? "nearby station" : "measured") : "estimated";
  const pr = s => String(s).replace(/"/g, "″");
  const rng = ks => { const r = stormRange(C, ks); return pr(snowRangeTxt(r.v, r.lo, r.hi)).replace(/^about /, "~").replace(/^a dusting$/, "~0″").replace(/^up to /, "≤"); };
  const r5 = rng([0,1,2,3,4]), r10 = rng([5,6,7,8,9]);
  const big = daily.reduce((b, v, i) => v > b.v? {v, i} : b, {v: 0, i: -1});
  const dname = i => i === 0? "today" : new Date(C.days[i] + "T12:00:00Z").toLocaleDateString("en-US", {weekday: "short", timeZone: "UTC"});
  const heavy = big.v >= 2? `Heaviest ${dname(big.i)} · ${pr(fmtSnow(big.v, 0))}${big.i >= 5? " (rough)" : ""}` : "";
  let slMin = Infinity; const end = Math.min(C.cons.length, C.nowIdx + 5*24);
  for(let i = C.nowIdx; i < end; i++){ const c = C.cons[i]; if((c?.snow||0) >= 0.04 && isNum(c.sl)) slMin = Math.min(slMin, c.sl); }
  const bend = /Bachelor|Meissner|Elk Lake|Bend/.test(L0.name) && isFinite(slMin) && Math.round(slMin*FT/500)*500 <= 3600;
  const l24t = isNum(l24)? (approx && l24 >= 0.5? "~" : "") + pr(fmtSnow(l24 || 0, 0)) : "—";
  // Nordic: the morning decision first (glide wax band now, today's best window), both estimates like the app
  let wx = "", win = ""; const nordic = !isAlp();
  if(nordic){ try{ const i = C.nowIdx, w = wax(S.ctx.SIM[i], C.cons[i]); wx = String(w?.glide||"").replace(/\s*\(.*$/, "").replace(/\s*\/.*$/, "");
    const ds = daySummary(C, S.ctx.SIM, C.days[0]); if(ds?.best) win = `${hl(ds.best.from)}–${hl(ds.best.to)}`; }catch(e){} }
  return { daily, l24, l24t, l24src, approx, r5, r10, heavy, bend, nordic, wx, win };
}
async function drawSummaryCard(fmt = "post"){
  const {C, e} = S.ctx, L0 = S.loc, story = fmt === "story", W = 1080, H = story? 1920 : 1350, T = story? 240 : 0;
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d");
  try{ await document.fonts.ready; }catch(_){}
  const F = "'Space Grotesk', Inter, sans-serif", FT_ = "Inter, sans-serif", X = summaryFacts(), daily = X.daily;
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#132a52"); bg.addColorStop(.55, "#0b1226"); bg.addColorStop(1, "#05080f"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // a few faint stars, kept out of the words and the numbers
  let seed = 11; const rnd = () => (seed = (seed*16807) % 2147483647) / 2147483647;
  for(let i = 0; i < 60; i++){ const x = rnd()*W, y = rnd()*H*.55, r = .8 + rnd()*rnd()*3, a = .1 + rnd()*.28;
    if(x > 56 && x < W - 56 && y > T + 40 && y < T + 780) continue;
    g.globalAlpha = a; g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.globalAlpha = 1;
  try{ const logo = new Image(); logo.src = "/icon.svg"; await logo.decode(); g.drawImage(logo, 72, T + 64, 64, 64); }catch(_){}
  g.fillStyle = "#fff"; g.font = `700 36px ${F}`; g.fillText("Snowline", 150, T + 108);
  const now = new Date();
  g.textAlign = "right"; g.fillStyle = "#9fb0cc"; g.font = `500 28px ${FT_}`; g.fillText(now.toLocaleDateString([], {weekday:"short", month:"short", day:"numeric"}), W - 72, T + 92);
  g.fillStyle = "#6b7a94"; g.font = `500 24px ${FT_}`; g.fillText(`Updated ${now.toLocaleTimeString([], {hour:"numeric", minute:"2-digit"})}`, W - 72, T + 124); g.textAlign = "left";
  g.fillStyle = "#fff"; g.font = `800 84px ${F}`; g.fillText(dispName(L0.name), 72, T + 250, W - 144);
  g.fillStyle = "#9fb0cc"; g.font = `600 34px ${FT_}`; g.fillText(`Snow Summary · ${fmtEl(e)}`, 72, T + 306);
  // three numbers: what fell, then ranges for what's coming; the far block faded and called rough
  const blocks = [[X.l24t, "Last 24 hours", X.l24src, 1], [X.r5, "Next 1–5 days", "likely range", 1], [X.r10, "Next 6–10 days", "rough", .55]];
  blocks.forEach(([v, l, sub, a], i) => { const x = 72 + i*320, y = T + 430;
    g.globalAlpha = 1; g.fillStyle = `rgba(255,255,255,${i === 2? .035 : .06})`; g.beginPath(); g.roundRect(x, y - 92, 296, 196, 26); g.fill();
    g.globalAlpha = a; let fs = 92; g.font = `800 ${fs}px ${F}`; while(g.measureText(v).width > 248 && fs > 48){ fs -= 4; g.font = `800 ${fs}px ${F}`; }
    g.fillStyle = i? "#8ec5ff" : "#fff"; g.fillText(v, x + 28, y + 6);
    g.fillStyle = "#e6edf7"; g.font = `600 28px ${FT_}`; g.fillText(l, x + 28, y + 52);
    g.fillStyle = i? "#7d8aa3" : (X.l24src === "estimated" || X.l24src === "nearby station"? "#d9a441" : "#5fd39a"); g.font = `600 24px ${FT_}`; g.fillText(sub, x + 28, y + 86); });
  g.globalAlpha = 1;
  // the one line worth sharing
  let lx = 72; const ly = T + 612;
  const lead = X.nordic? [X.wx? `Glide wax ${X.wx}` : "", X.win? `likely best ${X.win} today` : "", X.heavy && !(X.wx && X.win)? X.heavy : ""].filter(Boolean).join(" · ") : X.heavy;
  X.heavy = lead;
  if(X.heavy){ const room = W - 144 - (X.bend? 210 : 0); let fs = 32; g.font = `600 ${fs}px ${FT_}`; while(g.measureText(X.heavy).width > room && fs > 22){ fs -= 2; g.font = `600 ${fs}px ${FT_}`; }
    g.fillStyle = "#e6edf7"; g.fillText(X.heavy, lx, ly, room); lx += Math.min(room, g.measureText(X.heavy).width) + 20; }
  if(X.bend){ const t = "Snow in Bend"; g.font = `700 26px ${FT_}`; const w = g.measureText(t).width + 36;
    g.fillStyle = "rgba(142,197,255,.16)"; g.beginPath(); g.roundRect(lx, ly - 32, w, 44, 22); g.fill(); g.fillStyle = "#8ec5ff"; g.fillText(t, lx + 18, ly - 1); }
  // ten daily bars, the app's colors, with the app's 1–5 / 6–10 brackets
  const n = 10, bw = 74, gap = (W - 144 - n*bw)/(n - 1), by = story? H - 420 : 1100, mx = Math.max(4, ...daily), hMax = story? 440 : 320;
  const colX = i => 72 + i*(bw + gap);
  const bkY = by - hMax - 92;
  [[0, 4, "Next 1–5 days", 1], [5, 9, "Next 6–10 days · rough", .55]].forEach(([a, b, t, al]) => { const x0 = colX(a) + 4, x1 = colX(b) + bw - 4, xm = (x0 + x1)/2;
    g.globalAlpha = al; g.font = `600 24px ${FT_}`; const tw = g.measureText(t).width;
    g.strokeStyle = "rgba(159,176,204,.5)"; g.lineWidth = 2; g.beginPath();
    g.moveTo(x0, bkY + 10); g.lineTo(x0, bkY); g.lineTo(xm - tw/2 - 14, bkY); g.moveTo(xm + tw/2 + 14, bkY); g.lineTo(x1, bkY); g.lineTo(x1, bkY + 10); g.stroke();
    g.fillStyle = "#9fb0cc"; g.textAlign = "center"; g.fillText(t, xm, bkY + 8); g.textAlign = "left"; });
  g.globalAlpha = 1;
  g.strokeStyle = "rgba(255,255,255,.12)"; g.lineWidth = 2; g.beginPath(); g.moveTo(72, by + 2); g.lineTo(W - 72, by + 2); g.stroke();
  daily.forEach((v, i) => { const h = Math.max(6, v/mx*hMax), x = colX(i), vv = Math.round(snowNum(v)), far = i >= 5;
    g.globalAlpha = far? .5 : 1;
    g.fillStyle = v < 0.5? "rgba(255,255,255,.14)" : barColor(vv); g.beginPath(); g.roundRect(x, by - h, bw, h, 12); g.fill();
    g.textAlign = "center"; g.fillStyle = vv >= 1? "#fff" : "#6b7a94"; g.font = `700 32px ${F}`; g.fillText(vv + "", x + bw/2, by - h - 16);
    g.globalAlpha = 1;
    const dd = new Date(C.days[i] + "T12:00:00Z"), we = [0,6].includes(dd.getUTCDay());
    g.fillStyle = we? "#fff" : "#9fb0cc"; g.font = `700 28px ${FT_}`; g.fillText(i === 0? "Today" : LETTER[dd.getUTCDay()], x + bw/2, by + 46);
    g.fillStyle = "#6b7a94"; g.font = `500 24px ${FT_}`; g.fillText(dd.getUTCDate() + "", x + bw/2, by + 80); g.textAlign = "left"; });
  if(daily.some(v => Math.round(snowNum(v)) >= 6)){ g.fillStyle = "#a58bff"; g.beginPath(); g.roundRect(72, by + 112, 22, 22, 6); g.fill(); g.fillStyle = "#9fb0cc"; g.font = `500 24px ${FT_}`; g.fillText("6″+ day", 104, by + 131); }
  g.fillStyle = "#6b7a94"; g.font = `500 26px ${FT_}`; g.fillText(`Free snow forecasts · ${spotLink(L0).replace(/^https?:\/\//, "")}`, 72, H - (story? 150 : 52));
  return cv; }

function summaryText(){ const L0 = S.loc, X = summaryFacts(), place = dispName(L0.name);
  const parts = []; if(X.nordic){ if(X.wx) parts.push(`glide wax ${X.wx}`); if(X.win) parts.push(`likely best ${X.win} today`); }
  if(isNum(X.l24) && X.l24 >= 0.5) parts.push(`${X.l24t} last 24 hrs`); parts.push(`${X.r5} next 5 days`);
  return `${place}: ${parts.join(", ")} · ${spotLink(L0)}`; }

async function shareSummary(btn){
  if(!S.ctx || !S.loc) return; const L0 = S.loc, place = dispName(L0.name); openSheet("shareSheet"); const box = $("#shareBox");
  let fmt = "post", file = null, url = null;
  const draw = async () => { box.innerHTML = `<div class="loading"><div class="spin"></div>Making your picture…</div>`;
    try{ const cv = await drawSummaryCard(fmt), blob = await new Promise(r => cv.toBlob(r, "image/png")); if(url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob);
      file = new File([blob], `snowline-${place.toLowerCase().replace(/[^a-z0-9]+/g,"-")}-snow${fmt === "story"? "-story" : ""}.png`, {type:"image/png"});
    }catch(e){ box.innerHTML = `<p class="muted">Couldn't make the picture. Try again.</p>`; return; }
    const text = summaryText();
    box.innerHTML = `<div class="seg sh-fmt" role="tablist"><button data-f="post" class="${fmt === "post"? "on" : ""}">Post</button><button data-f="story" class="${fmt === "story"? "on" : ""}">Story</button></div>
      <img src="${url}" alt="Snow Summary picture" style="width:100%;${fmt === "story"? "max-height:56vh;object-fit:contain;" : ""}border-radius:16px;display:block;margin-top:10px;background:${tk("ink-000")}">
      <div class="row" style="gap:8px;flex-wrap:nowrap;margin-top:10px"><button class="btn primary" id="shImg" style="flex:1">Send to friends</button><button class="btn" id="shLink" style="flex:0 0 auto">Copy text</button></div>
      <div class="muted" style="margin-top:8px;font-size:12px">${esc(text)}</div>`;
    box.querySelectorAll(".sh-fmt button").forEach(b => b.onclick = () => { if(b.dataset.f !== fmt){ fmt = b.dataset.f; draw(); } });
    $("#shImg").onclick = async () => { try{ if(navigator.canShare?.({files:[file]})) await navigator.share({files:[file], text});
        else if(navigator.share) await navigator.share({text});
        else { const a = document.createElement("a"); a.href = url; a.download = file.name; a.click(); try{ await navigator.clipboard?.writeText(text); }catch(_){} toast("Picture saved · text copied"); } }catch(e){} };
    $("#shLink").onclick = async () => { try{ await navigator.clipboard.writeText(text); toast("Copied"); }catch(e){ toast(text); } }; };
  draw(); }

async function drawPowderCard(fmt="post"){
  const {C, e} = S.ctx, W=1080, H = fmt==="story"? 1920 : 1350, top = fmt==="story"? 220 : 0;
  const cv=document.createElement("canvas"); cv.width=W; cv.height=H; const g=cv.getContext("2d");
  try{ await document.fonts.ready; }catch(_){}
  const T = shareStory(), hot = T.tot>=10;
  // night sky
  const sky=g.createLinearGradient(0,0,0,H); sky.addColorStop(0, hot? "#241a4d" : "#132a52"); sky.addColorStop(.5,"#0b1226"); sky.addColorStop(1,"#030508"); g.fillStyle=sky; g.fillRect(0,0,W,H);
  const glow=g.createRadialGradient(W*.75, top+380, 20, W*.75, top+380, 620); glow.addColorStop(0, hot? "rgba(192,132,252,.35)" : "rgba(56,189,248,.28)"); glow.addColorStop(1,"rgba(0,0,0,0)"); g.fillStyle=glow; g.fillRect(0,0,W,H);
  // falling snow (fixed seed so the card looks the same every time)
  let seed = 7; const rnd = () => (seed = (seed*16807) % 2147483647) / 2147483647;
  const flakes = Math.round(60 + Math.min(T.tot, 30)*8);
  for(let i=0;i<flakes;i++){ const r = .8 + rnd()*rnd()*5, y = rnd()*H*.82; g.globalAlpha = .25 + rnd()*.6; g.fillStyle="#fff"; g.beginPath(); g.arc(rnd()*W, y, r, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  // mountains with snowy tops
  const base = top + (fmt==="story"? 1300 : 1180);   // peaks stay below the numbers
  const ridge = (pts, c1, c2) => { const gr=g.createLinearGradient(0,base-260,0,H); gr.addColorStop(0,c1); gr.addColorStop(1,c2); g.fillStyle=gr; g.beginPath(); g.moveTo(0,H); pts.forEach(([x,y])=>g.lineTo(x,base+y)); g.lineTo(W,H); g.fill(); };
  ridge([[0,40],[180,-60],[330,20],[520,-210],[700,-40],[860,-120],[1080,-20]], "#2a3d6b", "#0b1226");
  g.fillStyle="#eaf2ff"; g.beginPath(); g.moveTo(520,base-210); g.lineTo(588,base-150); g.lineTo(560,base-158); g.lineTo(530,base-135); g.lineTo(500,base-160); g.lineTo(458,base-152); g.fill();
  g.beginPath(); g.moveTo(860,base-120); g.lineTo(912,base-80); g.lineTo(884,base-86); g.lineTo(856,base-70); g.lineTo(826,base-92); g.fill();
  ridge([[0,120],[240,30],[420,110],[640,10],[880,100],[1080,40]], "#16244a", "#05080f");
  // brand
  try{ const logo = new Image(); logo.src="/icon.svg"; await logo.decode(); g.drawImage(logo, 72, top+64, 76, 76); }catch(_){}
  g.fillStyle="#fff"; g.font="700 40px 'Space Grotesk', Inter, sans-serif"; g.fillText("Snowline", 166, top+116);
  // headline
  g.font="800 50px 'Space Grotesk', Inter, sans-serif"; const hw = g.measureText(T.headline).width + 56;
  const pill = g.createLinearGradient(72,0,72+hw,0); pill.addColorStop(0, hot? "#f472b6" : "#38bdf8"); pill.addColorStop(1, hot? "#a78bfa" : "#6366f1");
  g.fillStyle = pill; g.beginPath(); g.roundRect(72, top+190, hw, 84, 42); g.fill(); g.fillStyle="#fff"; g.fillText(T.headline, 100, top+250);
  // the number
  const num = T.amtTxt, ranged = num.includes("–");
  g.font=`800 ${ranged? 250 : 330}px 'Space Grotesk', Inter, sans-serif`; const nw = g.measureText(num).width;
  const ng = g.createLinearGradient(0, top+330, 0, top+640); ng.addColorStop(0,"#ffffff"); ng.addColorStop(1, hot? "#c4b5fd" : "#7dd3fc"); g.fillStyle = ng;
  g.shadowColor = hot? "rgba(167,139,250,.55)" : "rgba(56,189,248,.45)"; g.shadowBlur = 60; g.fillText(num, 60, top+610, 960); g.shadowBlur = 0;
  g.fillStyle="#e6edf7"; g.font="700 56px 'Space Grotesk', Inter, sans-serif"; g.fillText(T.when, 72, top+700, 940);
  g.fillStyle="#9fb0cc"; g.font="600 40px Inter, sans-serif"; g.fillText(`at ${dispName(S.loc.name)} · ${fmtEl(e)}${T.split? " · models split" : ""}`, 72, top+760, 940);
  // facts row
  const facts = [ T.st && T.st.e>T.st.s? [`${fmtSnow(T.big,0)}`, `biggest day · ${dow(C.days[T.bigK])}`] : null, T.ten - T.tot >= 1? [`${fmtSnow(T.ten,0)}`, "next 10 days"] : null, T.x && T.x.best.avg >= 5? [`${hl(T.x.best.from)}–${hl(T.x.best.to)}`, `best window · ${qWord(T.x.best.avg).toLowerCase()}`] : null ].filter(Boolean).slice(0,3);
  facts.forEach(([v,l],i)=>{ const fx = 72 + i*330; g.fillStyle="#fff"; g.font="800 64px 'Space Grotesk', Inter, sans-serif"; g.fillText(v, fx, top+880); g.fillStyle="#8fa1bf"; g.font="500 28px Inter, sans-serif"; g.fillText(l, fx, top+922, 300); });
  // 10-day bars, storm days lit
  const n = 10, bw = 70, gap = (W - 144 - n*bw)/(n-1), by = H - (fmt==="story"? 250 : 150), mx = Math.max(4, ...T.daily);
  T.daily.forEach((v,i)=>{ const h = Math.max(8, v/mx*(fmt==="story"? 300 : 210)), x = 72 + i*(bw+gap), inStorm = T.st && i>=T.st.s && i<=T.st.e;
    const bg = g.createLinearGradient(0, by-h, 0, by); bg.addColorStop(0, v<0.5? "#2a3350" : inStorm? (hot? "#e879f9" : "#7dd3fc") : "#4b6b9a"); bg.addColorStop(1, v<0.5? "#1a2033" : inStorm? (hot? "#8b5cf6" : "#3b82f6") : "#2b3f63");
    g.fillStyle = bg; g.beginPath(); g.roundRect(x, by-h, bw, h, 12); g.fill();
    if(Math.round(snowNum(v))>=1){ g.fillStyle = inStorm? "#fff" : "#c3cfe3"; g.font="700 28px 'Space Grotesk', Inter, sans-serif"; g.textAlign="center"; g.fillText(Math.round(snowNum(v))+"", x+bw/2, by-h-14); }
    g.textAlign="center"; g.fillStyle = inStorm? "#fff" : "#7d8aa3"; g.font="700 26px Inter, sans-serif"; g.fillText(LETTER[new Date(C.days[i]+"T12:00:00Z").getUTCDay()], x+bw/2, by+40); g.textAlign="left"; });
  g.fillStyle="#6b7a94"; g.font="500 26px Inter, sans-serif"; g.fillText(`Free snow forecasts · ${location.host}`, 72, H - (fmt==="story"? 150 : 52));
  return cv;
}

async function openShareSheet(){
  if(!S.ctx || !S.loc) return; openSheet("shareSheet"); const box=$("#shareBox");
  const L0=S.loc, preset=PRESETS.some(p=>p.name===L0.name);
  const SHORT = {"Mt. Bachelor, OR":"bachelor","Mt. Bachelor Nordic Center, OR":"nordic","Meissner Nordic (Bend), OR":"meissner","Elk Lake Resort (Nordic), OR":"elk-lake"}[L0.name];
  const link = SHORT? `${location.origin}/${SHORT}` : location.origin + location.pathname + (preset? `?s=${encodeURIComponent(L0.name)}` : `?n=${encodeURIComponent(L0.name)}&lat=${L0.lat.toFixed(4)}&lon=${L0.lon.toFixed(4)}&b=${Math.round(L0.base)}&t=${Math.round(L0.top)}`);
  const T = shareStory(), place = L0.name.replace(/, [A-Z]{2}$/,"");
  const hype = T.lo>=10? `🚨 ${T.amtTxt} coming to ${place} ${T.when}! Who's in? ❄️` : T.tot>=1.5? `❄️ ${T.amtTxt} on the way to ${place} ${T.when}. Let's go?` : `${place} looks good ${T.when}. Who wants to ski?`;
  let fmt = "post", file = null, url = null;
  const draw = async () => {
    box.innerHTML = `<div class="loading"><div class="spin"></div>Making your card…</div>`;
    const cv = await drawPowderCard(fmt); const blob = await new Promise(r=>cv.toBlob(r,"image/png")); if(url) URL.revokeObjectURL(url); url = URL.createObjectURL(blob);
    file = new File([blob], `snowline-${place.toLowerCase().replace(/[^a-z0-9]+/g,"-")}.png`, {type:"image/png"});
    box.innerHTML = `
      <img src="${url}" alt="Snow card" style="width:100%;${fmt==="story"? "max-height:58vh;object-fit:contain;" : ""}border-radius:16px;display:block;background:${tk("ink-000")}">
      <textarea id="shMsg" rows="2" class="sh-msg">${esc(hype)}</textarea>
      <div class="row" style="gap:8px;flex-wrap:nowrap;margin-top:8px"><button class="btn primary" id="shImg" style="flex:1">Send to friends</button><button class="btn" id="shLink" style="flex:0 0 auto">Copy link</button></div>
      <div class="muted" style="margin-top:8px;font-size:12px">The message and a link to this forecast go with the picture.</div>`;
    
    $("#shImg").onclick = async () => { const text = `${$("#shMsg").value.trim()}\n${link}`;
      try{ if(navigator.canShare && navigator.canShare({files:[file]})) await navigator.share({files:[file], text});
        else if(navigator.share) await navigator.share({text, url:link});
        else { const a=document.createElement("a"); a.href=url; a.download=file.name; a.click(); await navigator.clipboard?.writeText(text); toast("Card saved · message copied"); } }catch(e){} };
    $("#shLink").onclick = async () => { try{ await navigator.clipboard.writeText(`${$("#shMsg").value.trim()} ${link}`); toast("Message and link copied"); }catch(e){ toast(link); } };
  };
  draw();
}

window.MORE = { openMorning, shareMorning, radarView, openWelcome, renderWelcome, finishWelcome, npOpen, shareLapse, tfOpen, embedSheet, gpsOpen, drawRecapCard, openRecapSheet, drawSummaryCard, shareSummary, summaryText, drawPowderCard, openShareSheet };
})();
