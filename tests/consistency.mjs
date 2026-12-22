// Run: serve public/ on :8822, then `node tests/consistency.mjs` (needs playwright). Fails if any number disagrees across the app.
// Playwright from the project (npm i -D playwright) or this machine's global install
const { chromium } = await import('playwright').catch(() => import('/opt/npm-tools/node_modules/playwright/index.mjs'));
import { existsSync, readFileSync } from 'node:fs';
const b = await chromium.launch(); const ctx = await b.newContext({ serviceWorkers:'block', viewport:{width:390,height:844}, deviceScaleFactor:2 }); const p = await ctx.newPage(); await p.addInitScript(()=>{ Object.defineProperty(navigator,'standalone',{get:()=>true}); localStorage.setItem('snowline_welcomed','1'); });
p.on('pageerror', e=>console.log('PAGEERR', e.message, (e.stack||'').split('\n').slice(0,4).join(' | ')));
await p.route(/cdnjs\.cloudflare\.com/, r=>{ const u=r.request().url(); const f = /leaflet.*\.css/.test(u)? 'node_modules/leaflet/dist/leaflet.css' : /leaflet/.test(u)? 'node_modules/leaflet/dist/leaflet.js' : null; if(f && existsSync(f)) return r.fulfill({status:200, body: readFileSync(f), contentType: f.endsWith('.css')? 'text/css' : 'application/javascript'}); return r.fulfill({status:200, body:'', contentType: /\.css/.test(u)? 'text/css' : 'application/javascript'}); });
await p.route(/fonts\.|arcgis|opentopo/, r=>r.fulfill({status:200, body:''}));
await p.route(/\/api\//, r=>{ const u=r.request().url();
  if(/\/api\/bachlive/.test(u)){ const K=j=>new Date(Date.now()-8*3600e3-j*3600e3).toISOString().slice(0,13)+':00'; const H=(base)=>Array.from({length:24},(_,j)=>[K(j), base+2*Math.sin((24-j)/24*6.28)]); const T=Date.now()-40*60e3;
  return r.fulfill({contentType:'application/json', body:JSON.stringify({lifts:[{name:'Northwest',tC:2.4,w:65.7,g:116.6,dir:213,at:T,hist:H(2.4)},{name:'Sunrise',tC:3.7,w:12.5,g:89.6,dir:30,at:T,hist:H(3.7)},{name:'Snow plot',tC:5,depthIn:7.41,at:T,hist:H(5)}],plot:{depthIn:7.41,new24:0,new3:0,ft:6300}, pillow:{new24:0,water24:0,slr:null,depthIn:3.9,tC:1.5,at:Date.now()-5*3600e3,cmp:null}})}); }
  if(/\/api\/groom/.test(u)) return r.fulfill({contentType:'application/json', body:JSON.stringify({spot:'Mt. Bachelor Nordic Center, OR', source:'Mt. Bachelor', link:'https://www.mtbachelor.com/nordic/conditions-grooming-report/', nordic:{total:29, open:22, groomed:18, kinds:{'Skate And Classic':12,'Skate':6}, latest:Date.now()-4*3600e3, trails:[{name:'Common Corridor', groom:'Skate And Classic', updated:Date.now()-4*3600e3}]}, alpine:{total:100,open:0,groomed:0,kinds:{},trails:[]}, report:{overnight:3,h24:5,base:42,text:'Fresh snow overnight.'}})});
  if(/\/api\/stake/.test(u)) { if(/f=/.test(u)) return r.fulfill({status:200, contentType:'image/png', body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN0cOT4DwADmgHM7J2HewAAAABJRU5ErkJggg==','base64')}); return r.fulfill({contentType:'application/json', body:JSON.stringify({frames:[0,1,2,3,4].map(k=>({t:Date.now()-(5-k)*1800e3, src:'/api/stake?f=img-'+k})), page:'https://www.mtbachelor.com'})}); }
  if(/\/api\/avyobs/.test(u)) return r.fulfill({contentType:'application/json', body:JSON.stringify({total:9, obs:[{id:'a', date:'2026-11-19', where:'Tumalo Mtn NE bowl', pro:true, org:'COAC', flags:{cracking:true, collapsing:false, avalanchesSeen:true, triggered:false, caught:false}, avalanches:'Small wind slab release on a NE aspect near ridgeline, about 8 inches deep.', link:'https://coavalanche.org/pages/observations#/view/observations/a'},{id:'b', date:'2026-11-17', where:'Ball Butte', pro:false, flags:{}, summary:'Breezy, soft snow below treeline.', link:'https://coavalanche.org/pages/observations#/view/observations/b'}]})});
  if(/\/api\/avy/.test(u)) return r.fulfill({contentType:'application/json', body:JSON.stringify({zone:{name:'Central Cascades',center:'Central Oregon Avalanche Center',danger:3,link:'https://www.coavalanche.org/forecasts',off_season:false}, detail:{published:new Date().toISOString(), danger:{upper:3,middle:3,lower:2}, problems:[{name:'Wind Slab',likelihood:'likely',size:['1','2'],location:['north upper','northeast upper']},{name:'Storm Slab',likelihood:'possible',size:['1','2'],location:[]}], bottomLine:'Dangerous avalanche conditions on wind-loaded slopes.'}})});
  r.fulfill({contentType:'application/json', body:'{}'}); });
await p.route(/open-meteo\.com/, r=>{ const u=new URL(r.request().url()); const t0=new Date(); t0.setUTCMinutes(0,0,0); t0.setUTCHours(t0.getUTCHours()-72); const N=24*19; const time=Array.from({length:N},(_,k)=>new Date(t0.getTime()+k*36e5).toISOString().slice(0,13)+':00');
  const v=f=>time.map((_,k)=>f(k));
  if(u.hostname.startsWith('ensemble')) return r.fulfill({status:500, body:''});
  const h={time, precipitation:v(k=>(k>20&&k<60)||(k>110&&k<140)?0.12:0), temperature_2m:v(k=>-6+5*Math.sin(k/24*2*Math.PI)), freezing_level_height:v(()=>1400), wind_speed_10m:v(()=>30), wind_gusts_10m:v(()=>55), cloud_cover:v(k=>k%24<12?20:95), shortwave_radiation:v(()=>200), wind_speed_850hPa:v(()=>40), wind_speed_700hPa:v(()=>55), relative_humidity_2m:v(()=>80), wind_direction_10m:v(()=>235), snow_depth:v(()=>1)};
  r.fulfill({contentType:'application/json', body:JSON.stringify({utc_offset_seconds:-28800,timezone_abbreviation:'PST',elevation:2300,hourly:h})}); });
await p.route('https://api.weather.gov/**', r => r.fulfill({contentType:'application/geo+json', headers:{'access-control-allow-origin':'*'}, body: JSON.stringify({properties:{timestamp:new Date(Date.now()-8*60e3).toISOString(), temperature:{value:-2.8, unitCode:"wmoUnit:degC"}, windSpeed:{value:19.4, unitCode:"wmoUnit:km_h-1"}, windGust:{value:33, unitCode:"wmoUnit:km_h-1"}}})}));
// Consistency checker: the same number must read the same everywhere it appears.
let fails = 0;
for (const spot of ['Mt. Bachelor, OR','Mt. Bachelor Nordic Center, OR','Meissner Nordic (Bend), OR']){
  await p.goto('http://127.0.0.1:8822/?s='+encodeURIComponent(spot), {waitUntil:'domcontentloaded'}); await p.waitForSelector('#nowCard .rn', {timeout:30000}); await p.waitForTimeout(4500);
  const r = await p.evaluate(()=>{
    const out = [], ok = (cond, msg) => { if(!cond) out.push(msg); };
    const { C, SIM } = S.ctx, n = x => Math.round(snowNum(x));
    const day = k => { const cd = C.consDays[k]; return cd?.n? cd.day + cd.night : 0; };
    // 1. bar labels = the forecast's daily numbers
    const svg = document.querySelector('#snowCard .ss-r svg'), labs = [...svg.querySelectorAll('text.t-v')].filter(t => !t.getAttribute('style')).map(t => +t.textContent);
    const sh = C.days[0] < todayStr()? 1 : 0;   // before 6am yesterday's 6am-day moves to the past side
    C.days.slice(sh, sh + labs.length).forEach((d, j) => { const k = j + sh; ok(labs[j] === (day(k) < 0.5? 0 : n(day(k))), `bar ${d}: label ${labs[j]} vs forecast ${day(k).toFixed(2)}`); });
    const inRange = (txt, v) => { const m = String(txt).replace(/[″"]/g,'').match(/(\d+)\s*–\s*(\d+)/); if(m) return v >= +m[1] && v <= +m[2];
      const u = String(txt).match(/up to (\d+)/); if(u) return v <= +u[1]; const a = String(txt).match(/(\d+)/); return a? +a[1] === v : v === 0; };
    // 2. day panel snow agrees with the bar
    C.days.slice(0, 10).forEach((d, k) => { const h = dayPeekHTML(d); const cell = h.match(/<span>Snow<\/span><b class="num">([^<]*)</)?.[1]; const bar = day(k) < 0.5? 0 : n(day(k));
      if(bar >= 1) ok(inRange(cell, bar), `panel ${d}: "${cell}" vs bar ${bar}`); else ok(!/\d/.test(cell||"") || /up to 1/.test(cell), `panel ${d}: "${cell}" on a 0 day`); });
    // 3. Daily list snow agrees with the bar
    document.querySelectorAll('details.gsec').forEach(d => d.open = true);   // detail sections are folded by default: open them to read what a user would see
    document.querySelectorAll('#dailyList .dl-day[data-d]').forEach(row => { const k = C.days.indexOf(row.dataset.d); if(k < 0) return; const bar = day(k) < 0.5? 0 : n(day(k));
      const txt = row.innerText.split('\n').filter(x => /″|"/.test(x)).pop() || ''; ok(inRange(txt, bar) || (bar === 0 && /^0/.test(txt.trim())), `daily ${row.dataset.d}: "${txt.trim()}" vs bar ${bar}`); });
    // 4. what the alerts server is sent (fc store) = the bars
    const fc = store.get('fc:' + S.loc.name, null); if(fc?.full){ fc.full.dates.forEach((d, i) => { const k = C.days.indexOf(d); if(k >= 0) ok(Math.abs(fc.full.vals[i] - day(k)) < 0.05, `alerts copy ${d}: ${fc.full.vals[i]} vs ${day(k).toFixed(2)}`); }); } else out.push('no fc store for alerts');
    // 5. share card range covers the bars it summarizes
    const T = shareStory(); if(T.st){ const sumBars = Array.from({length: T.st.e - T.st.s + 1}, (_, j) => day(T.st.s + j)).reduce((a, v) => a + (v < 0.5? 0 : n(v)), 0); ok(inRange(T.amtTxt, sumBars) || inRange(T.amtTxt, n(T.tot)), `share "${T.amtTxt}" vs bars ${sumBars}`); }
    // 6. Right Now temperature = the hourly strip's "Now"
    const rn = document.querySelector('#nowCard .rn-t')?.textContent.match(/-?\d+/)?.[0], hs = document.querySelector('#hourStrip .hc .hc-v')?.textContent.match(/-?\d+/)?.[0]; ok(rn === hs, `Right Now ${rn}° vs hourly Now ${hs}°`);
    // 7. Daily "Today" high = the day panel's high
    const t0 = C.days[0], ph = dayPeekHTML(t0).match(/High \/ low<\/span><b class="num">([^<]*)</)?.[1]?.match(/-?\d+/)?.[0], dr = document.querySelector(`#dailyList .dl-day[data-d="${t0}"]`)?.innerText.match(/(-?\d+)°/)?.[1];
    ok(!dr || ph === dr, `today's high: panel ${ph}° vs daily ${dr}°`);
    // 8. This week's storm lines: each range covers its days' bars
    document.querySelectorAll('.wk li').forEach(li => { const t = li.innerText; if(/″|cm/.test(t) && !/Weekend|Sun|Sat/.test(li.querySelector('b').textContent)) ok(/\d/.test(t), `week line without a number: ${t}`); });
    return out;
  });
  console.log(`${spot}: ${r.length? r.length + ' mismatch(es)\n  - ' + r.join('\n  - ') : 'all consistent'}`); fails += r.length;
}
// Two snow sensors (plot + OSU pillow): what the app says when they agree, disagree, or can't be compared
{
  await p.goto('http://127.0.0.1:8822/?s='+encodeURIComponent('Mt. Bachelor, OR'), {waitUntil:'domcontentloaded'}); await p.waitForSelector('#nowCard .rn', {timeout:30000}); await p.waitForTimeout(4000);
  const r = await p.evaluate(async ()=>{
    const out = [], ok = (c, m) => { if(!c) out.push(m); }, label = () => document.querySelector('#snowCard .ss .u')?.textContent || '';
    const set = (pl, pil) => { LIVE_C.bach = { at: Date.now(), j: { plot: pl, pillow: pil, lifts: [] } }; render(); };
    const plot = { depthIn: 30, new24: 6, new3: 1, ft: 6300 };
    set(plot, { new24: 5.6, water24: 0.4, slr: 14, depthIn: 26, at: Date.now() - 5*3600e3, cmp: { plot: 6, pillow: 5.6, agree: true, disagree: false } });
    ok(/✓✓/.test(label()), `agreeing sensors should read "Measured ✓✓", got "${label()}"`); ok(liveSLR() === 14, `density tuning should use the pillow when sensors agree (got ${liveSLR()})`);
    const other = fcFull(S.ctx.C, 'Meissner Nordic (Bend), OR'); ok(other.p24m === false, `another spot saved in the background must not inherit Bachelor's plot reading (got p24m=${other.p24m})`);
    const fc = store.get('fc:Mt. Bachelor, OR'); ok(fc?.full?.p24 === 6 && fc.full.p24m, `Favorites' saved last 24 h should be the measured 6″ (got ${fc?.full?.p24})`);
    await new Promise(z => setTimeout(z, 1200));   // let the first step's powder toast come and go
    set(plot, { new24: 1, water24: 0.1, slr: 10, depthIn: 26, at: Date.now() - 6*3600e3, cmp: { plot: 6, pillow: 1, agree: false, disagree: true } });
    ok(/disagree/i.test(label()), `disagreeing sensors should say so, got "${label()}"`); ok(liveSLR() === null, 'no density tuning when sensors disagree');
    document.querySelector('#toast')?.classList.remove('on'); Object.keys(localStorage).filter(k => k.includes('pb|')).forEach(k => localStorage.removeItem(k)); measuredBurst(); await new Promise(z => setTimeout(z, 900));
    ok(!/fresh/.test(document.querySelector('#toast.on')?.textContent || ''), 'no powder burst when sensors disagree');
    set(plot, { new24: 5, water24: 0.4, slr: 12, depthIn: 26, at: Date.now() - 30*3600e3, cmp: null });
    ok(!/disagree|✓✓/i.test(label()), `stale pillow: plain "Measured", got "${label()}"`); ok(liveSLR() === null, 'no density tuning from a stale pillow');
    return out;
  });
  console.log(`Snow sensors: ${r.length? r.length + ' problem(s)\n  - ' + r.join('\n  - ') : 'all as expected'}`); fails += r.length;
}
console.log(fails? `FAIL ${fails}` : 'PASS'); await b.close(); process.exit(fails? 1 : 0);
