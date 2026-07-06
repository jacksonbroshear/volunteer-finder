"use client";

import { useState } from "react";
import { Opportunity, Timeframe } from "@/lib/types";

function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  const d = new Date(year, month - 1, day);
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [timeframe, setTimeframe] = useState<Timeframe>("week");
  const [results, setResults] = useState<Opportunity[] | null>(null);
  const [searchedQuery, setSearchedQuery] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runSearch(location: string, tf: Timeframe) {
    setLoading(true);
    setError(null);
    setResults(null);
    setSearchedQuery(location);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ location, timeframe: tf }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Search failed. Please try again.");
      }
      setResults(data.opportunities);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim() || loading) return;
    runSearch(query.trim(), timeframe);
  }

  function handleTimeframe(tf: Timeframe) {
    setTimeframe(tf);
    if (searchedQuery && !loading) {
      runSearch(searchedQuery, tf);
    }
  }

  return (
    <main className="flex-1 flex flex-col items-center px-4 py-16 sm:py-24">
      <div className="w-full max-w-2xl flex flex-col gap-8">
        <div className="text-center flex flex-col gap-2">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            Find volunteer opportunities near you
          </h1>
          <p className="text-foreground/60">
            Enter your city or zip code to see what&apos;s coming up.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="City or zip code (e.g. Austin, TX or 78701)"
            className="flex-1 rounded-md border border-black/10 dark:border-white/15 bg-transparent px-4 py-2.5 text-base outline-none focus:border-black/30 dark:focus:border-white/40"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-md bg-foreground text-background px-5 py-2.5 font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </form>

        <div className="flex justify-center gap-2 text-sm">
          {(["week", "month"] as Timeframe[]).map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => handleTimeframe(tf)}
              disabled={loading}
              className={`rounded-full px-4 py-1.5 border transition-colors disabled:opacity-50 ${
                timeframe === tf
                  ? "bg-foreground text-background border-foreground"
                  : "border-black/10 dark:border-white/15 hover:border-black/30 dark:hover:border-white/40"
              }`}
            >
              Next {tf === "week" ? "7 days" : "30 days"}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          {searchedQuery === null && !loading && (
            <p className="text-center text-sm text-foreground/50">
              Try searching a city like &quot;Chicago&quot; or a zip like &quot;94110&quot;.
            </p>
          )}

          {loading && (
            <p className="text-center text-sm text-foreground/50 animate-pulse">
              Searching the web for volunteer opportunities near &quot;{searchedQuery}&quot;...
              This can take up to a minute.
            </p>
          )}

          {error && (
            <p className="text-center text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          {!loading && !error && results !== null && results.length === 0 && (
            <p className="text-center text-sm text-foreground/50">
              No opportunities found for &quot;{searchedQuery}&quot; in the next{" "}
              {timeframe === "week" ? "7" : "30"} days.
            </p>
          )}

          {results?.map((o) => (
            <div
              key={o.id}
              className="rounded-lg border border-black/10 dark:border-white/15 p-4 flex flex-col gap-1"
            >
              <div className="flex items-start justify-between gap-4">
                <h2 className="font-medium">{o.title}</h2>
                <span className="text-sm text-foreground/60 whitespace-nowrap">
                  {formatDate(o.date)}
                </span>
              </div>
              <p className="text-sm text-foreground/70">{o.org}</p>
              <p className="text-sm text-foreground/70">
                {o.city}, {o.state} {o.zip && `${o.zip} `}
                {o.time && <>&middot; {o.time}</>}
              </p>
              <p className="text-sm text-foreground/60 mt-1">{o.description}</p>
              {o.url && (
                <a
                  href={o.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm underline underline-offset-2 text-foreground/70 hover:text-foreground mt-1 w-fit"
                >
                  View listing &rarr;
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
