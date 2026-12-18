import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  ChevronRight,
  Clock3,
  Download,
  PackageOpen,
  Truck,
  Route,
} from "lucide-react";
import { Data, active, free, demand, supply, plan, sum } from "./model";

export function Mission({
  d,
  go,
  pick,
}: {
  d: Data;
  go: (i: number) => void;
  pick: (k: string, i: number) => void;
}) {
  const [tab, set] = useState(0);
  const stale = (s: Data["sites"][number]) =>
    Date.now() - s.updated >= 86400000;
  const requests = d.sites
    .map((s, i) => ({ ...s, i }))
    .filter((s) => s.need || stale(s))
    .sort((a, b) => Number(b.urgent) - Number(a.urgent) || b.need - a.need);
  const pool = free(d),
    waiting = d.trips.map((t, id) => ({ ...t, id })).filter(active);
  const stats = plan(d);
  const urgent = requests.filter((s) => s.urgent && s.need);
  const overdue = requests.filter(stale);
  function report() {
    const rows = [
      [
        "Shelter",
        "Open blankets",
        "Urgent",
        "Incoming blankets",
        "Last confirmation (UTC)",
      ],
      ...d.sites.map((s, i) => [
        s.name,
        s.need,
        s.urgent ? "Yes" : "No",
        sum(waiting.filter((t) => t.s === i).map((t) => t.q)),
        s.updated ? new Date(s.updated).toISOString() : "Unconfirmed",
      ]),
    ];
    const csv = rows
      .map((row) =>
        row
          .map(
            (v) =>
              '"' +
              String(v)
                .replace(/^\s*[=@+\-]/, "'$&")
                .replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download =
      "EmberAtlas-shift-" + new Date().toISOString().slice(0, 10) + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <section className="priority">
      <div className="sectionhead">
        <h2>Dispatch queue</h2>
        <button
          className="link"
          title="Download shelter shift report"
          onClick={report}
        >
          <Download /> Shift CSV
        </button>
      </div>
      <div className="switches">
        {["Urgent", "Verify", "Active"].map((s, i) => (
          <button key={s} aria-pressed={tab === i} onClick={() => set(i)}>
            {s} · {[urgent.length, overdue.length, waiting.length][i]}
          </button>
        ))}
      </div>
      <div className="jobs">
        {tab === 2
          ? waiting.map((t) => (
              <button
                key={t.id}
                className="job"
                onClick={() => pick("Deliveries", t.id)}
              >
                <Truck />
                <span>
                  <strong>{d.sites[t.s].name}</strong>
                  <p>
                    {d.people[t.p].name} · {t.status}
                  </p>
                </span>
                <b>{t.q}</b>
                <ChevronRight />
              </button>
            ))
          : (tab ? overdue : urgent).map((s) => (
              <button
                className="job"
                key={s.i}
                onClick={() => pick("Shelters", s.i)}
              >
                {tab ? <Clock3 /> : <AlertTriangle />}
                <span>
                  <strong>{s.name}</strong>
                  <p>
                    {stale(s)
                      ? "Reconfirm request"
                      : s.need + " blankets needed"}
                  </p>
                </span>
                <ChevronRight />
              </button>
            ))}
        {![urgent, overdue, waiting][tab].length && (
          <p>No outstanding items in this view.</p>
        )}
      </div>
      <div className="nextLoad">
        <div className="row">
          <strong>One-trip coverage</strong>
          <b>
            {demand(d) ? Math.floor((stats.budget * 100) / demand(d)) : 100}%
          </b>
        </div>
        <progress value={stats.budget} max={demand(d) || 1} />
        <p>
          {stats.budget} of {demand(d)} blankets can move with {pool.length}{" "}
          available volunteers.{" "}
          {stats.short > 0
            ? supply(d) < stats.capacity
              ? "Stock limits this round."
              : "More carrying capacity needed."
            : ""}
        </p>
        <button className="link" onClick={() => go(6)}>
          Compare plans <ArrowRight />
        </button>
      </div>
    </section>
  );
}
export function Meter({ i, d }: { i: number; d: Data }) {
  const available = free(d),
    busy = d.trips.filter(active);
  const [n, total, title] = (
    [
      [Math.min(supply(d), demand(d)), demand(d), "Demand covered by stock"],
      [
        sum(d.sites.filter((s) => s.urgent).map((s) => s.need)),
        demand(d),
        "Urgent share",
      ],
      [available.length, d.people.length, "Available share"],
      [
        busy.filter((t) => t.status === "In transit").length,
        busy.length,
        "In transit",
      ],
    ] as const
  )[i];
  const pct = total ? Math.round((n / total) * 100) : 0;
  return (
    <span className="arc" title={title + " · " + pct + "%"}>
      <svg viewBox="0 0 52 52">
        <circle cx={26} cy={26} r={22} />
        <circle
          cx={26}
          cy={26}
          r={22}
          pathLength="100"
          strokeDasharray={pct + " 100"}
        />
      </svg>
      {pct}%
    </span>
  );
}
export function MyImpact({ d, role }: { d: any; role: string }) {
  const trips = d.trips || [],
    gifts = d.donations || [];
  const total = (status: string) =>
    sum(trips.filter((t: any) => t.status === status).map((t: any) => t.q));
  const values =
    role === "Donor"
      ? [
          sum(
            gifts
              .filter((g: any) => g.status === "Pledged")
              .map((g: any) => g.q),
          ),
          sum(gifts.map((g: any) => g.reserved || 0)),
          sum(gifts.map((g: any) => g.delivered || 0)),
        ]
      : [total("Assigned"), total("In transit"), total("Delivered")];
  return (
    <div className="myTrack">
      {[PackageOpen, Truck, BadgeCheck].map((Icon, i) => (
        <div key={i}>
          <Icon />
          <span>
            {
              (role === "Donor"
                ? ["Pledged", "Allocated", "Delivered"]
                : ["Assigned", "In transit", "Delivered"])[i]
            }
            <strong>{values[i]} blankets</strong>
          </span>
        </div>
      ))}
    </div>
  );
}
export function SupplyGuide({ enter }: { enter: (r: string) => void }) {
  const [q, Q] = useState(40),
    [cap, C] = useState(15);
  return (
    <div className="how guide">
      <div>
        <div className="location">
          <Route size={18} /> Trip planner
        </div>
        <h2>Plan a blanket run.</h2>
        <p>
          Estimate how many pickups you’ll need before you head out. Confirm
          space with your driver and check the shelter’s request first.
        </p>
        <button className="tryRun" onClick={() => enter("Volunteer")}>
          Join as a volunteer <ArrowRight size={17} />
        </button>
      </div>
      <div className="planner">
        <label>
          Blankets to collect <b>{q}</b>
          <input
            type="range"
            min="1"
            max="250"
            value={q}
            onChange={(e) => Q(+e.target.value)}
          />
        </label>
        <label>
          Blankets per trip <b>{cap}</b>
          <input
            type="range"
            min="1"
            max="100"
            value={cap}
            onChange={(e) => C(+e.target.value)}
          />
        </label>
        <div className="row" aria-live="polite">
          <Truck />
          <strong>
            {Math.ceil(q / cap)} {q > cap ? "trips" : "trip"}
          </strong>
          <span>Last load · {q % cap || cap} blankets</span>
        </div>
      </div>
    </div>
  );
}
