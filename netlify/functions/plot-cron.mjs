// Every 6 hours: save Mt. Bachelor's snow plot depths (the feed only keeps the last 24 hours), then grade any snow
// alerts whose time window has passed against what the plot measured.
import { fetchFeed, logPlot } from "../lib/plot.mjs";
import { gradeAlerts } from "../lib/alertlog.mjs";
export default async () => { try { const n = await logPlot(await fetchFeed()); console.log("plot hours added", n); } catch (e) { console.log("plot log failed", e.message); }
  try { const g = await gradeAlerts(); if (g) console.log("alerts graded", g); } catch (e) { console.log("grading failed", e.message); } };
export const config = { schedule: "17 */6 * * *" };
