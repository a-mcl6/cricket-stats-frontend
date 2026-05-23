import { BrowserRouter, Link, Route, Routes, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { apiGet } from "./api/client";

type Team = { id: number; name: string };

type BattingRow = {
  player_id: number;
  player_name: string;
  innings: number;
  runs: number;
  highest_score: number | null;
  average: number | null;
  strike_rate: number | null;
};

type BowlingRow = {
  player_id: number;
  player_name: string;
  overs: string;
  wickets: number;
  best_bowling: { figures: string } | null;
  average: number | null;
  economy: number | null;
};

type PlayerStats = {
  player_id: number;
  player_name: string;
  batting: {
    innings: number;
    not_outs: number;
    runs: number;
    balls_faced: number;
    fours: number;
    sixes: number;
    highest_score: number | null;
    average: number | null;
    strike_rate: number | null;
  };
  bowling: {
    overs: string;
    balls_bowled: number;
    maidens: number;
    runs_conceded: number;
    wickets: number;
    best_bowling: { figures: string } | null;
    average: number | null;
    economy: number | null;
    strike_rate: number | null;
  };
};

type PlayerMatch = {
  match_id: number;
  date: string | null;
  competition: string | null;
  venue: string | null;
  result: string | null;
  batting: {
    runs: number;
    balls: number;
    fours: number;
    sixes: number;
    dismissal: string;
    not_out: boolean;
  } | null;
  bowling: {
    overs: string;
    runs: number;
    wickets: number;
    economy: number;
  } | null;
};

const currentSeason = "2026";

type StatsScope = "season" | "all";

function seasonQuery(scope: StatsScope) {
  return scope === "season" ? `season=${currentSeason}` : "";
}

function joinQuery(params: string[]) {
  return params.filter(Boolean).join("&");
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto max-w-7xl px-6 py-8">{children}</div>
    </main>
  );
}

function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string | number | null;
  sub?: string;
}) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5">
      <p className="text-sm text-zinc-400">{label}</p>
      <p className="mt-2 text-3xl font-bold text-[#F2C94C]">{value ?? "-"}</p>
      {sub ? <p className="mt-1 text-xs text-zinc-500">{sub}</p> : null}
    </div>
  );
}

function TableShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
      <h2 className="text-xl font-semibold text-zinc-100">{title}</h2>
      <div className="mt-4 overflow-x-auto rounded-xl border border-zinc-800">
        {children}
      </div>
    </section>
  );
}

function Home() {
  const [teams, setTeams] = useState<Team[]>([]);

  useEffect(() => {
    apiGet<Team[]>("/teams").then(setTeams);
  }, []);

  return (
    <Shell>
      <header className="rounded-3xl border border-zinc-800 bg-gradient-to-br from-[#087A3B] to-zinc-950 p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#F2C94C]">
          Stats Hub
        </p>
        <h1 className="mt-3 text-5xl font-bold tracking-tight">
          Lisburn Cricket Club
        </h1>
        <p className="mt-3 max-w-2xl text-zinc-200">
          Player stats, scorecards and leaderboards from NV Play data.
        </p>
      </header>

      <section className="mt-10">
        <h2 className="text-2xl font-semibold text-[#F2C94C]">Teams</h2>

        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => (
            <Link
              key={team.id}
              to={`/teams/${team.id}`}
              className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 transition hover:-translate-y-0.5 hover:border-[#F2C94C]/70 hover:bg-zinc-900"
            >
              <h3 className="text-lg font-semibold">{team.name}</h3>
              <p className="mt-2 text-sm text-zinc-400">View leaderboards</p>
            </Link>
          ))}
        </div>
      </section>
    </Shell>
  );
}

