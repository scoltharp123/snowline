/* Snowline forecast explorer (the full-screen chart sheet). Loaded only when someone opens it, so first launch stays fast.
   Shares app.js's globals (data, helpers, charts): it's a classic script in the same page. */
function fxOpenReal(tab0 = "tot"){
  let sh = $("#fxSheet"); if(!sh){ sh = document.createElement("div"); sh.id = "fxSheet"; sh.className = "sheet"; document.body.appendChild(sh); }
  let tab = tab0, days = S.fxDays || 3, idx = null, seq = 0;
  sh.innerHTML = `<div class="sheet-b fx-b"><div class="grab"></div>
    <div class="fx-top"><h2>${esc(dispName(S.loc.name))}</h2><span class="muted">${fmtEl(S.ctx.e)}</span></div>
    <div class="fx-tabs" id="fxTabs">${FX_TABS.map(([k,l])=>`<button data-k="${k}" class="${k===tab?"on":""}">${l}</button>`).join("")}</div>
    <div class="fx-row"><div class="seg sm" id="fxDays">${[3,5,10].map(d=>`<button data-d="${d}" class="${d===days?"on":""}">${d} days</button>`).join("")}</div><span class="fx-when" id="fxWhen"></span></div>
    <p class="sl-say" id="fxSay"></p>
    <div class="chartbox fx-main"><canvas id="cFX"></canvas></div>
    <div class="chartbox fx-sub"><canvas id="cFXp"></canvas></div>
    <div class="legend sl-leg" id="fxLeg"></div>
    <div class="fx-read" id="fxRead"></div>
    <p class="muted" id="fxNote" style="font-size:12px;margin:8px 0 12px"></p>
    <button class="btn wide" id="fxClose">Done</button></div>`;
  sh.classList.add("on"); document.body.style.overflow = "hidden";
  const kc = {snow:tk("glacier"), mix:tk("quality-epic"), rain:tk("quality-good"), none:"transparent"};
  const clock = t => `${dow(t.slice(0,10))} ${md(t.slice(0,10))} ${hl(+t.slice(11,13)).replace("a","am").replace("p","pm")}`;
  const kill = () => ["fx","fxp"].forEach(k => { try{ S.charts[k]?.destroy?.(); }catch(e){} delete S.charts[k]; });
  const draw = async () => {
    const my = ++seq; kill();
    const C = S.ctx.C, past = tab==="tot"? Math.min(C.nowIdx, 24*5) : 0, start = C.nowIdx - past, end = Math.min(C.time.length, C.nowIdx + 24*Math.min(days, tab==="trend"? 5 : days));
    const T = C.time.slice(start, end), now = C.nowIdx - start;
    let X, lines;
    if(tab === "trend"){
      $("#fxSay").textContent = "Loading earlier forecasts…"; $("#fxRead").innerHTML = "";
      let J; try{ J = await loadTrend(S.loc); }catch(e){ if(my===seq) $("#fxSay").textContent = "Earlier forecasts aren't available right now. Try again in a bit."; return; }
      if(my !== seq) return;
      const R = trendLines(C, J, start, end), shade = [tk("precip-snow"),tk("quality-epic"),tk("quality-epic"),tk("quality-epic")], lab = ["Now","1 day ago","2 days ago","3 days ago"];
      lines = R.map((r,i) => ({type:"line", data:r.data, borderColor:shade[i], borderWidth:i? 1.8 : 3.5, borderDash:i? [5,3] : [], pointRadius:0, tension:.3, spanGaps:false}));
      const lastOf = d => d.filter(isNum).at(-1);
      // compare runs over the same hours (older runs don't reach as far ahead)
      const cmp = i => { const d = R[i].data, L = d.findLastIndex(isNum); return L > 24? [R[0].data[L], d[L], L] : null; };
      const c2 = cmp(2) || cmp(1), i2 = cmp(2)? 2 : 1;
      const say = !c2? "Not enough earlier forecasts to compare yet." : (([nw, old, L]) => { const dd = nw - old, through = `through ${dow(T[L].slice(0,10))}`;
        return Math.abs(dd) < Math.max(0.5, old*0.12)? `Holding steady: about ${fxSnowFmt(nw)} ${through}, same as ${lab[i2].toLowerCase()}.`
          : dd > 0? `Trending up: ${fxSnowFmt(old)} ${lab[i2].toLowerCase()} → ${fxSnowFmt(nw)} now (${through}).` : `Trending down: ${fxSnowFmt(old)} ${lab[i2].toLowerCase()} → ${fxSnowFmt(nw)} now (${through}).`; })(c2);
      $("#fxSay").textContent = say;
      X = {times:T, blend:R[0].data, extra:[], marks:[], zero:true, bl:C.cons.slice(start,end), now,
        cols: k => R.slice(0,3).map((r,i) => [lab[i], fxSnowFmt(r.data[k]), i? "" : "fx-bl"])};
      $("#fxLeg").innerHTML = lab.map((l,i)=>`<span><i class="ln${i? "" : " thick"}" style="border-color:${shade[i]}"></i> ${l}</span>`).join("");
      $("#fxNote").textContent = "Each line is the forecast total as it stood that day (main weather models, same height). Lines moving up day to day means the storm is building; moving down means it's fading.";
    } else {
      X = fxData(C, tab, start, end);
      lines = [...X.members.map(r => ({type:"line", data:r, borderColor:tka("glacier",0.26), borderWidth:1, pointRadius:0, tension:.3, spanGaps:true})),
        ...(tab==="m"? X.extra : []),
        ...(tab==="q"? [{type:"bar", data:X.blend, backgroundColor:X.colors, barPercentage:1, categoryPercentage:.92}]
          : tab==="s3"? [{type:"bar", data:X.blend, backgroundColor:tk("glacier"), barPercentage:1, categoryPercentage:1}] : [{type:"line", data:X.blend, borderColor: tab==="m"? tk("text") : tk("precip-snow"), borderWidth:3.5, pointRadius:0, tension:.3, spanGaps:tab!=="slr"}]),
        ...(tab==="m"? [] : X.extra)];
      const last = X.blend.filter(isNum).at(-1), m = X.memAt(T.length-1), fallen = X.blend[Math.max(0,now)] || 0;
      $("#fxSay").textContent = tab==="tot"? (past && fallen >= 0.5? `About ${fxSnowFmt(fallen)} in the last ${Math.round(past/24)} days (estimated). ` : "") + (last - fallen >= 0.5? `About ${fxSnowFmt(last - fallen)} more in ${days} days.` + ((lo, hi) => lo !== hi? ` Most runs: ${lo} to ${hi}.` : "")(fxSnowFmt(m[Math.floor(m.length*.1)] - fallen), fxSnowFmt(m[Math.floor(m.length*.9)] - fallen)) : `Little or no new snow in the next ${days} days.`)
        : tab==="q"? (() => { let best = null; for(let k=0; k+2<T.length; k++){ const v = [0,1,2].map(j => X.blend[k+j]); if(v.every(isNum)){ const a = (v[0]+v[1]+v[2])/3; if(!best || a > best.a) best = {k, a}; } }
            if(!best) return "No daylight hours in this range.";
            X.bestK = best.k + 1; const sim = S.ctx.SIM[start+best.k+1], t = T[best.k]; return `Best: ${dow(t.slice(0,10))} ${hl(+t.slice(11,13))}–${hl(+t.slice(11,13)+3)}, ${best.a.toFixed(1)} (${(sim?.label||"").toLowerCase()}).`; })()
        : tab==="m"? (X.fin.length >= 2 && X.fin[0][1] - X.fin.at(-1)[1] < 0.5? `The models agree: about ${X.fmt(X.fin[0][1])}.` : X.fin.length >= 2? `${X.fin[0][0]} is wettest (${X.fmt(X.fin[0][1])}), ${X.fin.at(-1)[0]} driest (${X.fmt(X.fin.at(-1)[1])}). Snowline blends them, weighting the ones that have been right here.` : "Not enough models reach this far out to compare.")
        : tab==="sl"? (slTrend(C, 24*days)?.txt? slTrend(C, 24*days).txt + "." : "No big swings in the snow level.")
        : tab==="s3"? (() => { const mx = X.blend.reduce((b,v,k)=> isNum(v) && v > (X.blend[b]??-1)? k : b, 0); return X.blend[mx] >= 0.3? `Heaviest ${dow(T[mx].slice(0,10))} ${hl(+T[mx].slice(11,13))}: about ${fxSnowFmt(X.blend[mx])} in 3 hours.` : "No heavy bursts of snow."; })()
        : tab==="slr"? (() => { const byDay = {}; T.forEach((t,k) => { const c = X.bl[k]; if(isNum(X.blend[k]) && c){ const d = t.slice(0,10); (byDay[d] ||= [0,0]); byDay[d][0] += c.slr*c.snow; byDay[d][1] += c.snow; } });
            const ds = Object.entries(byDay).filter(([,v]) => v[1] >= 0.5).map(([d,v]) => [d, v[0]/v[1]]); if(!ds.length) return "Not enough snow to judge the snow quality.";
            const word = r => r < 9? "heavy, wet" : r < 12? "medium-weight" : r < 16? "light" : "very light, dry";
            return ds.length === 1 || Math.abs(ds[0][1] - ds.at(-1)[1]) < 2.5? `Mostly ${word(ds[0][1])} snow (about ${Math.round(ds[0][1])}:1).` : `${word(ds[0][1])[0].toUpperCase()+word(ds[0][1]).slice(1)} snow ${dow(ds[0][0])} (${Math.round(ds[0][1])}:1), ${ds.at(-1)[1] > ds[0][1]? "drying out to" : "getting heavier,"} ${word(ds.at(-1)[1])} by ${dow(ds.at(-1)[0])} (${Math.round(ds.at(-1)[1])}:1).`; })()
        : tab==="w"? (() => { const g = X.extra[0].data, mx = g.reduce((b,v,k)=> isNum(v) && v > (g[b]??-1)? k : b, 0), r = X.extra[1]?.data;
            const rmx = r? Math.max(...r.filter(isNum)) : null; return `Strongest gusts ${dow(T[mx].slice(0,10))} ${hl(+T[mx].slice(11,13))}: about ${X.fmt(g[mx])}.` + (isNum(rmx) && rmx >= (imp()? 45 : 72)? ` Ridge winds reach ${X.fmt(rmx)}: upper lifts likely on hold then.` : ""); })()
        : (() => { const fz = imp()? 32 : 0, above = X.blend.filter(v => isNum(v) && v > fz).length; return above? `Above freezing for about ${above} of the next ${T.length} hours here.` : "Below freezing the whole time here."; })();
      $("#fxLeg").innerHTML = tab==="q"? `<span><i class="dot" style="background:${tk("quality-epic")}"></i>Epic</span><span><i class="dot" style="background:${tk("quality-great")}"></i>Great</span><span><i class="dot" style="background:${tk("quality-good")}"></i>Good</span><span><i class="dot" style="background:${tk("quality-fair")}"></i>Fair</span><span><i class="dot" style="background:${tk("quality-poor")}"></i>Poor</span>`
        : tab==="m"? X.models.map(r => `<span><i class="ln" style="border-color:${r.m.c};border-top-width:2px"></i> ${esc(r.m.name.replace(/ \(.*\)/,""))}</span>`).join("") + `<span><i class="ln thick" style="border-color:${tk("text")}"></i> Snowline</span>`
        : tab==="w"? `<span><i class="ln thick"></i> Wind</span><span><i class="ln" style="border-top-style:dashed;border-color:${tk("precip-snow")}"></i> Gusts</span>${isAlp()? `<span><i class="ln" style="border-color:${tk("signal-warn")}"></i> Ridge</span>` : ""}<span><i class="ln"></i> each model</span>`
        : `<span><i class="ln"></i> each forecast run</span><span><i class="ln thick"></i> Snowline blend</span>${X.extra.some(x=>x.label==="measured")? `<span><i class="dot" style="background:${tk("signal-warn")}"></i>Measured (snow plot)</span>` : ""}<span><i class="dot" style="background:${tk("glacier")}"></i>Snow</span><span><i class="dot" style="background:${tk("quality-epic")}"></i>Mix</span><span><i class="dot" style="background:${tk("quality-good")}"></i>Rain</span>`;
      $("#fxNote").textContent = tab==="q"? "Snowline's ski score for each daylight hour (0–10), from the forecast snow, temperature, wind and sun. Tap a bar to see the surface."
        : tab==="m"? "Each colored line is one weather model's running snow total. The white line is Snowline's blend. When the models spread apart, trust the range more than any single number."
        : tab==="slr"? "Snow ratio is inches of snow per inch of water. Around 8:1 is heavy Cascade concrete; 15:1 and up is light, dry powder. Shown only for hours with snow."
        : tab==="tot" && past? `Left of Now is what's already fallen (estimated from the models${/^Mt\. Bachelor/.test(S.loc?.name||"")? "; gold dots are measured at Bachelor's snow plot when available" : ""}). Thin lines are individual forecast runs; the bold line is Snowline's blend. Drag across the chart to read any hour.`
        : "Thin lines are individual forecast runs; the bold line is Snowline's blend. Tight together means confidence. Drag across the chart to read any hour.";
    }
    idx = idx==null || idx >= T.length? (tab==="tot" || tab==="trend" || tab==="m"? T.length-1 : tab==="q" && isNum(X.bestK)? X.bestK : now) : idx;
    const read = () => { const t = T[idx]; if(!t) return; $("#fxWhen").textContent = clock(t);
      $("#fxRead").innerHTML = X.cols(idx).map(([l,v,c]) => l? `<div class="${c}"><span>${l}</span><b class="num">${v}</b></div>` : "<div></div>").join(""); };
    // short ranges: 6a / 6p marks; longer ranges: one label per day (every other day past ~10), day letter over the date
    const span = T.length/24, every = span > 11? 2 : 1;
    const labels = T.map((t,k) => { const h = +t.slice(11,13), d = t.slice(0,10);
      if(span <= 4) return h===6 || h===18? [dow(d).slice(0,1), h===6? "6a" : "6p"] : "";
      return h===12 && Math.round((Date.parse(d) - Date.parse(T[0].slice(0,10)))/864e5) % every === 0? [dow(d).slice(0,2), String(+d.slice(8,10))] : ""; });
    const o = chartBase(); o.plugins.legend = {display:false}; o.plugins.tooltip = {enabled:false};
    o.scales.x.ticks = {color:tk("text-2"), autoSkip:false, maxRotation:0, font:{size:10, weight:"600"}};
    o.scales.x.grid = {display:true, drawTicks:false, color: ctx => T[ctx.index]?.slice(11,13)==="00"? tk("line") : "transparent"};
    o.scales.y.beginAtZero = X.zero; if(X.qMax) o.scales.y.max = X.qMax; o.scales.y.ticks.callback = v => tab==="q"? v : tab==="sl"? (imp()? v/1000+"k" : v) : tab==="slr"? v+":1" : v + (tab==="t"? "°" : tab==="w"? "" : imp()? '"' : "");
    o.interaction = {mode:"index", intersect:false};
    const cursor = {id:"fxcur", afterDatasetsDraw(ch){ const g = ch.ctx, a = ch.chartArea;
      if(now > 0){ const xn = ch.scales.x.getPixelForValue(now); g.save(); g.fillStyle = tka("text",0.04); g.fillRect(a.left, a.top, xn - a.left, a.bottom - a.top); g.strokeStyle = tka("text",0.35); g.beginPath(); g.moveTo(xn, a.top); g.lineTo(xn, a.bottom); g.stroke();
        if(ch.canvas.id==="cFX"){ g.font = "700 10px Inter, system-ui, sans-serif"; g.fillStyle = tk("text-2"); g.fillText("Now", xn + 4, a.top + 11); } g.restore(); }
      if(idx==null) return; const x = ch.scales.x.getPixelForValue(idx); g.save(); g.strokeStyle = tka("text",0.6); g.setLineDash([3,3]); g.beginPath(); g.moveTo(x, a.top); g.lineTo(x, a.bottom); g.stroke(); g.restore(); }};
    const refl = {id:"fxref", afterDatasetsDraw(ch){ const g = ch.ctx, y = ch.scales.y, x0 = ch.chartArea.left;
      let lastY = null;
      (X.marks||[]).forEach(([t,v]) => { const py = y.getPixelForValue(v); if(py < ch.chartArea.top || py > ch.chartArea.bottom) return;
        const right = lastY != null && Math.abs(py - lastY) < 20; lastY = py; g.save(); g.strokeStyle = tka("text",0.8); g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0, py); g.lineTo(ch.chartArea.right, py); g.stroke();
        g.font = "700 10px Inter, system-ui, sans-serif"; const w = g.measureText(t).width + 10, lx = right? ch.chartArea.right - w - 2 : x0 + 2; g.fillStyle = tk("ink-000"); g.fillRect(lx, py-8, w, 16); g.strokeRect(lx, py-8, w, 16); g.fillStyle = tk("text"); g.fillText(t, lx+5, py+4); g.restore(); }); }};
    const pick = (ev, ch) => { const k = Math.round(ch.scales.x.getValueForPixel(ev.x)); if(isNum(k) && k >= 0 && k < T.length && k !== idx){ idx = k; read(); ch.draw(); S.charts.fxp?.draw?.(); } };
    o.onHover = (ev, _, ch) => pick(ev, ch); o.onClick = (ev, _, ch) => pick(ev, ch); o.events = ["mousemove","mousedown","click","touchstart","touchmove"];
    ["cFX","cFXp"].forEach(id => { const c = document.getElementById(id), n = document.createElement("canvas"); n.id = id; c?.replaceWith(n); });   // fresh canvases: no leftovers from the last tab
    S.charts.fx = new Chart($("#cFX"), {data:{labels, datasets:lines}, options:o, plugins:[cursor, refl]});
    const p = chartBase(); p.plugins.legend = {display:false}; p.plugins.tooltip = {enabled:false};
    p.scales.x.ticks.display = false; p.scales.y = {min:0, max:100, ticks:{color:tk("text-2"), font:{size:9}, stepSize:50, callback:v=>v+"%"}, grid:{color:tk("line")}, border:{display:false}};
    const chance = X.bl.map((c,k) => { if(k < now) return c && c.P >= 0.1? 100 : 0; const pp = C.pop.get(T[k]); return pp && pp[1]? Math.round(100*pp[0]/pp[1]) : c && c.P >= 0.1? 100 : 0; });
    S.charts.fxp = new Chart($("#cFXp"), {data:{labels, datasets:[
      {type:"bar", data:chance, backgroundColor:X.bl.map(c => kc[ptype(c)] || tk("glacier")), barPercentage:1, categoryPercentage:.85},
      {type:"line", data:X.bl.map(c => c && isNum(c.CC)? c.CC : null), borderWidth:0, pointRadius:0, fill:"origin", backgroundColor:tka("text-2",0.22), tension:.3}]}, options:p, plugins:[cursor]});
    read();
  };
  requestAnimationFrame(draw);
  sh.querySelectorAll("#fxTabs button").forEach(b => b.onclick = () => { tab = b.dataset.k; idx = null; sh.querySelectorAll("#fxTabs button").forEach(x=>x.classList.toggle("on", x===b)); b.scrollIntoView({block:"nearest", inline:"center", behavior:"smooth"}); draw(); });
  sh.querySelectorAll("#fxDays button").forEach(b => b.onclick = () => { days = S.fxDays = +b.dataset.d; idx = null; sh.querySelectorAll("#fxDays button").forEach(x=>x.classList.toggle("on", x===b)); draw(); });
  const close = () => { seq++; kill(); sh.classList.remove("on"); document.body.style.overflow = ""; };
  $("#fxClose").onclick = close; sh.onclick = ev => { if(ev.target === sh) close(); };
  sheetSwipe(sh, close);   // swipe down to close, like any iPhone sheet
}
