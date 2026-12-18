import { MyImpact } from "./Relief";
import { Valley } from "./Field";
import { Daylight, Locality, usePlace } from "./Daylight";
import { distance } from "./model";
import {
  Eye,
  EyeOff,
  Snowflake,
  ArrowLeft,
  ShieldCheck,
  UserRound,
  KeyRound,
} from "lucide-react";
import { Landing, Logo, Journey, WeatherFX } from "./Winter";
import React, { useEffect, useState, useRef } from "react";
import {
  Flame,
  HeartHandshake,
  Warehouse,
  House,
  Truck,
  LogOut,
  LocateFixed,
  ArrowRight,
  MapPin,
} from "lucide-react";
import L from "leaflet";
import "./styles/portal.css";
const roles = ["NGO", "Donor", "Shelter", "Volunteer"];
const roleStories = [
  [
    "Bring the team",
    "together.",
    "Review shortages",
    "Plan pickups",
    "Track handovers",
  ],
  [
    "Give a little",
    "warmth.",
    "Choose a hub",
    "Pledge supplies",
    "Track your gift",
  ],
  [
    "A warm place",
    "to stay.",
    "Report needs",
    "Flag urgency",
    "Confirm receipt",
  ],
  [
    "Take warmth",
    "on the road.",
    "Choose a pickup",
    "Share your route",
    "Verify delivery",
  ],
];
const icons = [Warehouse, HeartHandshake, House, Truck];
const roleTips = [
  [
    "See which shelters need blankets most urgently.",
    "Match a driver and a supply hub to each request.",
    "Check which deliveries are awaiting confirmation.",
  ],
  [
    "Pick a collection point for your drop-off.",
    "Tell the hub how many blankets you can bring.",
    "Follow your blankets from allocation to delivery.",
  ],
  [
    "Tell coordinators how many more blankets you need.",
    "Mark time-sensitive requests as urgent.",
    "Give your handover code to the arriving volunteer.",
  ],
  [
    "Choose a pickup that fits your carrying capacity.",
    "Share your location during a run and stop at any time.",
    "Use the shelter’s code to confirm the handover.",
  ],
];
const desc = [
  "Coordinate supplies, people and deliveries.",
  "Pledge blankets and track drop-offs.",
  "Request supplies and confirm handovers.",
  "Claim a route and share your progress.",
];
// Preserve existing sign-ins and queued handovers across the rename.
function migrateKey(storage: Storage, from: string, to: string) {
  const value = storage.getItem(from);
  if (value !== null && storage.getItem(to) === null) {
    storage.setItem(to, value);
    storage.removeItem(from);
  }
}
migrateKey(sessionStorage, "warmth-session", "ember-atlas-session");
for (const key of Object.keys(localStorage)) {
  if (key.startsWith("warmth:handover:"))
    migrateKey(localStorage, key, key.replace("warmth:", "ember-atlas:"));
}
export const session = () =>
  JSON.parse(sessionStorage.getItem("ember-atlas-session") || "null");
