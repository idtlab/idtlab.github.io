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

function daysLeft(date: string, today: Date): number {
  return Math.round((parseDate(date).getTime() - today.getTime()) / 86400000);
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

function MonthGrid({ data }: { data: CfpDeadline[] }) {
  // FullCalendar touches the DOM, so it is loaded only in the browser.
  const FullCalendar = require("@fullcalendar/react").default;
  const dayGridPlugin = require("@fullcalendar/daygrid").default;

  const events = data.map((cfp) => ({
    title: `${cfp.venue} ${cfp.type}`,
    start: cfp.date,
    allDay: true,
    url: cfp.url,
    classNames: [styles.event, CATEGORY_CLASS[cfp.category]],
    extendedProps: { cfp },
  }));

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
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    const now = new Date();
    setToday(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
  }, []);

  const filtered = useMemo(
    () =>
      data
        .filter((cfp) => category === "All" || cfp.category === category)
        .filter((cfp) => matches(cfp, query))
        .sort((a, b) => a.date.localeCompare(b.date)),
    [data, category, query]
  );

  const listed = useMemo(
    () => (showPast || !today ? filtered : filtered.filter((cfp) => daysLeft(cfp.date, today) >= 0)),
    [filtered, showPast, today]
  );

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
        </span>
      </div>

      <BrowserOnly fallback={<div className={styles.gridFallback}>Loading calendar…</div>}>
        {() => <MonthGrid data={filtered} />}
      </BrowserOnly>

      <div className={clsx("margin-top--lg margin-bottom--sm", styles.toolbar)}>
        <h2 className="margin-bottom--none">Deadlines</h2>
        <label className={styles.toggle}>
          <input type="checkbox" checked={showPast} onChange={(e) => setShowPast(e.target.checked)} /> Show past
        </label>
      </div>

      {listed.length === 0 ? (
        <p>No deadlines match your search.</p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Days left</th>
                <th>Venue</th>
                <th>Deadline</th>
                <th>Type</th>
                <th>Timezone</th>
                <th>CFP</th>
              </tr>
            </thead>
            <tbody>
              {listed.map((cfp) => {
                const left = today ? daysLeft(cfp.date, today) : null;
                return (
                  <tr key={`${cfp.venue}-${cfp.type}-${cfp.date}`} className={left !== null && left < 0 ? styles.past : undefined}>
                    <td className={styles.nowrap}>{formatDate(cfp.date)}</td>
                    <td className={clsx(styles.nowrap, left !== null && left >= 0 && left <= 14 && styles.soon)}>
                      {left === null ? "" : left < 0 ? "passed" : left === 0 ? "today" : left}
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
        </div>
      )}
    </div>
  );
}
