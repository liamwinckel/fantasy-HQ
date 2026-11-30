/**
 * Fitted research files for this edition. The public edition's are fitted on a Sleeper-projection baseline
 * (scripts/research with ANCHOR=sleeper); the personal edition's on FantasyPros expert ranks.
 * The edition check is written inline so the bundler drops the other edition's files.
 */
/* eslint-disable @typescript-eslint/no-require-imports */
export const WEEK_RESEARCH: unknown = process.env.NEXT_PUBLIC_EDITION === "personal" ? require("./shsResearch.json") : require("./public/shsResearch.json");
export const LONG_RESEARCH: unknown = process.env.NEXT_PUBLIC_EDITION === "personal" ? require("./shsResearchLong.json") : require("./public/shsResearchLong.json");
export const STACK_RESEARCH: unknown = process.env.NEXT_PUBLIC_EDITION === "personal" ? require("./shsStack.json") : require("./public/shsStack.json");
export const QB_RESEARCH: unknown = process.env.NEXT_PUBLIC_EDITION === "personal" ? require("./shsQb.json") : require("./public/shsQb.json");
