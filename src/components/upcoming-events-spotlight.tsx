"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Icon } from "@iconify/react";
import { eventDayMonth, formatEventTime, type EventItem } from "@/lib/events";

export type SpotlightEvent = EventItem & {
  /** "Today", "Tomorrow" or "In 9 days", worked out on the server so it matches on first render. */
  when: string;
};

const ROTATE_MS = 5000;

/**
 * Eye-catching card for the homepage hero: a pulsing "live" dot, a countdown, and the upcoming events
 * rotating every few seconds. Pauses while hovered or focused, and does not rotate for reduced-motion users.
 */
export function UpcomingEventsSpotlight({ events, className = "" }: { events: SpotlightEvent[]; className?: string }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (events.length < 2 || paused || reduceMotion) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % events.length), ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [events.length, paused, reduceMotion]);

  if (events.length === 0) return null;
  const event = events[index % events.length];
  const { day, month } = eventDayMonth(event.date);

  return (
    <motion.aside
      aria-label="Upcoming events"
      initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.6, ease: "easeOut" }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`relative w-full max-w-sm ${className}`}
    >
      {/* Soft lime glow behind the card */}
      <div aria-hidden className="absolute -inset-1 rounded-lg bg-brand/40 blur-xl motion-safe:animate-pulse" />

      <div className="relative overflow-hidden rounded-lg bg-white text-ink shadow-2xl ring-1 ring-black/5">
        <div className="flex items-center justify-between gap-3 bg-ink px-4 py-2.5 text-white">
          <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest">
            <span className="relative flex h-2.5 w-2.5" aria-hidden>
              <span className="absolute inline-flex h-full w-full rounded-full bg-brand opacity-75 motion-safe:animate-ping" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-brand" />
            </span>
            Upcoming event
          </span>
          <span className="rounded-full bg-brand px-2.5 py-0.5 text-xs font-bold text-ink">{event.when}</span>
        </div>

        <div className="relative min-h-[112px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={event.slug}
              initial={reduceMotion ? false : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -24 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
            >
              <Link href={`/events/${event.slug}`} className="group flex items-center gap-4 p-4">
                <span className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-md bg-brand text-center">
                  <span className="text-xs font-bold uppercase">{month}</span>
                  <span className="text-2xl font-bold leading-none">{day}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold leading-snug group-hover:underline">{event.title}</span>
                  <span className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-sm text-muted">
                    <span className="flex items-center gap-1"><Icon icon="lucide:map-pin" className="h-3.5 w-3.5" aria-hidden />{event.location}</span>
                    <span className="flex items-center gap-1"><Icon icon="lucide:clock" className="h-3.5 w-3.5" aria-hidden />{formatEventTime(event)}</span>
                  </span>
                </span>
                <Icon icon="lucide:arrow-right" className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-4 py-2.5">
          {events.length > 1 ? (
            <div className="flex items-center gap-1.5">
              {events.map((e, i) => (
                <button
                  key={e.slug}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Show ${e.title}`}
                  aria-current={i === index % events.length}
                  className={`h-1.5 rounded-full transition-all ${i === index % events.length ? "w-6 bg-ink" : "w-1.5 bg-slate-300 hover:bg-slate-400"}`}
                />
              ))}
            </div>
          ) : (
            <span />
          )}
          <Link href="/events" className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline">
            All events
            <Icon icon="lucide:arrow-right" className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>
      </div>
    </motion.aside>
  );
}