function TeamPage() {
  const { teamId } = useParams();
  const [batting, setBatting] = useState<BattingRow[]>([]);
  const [bowling, setBowling] = useState<BowlingRow[]>([]);
  const [scope, setScope] = useState<StatsScope>("season");

  useEffect(() => {
  const query = joinQuery([
    seasonQuery(scope),
    `team_id=${teamId}`,
  ]);
  apiGet<BattingRow[]>(`/leaderboards/batting?${query}`).then(setBatting);
  apiGet<BowlingRow[]>(`/leaderboards/bowling?${query}`).then(setBowling);
}, [teamId, scope]);

  return (
    <Shell>
      <Link to="/" className="text-sm font-medium text-[#F2C94C]">
        ← Teams
      </Link>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-zinc-500">
            Season
          </p>
          <h1 className="mt-1 text-4xl font-bold text-[#F2C94C]">
            {scope === "season" ? `${currentSeason} Stats` : "All-Time Stats"}
          </h1>
        </div>
      </div>

      <div className="mt-6 inline-flex rounded-xl border border-zinc-800 bg-zinc-900 p-1">
        <button
          onClick={() => setScope("season")}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            scope === "season"
              ? "bg-[#087A3B] text-white"
              : "text-zinc-400 hover:text-white"
          }`}
        >
          {currentSeason}
        </button>

        <button
          onClick={() => setScope("all")}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            scope === "all"
              ? "bg-[#087A3B] text-white"
              : "text-zinc-400 hover:text-white"
          }`}
        >
          All time
        </button>
      </div>

      <TableShell title="Batting">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#087A3B] text-white">
            <tr>
              <th className="p-3">Player</th>
              <th className="p-3">Inns</th>
              <th className="p-3">Runs</th>
              <th className="p-3">HS</th>
              <th className="p-3">Avg</th>
              <th className="p-3">SR</th>
            </tr>
          </thead>
          <tbody>
            {batting.map((row, index) => (
              <tr
                key={row.player_id}
                className={`border-t border-zinc-800 ${
                  index % 2 === 0 ? "bg-zinc-950/40" : "bg-zinc-900/40"
                }`}
              >
                <td className="p-3 font-medium">
                  <Link
                    to={`/players/${row.player_id}`}
                    className="hover:text-[#F2C94C]"
                  >
                    {row.player_name}
                  </Link>
                </td>
                <td className="p-3">{row.innings}</td>
                <td className="p-3 font-semibold">{row.runs}</td>
                <td className="p-3">{row.highest_score ?? "-"}</td>
                <td className="p-3">{row.average ?? "-"}</td>
                <td className="p-3">{row.strike_rate ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableShell>

      <TableShell title="Bowling">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#087A3B] text-white">
            <tr>
              <th className="p-3">Player</th>
              <th className="p-3">Overs</th>
              <th className="p-3">Wkts</th>
              <th className="p-3">BB</th>
              <th className="p-3">Avg</th>
              <th className="p-3">Econ</th>
            </tr>
          </thead>
          <tbody>
            {bowling.map((row, index) => (
              <tr
                key={row.player_id}
                className={`border-t border-zinc-800 ${
                  index % 2 === 0 ? "bg-zinc-950/40" : "bg-zinc-900/40"
                }`}
              >
                <td className="p-3 font-medium">
                  <Link
                    to={`/players/${row.player_id}`}
                    className="hover:text-[#F2C94C]"
                  >
                    {row.player_name}
                  </Link>
                </td>
                <td className="p-3">{row.overs}</td>
                <td className="p-3 font-semibold">{row.wickets}</td>
                <td className="p-3">{row.best_bowling?.figures ?? "-"}</td>
                <td className="p-3">{row.average ?? "-"}</td>
                <td className="p-3">{row.economy ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableShell>
    </Shell>
  );
}

function PlayerPage() {
  const { playerId } = useParams();
  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [matches, setMatches] = useState<PlayerMatch[]>([]);
  const [scope, setScope] = useState<StatsScope>("season");

  useEffect(() => {
    const query = seasonQuery(scope);

    apiGet<PlayerStats>(
      `/players/${playerId}/stats${query ? `?${query}` : ""}`,
    ).then(setStats);

    apiGet<PlayerMatch[]>(
      `/players/${playerId}/matches${query ? `?${query}` : ""}`,
    ).then(setMatches);
  }, [playerId, scope]);

  if (!stats) {
    return (
      <Shell>
        <p className="text-zinc-400">Loading player...</p>
      </Shell>
    );
  }

  return (
    <Shell>
      <Link to="/" className="text-sm font-medium text-[#F2C94C]">
        ← Home
      </Link>

      <header className="mt-6 rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6">
        <p className="text-sm uppercase tracking-[0.3em] text-zinc-500">
          Player Profile
        </p>
        <h1 className="mt-2 text-4xl font-bold text-[#F2C94C]">
          {stats.player_name}
        </h1>
        <p className="mt-2 text-zinc-400">{scope === "season" ? `${currentSeason} season statistics` : "All-time statistics"}</p>
      </header>

      <div className="mt-6 inline-flex rounded-xl border border-zinc-800 bg-zinc-900 p-1">
        <button
          onClick={() => setScope("season")}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            scope === "season"
              ? "bg-[#087A3B] text-white"
              : "text-zinc-400 hover:text-white"
          }`}
        >
          {currentSeason}
        </button>

        <button
          onClick={() => setScope("all")}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${
            scope === "all"
              ? "bg-[#087A3B] text-white"
              : "text-zinc-400 hover:text-white"
          }`}
        >
          All time
        </button>
      </div>

      <section className="mt-8 grid gap-4 md:grid-cols-4">
        <StatCard label="Runs" value={stats.batting.runs} />
        <StatCard label="Average" value={stats.batting.average} />
        <StatCard label="Strike Rate" value={stats.batting.strike_rate} />
        <StatCard label="Highest Score" value={stats.batting.highest_score} />
      </section>

      <section className="mt-4 grid gap-4 md:grid-cols-4">
        <StatCard label="Wickets" value={stats.bowling.wickets} />
        <StatCard label="Best Bowling" value={stats.bowling.best_bowling?.figures ?? "-"} />
        <StatCard label="Economy" value={stats.bowling.economy} />
        <StatCard label="Bowling Avg" value={stats.bowling.average} />
      </section>

      <TableShell title="Match-by-match">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#087A3B] text-white">
            <tr>
              <th className="p-3">Date</th>
              <th className="p-3">Competition</th>
              <th className="p-3">Batting</th>
              <th className="p-3">Bowling</th>
              <th className="p-3">Result</th>
            </tr>
          </thead>
          <tbody>
            {matches.map((match, index) => (
              <tr
                key={match.match_id}
                className={`border-t border-zinc-800 ${
                  index % 2 === 0 ? "bg-zinc-950/40" : "bg-zinc-900/40"
                }`}
              >
                <td className="p-3">{match.date ?? "-"}</td>
                <td className="p-3">{match.competition ?? "-"}</td>
                <td className="p-3">
                  {match.batting
                    ? `${match.batting.runs}${match.batting.not_out ? "*" : ""} (${match.batting.balls})`
                    : "-"}
                </td>
                <td className="p-3">
                  {match.bowling
                    ? `${match.bowling.wickets}/${match.bowling.runs} (${match.bowling.overs})`
                    : "-"}
                </td>
                <td className="p-3 text-zinc-400">{match.result ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableShell>
    </Shell>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/teams/:teamId" element={<TeamPage />} />
        <Route path="/players/:playerId" element={<PlayerPage />} />
      </Routes>
    </BrowserRouter>
  );
}