/**
 * Public edition baseline: ranks built only from Sleeper's projections (in this league's scoring) and the app's own
 * value model, in the same shape the rankings expect from an expert consensus.
 *   week      w / wsf  rank at his position by Sleeper's projection for this week
 *   ROS       rp       rank at his position by Sleeper's projected points for the rest of the regular season
 *             ro       overall rank by redraft value (points above replacement, so positions compare fairly)
 *   dynasty   dp       rank at his position by the SHS dynasty model
 *             do / dsf overall rank by the SHS dynasty model (values are already built for this league's format)
 * No market values (v1 / v2): trade values stay on the SHS model.
 */
import type { PlayerLite, Projection } from "./projections";
import type { Consensus, PlayerValue } from "./values";

export function sleeperBaseline(
  players: Iterable<PlayerLite>,
  projections: Map<string, Projection>,
  values: Map<string, PlayerValue>,
  currentWeek: number,
): Record<string, Consensus> {
  const out: Record<string, Consensus> = {};
  const list = [...players].filter((p) => p.pos !== "DEF" || projections.has(p.id));
  const get = (id: string) => (out[id] ??= {});
  const rankBy = (score: (p: PlayerLite) => number, set: (c: Consensus, rank: number) => void, byPos: boolean) => {
    const groups = new Map<string, PlayerLite[]>();
    for (const p of list) {
      if (!(score(p) > 0)) continue;
      const k = byPos ? p.pos : "all";
      (groups.get(k) ?? groups.set(k, []).get(k)!).push(p);
    }
    for (const arr of groups.values()) [...arr].sort((a, b) => score(b) - score(a)).forEach((p, i) => set(get(p.id), i + 1));
  };
  const week = (p: PlayerLite) => projections.get(p.id)?.median ?? 0;
  const ros = (p: PlayerLite) => {
    const bw = projections.get(p.id)?.byWeek ?? {};
    return Object.entries(bw).reduce((a, [w, v]) => (Number(w) >= currentWeek ? a + v : a), 0);
  };
  rankBy(week, (c, r) => { c.w = r; c.wsf = r; }, true);
  rankBy(ros, (c, r) => (c.rp = r), true);
  rankBy((p) => values.get(p.id)?.redraft ?? 0, (c, r) => (c.ro = r), false);
  rankBy((p) => values.get(p.id)?.dynasty ?? 0, (c, r) => (c.dp = r), true);
  rankBy((p) => values.get(p.id)?.dynasty ?? 0, (c, r) => { c.do = r; c.dsf = r; }, false);
  return out;
}
