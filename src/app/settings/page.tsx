"use client";

import { useApp } from "@/components/AppData";
import { leagueFormat } from "@/lib/services/league";
import { ago } from "@/lib/time";
import { PageHeader } from "@/components/ui";
import { Loading } from "@/components/AppData";
import { SettingsForm, type LeagueRow } from "./SettingsForm";
import { ShsSettings } from "./ShsSettings";
import { ThemeToggle } from "@/components/client";
import { Card } from "@/components/ui";
import { PUBLIC } from "@/lib/edition";
import { sleeper } from "@/lib/sleeper/client";
import { useEffect, useState } from "react";
import type { League } from "@/lib/sleeper/types";

export default function SettingsPage() {
  const { setup, synced } = useApp();
  const [all, setAll] = useState<League[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!setup) return;
    const s = setup.settings;
    if (!s.userId) { setAll([]); return; }
    (async () => {
      try {
        const found = (await sleeper.leagues(s.userId!, setup.season)).data;
        const manual = await Promise.all(s.manualLeagueIds.filter((id) => !found.some((l) => l.league_id === id)).map((id) => sleeper.league(id).then((r) => r.data).catch(() => null)));
        setAll([...found, ...(manual.filter(Boolean) as League[])]);
      } catch (e) {
        setError((e as Error).message);
        setAll([]);
      }
    })();
  }, [setup]);
  if (!setup || !all) return <Loading label="Loading settings" />;
  const s = setup.settings;
  const rows: LeagueRow[] = all.map((l) => ({
    id: l.league_id, name: l.name, format: leagueFormat(l), teams: l.total_rosters, hidden: s.hiddenLeagues.includes(l.league_id),
    manual: s.manualLeagueIds.includes(l.league_id), override: s.leagueModeOverrides[l.league_id] ?? "auto",
    avatar: l.avatar ? `https://sleepercdn.com/avatars/thumbs/${l.avatar}` : null,
  }));
  return (
    <div className="flex flex-col gap-5">
      <PageHeader eyebrow="System" title="Settings" />
      <SettingsForm username={s.username} userId={s.userId} season={setup.season} seasonPinned={!!s.season} leagues={rows} error={error ?? (setup.errors.join(" ") || null)} synced={ago(synced)} />
      <Card title="Display"><ThemeToggle /></Card>
      <ShsSettings />
      <Card title="About & data">
        <div className="flex flex-col gap-2 text-xs leading-relaxed text-muted">
          <p className="text-fg">SHS Fantasy HQ is a free, unofficial companion app. It is not affiliated with, endorsed by or sponsored by Sleeper or the NFL. It only reads public league data and never changes anything in your Sleeper account.</p>
          <p>Data: league data and projections from Sleeper&apos;s public API; player stats, schedules, snaps, injuries and combine data from nflverse (participation data © FTN Data, CC BY-SA 4.0); expected points from ffopportunity; prediction-market lines from Kalshi and Polymarket; weather from Open-Meteo (CC BY 4.0). Team and player names are used to identify them only.</p>
          {!PUBLIC && <p>Personal edition: also uses FantasyPros expert rankings and DynastyProcess values. Not for distribution.</p>}
        </div>
      </Card>
    </div>
  );
}
