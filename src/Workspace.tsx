import { createPortal } from "react-dom";
import React, { useEffect, useRef, useState } from "react";
import {
  Search,
  ArrowRight,
  ChevronRight,
  Warehouse,
  Navigation,
  Users,
  Truck,
  Snowflake,
  Scale,
  MapPin,
} from "lucide-react";
import { Data, distance, free, sum, plan, strategies } from "./model";
type PickRecord = (kind: string, i: number) => void;
export function Jump({
  pages,
  d,
  go,
  pick,
}: {
  pages: string[];
  d: Data;
  go: (i: number) => void;
  pick: PickRecord;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [q, set] = useState("");
  function show() {
    set("");
    dialog.current?.showModal();
  }
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "k" &&
        !document.querySelector(".shade")
      ) {
        e.preventDefault();
        show();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  const list = [
    pages,
    d.sites.map((x) => x.name),
    d.hubs.map((x) => x.name),
    d.people.map((x) => x.name),
    d.trips.map((x, i) => "EA-" + (101 + i) + " · " + d.sites[x.s].name),
  ]
    .flatMap((names, k) => names.map((name, i) => ({ name, k, i })))
    .filter((x) => x.name.toLowerCase().includes(q.trim().toLowerCase()))
    .slice(0, 30);
  function select(x: (typeof list)[number]) {
    dialog.current?.close();
    go(x.k || x.i);
    if (x.k) pick(pages[x.k], x.i);
  }
  return (
    <>
      <button className="jumpBtn" onClick={show}>
        <Search size={16} /> Quick find <kbd>⌘ / Ctrl K</kbd>
      </button>
      {createPortal(
        <dialog
          aria-label="Quick find"
          ref={dialog}
          className="jumpBox"
          onClick={(e) => {
            if (e.target === e.currentTarget) dialog.current?.close();
          }}
        >
          <div>
            <div className="row">
              <Search />
              <input
                type="search"
                aria-label="Search workspace"
                autoFocus
                value={q}
                placeholder="Find a page, person, site or delivery"
                onChange={(e) => set(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && list[0]) select(list[0]);
                }}
              />
              <button onClick={() => dialog.current?.close()}>Esc</button>
            </div>
            {list.map((x) => (
              <button key={x.k + "-" + x.i} onClick={() => select(x)}>
                {x.name}
                <small>{x.k ? pages[x.k] : "Page"}</small>
                <ChevronRight size={16} />
              </button>
            ))}
            {!list.length && <p>No matches. Try a name or delivery ID.</p>}
          </div>
        </dialog>,
        document.body,
      )}
    </>
  );
}
type Props = {
  page: number;
  d: Data;
  pick: PickRecord;
  preset: (a: number, l: number, b: number, h: number) => void;
  mode: number;
  change: (i: number) => void;
  min: number;
  filter: (s: string) => void;
};
export function Tools({
  page,
  d,
  pick,
  preset,
  mode,
  change,
  min,
  filter,
}: Props) {
  const [id, choose] = useState(0),
    [qty, set] = useState(50),
    [selected, toggle] = useState<number[]>([]);
  const Icon = [MapPin, MapPin, Warehouse, Users, Truck, Snowflake, Scale][
    page
  ];
  const title = [
    "",
    "Find the nearest supply",
    "Stock buffer",
    "Build a volunteer crew",
    "Delivery stages",
    "Scenario library",
    "Compare shelter outcomes",
  ][page];
  const site = d.sites[id] || d.sites[0],
    people = free(d),
    crew = people.filter((p) => selected.includes(p.i)),
    cap = sum(crew.map((p) => p.cap));
  const options = ["Assigned", "In transit", "Delivered", "Cancelled"];
  const chooser = (
    <select
      aria-label="Select shelter"
      value={id}
      onChange={(e) => choose(+e.target.value)}
    >
      {d.sites.map((s, i) => (
        <option key={i} value={i}>
          {s.name}
        </option>
      ))}
    </select>
  );
  return (
    <section className={"workTools tool" + page}>
      <div className="row">
        <h2>
          <Icon />
          {title}
        </h2>
        {(page === 1 || page === 6) && chooser}
      </div>
      {page === 1 && (
        <>
          <p>
            {site.need} blankets requested · Straight-line distance from{" "}
            {site.name}. Select a hub to view its stock.
          </p>
          <div className="toolGrid">
            {d.hubs
              .map((h, i) => ({ ...h, i, km: distance(h, site) }))
              .sort((a, b) => a.km - b.km)
              .map((h) => (
                <button key={h.i} onClick={() => pick("Inventory", h.i)}>
                  <Navigation />
                  {h.name}
                  <strong>{h.km.toFixed(1)} km</strong>
                  <small>
                    {h.stock} available · {Math.min(h.stock, site.need)} usable
                    here
                  </small>
                </button>
              ))}
          </div>
        </>
      )}
      {page === 2 && (
        <>
          <label>
            Target reserve per hub · {qty} blankets
            <input
              type="range"
              min="0"
              max="1000"
              step="10"
              value={qty}
              onChange={(e) => set(+e.target.value)}
            />
          </label>
          <p>
            Planning only · {sum(d.hubs.map((h) => Math.max(0, qty - h.stock)))}{" "}
            additional blankets needed to meet this reserve.
          </p>
          {d.hubs.map((h, i) => (
            <button
              key={i}
              className="stockLine"
              onClick={() => pick("Inventory", i)}
            >
              {h.name}
              <progress value={h.stock} max={Math.max(qty, h.stock, 1)} />
              <b>
                {h.stock} ·{" "}
                {h.stock < qty
                  ? qty - h.stock + " short"
                  : h.stock - qty + " spare"}
              </b>
            </button>
          ))}
        </>
      )}
      {page === 3 && (
        <>
          <p aria-live="polite">
            {crew.length} selected · {cap} blankets per trip · Preview only, no
            assignments made.
          </p>
          <div className="crew">
            {people.map((p) => (
              <button
                key={p.i}
                aria-pressed={selected.includes(p.i)}
                onClick={() =>
                  toggle(
                    selected.includes(p.i)
                      ? selected.filter((i) => i !== p.i)
                      : [...selected, p.i],
                  )
                }
              >
                <b>{p.name.slice(0, 2)}</b>
                {p.name} · {p.cap}
              </button>
            ))}
            {!people.length && "No volunteers available."}
          </div>
          <button
            className="link"
            onClick={() =>
              toggle(
                crew.length === people.length ? [] : people.map((p) => p.i),
              )
            }
          >
            {crew.length === people.length
              ? "Clear selection"
              : "Select all available"}
          </button>
        </>
      )}
      {page === 4 && (
        <>
          <p>Choose a stage to filter the delivery records below.</p>
          <div className="toolGrid">
            {options.map((s, i) => {
              const trips = d.trips.filter((t) => t.status === s);
              return (
                <button
                  key={s}
                  onClick={() => {
                    filter(s);
                    document
                      .querySelector(".tableFilters")
                      ?.scrollIntoView({ block: "center" });
                  }}
                >
                  <ArrowRight />
                  {s}
                  <strong>{trips.length} trips</strong>
                  <small>{sum(trips.map((t) => t.q))} blankets</small>
                </button>
              );
            })}
          </div>
        </>
      )}
      {page === 5 && (
        <>
          <p>
            Load a simulation, then adjust the inputs or play the timeline. Live
            records stay unchanged.
          </p>
          <div className="toolGrid">
            {["Overnight freeze", "Hub outage", "Donation drive"].map(
              (s, i) => (
                <button
                  key={s}
                  onClick={() => {
                    const n = Math.min(3, free(d).length);
                    if (i === 0) preset(300, n, 0, -1);
                    else if (i === 1) preset(0, 0, 0, 0);
                    else preset(80, 0, 400, -1);
                    choose(i + 1);
                  }}
                >
                  <Snowflake />
                  {s}
                  <strong>
                    {["+300 arrivals", d.hubs[0].name, "+400 blankets"][i]}
                  </strong>
                  <small>
                    {id === i + 1 ? "Last loaded · " : ""}
                    {
                      [
                        Math.min(3, free(d).length) + " drivers unavailable",
                        "Hub closed",
                        "80 new arrivals",
                      ][i]
                    }
                  </small>
                </button>
              ),
            )}
          </div>
        </>
      )}
      {page === 6 && (
        <>
          <p>
            {site.name} · {site.need} blankets requested. Choose a strategy to
            update the plan below.
          </p>
          <div className="toolGrid">
            {strategies.map((s, i) => {
              const n = plan(d, i, min).goal[id] || 0;
              return (
                <button
                  key={s}
                  aria-pressed={mode === i}
                  onClick={() => change(i)}
                >
                  {s}
                  <strong>{n} planned</strong>
                  <progress max={site.need || 1} value={n} />
                  <small>{site.need - n} still needed</small>
                </button>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
