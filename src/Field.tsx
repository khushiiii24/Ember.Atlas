import React, { useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Truck,
  MapPin,
  Warehouse,
} from "lucide-react";
import { Data, plan, sum } from "./model";
import "./styles/field.css";

export function Valley({ page = 0 }: { page?: number }) {
  return (
    <svg className="valleyArt" viewBox="0 0 800 340" aria-hidden="true">
      <defs>
        <linearGradient id="fog">
          <stop stopColor="var(--mist,#fff4df)" />
          <stop offset=".42" stopColor="var(--mist,#fff4df)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="var(--dawn,#ffc997)" />
          <stop offset="1" stopColor="var(--mist,#fff4df)" />
        </linearGradient>
        <g id="pine">
          <path
            fill="currentColor"
            d="M0 0l-12 33 6-2-12 26 9-3-15 30h48L9 54l9 3L6 31l6 2Z"
          />
          <path
            fill="#ffffff"
            d="M0 0l-10 29 9-7 10 6ZM-6 32l-10 22L0 43l14 9L6 32 0 36Z"
          />
        </g>
      </defs>
      <path fill="url(#sky)" d="M0 0h800v340H0z" />
      <g className="stars">
        {Array.from({ length: 44 }, (_, i) => (
          <circle
            key={i}
            fill="white"
            r={i % 3 === 0 ? 2 : 1}
            cx={210 + ((i * 137) % 590)}
            cy={8 + ((i * 47) % 122)}
          />
        ))}
      </g>
      <circle cx="490" cy="95" r="72" fill="#fff4ca" />
      <path
        fill="var(--peak,#f7a479)"
        d="M0 220 248 76l95 55 55-44 103 67 157-132 142 94v150H0"
      />
      <path
        fill="#ffffff"
        d="M563 102l95-80 84 56-58-20 6 25-37-30-34 37 6-18Z"
      />
      <path fill="#619b96" d="M0 260 311 48l149 128 74-47 58 24L800 38v270H0" />
      <path
        fill="#ffffff"
        d="M200 124 311 48l100 86-67-36 7 23-45-46-18 39 2-25Z"
      />
      <path fill="#387575" d="M0 245Q276 108 477 197T800 128v180H0" />
      {Array.from({ length: 40 }, (_, i) => (
        <use
          key={i}
          href="#pine"
          color="#23534f"
          transform={
            "translate(" +
            i * 21 +
            " " +
            (158 + 42 * Math.sin(i * 0.31) - i * 0.6) +
            ") scale(" +
            (0.55 + (i % 5) * 0.13) +
            ")"
          }
        />
      ))}
      <path fill="#e7efea" d="M0 249Q210 175 455 224T800 161v179H0" />
      <g transform="translate(566 124)">
        <path fill="#ae4026" d="M0 56 47 7l51 49v47H0z" />
        <path fill="#762c24" d="M98 56h82v47H98z" />
        <path fill="#103c39" d="M47 6h85l60 58H98Z" />
        <path
          fill="none"
          stroke="#ffffff"
          strokeWidth="13"
          strokeLinejoin="round"
          d="M-9 61 47 6h86l59 55M47 6l53 55h92"
        />
        <path
          stroke="#ffcb67"
          className="litWindows"
          strokeWidth="19"
          d="M20 63v21m55-21v21m45-16v17m36-17v17"
        />
        <path fill="#103c39" d="M36 62h23v41H36z" />
      </g>
      <path fill="#fcfaf0" d="M0 300Q444 235 800 214v126H0" />
      <path
        fill="none"
        stroke="#94bfbd"
        strokeWidth="28"
        d="M160 360Q272 265 517 274T627 224"
      />
      <path
        fill="none"
        stroke="white"
        strokeWidth="3"
        strokeDasharray="12 10"
        d="M160 360Q272 265 517 274T627 224"
      />
      {page === 1 ? (
        <g className="sceneObject">
          <ellipse cx="464" cy="286" rx="108" ry="14" fill="#a8dbd4" />
          <path
            d="M370 282a93 93 0 0 1 186 0Z"
            fill="#e7efea"
            stroke="#a8dbd4"
            strokeWidth="4"
          />
          <path
            d="M380 243h166m-136-38h106m-89 0-10 38m56-38v38m42-38 11 38m-128 0v38m116-38v38"
            stroke="#a8dbd4"
            strokeWidth="4"
          />
          <path
            d="M429 284v-17a32 32 0 0 1 64 0v17"
            fill="#163b7c"
            stroke="white"
            strokeWidth="12"
          />
          <path
            d="M462 190v-70h63l-14 19 14 19h-63"
            stroke="#a8dbd4"
            strokeWidth="4"
            fill="#12665b"
          />
          <path d="M486 128v22m-11-11h22" stroke="white" strokeWidth="6" />
        </g>
      ) : page === 2 ? (
        <g className="sceneObject">
          {[
            [370, 217],
            [462, 217],
            [416, 149],
          ].map(([x, y], i) => (
            <g key={i} transform={"translate(" + x + " " + y + ")"}>
              <rect
                width="88"
                height="64"
                rx="6"
                fill={i === 1 ? "#103c39" : "#12665b"}
              />
              <path d="M0 11h88M44 0v64" stroke="#a8dbd4" strokeWidth="10" />
              <rect x="8" y="34" width="22" height="14" rx="2" fill="white" />
            </g>
          ))}
        </g>
      ) : page === 3 ? (
        <g className="sceneObject">
          {[392, 529, 460].map((x, i) => (
            <g
              key={x}
              transform={"translate(" + x + " " + (i === 2 ? 174 : 196) + ")"}
            >
              <rect
                x="-37"
                y="28"
                width="74"
                height={i === 2 ? 86 : 66}
                rx="28"
                fill={["#103c39", "#12665b", "#12665b"][i]}
              />
              <circle r="29" fill="#e7efea" stroke="#103c39" strokeWidth="3" />
              <path d="M-30 0a30 30 0 0 1 60 0Z" fill="#103c39" />
              <circle cy="-32" r="8" fill="white" />
              <path
                d="M-11 6v6m22-6v6"
                stroke="#103c39"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M-29 30h58"
                stroke="#a8dbd4"
                strokeWidth="13"
                strokeLinecap="round"
              />
              <path d="M0 50v26m-13-13h26" stroke="white" strokeWidth="7" />
            </g>
          ))}
        </g>
      ) : page === 5 ? (
        <g
          className="sceneObject"
          stroke="#103c39"
          strokeWidth="4"
          strokeLinejoin="round"
        >
          <path fill="#12665b" d="M390 168l75 39v86l-75-42Z" />
          <path fill="#103c39" d="M540 168l-75 39v86l75-42Z" />
          <path fill="#e7efea" d="M390 168l75-40 75 40-75 39Z" />
          <path
            fill="none"
            stroke="#e7efea"
            strokeDasharray="6 5"
            d="M390 208l75 41 75-41m-112-19v82m74-82v82"
          />
        </g>
      ) : page === 6 ? (
        <g className="sceneObject">
          {[52, 86, 122, 156].map((h, i) => (
            <rect
              key={h}
              x={365 + i * 46}
              y={282 - h}
              width="36"
              height={h}
              rx="5"
              fill={["#a8dbd4", "#12665b", "#12665b", "#103c39"][i]}
            />
          ))}
          <path
            d="M365 210l64-61 35 9 64-68m-32 1 32-1-2 31"
            fill="none"
            stroke="#103c39"
            strokeWidth="9"
            strokeLinejoin="round"
          />
        </g>
      ) : (
        <g className="fieldTruck">
          <path fill="#eb542c" d="M379 199h98v29h37l22 27v20H379z" />
          <path fill="#103c39" d="M486 234h23l14 18h-37z" />
          <path
            fill="#e7efea"
            d="M418 216h14v11h11v14h-11v11h-14v-11h-11v-14h11z"
          />
          {[407, 505].map((x) => (
            <circle
              key={x}
              cx={x}
              cy="274"
              r="10"
              fill="#d7e3dc"
              stroke="#103c39"
              strokeWidth="8"
            />
          ))}
        </g>
      )}
      {page === 4 && (
        <g fill="#103c39" stroke="#fff" strokeWidth="4">
          <path
            className="routeDash"
            d="M425 185Q486 26 646 115"
            stroke="#103c39"
            fill="none"
            strokeWidth="6"
            strokeDasharray="11 8"
          />
          <circle cx="425" cy="185" r="10" />
          <circle cx="646" cy="115" r="10" />
        </g>
      )}
      <use
        href="#pine"
        transform="translate(306 174) scale(1.5)"
        color="#23534f"
      />
      <use
        href="#pine"
        transform="translate(771 112) scale(2.6)"
        color="#103c39"
      />
      <path fill="url(#fog)" d="M0 0h800v340H0z" />
    </svg>
  );
}

export function FieldBoard({
  spotlight,
  d,
  live,
  assign,
  pick,
}: {
  d: Data;
  live: ReturnType<typeof plan>;
  spotlight: { id: number } | null;
  assign: (r: ReturnType<typeof plan>["routes"][number]) => void;
  pick: (kind: string, i: number) => void;
}) {
  const [urgent, set] = useState(false),
    [index, move] = useState(0),
    [target, focusSite] = useState(-1),
    [expanded, expand] = useState(false),
    [load, adjust] = useState<number | null>(null);
  function selectSite(id: number) {
    focusSite(id);
    move(0);
    adjust(null);
  }
  React.useEffect(() => {
    if (!spotlight) return;
    set(true);
    selectSite(spotlight.id);
    document.querySelector(".runSheet")?.scrollIntoView({ block: "center" });
  }, [spotlight]);
  const sites = d.sites
    .map((s, i) => ({ ...s, i }))
    .filter((s) => s.need > 0 && (!urgent || s.urgent))
    .sort((a, b) => b.need - a.need);
  const routes = live.routes.filter(
      (x) => (target < 0 || x.s === target) && (!urgent || d.sites[x.s].urgent),
    ),
    pos = index % Math.max(routes.length, 1),
    r = routes[pos],
    qty = r ? Math.min(load ?? r.q, r.q) : 0;
  return (
    <>
      <nav className="waypoints">
        {["Needs", "Dispatch map", "Deliveries", "Activity"].map((s, i) => (
          <a key={s} href={"#field" + i}>
            {s}
          </a>
        ))}
      </nav>
      <div className="fieldPair" id="field0">
        <section className="demandPlot">
          <div className="row">
            <h2>Shelter needs</h2>
            <button
              aria-pressed={urgent}
              onClick={() => {
                set(!urgent);
                selectSite(-1);
              }}
            >
              Urgent only
            </button>
          </div>
          <p>
            {sum(sites.map((s) => s.need)).toLocaleString()} blankets requested
            · {sites.length} shelters
          </p>
          {sites.slice(0, expanded ? sites.length : 5).map((s) => (
            <button
              className="needLine"
              key={s.i}
              aria-pressed={target === s.i}
              onClick={() => {
                selectSite(target === s.i ? -1 : s.i);
                if (
                  target !== s.i &&
                  window.matchMedia("(max-width:1080px)").matches
                )
                  document
                    .querySelector(".runSheet")
                    ?.scrollIntoView({ block: "center" });
              }}
            >
              <span>{s.name}</span>
              <i>
                <b
                  style={{
                    width: (s.need / sites[0].need) * 100 + "%",
                    background: s.urgent ? "#eb542c" : "#12665b",
                  }}
                />
              </i>
              <strong>{s.need}</strong>
            </button>
          ))}
          {!sites.length && <p>No open requests in this view.</p>}
          <div className="plotFooter">
            {sites.length > 5 && (
              <button onClick={() => expand(!expanded)}>
                {expanded ? "Show top five" : "Show all " + sites.length}
              </button>
            )}
            {target >= 0 ? (
              <button onClick={() => pick("Shelters", target)}>
                Open {d.sites[target].name} →
              </button>
            ) : (
              <small>Choose a shelter to plan a run</small>
            )}
          </div>
        </section>
        <section className="runSheet">
          <div className="row">
            <span>
              <Truck size={19} />{" "}
              {target < 0 ? "Suggested pickup" : d.sites[target].name}
              {target >= 0 && (
                <button onClick={() => selectSite(-1)}>Clear ×</button>
              )}
            </span>
            {routes.length > 1 && (
              <div>
                <button
                  aria-label="Previous pickup"
                  onClick={() => {
                    adjust(null);
                    move((pos + routes.length - 1) % routes.length);
                  }}
                >
                  <ChevronLeft />
                </button>
                {pos + 1} / {routes.length}
                <button
                  aria-label="Next pickup"
                  onClick={() => {
                    adjust(null);
                    move((pos + 1) % routes.length);
                  }}
                >
                  <ChevronRight />
                </button>
              </div>
            )}
          </div>
          {r ? (
            <>
              <h2>
                {qty} {qty === 1 ? "blanket" : "blankets"}
              </h2>
              <p>
                {d.people[r.p].name} · {r.km.toFixed(1)} km straight line
              </p>
              <div className="tripPath" key={r.h + "-" + r.s}>
                <span>
                  <Warehouse />
                  {d.hubs[r.h].name}
                </span>
                <i>
                  <Truck />
                </i>
                <span>
                  <MapPin />
                  {d.sites[r.s].name}
                </span>
              </div>
              <label className="loadSlider">
                Preview load · {qty} of {r.q} suggested
                <input
                  type="range"
                  min={1}
                  max={r.q}
                  value={qty}
                  onChange={(e) => adjust(+e.target.value)}
                />
              </label>
              <div className="afterRun" aria-live="polite">
                <strong>{d.sites[r.s].need - qty}</strong> still needed after
                delivery{" "}
                <b>{Math.round((100 * qty) / d.sites[r.s].need)}% covered</b>
              </div>
              <button
                className="reviewRun"
                onClick={() => assign({ ...r, q: qty })}
              >
                Review assignment <ArrowRight size={17} />
              </button>
            </>
          ) : (
            <p>
              No pickups to suggest. Check open needs, available stock and
              volunteer capacity.
            </p>
          )}
        </section>
      </div>
    </>
  );
}
