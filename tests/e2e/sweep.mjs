const { chromium } = await import(process.env.PW || 'playwright').catch(() => import('/opt/npm-tools/node_modules/playwright/index.mjs'));
const b = await chromium.launch(); const ctx = await b.newContext({ serviceWorkers:'block', viewport:{width:390,height:844}, deviceScaleFactor:2 }); const p = await ctx.newPage(); await p.route(/nordic-pulse\.com/, r=>r.fulfill({status:200, contentType:'text/html', body:'<!doctype html><title>Nordic Pulse stub</title>'})); await p.addInitScript(()=>{ Object.defineProperty(navigator,'standalone',{get:()=>true}); localStorage.setItem('snowline_welcomed','1'); });
p.on('pageerror', e=>console.log('PAGEERR', e.message, (e.stack||'').split('\n').slice(0,4).join(' | ')));
await p.route(/cdnjs\.cloudflare\.com/, r=>{ const u=r.request().url(); const f = /leaflet.*\.css/.test(u)? 'node_modules/leaflet/dist/leaflet.css' : /leaflet/.test(u)? 'node_modules/leaflet/dist/leaflet.js' : /Chart/.test(u)? 'node_modules/chart.js/dist/chart.umd.js' : null; if(!f) return r.fulfill({status:200, body:''}); r.fulfill({path:f, contentType: f.endsWith('.css')?'text/css':'text/javascript'}); });
await p.route(/fonts\.|arcgis|opentopo/, r=>r.fulfill({status:200, body:''}));
await p.route(/\/api\//, r=>{ const u=r.request().url();
  if(/\/api\/bachlive/.test(u)){ const K=j=>new Date(Date.now()-8*3600e3-j*3600e3).toISOString().slice(0,13)+':00'; const H=(base)=>Array.from({length:24},(_,j)=>[K(j), base+2*Math.sin((24-j)/24*6.28)]); const T=Date.now()-40*60e3;
  return r.fulfill({contentType:'application/json', body:JSON.stringify({lifts:[{name:'Northwest',tC:2.4,w:65.7,g:116.6,dir:213,at:T,hist:H(2.4)},{name:'Sunrise',tC:3.7,w:12.5,g:89.6,dir:30,at:T,hist:H(3.7)},{name:'Snow plot',tC:5,depthIn:7.41,at:T,hist:H(5)}],plot:{depthIn:7.41,new24:0,new3:0,ft:6400}})}); }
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
const errs = []; p.on('pageerror', e => errs.push(`[${cur}] ` + e.message + ' @ ' + ((e.stack||'').split('\n')[1]||'').trim().slice(0,90)));
p.on('console', m => { if(m.type()==='error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push(`[${cur}] console: ` + m.text().slice(0,140)); });
let cur = '';
// 1. cold opens of every tab, no spot yet
for (const h of ['#favs','#maps','#alerts','#settings','#forecast']) { cur = 'cold '+h;
  await p.evaluate(()=>{ try{ localStorage.clear(); }catch(e){} }).catch(()=>{});
  await p.goto('http://127.0.0.1:8822/'+h, {waitUntil:'domcontentloaded'}); await p.waitForTimeout(3500); }
// 2. every main spot, both disciplines, phone + desktop
for (const [w,hgt] of [[390,844],[1280,900]]) { await p.setViewportSize({width:w, height:hgt});
  for (const spot of ['Mt. Bachelor, OR','Mt. Bachelor Nordic Center, OR','Meissner Nordic (Bend), OR','Elk Lake Resort (Nordic), OR','Hoodoo, OR']) { cur = `${w} ${spot}`;
    await p.goto('http://127.0.0.1:8822/?s='+encodeURIComponent(spot), {waitUntil:'domcontentloaded'}); await p.waitForTimeout(4000);
    // open every collapsed section, tap the mode switch, open each tab
    await p.evaluate(()=>{ document.querySelectorAll('details').forEach(d=>d.open=true); }); await p.waitForTimeout(1500);
    await p.evaluate(()=>{ const b=[...document.querySelectorAll('#modeSeg button:not(.on):not([hidden])')][0]; b?.click(); }); await p.waitForTimeout(1500);
    await p.evaluate(()=>{ document.querySelectorAll('#sheets .sheet.on .done, .sheet.on [data-close]').forEach(b=>b.click()); });
    for (const h of ['favs','maps','alerts','forecast']) { await p.evaluate(h=>{ location.hash=h; }, h); await p.waitForTimeout(1200); }
  } }
console.log(errs.length? [...new Set(errs)].join('\n') : 'NO ERRORS');
await b.close(); process.exit(0);
