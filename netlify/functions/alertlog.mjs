// GET /api/alertlog → the alert accuracy record: how many forecast alerts landed on target, plus the latest ones
import { json } from "../lib/shared.mjs";
import { alertRecord } from "../lib/alertlog.mjs";
export default async () => json(await alertRecord(), { cache: 600 });
export const config = { path: "/api/alertlog" };
