import React, { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import BrowserOnly from "@docusaurus/BrowserOnly";
import DebouncedInput from "@site/src/components/common/DebouncedInput";
import { CfpCategory, CfpDeadline } from "@site/src/data/cfps";

import styles from "./CfpCalendar.module.css";

const CATEGORIES: ("All" | CfpCategory)[] = ["All", "Conference", "Journal", "Workshop"];

const CATEGORY_CLASS: Record<CfpCategory, string> = {
  Conference: styles.conference,
  Journal: styles.journal,
  Workshop: styles.workshop,
};

/** Parse YYYY-MM-DD as a local date (avoids UTC shift). */
function parseDate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

const DAY_MS = 86400000;

const ZONES: Record<string, string> = {
  PT: "America/Los_Angeles",
  ET: "America/New_York",
};

/** Convert a wall-clock time in an IANA zone to a UTC timestamp (DST-aware). */
function zonedTimeToUtc(y: number, m: number, d: number, h: number, timeZone: string): number {
  const guess = Date.UTC(y, m - 1, d, h);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).formatToParts(new Date(guess));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const asZoned = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  return guess - (asZoned - guess);
}

/** Whether the deadline's closing time is derived from a stated timezone. */
function hasKnownZone(cfp: CfpDeadline): boolean {
  return /^aoe$/i.test(cfp.timezone.trim()) || /\b(AM|PM)\s+(PT|ET)\b/i.test(cfp.timezone);
}

/**
 * The instant the deadline closes, honouring its stated timezone:
 * "AoE" is the end of the day at UTC-12, "5 PM PT" is 17:00 Pacific time.
 * Unknown zones fall back to the end of the day in the viewer's local time.
 */
function closesAt(cfp: CfpDeadline): number {
  const [y, m, d] = cfp.date.split("-").map(Number);
  const tz = cfp.timezone.trim();
  if (/^aoe$/i.test(tz)) return Date.UTC(y, m - 1, d + 1, 12);
  const clock = tz.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\s+(PT|ET)$/i);
  if (clock) {
    let hour = Number(clock[1]) % 12;
    if (clock[3].toUpperCase() === "PM") hour += 12;
    const minutes = clock[2] ? Number(clock[2]) : 0;
    return zonedTimeToUtc(y, m, d, hour, ZONES[clock[4].toUpperCase()]) + minutes * 60000;
  }
  return new Date(y, m - 1, d + 1).getTime();
}

function isPast(cfp: CfpDeadline, now: number): boolean {
  return closesAt(cfp) <= now;
}