export async function api(path = "/api", opts: RequestInit = {}) {
  const response = await fetch(path, {
    ...opts,
    headers: { ...opts.headers, Authorization: session()?.token || "" },
  });
  if (response.status === 401) {
    sessionStorage.removeItem("ember-atlas-session");
    location.reload();
    throw Error("Session expired");
  }
  return response;
}
async function request(a?: any, path = "/api") {
  const r = await api(
    path,
    a
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(a),
        }
      : {},
  );
  const v = await r.json();
  if (!r.ok) throw Error(v.error);
  return v;
}
export function Exit() {
  return (
    <button
      className="link"
      title="Sign out"
      onClick={async () => {
        try {
          await request({ op: "logout" });
        } finally {
          sessionStorage.removeItem("ember-atlas-session");
          history.replaceState(null, "", location.pathname);
          location.reload();
        }
      }}
    >
      <LogOut />
      Sign out
    </button>
  );
}
export function Gate({ children }: { children: React.ReactNode }) {
  const [role, R] = useState("NGO"),
    [signup, A] = useState(false),
    [setup, S] = useState(false),
    [error, E] = useState("");
  const [showPassword, show] = useState(false);
  const story = roleStories[roles.indexOf(role)];
  const [tip, setTip] = useState(-1);
  const [length, measure] = useState(0);
  const [entering, enter] = useState(location.hash === "#account");
  const [signingIn, login] = useState(false);
  useEffect(() => {
    const sync = () => enter(location.hash === "#account");
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  useEffect(() => {
    if (role === "NGO") A(setup);
  }, [role, setup]);
  const me = session();
  useEffect(() => {
    if (!me)
      request(null, "/api/setup")
        .then((v) => {
          S(v.setup);
        })
        .catch(() => E("Local server unavailable."));
  }, []);
  if (me)
    return (
      <>
        <WeatherFX />
        {me.role === "NGO" ? (
          children
        ) : (
          <>
            <Journey />
            <Personal me={me} />
          </>
        )}
      </>
    );
  if (!entering)
    return (
      <>
        <WeatherFX dense />
        <Journey />
        <Landing
          enter={(r, sign = false) => {
            login(sign);
            R(r);
            A(r === "NGO" ? setup : !sign);
            E("");
            location.hash = "account";
            enter(true);
            window.scrollTo({ top: 0, behavior: "instant" });
          }}
        />
      </>
    );
  return (
    <div className="dayTrack loginTrack" id="account">
      <div className="entrance alpine">
        <WeatherFX dense />
        <Journey key={role} />
        <div className="alpineView" />
        <Daylight login />
        <nav className="snowNav">
          <a href="#home" aria-label="EmberAtlas home">
            <Logo />
          </a>
          <Locality />
          <a className="homeLink" href="#home">
            <ArrowLeft size={16} /> <span>Back to home</span>
          </a>
        </nav>
        <div className="storyCopy">
          <div>
            <Snowflake size={15} /> Winter relief network
          </div>
          <h1 key={role}>
            {story[0]}
            <br />
            <em>{story[1]}</em>
          </h1>
          <ol key={role + "-path"} className="rolePath" aria-live="polite">
            {story.slice(2).map((task, i) => (
              <li key={task}>
                <button
                  type="button"
                  aria-pressed={tip === i}
                  aria-controls="roleHelp"
                  onClick={() => setTip(tip === i ? -1 : i)}
                >
                  <b>{i + 1}</b>
                  {task}
                </button>
              </li>
            ))}
          </ol>
        </div>
        <section className="auth">
          <div className="snowLabel">
            <Snowflake size={17} /> {role} workspace
          </div>
          <h2>
            {signup
              ? role === "NGO"
                ? "Set up your NGO"
                : "Create account"
              : "Welcome back"}
          </h2>
          <p id="roleHelp" aria-live="polite">
            {tip >= 0
              ? roleTips[roles.indexOf(role)][tip]
              : signup && role === "NGO"
                ? "Create your coordinator account to manage relief."
                : desc[roles.indexOf(role)]}
          </p>
          <div className="choices">
            {roles.map((r, i) => {
              const Icon = icons[i];
              return (
                <button
                  key={r}
                  aria-pressed={r === role}
                  className={r === role ? "chosen" : ""}
                  onClick={() => {
                    show(false);
                    setTip(-1);
                    R(r);
                    A(r === "NGO" ? setup : !signingIn);
                    E("");
                  }}
                >
                  <Icon />
                  <strong>{r}</strong>
                </button>
              );
            })}
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const fields = Object.fromEntries(new FormData(e.currentTarget));
              try {
                const user = await request({
                  ...fields,
                  op: signup ? "register" : "login",
                  role,
                });
                sessionStorage.setItem(
                  "ember-atlas-session",
                  JSON.stringify(user),
                );
                history.replaceState(null, "", location.pathname);
                location.reload();
              } catch (err: any) {
                E(err.message);
              }
            }}
          >
            <label>
              Username
              <span className="inputWrap">
                <UserRound size={17} />
                <input
                  placeholder="Your username"
                  name="name"
                  required
                  minLength={2}
                  maxLength={45}
                  autoComplete="username"
                />
              </span>
            </label>
            <label>
              Password
              <span className="inputWrap">
                <KeyRound size={17} />
                <input
                  name="password"
                  onChange={(e) => measure(e.currentTarget.value.length)}
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 10 characters"
                  minLength={10}
                  required
                  autoComplete={signup ? "new-password" : "current-password"}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => show(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>
            {signup && length > 0 && (
              <div className="passCount" aria-live="polite">
                <progress value={Math.min(length, 10)} max={10} />
                {length >= 10
                  ? "Minimum length met"
                  : 10 - length + " more characters needed"}
              </div>
            )}
            {signup && ["Volunteer", "Shelter"].includes(role) && (
              <label>
                One-time invitation from NGO
                <input name="invite" required />
              </label>
            )}
            {error && <p className="warn">{error}</p>}
            <button className="btn primary">
              {signup ? "Create account" : "Sign in"}
              <ArrowRight />
            </button>
          </form>
          {role !== "NGO" && (
            <button
              className="link"
              onClick={() => {
                login(signup);
                A(!signup);
                E("");
              }}
            >
              {signup ? "Already registered? Sign in" : "Create a new account"}
            </button>
          )}
          <p className="fine">
            <ShieldCheck size={15} /> Local workspace · Sign-in stays in this
            tab
          </p>
        </section>
      </div>
    </div>
  );
}

export function Access({ d }: { d: any }) {
  const [key, K] = useState(""),
    [role, R] = useState("Volunteer"),
    [idx, I] = useState(0);
  return (
    <section className="pad">
      <h2>Invite a teammate</h2>
      <p>
        Link one account to a volunteer or shelter. Each invite works once for
        24 hours. A new one replaces the previous link.
      </p>
      <div className="portalrow">
        <select
          aria-label="Invite role"
          value={role}
          onChange={(e) => {
            R(e.target.value);
            I(0);
            K("");
          }}
        >
          <option>Volunteer</option>
          <option>Shelter</option>
        </select>
        <select
          aria-label="Linked profile"
          value={idx}
          onChange={(e) => {
            I(+e.target.value);
            K("");
          }}
        >
          {(role === "Volunteer" ? d.people : d.sites).map(
            (v: any, i: number) => (
              <option key={i} value={i}>
                {v.name}
              </option>
            ),
          )}
        </select>
        <button
          className="btn primary"
          onClick={async () => {
            try {
              K((await request({ op: "invite", role, ref: idx })).key);
            } catch (e: any) {
              K(e.message);
            }
          }}
        >
          Generate invite
        </button>
      </div>
      {key && <output>{key}</output>}
    </section>
  );
}
export function Directory({ save }: { save: (a: any) => Promise<void> }) {
  const place = usePlace();
  const [list, D] = useState<any>(),
    [search, Q] = useState(""),
    [record, R] = useState<any>(),
    [msg, M] = useState("");
  useEffect(() => {
    request(null, "/api/directory")
      .then(D)
      .catch(() => M("Snapshot unavailable."));
  }, []);
  if (!list) return <p>{msg || "Loading directory…"}</p>;
  const matches = list.records.filter((s: any) =>
    [s.name, s.code, s.district]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  return (
    <section className="pad">
      <h2>Network locations</h2>
      <p>
        Add a shelter or collection hub in any city. Use verified public
        coordinates, not a personal address. New sites start with zero stock or
        requests.
      </p>
      <details className="enroll">
        <summary>Add a network location</summary>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget,
              f = new FormData(form);
            try {
              await save({
                op: "add_location",
                kind: f.get("kind"),
                name: f.get("name"),
                lat: Number(f.get("lat")),
                lng: Number(f.get("lng")),
              });
              M("Location added. Open Streets on the overview map to see it.");
              form.reset();
            } catch (err: any) {
              M(err.message);
            }
          }}
        >
          {place && (
            <p>
              Selected area · {place.lat}, {place.lng} (approximate)
            </p>
          )}
          <label>
            Type
            <select name="kind">
              <option>Shelter</option>
              <option>Hub</option>
            </select>
          </label>
          <label>
            Public name and city
            <input required minLength={2} maxLength={70} name="name" />
          </label>
          <div className="portalrow">
            <input
              name="lat"
              required
              type="number"
              min="-90"
              max="90"
              step="any"
              placeholder="Latitude"
              aria-label="Site latitude"
            />
            <input
              name="lng"
              required
              type="number"
              min="-180"
              max="180"
              step="any"
              placeholder="Longitude"
              aria-label="Site longitude"
            />
            <button className="btn primary">Add location</button>
          </div>
        </form>
      </details>
      <p role="status">{msg}</p>
      <h2>Delhi shelter directory · {matches.length}</h2>
      <p>
        <a
          href="https://delhishelterboard.in/occupancy-report/index-ag2.php"
          target="_blank"
        >
          DUSIB snapshot
        </a>{" "}
        · {list.date} ·{" "}
        <a
          href="https://delhishelterboard.in/occupancy-report/"
          target="_blank"
        >
          Night occupancy
        </a>{" "}
        for {list.nightDate}. Capacity is not current availability. A dash means
        unreported.
      </p>
      <input
        placeholder="Search shelter, district or NS code"
        value={search}
        onChange={(e) => Q(e.target.value)}
      />
      {record && (
        <form
          className="enroll"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            try {
              await save({
                op: "enroll",
                code: record.code,
                lat: Number(f.get("lat")),
                lng: Number(f.get("lng")),
              });
              M(
                "Enrolled with zero open requests. Send an invitation from Team access.",
              );
              R(null);
            } catch (err: any) {
              M(err.message);
            }
          }}
        >
          <p>
            {record.name} · Enter verified site coordinates before enrolling.
            Occupancy never creates a blanket request.
          </p>
          <div className="portalrow">
            <input
              required
              name="lat"
              type="number"
              step="any"
              placeholder="Latitude"
            />
            <input
              required
              name="lng"
              type="number"
              step="any"
              placeholder="Longitude"
            />
            <button className="btn primary">Confirm enrollment</button>
          </div>
        </form>
      )}

      <div className="scroll directory">
        <table>
          <thead>
            <tr>
              {[
                "NS",
                "Location",
                "District",
                "Capacity",
                "Revised",
                "Night",
                "",
              ].map((t) => (
                <th key={t}>{t}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matches.map((s: any) => (
              <tr key={s.code}>
                <td>{s.code}</td>
                <td>{s.name}</td>
                <td>{s.district}</td>
                <td>{s.capacity}</td>
                <td>{s.revised ?? "—"}</td>
                <td>{s.night ?? "—"}</td>
                <td>
                  <button
                    className="link"
                    onClick={() => {
                      R(s);
                      M("");
                    }}
                  >
                    Enroll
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
export function Pledges({ d, save }: { d: any; save: any }) {
  return (
    <section className="pad">
      <h2>Donor drop-offs</h2>
      <p>
        Confirm only after counting the blankets. Pledges stay out of available
        stock until receipt.
      </p>
      {d.donations.length === 0 && <p>No pledges yet.</p>}
      {d.donations
        .map((x: any, i: number) => (
          <div className="leg row" key={i}>
            <span>
              #{i + 1} · {x.name} · {x.q} blankets<p>{d.hubs[x.h].name}</p>
            </span>
            {x.status === "Pledged" ? (
              <button
                className="btn"
                onClick={() => save({ op: "receive", id: i })}
              >
                Confirm receipt
              </button>
            ) : (
              x.status
            )}
          </div>
        ))
        .reverse()}
    </section>
  );
}
export function Tracking({ d }: { d: any }) {
  const [tracks, T] = useState<any[]>([]),
    box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const load = () =>
      request(null, "/api/tracks")
        .then(T)
        .catch(() => T([]));
    load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, []);
  const hash = JSON.stringify(tracks);
  useEffect(() => {
    if (!tracks.length) return;
    const map = L.map(box.current!).fitBounds(
      tracks.map((t) => [t.lat, t.lng]),
      { maxZoom: 15, padding: [35, 35] },
    );
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(map);
    tracks.forEach((t) => {
      const txt = document.createElement("span");
      txt.textContent = d.people[t.p].name;
      L.circleMarker([t.lat, t.lng], {
        radius: 9,
        fillOpacity: 1,
        color: "#ff8844",
      })
        .bindTooltip(txt, { permanent: true })
        .addTo(map);
    });
    return () => {
      map.remove();
    };
  }, [hash]);
  return (
    <section className="pad">
      <h2>Live GPS · {tracks.length} sharing</h2>
      <p>
        Only volunteers sharing on active deliveries appear here. Positions
        expire after 90 seconds. Overview trucks illustrate routes.
      </p>
      {tracks.length > 0 && <div className="gpsmap" ref={box} />}
      {tracks.map((t) => (
        <div key={t.p} className="leg">
          {d.people[t.p].name} · EA-{101 + t.trip}
          <p>
            {t.lat.toFixed(5)}, {t.lng.toFixed(5)} · accuracy ±
            {Math.round(t.accuracy)} m ·{" "}
            {new Date(t.time * 1000).toLocaleTimeString()}
          </p>
        </div>
      ))}
    </section>
  );
}
function Share({ trip }: { trip: number }) {
  const [on, O] = useState(false),
    [msg, M] = useState("");
  useEffect(() => {
    if (!on) return;
    let alive = true;
    const stop = () => {
      alive = false;
      navigator.geolocation.clearWatch(watch);
      clearInterval(timer);
      api("/api", {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ op: "gps", stop: true }),
      }).catch(() => {});
    };
    const send = async (pos: GeolocationPosition) => {
      if (!alive) return;
      const { latitude: lat, longitude: lng, accuracy } = pos.coords;
      try {
        await request({ op: "gps", trip, lat, lng, accuracy });
        if (alive)
          M(
            "Shared at " +
              new Date().toLocaleTimeString() +
              " · ±" +
              Math.round(accuracy) +
              " m",
          );
      } catch {
        M("Update failed. Check your connection.");
      }
    };
    const fail = (err: GeolocationPositionError) => {
      M(err.message);
      O(false);
    };
    const options = {
      enableHighAccuracy: true,
      timeout: 30000,
      maximumAge: 10000,
    };
    const watch = navigator.geolocation.watchPosition(send, fail, options);
    const timer = setInterval(
      () => navigator.geolocation.getCurrentPosition(send, fail, options),
      45000,
    );
    window.addEventListener("pagehide", stop);
    return () => {
      window.removeEventListener("pagehide", stop);
      stop();
    };
  }, [on, trip]);
  return (
    <div className="share">
      <p>
        Optional device location sharing with the NGO while this tab is open.
        Last fix expires after 90 seconds. Map tiles use OpenStreetMap.
      </p>
      <button
        className="btn"
        disabled={!navigator.geolocation}
        onClick={() => {
          M(on ? "Sharing stopped" : "Waiting for location…");
          O(!on);
        }}
      >
        <LocateFixed />
        {on ? "Stop sharing" : "Share GPS"}
      </button>
      <p>{msg}</p>
    </div>
  );
}
function Personal({ me }: { me: any }) {
  const place = usePlace();
  const [d, D] = useState<any>(),
    [msg, M] = useState(""),
    [h, H] = useState(0);
  const donor = me.role === "Donor",
    shelter = me.role === "Shelter";
  const queueKey = "pending-finish-" + me.name;
  useEffect(() => {
    let syncing = false;
    const poll = () =>
      request()
        .then(async (x) => {
          D((prev: any) => (prev?.version >= x.version ? prev : x));
          const saved = sessionStorage.getItem(queueKey);
          if (!saved || syncing || me.role !== "Volunteer") return;
          const action = JSON.parse(saved);
          syncing = true;
          try {
            if (
              x.trips.some(
                (t: any) => t.id === action.id && t.status === "In transit",
              )
            ) {
              D(await request({ ...action, version: x.version }));
              M("Handover synced.");
            } else M("Delivery already closed.");
            sessionStorage.removeItem(queueKey);
          } catch (e: any) {
            if (e.message === "Check the shelter code.") {
              sessionStorage.removeItem(queueKey);
              M(e.message);
            }
          } finally {
            syncing = false;
          }
        })
        .catch(() => M("Offline. Reconnect to refresh."));
    poll();
    const t = setInterval(poll, 3000);
    return () => clearInterval(t);
  }, []);
  if (!d) return <center>{msg || "Loading workspace…"}</center>;
  const active = d.trips?.find((t: any) =>
    ["Assigned", "In transit"].includes(t.status),
  );
  async function save(a: any) {
    try {
      D(await request({ ...a, version: d.version }));
      M("Changes saved.");
    } catch (e: any) {
      if (a.op === "finish" && e instanceof TypeError) {
        sessionStorage.setItem(queueKey, JSON.stringify(a));
        M("Offline. Handover queued in this tab until reconnection.");
      } else M(e.message);
    }
  }
  const current = donor
    ? d.donations
        .filter((v: any) => v.status === "Received")
        .reduce((a: number, v: any) => a + v.q, 0)
    : shelter
      ? d.site.need
      : d.person.cap;
  const recent = donor ? d.donations : d.trips;
  const hubs = d.hubs
    .map((name: string, i: number) => ({
      name,
      i,
      km: place && d.hubLocations ? distance(place, d.hubLocations[i]) : null,
    }))
    .sort((a: any, b: any) => (a.km ?? 0) - (b.km ?? 0));
  return (
    <div className="personal">
      <header>
        <Logo />
        <span className="divider" />
        {me.role}
        <div className="grow" />
        <Locality />
        <Exit />
      </header>
      <article>
        <div className="welcomeStrip">
          <Valley />
          <div>
            <div className="eyebrow">{me.role.toUpperCase()} DASHBOARD</div>
            <h1>{shelter ? d.site.name : "Welcome, " + me.name}</h1>
            <p>
              {shelter
                ? d.site.ns
                  ? "DUSIB shelter #" + d.site.ns
                  : d.site.custom
                    ? "Network shelter"
                    : "Sample shelter"
                : desc[roles.indexOf(me.role)]}
            </p>
          </div>
          <div>
            <h1>{current}</h1>
            <p>
              {donor
                ? "Blankets received"
                : shelter
                  ? "Blankets needed"
                  : "Blankets per trip"}
            </p>
          </div>
        </div>
        <MyImpact d={d} role={me.role} />
        {msg && <output>{msg}</output>}
        <div className="portalsplit">
          <section className="pad">
            <h2>
              {donor
                ? "Pledge a drop-off"
                : shelter
                  ? "Update your needs"
                  : active
                    ? "Current delivery"
                    : "Find a pickup"}
            </h2>
            {donor || shelter ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  save({
                    op: donor ? "pledge" : "request",
                    q: Number(f.get("q")),
                    h,
                    urgent: f.has("urgent"),
                  });
                }}
              >
                {donor ? (
                  <label>
                    Collection hub
                    <select value={h} onChange={(e) => H(+e.target.value)}>
                      {hubs.map(({ name: n, i, km }: any) => (
                        <option key={i} value={i}>
                          {n}
                          {km !== null ? " · ~" + km.toFixed(1) + " km" : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <p>
                    Incoming blankets ·{" "}
                    {d.trips
                      .filter((t: any) =>
                        ["Assigned", "In transit"].includes(t.status),
                      )
                      .reduce((n: number, t: any) => n + t.q, 0)}
                  </p>
                )}
                <label>
                  {donor ? "Blankets to donate" : "Additional blankets needed"}
                  <input required type="number" min="1" max="10000" name="q" />
                </label>
                {shelter && (
                  <label>
                    <input name="urgent" type="checkbox" />
                    Urgent
                  </label>
                )}
                <button className="btn primary">
                  {donor ? "Pledge blankets" : "Submit request"}
                </button>
                {shelter && (
                  <button
                    type="button"
                    className="link"
                    onClick={() => save({ op: "verify" })}
                  >
                    Reconfirm current need
                  </button>
                )}
              </form>
            ) : active ? (
              <>
                <p>
                  EA-{101 + active.id} · {active.q} blankets
                </p>
                <h2>
                  {active.hub} → {active.site}
                </h2>
                {active.status === "Assigned" ? (
                  <>
                    <button
                      className="btn primary"
                      onClick={() => save({ op: "pickup", id: active.id })}
                    >
                      Confirm pickup
                    </button>
                    <button
                      className="link"
                      onClick={() => save({ op: "cancel", id: active.id })}
                    >
                      Release assignment
                    </button>
                  </>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      save({
                        op: "finish",
                        id: active.id,
                        code: new FormData(e.currentTarget).get("code"),
                      });
                    }}
                  >
                    <label>
                      Code from shelter
                      <input
                        required
                        name="code"
                        pattern="[0-9]{4}"
                        inputMode="numeric"
                      />
                    </label>
                    <button className="btn primary">Verify handover</button>
                  </form>
                )}
                <Share trip={active.id} />
              </>
            ) : (
              <>
                <button className="btn" onClick={() => save({ op: "toggle" })}>
                  {d.person.active ? "Go offline" : "Go online"}
                </button>
                {d.person.active && (
                  <>
                    <label>
                      Pick up from
                      <select value={h} onChange={(e) => H(+e.target.value)}>
                        {hubs.map(({ name: n, i, km }: any) => (
                          <option key={i} value={i}>
                            {n}
                            {km !== null
                              ? " · ~" + km.toFixed(1) + " km"
                              : ""}{" "}
                            · {d.stocks[i]} available
                          </option>
                        ))}
                      </select>
                    </label>
                    {d.sites.map((s: any) => {
                      const q = Math.min(d.stocks[h], s.need, d.person.cap);
                      return (
                        <div key={s.id} className="leg row">
                          <span>
                            {s.name}
                            <p>
                              {s.need} needed {s.urgent ? "· Urgent" : ""}
                            </p>
                          </span>
                          <button
                            disabled={!q}
                            className="btn"
                            onClick={() =>
                              save({ op: "assign", h, s: s.id, q })
                            }
                          >
                            Claim {q}
                          </button>
                        </div>
                      );
                    })}
                  </>
                )}
              </>
            )}
          </section>
          <section className="pad">
            <h2>
              {donor
                ? "My donations"
                : shelter
                  ? "Incoming supplies & history"
                  : "My deliveries"}
            </h2>
            {!recent.length && <p>Your history will appear here.</p>}
            {[...recent].reverse().map((t: any) => (
              <div key={t.id} className="leg">
                <div className="row">
                  <strong>
                    {donor ? "#" + (t.id + 1) : "EA-" + (101 + t.id)} · {t.q}{" "}
                    blankets
                  </strong>
                  <span className="status green">{t.status}</span>
                </div>
                <p>{donor ? d.hubs[t.h] : t.hub + " → " + t.site}</p>
                {t.code && <output>Handover code · {t.code}</output>}
                {donor && t.status === "Pledged" && (
                  <button
                    className="link"
                    onClick={() => save({ op: "withdraw", id: t.id })}
                  >
                    Withdraw pledge
                  </button>
                )}
                {donor && t.received && (
                  <>
                    <p>
                      Receipt confirmed ·{" "}
                      {new Date(t.received).toLocaleString()}
                    </p>
                    <p>
                      Pool allocation ·{" "}
                      {t.q - (t.reserved || 0) - (t.delivered || 0)} at hub ·{" "}
                      {t.reserved || 0} assigned · {t.delivered || 0} delivered
                    </p>
                    <progress max={t.q} value={t.delivered || 0} />
                  </>
                )}
              </div>
            ))}
          </section>
        </div>
      </article>
    </div>
  );
}
