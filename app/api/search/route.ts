import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { getDateRange, withinDateRange } from "@/lib/search";
import { Opportunity, Timeframe } from "@/lib/types";

// Web search rounds can take a while; give the function room on Vercel.
export const maxDuration = 60;

const OpportunitySchema = z.object({
  title: z.string().describe("Name of the volunteer opportunity or event"),
  org: z.string().describe("Organization hosting it"),
  description: z.string().describe("One or two sentences on what volunteers will do"),
  city: z.string(),
  state: z.string().describe("Two-letter state abbreviation, e.g. TX"),
  zip: z.string().describe("Zip code of the event location, empty string if unknown"),
  date: z.string().describe("Event date in YYYY-MM-DD format"),
  time: z.string().describe('Time window, e.g. "9:00 AM - 12:00 PM", empty string if unknown'),
  url: z.string().describe("Direct link to the listing or signup page"),
});

const ResultsSchema = z.object({
  opportunities: z.array(OpportunitySchema),
});

const outputFormat = zodOutputFormat(ResultsSchema);

const SYSTEM_PROMPT = `You find real, currently-listed volunteer opportunities using web search.

Rules:
- Only include opportunities you actually found in search results, with a real source URL. Never invent listings.
- Only include opportunities with a specific scheduled date inside the requested date range. Skip ongoing/"flexible schedule" roles.
- Prefer results from volunteer aggregators (VolunteerMatch, Idealist, JustServe, local volunteer centers) and official org pages.
- Include up to 10 opportunities. If you find none, return an empty list — do not pad.
- Dates must be YYYY-MM-DD. If a listing's date is ambiguous, skip it.`;

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      { error: "Server is missing ANTHROPIC_API_KEY. Add it to .env.local (or Vercel env settings)." },
      { status: 500 }
    );
  }

  let location: string;
  let timeframe: Timeframe;
  try {
    const body = await request.json();
    location = String(body.location ?? "").trim();
    timeframe = body.timeframe === "month" ? "month" : "week";
    if (!location) throw new Error("empty location");
  } catch {
    return Response.json({ error: "Provide a location (city or zip) in the request body." }, { status: 400 });
  }

  const { start, end } = getDateRange(timeframe);
  const client = new Anthropic();

  const userMessage: Anthropic.MessageParam = {
    role: "user",
    content: `Find volunteer opportunities near "${location}" happening between ${start} and ${end} (inclusive). Today is ${start}.`,
  };

  try {
    let messages: Anthropic.MessageParam[] = [userMessage];
    let response = await client.messages.create({
      model: "claude-opus-4-8",
      max_tokens: 16000,
      system: SYSTEM_PROMPT,
      tools: [{ type: "web_search_20260209", name: "web_search", max_uses: 8 }],
      output_config: { format: outputFormat },
      messages,
    });

    // Server-side tool loop can pause; re-send to let it resume.
    let continuations = 0;
    while (response.stop_reason === "pause_turn" && continuations < 5) {
      messages = [userMessage, { role: "assistant", content: response.content }];
      response = await client.messages.create({
        model: "claude-opus-4-8",
        max_tokens: 16000,
        system: SYSTEM_PROMPT,
        tools: [{ type: "web_search_20260209", name: "web_search", max_uses: 8 }],
        output_config: { format: outputFormat },
        messages,
      });
      continuations++;
    }

    if (response.stop_reason === "refusal") {
      return Response.json({ error: "The search request was declined. Try a different location." }, { status: 502 });
    }
    if (response.stop_reason === "max_tokens") {
      return Response.json({ error: "Search response was cut off. Please try again." }, { status: 502 });
    }

    const text = response.content.find((b) => b.type === "text")?.text;
    if (!text) {
      return Response.json({ error: "Search returned no readable result. Please try again." }, { status: 502 });
    }

    const parsed = outputFormat.parse(text);
    const opportunities: Opportunity[] = parsed.opportunities.map((o, i) => ({
      ...o,
      id: `${start}-${i}`,
    }));

    return Response.json({ opportunities: withinDateRange(opportunities, timeframe) });
  } catch (err) {
    if (err instanceof Anthropic.APIError) {
      console.error(`Anthropic API error ${err.status}:`, err.message);
      const friendly =
        err instanceof Anthropic.AuthenticationError
          ? "Invalid Anthropic API key on the server."
          : err instanceof Anthropic.RateLimitError
            ? "Search is rate-limited right now. Try again in a minute."
            : "Search service error. Please try again.";
      return Response.json({ error: friendly }, { status: 502 });
    }
    console.error("Search failed:", err);
    return Response.json({ error: "Search failed. Please try again." }, { status: 500 });
  }
}
