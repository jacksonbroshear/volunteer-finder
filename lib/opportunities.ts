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
};

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

// Offsets (in days from today) and metadata for each sample opportunity.
// Spans from tomorrow out to ~6 weeks, across a handful of cities, so both
// "next 7 days" and "next 30 days" filters have something to show.
const RAW: Array<Omit<Opportunity, "date"> & { offsetDays: number }> = [
  {
    id: "sf-1",
    offsetDays: 2,
    title: "Beach Cleanup at Ocean Beach",
    org: "Surfrider Foundation SF",
    description: "Help remove litter and microplastics from Ocean Beach. Gloves and bags provided.",
    city: "San Francisco",
    state: "CA",
    zip: "94121",
    time: "9:00 AM - 12:00 PM",
  },
  {
    id: "sf-2",
    offsetDays: 9,
    title: "Community Garden Workday",
    org: "SF Parks Alliance",
    description: "Weeding, planting, and mulching at a neighborhood community garden.",
    city: "San Francisco",
    state: "CA",
    zip: "94110",
    time: "10:00 AM - 1:00 PM",
  },
  {
    id: "oak-1",
    offsetDays: 5,
    title: "Food Bank Sorting Shift",
    org: "Alameda County Community Food Bank",
    description: "Sort and pack donated food items for distribution to local families.",
    city: "Oakland",
    state: "CA",
    zip: "94612",
    time: "1:00 PM - 4:00 PM",
  },
  {
    id: "oak-2",
    offsetDays: 21,
    title: "Youth Mentoring Info Session",
    org: "Big Brothers Big Sisters",
    description: "Learn about becoming a youth mentor and sign up for an upcoming match.",
    city: "Oakland",
    state: "CA",
    zip: "94607",
    time: "6:00 PM - 7:30 PM",
  },
  {
    id: "aus-1",
    offsetDays: 4,
    title: "Animal Shelter Dog Walking",
    org: "Austin Pets Alive!",
    description: "Walk and socialize shelter dogs to help keep them happy and adoptable.",
    city: "Austin",
    state: "TX",
    zip: "78702",
    time: "8:00 AM - 10:00 AM",
  },
  {
    id: "aus-2",
    offsetDays: 15,
    title: "River Cleanup Day",
    org: "Keep Austin Beautiful",
    description: "Remove trash and invasive plants along the Colorado River trail.",
    city: "Austin",
    state: "TX",
    zip: "78701",
    time: "9:00 AM - 12:00 PM",
  },
  {
    id: "chi-1",
    offsetDays: 3,
    title: "Soup Kitchen Dinner Service",
    org: "Chicago Coalition for the Homeless",
    description: "Prep, serve, and clean up during evening dinner service.",
    city: "Chicago",
    state: "IL",
    zip: "60601",
    time: "4:00 PM - 7:00 PM",
  },
  {
    id: "chi-2",
    offsetDays: 28,
    title: "Tutoring Program Orientation",
    org: "Chicago Public Library Foundation",
    description: "Orientation for new volunteer literacy tutors working with adult learners.",
    city: "Chicago",
    state: "IL",
    zip: "60614",
    time: "5:30 PM - 7:00 PM",
  },
  {
    id: "nyc-1",
    offsetDays: 6,
    title: "Park Restoration Volunteer Day",
    org: "NYC Parks GreenThumb",
    description: "Plant native species and repair trails in a local park.",
    city: "New York",
    state: "NY",
    zip: "10025",
    time: "9:00 AM - 1:00 PM",
  },
  {
    id: "bk-1",
    offsetDays: 12,
    title: "Meal Delivery for Seniors",
    org: "Citymeals on Wheels",
    description: "Deliver hot meals to homebound seniors across Brooklyn neighborhoods.",
    city: "Brooklyn",
    state: "NY",
    zip: "11201",
    time: "11:00 AM - 2:00 PM",
  },
  {
    id: "sea-1",
    offsetDays: 8,
    title: "Trail Maintenance Crew",
    org: "Washington Trails Association",
    description: "Clear brush and repair erosion damage on a popular local trail.",
    city: "Seattle",
    state: "WA",
    zip: "98101",
    time: "8:30 AM - 3:00 PM",
  },
  {
    id: "sea-2",
    offsetDays: 33,
    title: "Warehouse Sorting for Clothing Drive",
    org: "Northwest Center",
    description: "Sort and organize donated clothing for a seasonal distribution event.",
    city: "Seattle",
    state: "WA",
    zip: "98109",
    time: "10:00 AM - 2:00 PM",
  },
  {
    id: "den-1",
    offsetDays: 7,
    title: "Habitat for Humanity Build Day",
    org: "Habitat for Humanity Metro Denver",
    description: "Help frame and finish walls on an affordable housing build site. No experience needed.",
    city: "Denver",
    state: "CO",
    zip: "80205",
    time: "8:00 AM - 4:00 PM",
  },
  {
    id: "por-1",
    offsetDays: 18,
    title: "River Cleanup & Invasive Species Removal",
    org: "Willamette Riverkeeper",
    description: "Remove trash and invasive ivy along the Willamette River greenway.",
    city: "Portland",
    state: "OR",
    zip: "97201",
    time: "9:00 AM - 12:00 PM",
  },
  {
    id: "bos-1",
    offsetDays: 25,
    title: "Literacy Volunteer Training",
    org: "Boston Adult Literacy Fund",
    description: "Training session for new volunteers tutoring adult learners in reading and writing.",
    city: "Boston",
    state: "MA",
    zip: "02118",
    time: "6:00 PM - 8:00 PM",
  },
];

export function getMockOpportunities(): Opportunity[] {
  return RAW.map(({ offsetDays, ...rest }) => ({
    ...rest,
    date: daysFromNow(offsetDays),
  }));
}
