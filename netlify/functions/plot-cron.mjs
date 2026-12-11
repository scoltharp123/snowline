// Every 6 hours: save Mt. Bachelor's snow plot depths (the feed only keeps the last 24 hours), then grade any snow
// alerts whose time window has passed against what the plot measured. The first run each day (4:17am) also saves the
// National Weather Service's snow forecast for the plot, so the scoreboard can compare Snowline with it.
import { fetchFeed, logPlot } from "../lib/plot.mjs";
import { gradeAlerts } from "../lib/alertlog.mjs";
import { logNwsSnow } from "../lib/nwssnow.mjs";
import { logModelSnow } from "../lib/modelsnow.mjs";
export default async () => { try { const n = await logNwsSnow(); if (n) console.log("NWS snow forecast saved", n); } catch (e) { console.log("NWS log failed", e.message); }
  try { const n = await logModelSnow(); if (n) console.log("model snow forecasts saved", n); } catch (e) { console.log("model snow log failed", e.message); }
   try { const n = await logPlot(await fetchFeed()); console.log("plot hours added", n); } catch (e) { console.log("plot log failed", e.message); }
  try { const g = await gradeAlerts(); if (g) console.log("alerts graded", g); } catch (e) { console.log("grading failed", e.message); } };
export const config = { schedule: "17 */6 * * *" };