function formatDate(date: string): string {
  return parseDate(date).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function matches(cfp: CfpDeadline, query: string): boolean {
  if (!query) return true;
  const haystack = `${cfp.venue} ${cfp.fullName} ${cfp.type} ${cfp.category}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term));
}

function MonthGrid({ data, now }: { data: CfpDeadline[]; now: number }) {
  // FullCalendar touches the DOM, so it is loaded only in the browser.
  const FullCalendar = require("@fullcalendar/react").default;
  const dayGridPlugin = require("@fullcalendar/daygrid").default;

  // Rebuild events only when the data or the set of passed deadlines changes,
  // not on every clock tick or unrelated parent state change.
  const pastFlags = data.map((cfp) => (isPast(cfp, now) ? "1" : "0")).join("");
  const events = useMemo(
    () =>
      data.map((cfp, i) => ({
        title: `${cfp.venue} ${cfp.type}`,
        start: cfp.date,
        allDay: true,
        url: cfp.url,
        classNames: [styles.event, CATEGORY_CLASS[cfp.category], pastFlags[i] === "1" && styles.pastEvent].filter(Boolean),
        extendedProps: { cfp },
      })),
    [data, pastFlags]
  );

  return (
    <div className={styles.grid}>
      <FullCalendar
        plugins={[dayGridPlugin]}
        initialView="dayGridMonth"
        height="auto"
        fixedWeekCount={false}
        dayMaxEvents={3}
        headerToolbar={{ left: "prev,next today", center: "title", right: "" }}
        events={events}
        eventDidMount={(info: any) => {
          const cfp: CfpDeadline = info.event.extendedProps.cfp;
          info.el.title = `${cfp.fullName}\n${cfp.type}: ${cfp.date} (${cfp.timezone})`;
        }}
        eventClick={(info: any) => {
          info.jsEvent.preventDefault();
          window.open(info.event.url, "_blank", "noopener,noreferrer");
        }}
      />
    </div>
  );
}

export default function CfpCalendar({ data }: { data: CfpDeadline[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [showPast, setShowPast] = useState(false);
  // Current time, set only in the browser so SSR output never depends on it.
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = window.setInterval(tick, 60000);
    const onVisible = () => document.visibilityState === "visible" && tick();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  const filtered = useMemo(
    () =>
      data
        .filter((cfp) => category === "All" || cfp.category === category)
        .filter((cfp) => matches(cfp, query))
        .sort((a, b) => a.date.localeCompare(b.date)),
    [data, category, query]
  );

  const upcoming = useMemo(
    () => (now === null ? [] : filtered.filter((cfp) => !isPast(cfp, now))),
    [filtered, now]
  );
  const pastCount = filtered.length - upcoming.length;
  const listed = showPast ? filtered : upcoming;

  return (
    <div>
      <DebouncedInput
        className={clsx("margin-bottom--md", styles.input)}
        debounce={200}
        placeholder="Search conferences, journals, workshops (e.g. SC, VLDB, special issue)"
        type="search"
        value={query}
        onChange={(value) => setQuery(String(value))}
      />

      <div className={clsx("margin-bottom--md", styles.toolbar)}>
        <div className="button-group">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className={clsx("button button--sm", c === category ? "button--primary" : "button--secondary")}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <span className={styles.count}>
          {filtered.length} deadline{filtered.length === 1 ? "" : "s"}
          {now !== null && ` · ${upcoming.length} upcoming`}
        </span>
      </div>

      <BrowserOnly fallback={<div className={styles.gridFallback}>Loading calendar…</div>}>
        {() => <MonthGrid data={filtered} now={now ?? Date.now()} />}
      </BrowserOnly>

      <div className={clsx("margin-top--lg margin-bottom--sm", styles.toolbar)}>
        <h2 className="margin-bottom--none">Deadlines</h2>
        <label className={styles.toggle}>
          <input type="checkbox" checked={showPast} onChange={(e) => setShowPast(e.target.checked)} /> Show past
        </label>
      </div>

      {now === null ? (
        <p className={styles.count}>Loading deadlines…</p>
      ) : filtered.length === 0 ? (
        <p>No deadlines match your search.</p>
      ) : listed.length === 0 ? (
        <p>
          No upcoming deadlines match. {pastCount} past deadline{pastCount === 1 ? " is" : "s are"} hidden; check
          “Show past” to see {pastCount === 1 ? "it" : "them"}.
        </p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Days left</th>
                <th>Venue</th>
                <th>Deadline type</th>
                <th>Category</th>
                <th>Timezone</th>
                <th>CFP</th>
              </tr>
            </thead>
            <tbody>
              {listed.map((cfp) => {
                const msLeft = closesAt(cfp) - now;
                const passed = msLeft <= 0;
                const days = Math.floor(msLeft / DAY_MS);
                return (
                  <tr key={`${cfp.venue}-${cfp.type}-${cfp.date}`} className={passed ? styles.past : undefined}>
                    <td className={styles.nowrap}>{formatDate(cfp.date)}</td>
                    <td
                      className={clsx(styles.nowrap, !passed && days <= 14 && styles.soon)}
                      title={hasKnownZone(cfp) ? undefined : "Timezone not stated; counted to the end of the day in your local time."}
                    >
                      {passed ? "passed" : days === 0 ? "< 1 day" : days}
                      {!passed && !hasKnownZone(cfp) && "*"}
                    </td>
                    <td>
                      <strong>{cfp.venue}</strong>
                      <div className={styles.fullName}>{cfp.fullName}</div>
                    </td>
                    <td>{cfp.type}</td>
                    <td>
                      <span className={clsx(styles.badge, CATEGORY_CLASS[cfp.category])}>{cfp.category}</span>
                    </td>
                    <td className={styles.nowrap}>{cfp.timezone}</td>
                    <td>
                      <a href={cfp.url} target="_blank" rel="noopener noreferrer">
                        CFP
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {listed.some((cfp) => !isPast(cfp, now) && !hasKnownZone(cfp)) && (
            <p className={clsx("margin-top--sm", styles.count)}>
              * The CFP does not state a timezone; days left are counted to the end of the day in your local time.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
