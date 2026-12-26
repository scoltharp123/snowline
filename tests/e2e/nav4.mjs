const { chromium } = await import(process.env.PW || 'playwright').catch(() => import('/opt/npm-tools/node_modules/playwright/index.mjs'));
const b = await chromium.launch(); const ctx = await b.newContext({ serviceWorkers:'block', viewport:{width:390,height:844}, deviceScaleFactor:2 }); const p = await ctx.newPage(); await p.route(/nordic-pulse\.com/, r=>r.fulfill({status:200, contentType:'text/html', body:'<!doctype html><title>Nordic Pulse stub</title>'})); await p.addInitScript(()=>{ Object.defineProperty(navigator,'standalone',{get:()=>true}); localStorage.setItem('snowline_welcomed','1'); });
p.on('pageerror', e=>console.log('PAGEERR', e.message, (e.stack||'').split('\n').slice(0,4).join(' | ')));
await p.route(/cdnjs\.cloudflare\.com/, r=>{ const u=r.request().url(); const f = /leaflet.*\.css/.test(u)? 'node_modules/leaflet/dist/leaflet.css' : /leaflet/.test(u)? 'node_modules/leaflet/dist/leaflet.js' : /Chart/.test(u)? 'node_modules/chart.js/dist/chart.umd.js' : null; if(!f) return r.fulfill({status:200, body:''}); r.fulfill({path:f, contentType: f.endsWith('.css')?'text/css':'text/javascript'}); });
await p.route(/fonts\.|arcgis|opentopo/, r=>r.fulfill({status:200, body:''}));
await p.route(/\/api\//, r=>{ const u=r.request().url();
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
const errs=[]; p.on('pageerror', e=>errs.push(String(e.message).slice(0,200)));
await p.goto('http://127.0.0.1:8822/?s='+encodeURIComponent('Mt. Bachelor, OR'), {waitUntil:'domcontentloaded'}); await p.waitForTimeout(4500);
// 1) sheet + back button
await p.evaluate(()=>openSheet("dhSheet")); await p.waitForTimeout(300);
const a1 = await p.evaluate(()=>[!!document.querySelector('#dhSheet.on'), history.state?.sheet]);
await p.goBack(); await p.waitForTimeout(400);
const a2 = await p.evaluate(()=>[!!document.querySelector('#dhSheet.on'), location.href.split('/').pop()]);
console.log('sheet open/state:', a1, '→ after back:', a2);
// 2) Done button closes and leaves no stray history
await p.evaluate(()=>openSheet("dhSheet")); await p.waitForTimeout(200); await p.click('#dhSheet [data-close]'); await p.waitForTimeout(400);
console.log('after Done:', await p.evaluate(()=>[!!document.querySelector('#dhSheet.on'), history.state?.sheet||null]));
// 3) edge swipe closes a sheet
await p.evaluate(()=>openSheet("dhSheet")); await p.waitForTimeout(200);
await p.evaluate(()=>{ const el=document.body; const mk=(x)=>new Touch({identifier:2,target:el,clientX:x,clientY:400}); el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[mk(8)],changedTouches:[mk(8)]})); el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[mk(140)]})); }); await p.waitForTimeout(500);
console.log('edge swipe closes sheet:', await p.evaluate(()=>!document.querySelector('#dhSheet.on')));
// 4) scroll memory across views
await p.evaluate(()=>scrollTo(0,900)); await p.waitForTimeout(200);
await p.evaluate(()=>scrollTo(0,880)); await p.waitForTimeout(450);   // a little scroll up brings the tab bar back
await p.click('#tabs a[data-v="favs"]'); await p.waitForTimeout(600);
await p.click('#tabs a[data-v="forecast"]'); await p.waitForTimeout(900);
console.log('scroll restored:', await p.evaluate(()=>Math.round(scrollY)));
// 5) tap a snow bar
await p.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(200);
const d = await p.evaluate(()=>{ const r=[...document.querySelectorAll('#snowCard [data-bd]')][3]; r.dispatchEvent(new MouseEvent('click',{bubbles:true})); return r.dataset.bd; });
await p.waitForTimeout(900);
console.log('bar', d, '→ selected', await p.evaluate(()=>S.selDay), 'row on screen', await p.evaluate(d=>{ const r=document.querySelector(`#dailyList .dl-day[data-d="${d}"]`).getBoundingClientRect(); return Math.round(r.top); }, d));
await p.screenshot({path:'bar.png'});
console.log('errs', errs.filter(e=>!/localStorage/.test(e)));
await b.close(); process.exit(0);
