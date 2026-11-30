/**
 * Which edition this build is.
 *   public   (default) — the free release: rankings and values come only from Sleeper's projections, the app's
 *                        own models and NFLverse stats. No FantasyPros / DynastyProcess data is loaded or shipped.
 *   personal           — Liam's own build: adds FantasyPros expert ranks (ECR) and DynastyProcess market values.
 *                        Run locally with NEXT_PUBLIC_EDITION=personal (see README).
 * NEXT_PUBLIC_* is inlined at build time, so the other edition's code paths are dropped from the bundle.
 */
export const EDITION: "public" | "personal" = process.env.NEXT_PUBLIC_EDITION === "personal" ? "personal" : "public";
export const PUBLIC = EDITION === "public";
/** The ranking baseline's name in the UI: expert consensus (personal) or Sleeper's projection (public). */
export const BASE_NAME = PUBLIC ? "Sleeper" : "Experts";
export const BASE_SHORT = PUBLIC ? "SLP" : "ECR";
/** Wording for the baseline in sentences. */
export const T = PUBLIC
  ? { theExperts: "Sleeper", experts: "Sleeper", Experts: "Sleeper", expertRank: "Sleeper rank", expertRankValue: "Sleeper-rank value", consensus: "Sleeper's projection", Consensus: "Sleeper projection" }
  : { theExperts: "the experts", experts: "experts", Experts: "Experts", expertRank: "expert rank", expertRankValue: "expert-rank value", consensus: "the expert consensus", Consensus: "Expert consensus" };
