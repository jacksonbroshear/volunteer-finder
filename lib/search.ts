import { Opportunity } from "./opportunities";

export type Timeframe = "week" | "month";

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function daysFromNowISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function matchesLocation(opportunity: Opportunity, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  const isZipQuery = /^\d+$/.test(q);
  if (isZipQuery) {
    return opportunity.zip.startsWith(q);
  }

  const cityState = `${opportunity.city}, ${opportunity.state}`.toLowerCase();
  return (
    opportunity.city.toLowerCase().includes(q) ||
    opportunity.state.toLowerCase() === q ||
    cityState.includes(q)
  );
}

function matchesTimeframe(opportunity: Opportunity, timeframe: Timeframe): boolean {
  const start = todayISO();
  const end = daysFromNowISO(timeframe === "week" ? 7 : 30);
  return opportunity.date >= start && opportunity.date <= end;
}

export function searchOpportunities(
  opportunities: Opportunity[],
  query: string,
  timeframe: Timeframe
): Opportunity[] {
  return opportunities
    .filter((o) => matchesLocation(o, query) && matchesTimeframe(o, timeframe))
    .sort((a, b) => a.date.localeCompare(b.date));
}
