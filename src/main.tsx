import { Mission } from "./Relief";
import { Locality, usePlace } from "./Daylight";
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Gate,
  Exit,
  api,
  session,
  Directory,
  Access,
  Pledges,
  Tracking,
} from "./Portal";
import {
  LayoutDashboard,
  House,
  Boxes,
  Users,
  Truck,
  Box,
  ChartNoAxesCombined,
  History,
  PanelLeft,
  LocateFixed,
  MapPin,
  CloudSun,
  Bell,
  Plus,
  ArrowRight,
  Package,
  ClipboardList,
  CircleCheck,
  UserPlus,
  X,
  Play,
  RotateCcw,
  ChevronRight,
  Activity,
  Database,
  Check,
  ArrowUpRight,
  Search,
  Map as MapIcon,
  SlidersHorizontal,
  Snowflake,
  ShieldCheck,
  Flame,
  ChevronDown,
} from "lucide-react";
import {
  Data,
  active,
  free,
  plan,
  demand,
  supply,
  sum,
  strategies,
} from "./model";
import Streets from "./Streets";
import { City } from "./Map";
import "@fontsource-variable/inter/index.css";
import "./styles/style.css";
import { Journey, Logo } from "./Winter";
import "./styles/theme.css";
import "./styles/daylight.css";
import "./styles/expedition.css";
import { FieldBoard, Valley } from "./Field";
import { Jump, Tools } from "./Workspace";
import "./styles/dashboard.css";
import "./styles/hearth.css";
const pages = [
  "Overview",
  "Shelters",
  "Inventory",
  "Volunteers",
  "Deliveries",
  "Digital Twin",
  "Impact Lab",
  "Activity log",
  "Directory",
  "Team access",
  "Live GPS",
];
const icons = [
  LayoutDashboard,
  House,
  Boxes,
  Users,
  Truck,
  Box,
  ChartNoAxesCombined,
  History,
  MapPin,
  ShieldCheck,
  LocateFixed,
];
const colors = ["orange", "blue", "purple", "green"];
const fmt = (n: number) => n.toLocaleString("en-US");
const age = (t: number) => {
  let m = Math.max(0, Math.floor((Date.now() - t) / 60000));
  return m < 1
    ? "Just now"
    : m < 60
      ? m + "m ago"
      : m < 1440
        ? Math.floor(m / 60) + "h ago"
        : Math.floor(m / 1440) + "d ago";
};
const kinds: any = {
  stock: [Package, "orange"],
  request: [House, "red"],
  trip: [Truck, "blue"],
  delivery: [CircleCheck, "green"],
  person: [UserPlus, "purple"],
};
function App() {
  const place = usePlace();
  useEffect(() => {
    if (place) street(true);
  }, [place]);
  const [night, setNight] = useState(false);
  const [spotlight, showRequest] = useState<{ id: number } | null>(null);
  const [filter, setFilter] = useState("All");
  const [syncIssue, issue] = useState(false);
  const [retry, reload] = useState(0);
  const [streets, street] = useState(!!place),
    [prompt, Prompt] = useState(""),
    [hint, Hint] = useState("");
  const [d, D] = useState<Data>(),
    [page, G] = useState(0),
    [modal, M] = useState(""),
    [id, I] = useState(0),
    [menu, B] = useState(false),
    [wide, W] = useState(false),
    [query, Q] = useState(""),
    [error, E] = useState(""),
    [offline, O] = useState(false),
    [toast, F] = useState(""),
    [sel, S] = useState<any>({});
  const [snapshot, A] = useState<Data>(),
    [extra, U] = useState(180),
    [loss, L] = useState(2),
    [closed, C] = useState(-1),
    [donation, J] = useState(0),
    [mode, H] = useState(0),
    [minimum, R] = useState(25),
    [step, Y] = useState(-1);
  const [pending, setPending] = useState(0);
  useEffect(() => {
    let syncing = false;
    async function sync(data: Data) {
      if (syncing) return;
      syncing = true;
      try {
        for (const key of Object.keys(localStorage).filter((k) =>
          k.startsWith("ember-atlas:handover:"),
        )) {
          const id = Number(key.split(":").pop());
          const code = localStorage.getItem(key);
          const trip = data.trips[id];
          if (trip?.status === "In transit" && trip.code === code) {
            const r = await api("/api", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                op: "finish",
                id,
                code,
                version: data.version,
              }),
            });
            if (!r.ok) break;
            data = await r.json();
            D(data);
          }
          localStorage.removeItem(key);
        }
      } finally {
        syncing = false;
        setPending(
          Object.keys(localStorage).filter((k) =>
            k.startsWith("ember-atlas:handover:"),
          ).length,
        );
      }
    }
    const poll = () =>
      api("/api")
        .then((r) => {
          if (!r.ok) throw Error("Unavailable");
          return r.json();
        })
        .then((x) => {
          D((prev) => (prev && prev.version >= x.version ? prev : x));
          O(false);
          return sync(x)
            .then(() => issue(false))
            .catch(() => issue(true));
        })
        .catch(() => O(true));
    poll();
    const int = setInterval(poll, 3000);
    window.addEventListener("online", poll);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        M("");
        W(false);
        B(false);
      }
    };
    window.addEventListener("keydown", key);
    return () => {
      clearInterval(int);
      window.removeEventListener("online", poll);

      window.removeEventListener("keydown", key);
    };
  }, [retry]);
  useEffect(() => {
    if (step >= 0 && step < 4) {
      const timer = setTimeout(() => Y(step + 1), 1900);
      return () => clearTimeout(timer);
    }
  }, [step]);
  if (!d)
    return (
      <center>
        {offline
          ? "Start the local server with npm start"
          : "Loading EmberAtlas…"}
      </center>
    );
  const data = d;
  const busy = d.trips.filter(active),
    available = free(d),
    live = plan(d, mode, minimum);
  const sim = structuredClone(snapshot || d);
  const at = (n: number) => step < 0 || step >= n;
  if (at(1)) sim.sites[1].need += extra;
  if (at(2))
    free(sim)
      .slice(0, loss)
      .forEach((p) => (sim.people[p.i].active = false));
  if (at(3) && closed >= 0) sim.hubs[closed].stock = 0;
  if (at(4)) sim.hubs[closed === 0 ? 1 : 0].stock += donation;
  const lab = page === 5 ? sim : d,
    result = plan(lab, mode, minimum);
  function interpret() {
    const get = (re: RegExp) => prompt.match(re)?.[1];
    const people = get(
      /(\d+) (?:additional |more |extra )?(?:arrivals|people|guests)/i,
    );
    const drivers = get(/(\d+) (?:drivers|volunteers)/i);
    const stock = get(/(\d+) (?:more |new |extra )?blankets/i);
    if (!people && !drivers && !stock) {
      Hint("Try “60 arrivals, 2 volunteers cancel, 50 blankets donated”.");
      return;
    }
    U(Math.min(800, +(people || 0)));
    L(Math.min(free(snapshot || data).length, +(drivers || 0)));
    J(Math.min(800, +(stock || 0)));
    C(-1);
    Y(-1);
    Hint(
      "Parsed arrivals, missing volunteers and donations only. Check the sliders before playing.",
    );
  }
  function go(n: number) {
    showRequest(null);
    G(n);
    setFilter("All");
    B(false);
    M("");
    Q("");
    W(false);
    window.scrollTo(0, 0);
    if (n === 5) {
      A(data);
      Y(-1);
    }
  }
  function open(m: string, i = 0, v: any = {}) {
    I(i);
    M(m);
    E("");
    S({ version: data.version, ...v });
  }
  async function save(a: any) {
    try {
      const r = await api("/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...a,
          version: modal ? (sel.version ?? data.version) : data.version,
        }),
      });
      const x = await r.json();
      if (!r.ok) {
        E(x.error);
        if (!modal) {
          F(x.error);
          setTimeout(() => F(""), 4000);
        }
        if (r.status === 409) S({ ...sel, version: data.version });
        return;
      }
      D(x);
      M("");
      if (a.op === "cancel") {
        const t = data.trips[a.id];
        const replacement = free(x).find((p) => p.i !== t.p && p.cap >= t.q);
        if (replacement) {
          open("assign", 0, {
            h: t.h,
            s: t.s,
            q: t.q,
            p: replacement.i,
            version: x.version,
          });
          E("Stock released. Review this replacement before assigning.");
        } else {
          go(6);
          F("Released. Review split pickups in Impact Lab.");
          setTimeout(() => F(""), 3500);
        }
        return;
      }
      F("Saved to local operations");
      setTimeout(() => F(""), 2200);
    } catch {
      if (a.op === "finish" && a.code === data.trips[a.id].code) {
        localStorage.setItem("ember-atlas:handover:" + a.id, a.code);
        setPending(
          Object.keys(localStorage).filter((k) =>
            k.startsWith("ember-atlas:handover:"),
          ).length,
        );
        M("");
        O(true);
      } else E("Offline. Check details and reconnect to try again.");
    }
  }
  const pick = (kind: string, i: number) => open(kind, i);
  const add = (i: number) =>
    open(["entry", "request", "stock", "join", "assign"][i] || "entry", 0, {
      p: available[0]?.i ?? -1,
    });
  const actions = [
    "New entry",
    "New request",
    "Receive stock",
    "Add volunteer",
    "Assign delivery",
  ];
  function feed(full = false) {
    return (
      <div className="feed">
        {data.events.slice(0, full ? undefined : 5).map((e, i) => {
          const [Icon, color] = kinds[e.kind];
          return (
            <div className="event" key={i}>
              <span className={"badge " + color}>
                <Icon size={17} />
              </span>
              <div className="grow">
                <div className="row">
                  <strong>{e.title}</strong>
                  <small title={new Date(e.time).toLocaleString()}>
                    {age(e.time)}
                  </small>
                </div>
                <p>{e.detail}</p>
              </div>
            </div>
          );
        })}
      </div>
    );
  }
  const cols = [
    ["Delivery", "Route", "Volunteer", "Blankets", "Status"],
    ["Shelter", "Open need", "Priority", "Last report", "Data quality"],
    ["Supply hub", "Available", "Reserved or moving", "Location"],
    ["Volunteer", "Trip capacity", "Status"],
    ["Delivery", "Route", "Volunteer", "Blankets", "Status"],
  ];
  function table(n: number) {
    const rows: any[][] =
      n === 1
        ? data.sites.map((s) => [
            s.name,
            s.need,
            s.urgent ? "Urgent" : "Standard",
            s.updated ? age(s.updated) : "Never",
            Date.now() - s.updated > 86400000 ? "Verify" : "Fresh",
          ])
        : n === 2
          ? data.hubs.map((h, i) => [
              h.name,
              h.stock,
              sum(busy.filter((t) => t.h === i).map((t) => t.q)),
              h.lat + "° N, " + h.lng + "° E",
            ])
          : n === 3
            ? data.people.map((p, i) => [
                p.name,
                p.cap + " blankets",
                !p.active
                  ? "Offline"
                  : available.some((a) => a.i === i)
                    ? "Available"
                    : "On delivery",
              ])
            : data.trips.map((t, i) => [
                "EA-" + (101 + i),
                data.hubs[t.h].name + " → " + data.sites[t.s].name,
                data.people[t.p].name,
                t.q,
                t.status,
              ]);
    const choices = [
      [],
      ["Urgent", "Verify", "Fresh"],
      ["In stock", "Empty"],
      ["Available", "On delivery", "Offline"],
      ["Assigned", "In transit", "Delivered", "Cancelled"],
    ][n];
    const shown = rows
      .map((r, i) => ({ r, i }))
      .reverse()
      .filter(({ r, i }) =>
        n
          ? r.join(" ").toLowerCase().includes(query.toLowerCase()) &&
            (filter === "All" ||
              (n === 2
                ? filter === "Empty"
                  ? r[1] === 0
                  : r[1] > 0
                : r.includes(filter)))
          : active(data.trips[i]),
      );
    return (
      <section>
        <div className="sectionhead">
          <h2>
            {n ? pages[n] : "Active deliveries"} <em>{shown.length}</em>
          </h2>
          {n ? (
            <div className="search">
              <Search size={15} />
              <input
                placeholder="Search…"
                value={query}
                onChange={(e) => Q(e.target.value)}
              />
            </div>
          ) : (
            <button className="link" onClick={() => go(4)}>
              View all <ArrowRight />
            </button>
          )}
        </div>
        {!!n && (
          <div className="switches tableFilters">
            {["All", ...choices].map((v) => (
              <button
                key={v}
                aria-pressed={filter === v}
                onClick={() => setFilter(v)}
              >
                {v}
              </button>
            ))}
          </div>
        )}
        {!shown.length && <p className="pad">No matching records.</p>}
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {cols[n].map((c) => (
                  <th key={c}>{c}</th>
                ))}
                <th />
              </tr>
            </thead>
            <tbody>
              {shown.map(({ r, i }) => (
                <tr key={i} onClick={() => pick(pages[n || 4], i)}>
                  {r.map((v, j) => (
                    <td key={j}>
                      {j === r.length - 1 && n !== 2 ? (
                        <span
                          className={
                            "status " +
                            (["Delivered", "Available", "Fresh"].includes(v)
                              ? "green"
                              : ["Verify", "Cancelled"].includes(v)
                                ? "red"
                                : v === "In transit"
                                  ? "blue"
                                  : "orange")
                          }
                        >
                          {v}
                        </span>
                      ) : (
                        v
                      )}
                    </td>
                  ))}
                  <td>
                    <button title="Details">
                      <ChevronRight size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    );
  }
  const site = d.sites[id],
    hub = d.hubs[id],
    person = d.people[id],
    trip = d.trips[id];
  const field = (
    label: string,
    key: string,
    options: { name: string; i?: number }[],
  ) => (
    <label>
      {label}
      <select
        required
        value={sel[key] ?? 0}
        onChange={(e) => S({ ...sel, [key]: +e.target.value })}
      >
        {options.map((v, j) => (
          <option key={j} value={v.i ?? j}>
            {v.name}
          </option>
        ))}
      </select>
    </label>
  );
  const assign = (r: any) => open("assign", 0, { ...r });
  const priority = d.sites
    .map((s, id) => ({ ...s, id }))
    .filter((s) => s.urgent && s.need > 0)
    .sort((a, b) => b.need - a.need)[0];
  const summaries = [
    "Coordinate winter relief across your network.",
    "Track open blanket requests and verify older reports.",
    "Manage blankets received at collection hubs.",
    "Manage availability and carrying capacity.",
    "Track pickups and verify shelter handovers.",
    "Test disruptions on a separate snapshot of local operations.",
    "Compare allocation strategies on current local data.",
    "Review changes across your local workspace.",
    "Add local sites or browse official Delhi shelter records.",
    "Issue profile-specific invitations to shelters and volunteers.",
    "Follow opt-in location updates from volunteers.",
  ];
  return (
    <div className={menu ? "app toggle" : "app"}>
      {menu && <div className="scrim" onClick={() => B(false)} />}
      <aside>
        <div className="brand">
          <Logo />
        </div>
        <Jump d={d} pages={pages} go={go} pick={pick} />
        {pages.map((p, i) => {
          const Icon = icons[i];
          return (
            <React.Fragment key={p}>
              {[0, 5, 7].includes(i) && (
                <h6>
                  {i === 0
                    ? "Operations"
                    : i === 5
                      ? "Intelligence"
                      : "Workspace"}
                </h6>
              )}
              <button
                aria-current={page === i ? "page" : undefined}
                className={"nav " + (page === i ? "selected" : "")}
                onClick={() => go(i)}
              >
                <Icon />
                {p}
                {i === 4 && <em>{busy.length}</em>}
              </button>
            </React.Fragment>
          );
        })}
        <div className="bottom">
          <div className="demo">
            <Database size={17} /> Local demo
            <p>Delhi sample network</p>
          </div>
          <div className="profile">
            <b>{session().name.slice(0, 2).toUpperCase()}</b>
            <div>
              {session().name}
              <p>NGO coordinator</p>
            </div>
          </div>
        </div>
      </aside>
      <main>
        <header>
          <button title="Toggle navigation" onClick={() => B(!menu)}>
            <PanelLeft />
          </button>
          <span className="divider" />
          <Locality />
          <div className="grow" />
          <span className="divider" />
          <button className="bell" title="Activity" onClick={() => go(7)}>
            <Bell />
            {page !== 7 && <i />}
          </button>
          <Exit />
        </header>
        <Journey key={page} />
        <article key={page} className={"field page" + page}>
          {pending > 0 && (
            <div className="status orange">
              {pending} handover(s) queued · awaiting reconnection
            </div>
          )}
          {(offline || syncIssue) && (
            <div className="row alertStrip" role="status">
              {offline
                ? "Connection lost. Showing the last saved data."
                : "Handover sync interrupted. Check browser storage."}
              <button className="link" onClick={() => reload((x) => x + 1)}>
                Retry now
              </button>
            </div>
          )}
          <div className={"heading row" + (night ? " dusk" : "")}>
            <Valley page={page} />
            <button
              className="skySwitch"
              aria-pressed={night}
              onClick={() => setNight(!night)}
            >
              {night ? "Sunset" : "Nightfall"}
            </button>
            <div>
              <div className="eyebrow">
                <Snowflake size={14} /> EmberAtlas ·{" "}
                {page === 5 || page === 6 ? "Planning" : "Winter relief"}
              </div>
              <div className="title">
                <h1>{page === 0 ? "Operations overview" : pages[page]}</h1>
                {page === 0 && (
                  <span className={"status " + (offline ? "red" : "green")}>
                    <i />
                    {offline ? "Offline" : "Live"}
                  </span>
                )}
              </div>
              {page === 0 && priority ? (
                <button
                  className="priorityJump"
                  onClick={() => showRequest({ id: priority.id })}
                >
                  <b>Urgent</b>
                  {priority.name} needs {priority.need} blankets{" "}
                  <ArrowRight size={16} />
                </button>
              ) : (
                <p>{summaries[page]}</p>
              )}
            </div>
            <div className="buttons">
              {page === 0 && (
                <button className="btn" onClick={() => go(5)}>
                  <Box />
                  Digital Twin
                </button>
              )}
              {page < 5 && (
                <button className="btn primary" onClick={() => add(page)}>
                  <Plus />
                  {actions[page]}
                </button>
              )}
              {page === 5 && (
                <>
                  <button
                    className="btn"
                    onClick={() => {
                      A(d);
                      U(0);
                      L(0);
                      C(-1);
                      J(0);
                      Y(-1);
                    }}
                  >
                    <RotateCcw />
                    Reset
                  </button>
                  <button className="btn primary" onClick={() => Y(0)}>
                    <Play />
                    Play scenario
                  </button>
                </>
              )}
              {page === 6 && (
                <button className="btn primary" onClick={() => go(5)}>
                  <Box />
                  Digital Twin
                </button>
              )}
            </div>
          </div>
          {page > 0 && page <= 6 && (
            <Tools
              d={page === 5 ? snapshot || d : d}
              page={page}
              pick={pick}
              mode={mode}
              change={H}
              min={minimum}
              filter={(v) => {
                setFilter(v);
                Q("");
              }}
              preset={(a, l, b, h) => {
                Y(-1);
                U(a);
                L(l);
                J(b);
                C(h);
                Prompt("");
                Hint("");
              }}
            />
          )}
          {page === 0 && (
            <>
              <div className="metrics">
                {[Package, ClipboardList, Users, Truck].map((Icon, i) => (
                  <button
                    className={"metric " + colors[i]}
                    key={i}
                    onClick={() => go([2, 1, 3, 4][i])}
                  >
                    <div>
                      <Icon />
                      {
                        [
                          "Available blankets",
                          "Open demand",
                          "Volunteers ready",
                          "Active deliveries",
                        ][i]
                      }
                    </div>
                    <b>
                      {fmt(
                        [supply(d), demand(d), available.length, busy.length][
                          i
                        ],
                      )}
                    </b>
                    <p>
                      {
                        [
                          "Across " + d.hubs.length + " supply hubs",
                          d.sites.filter((s) => s.need).length +
                            " shelters requesting",
                          d.people.length + " registered",
                          fmt(d.delivered) + " blankets delivered",
                        ][i]
                      }
                    </p>
                  </button>
                ))}
              </div>
              <FieldBoard
                spotlight={spotlight}
                d={d}
                live={live}
                pick={pick}
                assign={assign}
              />
              <div className="split" id="field1">
                <section className={"mapcard " + (wide ? "wide" : "")}>
                  <div className="sectionhead">
                    <h2>Relief map</h2>
                    <button
                      className="link neutral"
                      onClick={() => open("Map key")}
                    >
                      <MapIcon />
                      {streets ? "Streets" : "Delhi NCR"} <ChevronDown />
                    </button>
                  </div>
                  {streets ? (
                    <Streets d={d} pick={pick} />
                  ) : (
                    <City
                      d={d}
                      onPick={pick}
                      expanded={wide}
                      setExpanded={() => W(!wide)}
                    />
                  )}
                </section>
                <Mission d={d} go={go} pick={pick} />
              </div>
              <div id="field2">{table(0)}</div>
              <section className="activity" id="field3">
                <div className="sectionhead">
                  <h2>Recent activity</h2>
                  <button className="link" onClick={() => go(7)}>
                    View all <ArrowRight />
                  </button>
                </div>
                {feed()}
              </section>
            </>
          )}
          {page > 0 && page < 5 && (
            <>
              {page === 4 && (
                <section className="pad">
                  <h2>Next recommended pickup</h2>
                  {live.routes[0] ? (
                    <div className="row">
                      <p>
                        {d.people[live.routes[0].p].name} • {live.routes[0].q}{" "}
                        blankets from {d.hubs[live.routes[0].h].name} to{" "}
                        {d.sites[live.routes[0].s].name}
                      </p>
                      <button
                        className="link"
                        onClick={() => assign(live.routes[0])}
                      >
                        Review <ArrowRight />
                      </button>
                    </div>
                  ) : (
                    <p>No available matches.</p>
                  )}
                </section>
              )}
              {table(page)}
            </>
          )}
          {page === 2 && <Pledges d={d} save={save} />}
          {page === 8 && (
            <Directory
              save={async (a) => {
                const res = await api("/api", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ ...a, version: d.version }),
                });
                const v = await res.json();
                if (!res.ok) throw Error(v.error);
                D(v);
              }}
            />
          )}
          {page === 9 && <Access d={d} />}
          {page === 10 && <Tracking d={d} />}
          {page === 7 && <section className="pad">{feed(true)}</section>}
          {(page === 5 || page === 6) && (
            <>
              {page === 5 && (
                <section className="pad">
                  <div className="row">
                    <h2>Scenario inputs</h2>
                    <span className="status orange">
                      {step < 0
                        ? "Simulation only"
                        : [
                            "18:00 • Snapshot",
                            "20:00 • Cold wave arrivals",
                            "21:00 • Drivers leave",
                            "22:00 • Hub disruption",
                            "23:00 • Donation received",
                          ][step]}
                    </span>
                  </div>
                  <form
                    className="scenario"
                    onSubmit={(e) => {
                      e.preventDefault();
                      interpret();
                    }}
                  >
                    <input
                      aria-label="Scenario shortcut"
                      value={prompt}
                      onChange={(e) => Prompt(e.target.value)}
                      placeholder="Try 60 arrivals, 2 volunteers cancel, 50 blankets donated"
                    />
                    <button className="btn">Set inputs</button>
                  </form>
                  <p>
                    {hint ||
                      "Rule-based shortcut · arrivals, unavailable volunteers and donated blankets only."}
                  </p>
                  <div className="grid gap-5 md:grid-cols-4">
                    {[
                      ["Extra arrivals at Kashmere Gate", extra, U, 800],
                      [
                        "Unavailable volunteers",
                        loss,
                        L,
                        free(snapshot || d).length,
                      ],
                      ["Additional blankets", donation, J, 800],
                    ].map(([l, v, set, max]: any) => (
                      <label key={l}>
                        {l} · {v}
                        <input
                          type="range"
                          min="0"
                          max={max}
                          value={v}
                          onChange={(e) => {
                            Y(-1);
                            set(+e.target.value);
                          }}
                        />
                      </label>
                    ))}
                    <label>
                      Closed hub
                      <select
                        value={closed}
                        onChange={(e) => {
                          Y(-1);
                          C(+e.target.value);
                        }}
                      >
                        <option value="-1">None</option>
                        {d.hubs.map((h, i) => (
                          <option key={i} value={i}>
                            {h.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <p>
                    Each extra arrival adds one blanket to projected need. Reset
                    takes a fresh snapshot. No deliveries are changed.
                  </p>
                </section>
              )}
              <div className="metrics">
                {[
                  "Blankets needed",
                  "Stock available",
                  "Trip capacity",
                  "Uncovered need",
                ].map((l, i) => (
                  <section key={i} className="pad">
                    <p>{l}</p>
                    <h1>
                      {fmt(
                        [
                          demand(lab),
                          supply(lab),
                          result.capacity,
                          result.short,
                        ][i],
                      )}
                    </h1>
                  </section>
                ))}
              </div>
              {page === 5 && (
                <section className="pad">
                  <h2>Projected routes · {strategies[mode]}</h2>
                  <p>
                    Dashed lines show suggested supply legs. Projected gap
                    changes from {plan(snapshot || d, mode, minimum).short} to{" "}
                    {result.short} blankets.
                  </p>
                  <div
                    className="flow"
                    style={{
                      height: Math.max(
                        360,
                        lab.sites.length * 50,
                        lab.hubs.length * 68,
                      ),
                    }}
                  >
                    {lab.hubs.map((h, i) => (
                      <span
                        key={i}
                        style={{
                          left: 0,
                          top: ((i + 0.5) / lab.hubs.length) * 100 + "%",
                        }}
                      >
                        {h.name}
                        <p>{h.stock} in stock</p>
                      </span>
                    ))}
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                      {result.routes.map((r, i) => (
                        <path
                          key={i}
                          d={
                            "M0 " +
                            ((r.h + 0.5) / lab.hubs.length) * 100 +
                            " C40 " +
                            ((r.h + 0.5) / lab.hubs.length) * 100 +
                            " 60 " +
                            ((r.s + 0.5) / lab.sites.length) * 100 +
                            " 100 " +
                            ((r.s + 0.5) / lab.sites.length) * 100
                          }
                          stroke={["#24897d", "#dd673d", "#163e3c"][r.h % 3]}
                          strokeDasharray="7 4"
                          fill="none"
                          vectorEffect="non-scaling-stroke"
                          strokeWidth={Math.min(6, 1 + r.q / 18)}
                        />
                      ))}
                    </svg>
                    {lab.sites.map((s, i) => (
                      <span
                        key={i}
                        style={{
                          right: 0,
                          top: ((i + 0.5) / lab.sites.length) * 100 + "%",
                        }}
                      >
                        {s.name}{" "}
                        <b>
                          {result.goal[i]}/{s.need}
                        </b>
                      </span>
                    ))}
                  </div>
                </section>
              )}
              <section className="pad">
                <div className="row">
                  <h2>Strategy comparison</h2>
                  <label>
                    Balanced minimum · {minimum}%
                    <input
                      type="range"
                      value={minimum}
                      onChange={(e) => R(+e.target.value)}
                    />
                  </label>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                  {strategies.map((l, i) => {
                    const r = plan(lab, i, minimum);
                    const urgent = sum(
                      lab.sites.map((s) => (s.urgent ? s.need : 0)),
                    );
                    const filled = sum(
                      r.goal.map((n, j) => (lab.sites[j].urgent ? n : 0)),
                    );
                    return (
                      <button
                        className={"strategy " + (mode === i ? "chosen" : "")}
                        key={i}
                        onClick={() => H(i)}
                      >
                        {l}
                        {i === mode && <Check size={16} />}
                        <p>
                          {r.served} shelters served ·{" "}
                          {Math.round(r.floor * 100)}% minimum coverage
                        </p>
                        <progress value={r.floor} max={1} />
                        <p>
                          Urgent needs met ·{" "}
                          {urgent
                            ? Math.round((100 * filled) / urgent) + "%"
                            : "No requests"}
                        </p>
                        <p>{fmt(Math.round(r.km))} blanket-km</p>
                      </button>
                    );
                  })}
                </div>
                <p>
                  {
                    [
                      "Reserve a minimum share where possible, then split the remainder with double weight for urgent shelters.",
                      "Fill shelters in order of oldest report first.",
                      "Distribute stock in proportion to remaining need.",
                    ][mode]
                  }{" "}
                  Distances are straight-line estimates weighted by quantity.
                  Each available driver contributes one load.
                </p>
              </section>
              <div className="split">
                <section className="pad">
                  <h2>Planned coverage</h2>
                  {lab.sites.map((s, i) => (
                    <div className="coverage" key={i}>
                      <div className="row">
                        {s.name}
                        {s.urgent ? " • urgent" : ""}
                        <span>
                          {result.goal[i]} / {s.need}
                        </span>
                      </div>
                      <progress value={result.goal[i]} max={s.need || 1} />
                    </div>
                  ))}
                </section>
                <section
                  className="pad"
                  style={{ maxHeight: 550, overflowY: "auto" }}
                >
                  <h2>Suggested legs</h2>
                  <p>
                    Nearest hub first, grouped by driver.{" "}
                    {page === 6
                      ? "Assign one leg, then recalculate."
                      : "Preview only."}
                  </p>
                  {result.routes.map((r, i) => (
                    <div key={i} className="leg">
                      <strong>
                        {lab.people[r.p].name} · {r.q} blankets
                      </strong>
                      <p>
                        {lab.hubs[r.h].name} → {lab.sites[r.s].name}
                      </p>
                      {page === 6 && (
                        <button className="link" onClick={() => assign(r)}>
                          Review <ArrowRight />
                        </button>
                      )}
                    </div>
                  ))}
                </section>
              </div>
            </>
          )}
        </article>
      </main>
      {modal && (
        <div
          className="shade"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) M("");
          }}
        >
          <section role="dialog" className="dialog">
            <div className="row">
              <h2>
                {(
                  {
                    entry: "New entry",
                    stock: "Receive blankets",
                    request: "Add shelter request",
                    join: "Add volunteer",
                    assign: "Assign delivery",
                    Shelters: site?.name,
                    Inventory: hub?.name,
                    Volunteers: person?.name,
                    Deliveries: "Delivery EA-" + (101 + id),
                  } as any
                )[modal] || modal}
              </h2>
              <button onClick={() => M("")}>
                <X />
              </button>
            </div>
            {modal === "entry" &&
              [2, 1, 3, 4].map((i) => (
                <button className="option" key={i} onClick={() => add(i)}>
                  {actions[i]}
                  <ChevronRight />
                </button>
              ))}
            {modal === "Map key" && (
              <>
                <button
                  className="btn primary"
                  onClick={() => {
                    street(!streets);
                    M("");
                  }}
                >
                  Switch to {streets ? "schematic" : "OpenStreetMap streets"}
                </button>
                <p>
                  The Delhi schematic uses illustrative streets and approximate
                  locations. Select any hub, shelter or delivery marker to
                  manage it. Dashed lines connect pickups to destinations and
                  are not navigation directions.
                </p>
                <button className="btn" onClick={() => go(1)}>
                  Browse shelters
                </button>
              </>
            )}
            {modal === "Shelters" && (
              <>
                <p>
                  {site.need} blankets needed •{" "}
                  {site.urgent ? "Urgent" : "Standard"} • Updated{" "}
                  {age(site.updated)}
                </p>
                {d.trips.map(
                  (t, i) =>
                    t.s === id &&
                    active(t) && (
                      <p key={i}>
                        EA-{101 + i} · Shelter handover code {t.code}
                      </p>
                    ),
                )}
                <button
                  className="btn"
                  onClick={() => save({ op: "verify", s: id })}
                >
                  Reconfirm need
                </button>
                <button
                  className="btn primary"
                  onClick={() => open("request", 0, { s: id })}
                >
                  Add request
                </button>
              </>
            )}
            {modal === "Inventory" && (
              <>
                <p>{hub.stock} blankets available</p>
                <button
                  className="btn primary"
                  onClick={() => open("stock", 0, { h: id })}
                >
                  Receive stock
                </button>
              </>
            )}
            {modal === "Volunteers" && (
              <>
                <p>Trip capacity · {person.cap} blankets</p>
                <button
                  className="btn primary"
                  onClick={() => save({ op: "toggle", p: id })}
                >
                  {person.active ? "Go offline" : "Go online"}
                </button>
              </>
            )}
            {modal === "Deliveries" && (
              <>
                <p>
                  {d.hubs[trip.h].name} → {d.sites[trip.s].name}
                </p>
                <p>
                  {trip.q} blankets • {d.people[trip.p].name} • {trip.status}
                </p>
                {trip.status === "Assigned" && (
                  <>
                    <button
                      className="btn primary"
                      onClick={() => save({ op: "pickup", id })}
                    >
                      Confirm pickup
                    </button>
                    <button
                      className="btn"
                      onClick={() => save({ op: "cancel", id })}
                    >
                      Cancel & release stock
                    </button>
                  </>
                )}
                {trip.status === "In transit" && (
                  <>
                    <label>
                      Handover code from Shelters → {d.sites[trip.s].name}
                      <input
                        placeholder="4-digit code"
                        onChange={(e) => S({ ...sel, code: e.target.value })}
                      />
                    </label>
                    <button
                      className="btn primary"
                      onClick={() => save({ op: "finish", id, code: sel.code })}
                    >
                      Verify delivery
                    </button>
                  </>
                )}
              </>
            )}
            {["request", "stock", "join", "assign"].includes(modal) && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  save({ op: modal, h: 0, s: 0, ...sel, q: +sel.q });
                }}
              >
                {modal === "request" && (
                  <>
                    <p>
                      Optional voice input · say a quantity like “25 blankets”.
                      Check the number before saving. Your browser may process
                      audio online.
                    </p>
                    <div className="buttons">
                      {["en-IN", "hi-IN"].map((lang) => (
                        <button
                          key={lang}
                          type="button"
                          className="btn"
                          onClick={() => {
                            const Speech =
                              (window as any).SpeechRecognition ||
                              (window as any).webkitSpeechRecognition;
                            if (!Speech) {
                              E("Speech unavailable. Enter a number below.");
                              return;
                            }
                            const speech = new Speech();
                            speech.lang = lang;
                            speech.onerror = () =>
                              E("Speech unavailable. Enter a number below.");
                            speech.onresult = (event: any) => {
                              const text =
                                event.results[0][0].transcript.replace(
                                  /[०-९]/g,
                                  (c: string) => String(c.charCodeAt(0) - 2406),
                                );
                              const matches = text.match(/\d+/g);
                              if (matches?.length === 1) {
                                S((prev: any) => ({ ...prev, q: matches[0] }));
                                E("Heard “" + text + "”. Review quantity.");
                              } else
                                E("Say just one number or enter it below.");
                            };
                            E("Listening…");
                            speech.start();
                          }}
                        >
                          {lang === "en-IN" ? "Speak English" : "हिंदी में बोलें"}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {["stock", "assign"].includes(modal) &&
                  field(
                    "Supply hub",
                    "h",
                    d.hubs.map((h) => ({
                      name: h.name + " · " + h.stock + " available",
                    })),
                  )}
                {["request", "assign"].includes(modal) &&
                  field(
                    "Shelter",
                    "s",
                    d.sites.map((s) => ({
                      name: s.name + " · " + s.need + " needed",
                    })),
                  )}
                {modal === "assign" &&
                  field(
                    "Volunteer",
                    "p",
                    available.map((p) => ({
                      ...p,
                      name: p.name + " · capacity " + p.cap,
                    })),
                  )}
                {modal === "join" && (
                  <label>
                    Full name
                    <input
                      required
                      minLength={2}
                      maxLength={40}
                      onChange={(e) => S({ ...sel, name: e.target.value })}
                    />
                  </label>
                )}
                <label>
                  {modal === "join"
                    ? "Trip capacity"
                    : modal === "request"
                      ? "Additional blankets needed"
                      : "Blankets"}
                  <input
                    type="number"
                    min="1"
                    max={modal === "join" ? 500 : 10000}
                    required
                    value={sel.q ?? ""}
                    onChange={(e) => S({ ...sel, q: e.target.value })}
                  />
                </label>
                {modal === "request" && (
                  <label>
                    <input
                      type="checkbox"
                      onChange={(e) => S({ ...sel, urgent: e.target.checked })}
                    />
                    Urgent request
                  </label>
                )}
                <button className="btn primary">
                  {modal === "assign" ? "Reserve and assign" : "Save entry"}
                </button>
              </form>
            )}
            {error && <p style={{ color: "#ff9484" }}>{error}</p>}
          </section>
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <Gate>
    <App />
  </Gate>,
);
