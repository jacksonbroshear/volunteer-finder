export type Opportunity = {
  id: string;
  title: string;
  org: string;
  description: string;
  city: string;
  state: string;
  zip: string;
  date: string; // ISO date, e.g. "2026-07-05"
  time: string; // e.g. "9:00 AM - 12:00 PM"
  url: string; // source link for the listing
};

export type Timeframe = "week" | "month";
