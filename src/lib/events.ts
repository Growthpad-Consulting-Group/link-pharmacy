// Event types, sample events and date helpers. Safe to import from client components.

export type EventItem = {
  slug: string;
  title: string;
  /** One or two sentences shown on cards and at the top of the event page. */
  summary: string;
  /** Plain text. Blank lines separate paragraphs. */
  description: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM, 24-hour
  endTime: string; // HH:MM, 24-hour, or "" when open-ended
  location: string;
  image: string;
  /** Shown in the large "Featured event" card on the About page. */
  featured: boolean;
};

export type ManagedEvent = EventItem & { published: boolean };

// Sample events copied into the database on first run. Edit or delete them in the admin portal.
export const SAMPLE_EVENTS: EventItem[] = [
  {
    slug: "blood-pressure-check-day",
    title: "Free blood pressure check day",
    summary: "Drop in for a free blood pressure check and a quick chat with one of our pharmacists.",
    description:
      "Our pharmacists will be offering free blood pressure checks all day. No appointment is needed, just drop in.\n\nYou will get your reading straight away, with advice on what it means and what to do next.",
    date: "2026-12-05",
    startTime: "09:00",
    endTime: "15:00",
    location: "Riverside branch",
    image: "/link-events.webp",
    featured: true,
  },
  {
    slug: "flu-vaccination-clinic",
    title: "Flu vaccination clinic",
    summary: "Protect yourself this winter with a flu vaccination from our clinic team.",
    description:
      "Our clinic team will be giving flu vaccinations throughout the day.\n\nWalk-ins are welcome, but booking ahead helps us keep waiting times short.",
    date: "2026-12-12",
    startTime: "10:00",
    endTime: "16:00",
    location: "Central branch",
    image: "/link-events.webp",
    featured: false,
  },
  {
    slug: "healthy-heart-talk",
    title: "Healthy heart talk with our pharmacists",
    summary: "An evening talk on looking after your heart, with time for your questions.",
    description:
      "Join our pharmacists for a relaxed talk on heart health: blood pressure, cholesterol, medicines and everyday habits that make a difference.\n\nThere will be time for questions at the end.",
    date: "2027-01-19",
    startTime: "18:00",
    endTime: "19:30",
    location: "North branch",
    image: "/link-events.webp",
    featured: false,
  },
];

/** "5 December 2026" */
export function formatEventDate(iso: string): string {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

/** "09:00 to 15:00", or just the start time when there is no end time. */
export function formatEventTime(event: Pick<EventItem, "startTime" | "endTime">): string {
  return event.endTime ? `${event.startTime} to ${event.endTime}` : event.startTime;
}

/** Day number and short month for the date badge: { day: "5", month: "Dec" }. */
export function eventDayMonth(iso: string): { day: string; month: string } {
  const date = new Date(iso + "T00:00:00");
  return { day: String(date.getDate()), month: date.toLocaleDateString("en-GB", { month: "short" }) };
}

/** Today's date as YYYY-MM-DD, used to split upcoming and past events. */
export function todayIso(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
