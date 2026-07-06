import { Opportunity, Timeframe } from "./types";

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function daysFromNowISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function getDateRange(timeframe: Timeframe): { start: string; end: string } {
  return {
    start: todayISO(),
    end: daysFromNowISO(timeframe === "week" ? 7 : 30),
  };
}

// Defensive post-filter: Claude is asked to only return opportunities within
// the requested date range, but this guards against dates that drift outside
// it (e.g. a hallucinated or misread date).
export function withinDateRange(opportunities: Opportunity[], timeframe: Timeframe): Opportunity[] {
  const { start, end } = getDateRange(timeframe);
  return opportunities
    .filter((o) => o.date >= start && o.date <= end)
    .sort((a, b) => a.date.localeCompare(b.date));
}
