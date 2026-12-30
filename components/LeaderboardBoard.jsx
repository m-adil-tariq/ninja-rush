"use client";
// Search, time filters and pages for the leaderboard. Fetches our own API: GET /api/scores.
import { useEffect, useState } from "react";
import Button from "./Button";
import EmptyState from "./EmptyState";
import ErrorMessage from "./ErrorMessage";
import LeaderboardTable from "./LeaderboardTable";
import PodiumTop3 from "./PodiumTop3";
import Spinner from "./Spinner";

const FILTERS = [["today", "Last 24 hours"], ["week", "Last 7 days"], ["all", "All time"]];

export default function LeaderboardBoard() {
  const [query, setQuery] = useState({ range: "all", q: "", page: 1 });
  const [attempt, setAttempt] = useState(0); // bumped by the Retry button
  const [answer, setAnswer] = useState({ key: "" });
  const url = `/api/scores?${new URLSearchParams(query)}`;
  const key = `${url}#${attempt}`;
  const loading = answer.key !== key; // the answer we hold is for an older question

  useEffect(() => {
    const controller = new AbortController(); // cancels old requests so a slow one can't overwrite a new one
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(url, { signal: controller.signal });
        const body = await response.json();
        setAnswer(body.ok ? { key, data: body.data } : { key, error: body.error });
      } catch {
        if (!controller.signal.aborted) setAnswer({ key, error: "Could not load the leaderboard." });
      }
    }, 250); // short wait so typing doesn't send a request per letter
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [url, key]);

  const { data, error } = answer;
  const goTo = (page) => setQuery({ ...query, page });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <label className="font-bold">
          Search{" "}
          <input
            type="search"
            maxLength={20}
            value={query.q}
            onChange={(e) => setQuery({ ...query, q: e.target.value, page: 1 })}
            placeholder="Ninja name"
            className="min-h-11 rounded-full border-2 border-white/70 bg-white/70 px-4 text-[#1b1040]"
          />
        </label>
        <div role="group" aria-label="Time range" className="flex flex-wrap gap-2">
          {FILTERS.map(([range, label]) => (
            <Button key={range} variant={query.range === range ? "pink" : "aqua"} aria-pressed={query.range === range}
              onClick={() => setQuery({ ...query, range, page: 1 })}>
              {label}
            </Button>
          ))}
        </div>
      </div>

      {loading ? (
        <Spinner label="Counting shurikens..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={() => setAttempt(attempt + 1)} />
      ) : data.rows.length === 0 ? (
        <EmptyState emoji="🏆" title="No scores found" text="Try another name or time range, or set the first score." />
      ) : (
        <>
          {query.page === 1 && !query.q && <PodiumTop3 rows={data.rows} />}
          <LeaderboardTable rows={data.rows} />
          <nav aria-label="Leaderboard pages" className="flex items-center justify-center gap-4">
            <Button variant="purple" disabled={query.page <= 1} onClick={() => goTo(query.page - 1)}>Previous</Button>
            <span className="font-bold">Page {data.page} of {data.totalPages}</span>
            <Button variant="purple" disabled={query.page >= data.totalPages} onClick={() => goTo(query.page + 1)}>Next</Button>
          </nav>
        </>
      )}
    </div>
  );
}
