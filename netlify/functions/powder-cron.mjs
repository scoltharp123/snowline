// Scheduled ~5:30am Pacific (13:20 UTC): saves Bachelor's snow plot reading for the record. It sends nothing; the
// powder-morning alert now goes out when Mt. Bachelor posts its own report (report-cron.mjs), at a civilized hour.
import { fetchFeed as _f, logPlot as _l } from "../lib/plot.mjs";
export default async () => { try { await _l(await _f()); console.log("powder: plot logged"); } catch (e) { console.log("powder: feed failed", e.message); } };
export const config = { schedule: "20 13 * * *" };
