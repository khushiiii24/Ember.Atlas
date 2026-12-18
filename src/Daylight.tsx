import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  MapPin,
  Navigation,
  Sunrise,
  Sun,
  Sunset,
  Moon,
  Search,
  X,
  ChevronDown,
} from "lucide-react";
export type Place = { lat: number; lng: number; name: string };
const storage = "ember-atlas-place";
const initial = () =>
  JSON.parse(sessionStorage.getItem(storage) || "null") as Place | null;
export function usePlace() {
  const [place, set] = useState(initial);
  useEffect(() => {
    const update = () => set(initial());
    window.addEventListener("atlas-place", update);
    return () => window.removeEventListener("atlas-place", update);
  }, []);
  return place;
}
function setPlace(place: Place | null) {
  if (place) sessionStorage.setItem(storage, JSON.stringify(place));
  else sessionStorage.removeItem(storage);
  window.dispatchEvent(new Event("atlas-place"));
}
export function Locality() {
  const place = usePlace();
  const [open, O] = useState(false),
    [msg, M] = useState(""),
    [results, R] = useState<Place[]>([]),
    [forecast, F] = useState<any>();
  const dialog = useRef<HTMLDialogElement>(null),
    seq = useRef(0);
  useEffect(() => {
    if (!place) {
      F(null);
      return;
    }
    const stop = new AbortController();
    F(null);
    const load = () =>
      fetch(
        "https://api.open-meteo.com/v1/forecast?latitude=" +
          place.lat +
          "&longitude=" +
          place.lng +
          "&current=temperature_2m&daily=temperature_2m_min&timezone=auto&forecast_days=2",
        { signal: stop.signal },
      )
        .then((r) => r.json())
        .then((v) => {
          if (v.current && v.daily) F(v);
          else F(false);
        })
        .catch(() => {
          if (!stop.signal.aborted) F(false);
        });
    load();
    const interval = setInterval(load, 900000);
    return () => {
      stop.abort();
      clearInterval(interval);
    };
  }, [place]);
  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);
  function close() {
    seq.current++;
    O(false);
    M("");
    R([]);
  }
  function choose(p: Place | null) {
    setPlace(p);
    close();
  }
  function locate() {
    if (!navigator.geolocation) {
      M("Location unavailable. Search by city instead.");
      return;
    }
    const id = ++seq.current;
    M("Waiting for location permission…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (id !== seq.current) return;
        choose({
          lat: +coords.latitude.toFixed(2),
          lng: +coords.longitude.toFixed(2),
          name: "My location",
        });
      },
      () => {
        if (id === seq.current)
          M(
            "Could not access your location. Check permission or search for your city.",
          );
      },
      { timeout: 12000, maximumAge: 60000 },
    );
  }
  return (
    <>
      <button
        type="button"
        className="placeChip"
        onClick={() => O(true)}
        aria-label="Choose location"
      >
        <MapPin size={16} />
        <span>{place?.name || "Set location"}</span>
        {forecast && <b>{Math.round(forecast.current.temperature_2m)}°C</b>}
        <ChevronDown size={13} />
      </button>
      {open &&
        createPortal(
          <dialog
            ref={dialog}
            className="placeBox"
            onCancel={close}
            onClick={(e) => {
              if (e.target === e.currentTarget) close();
            }}
          >
            <div>
              <div className="row">
                <h2>Your location</h2>
                <button onClick={close} aria-label="Close location">
                  <X />
                </button>
              </div>
              {place && (
                <div className="myforecast">
                  <strong>
                    {place.name} · {place.lat}°, {place.lng}°
                  </strong>
                  <p>
                    {forecast
                      ? forecast.current.time.replace("T", " ") +
                        " local · " +
                        forecast.current.temperature_2m +
                        "°C · Tomorrow’s low " +
                        forecast.daily.temperature_2m_min[1] +
                        "°C"
                      : forecast === false
                        ? "Weather unavailable"
                        : "Loading weather…"}
                  </p>
                </div>
              )}
              <p>
                Use your approximate location for weather and the relief map.
                This tab remembers your selection. It doesn't turn on volunteer
                tracking.
              </p>
              <button className="btn primary" onClick={locate}>
                <Navigation size={16} />
                Use current location
              </button>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const id = ++seq.current;
                  const q = String(
                    new FormData(e.currentTarget).get("city"),
                  ).trim();
                  M("Searching…");
                  R([]);
                  try {
                    const res = await fetch(
                      "https://geocoding-api.open-meteo.com/v1/search?count=5&language=en&name=" +
                        encodeURIComponent(q),
                    );
                    if (!res.ok) throw Error();
                    const data = await res.json();
                    if (id !== seq.current) return;
                    R(
                      (data.results || []).map((x: any) => ({
                        lat: +x.latitude.toFixed(2),
                        lng: +x.longitude.toFixed(2),
                        name: [x.name, x.admin1, x.country]
                          .filter(Boolean)
                          .join(", "),
                      })),
                    );
                    M(
                      data.results?.length
                        ? ""
                        : "No matches. Try a nearby town.",
                    );
                  } catch {
                    if (id === seq.current)
                      M("Search unavailable. Try device location instead.");
                  }
                }}
              >
                <input
                  type="search"
                  name="city"
                  placeholder="Search city or town"
                  required
                  minLength={2}
                />
                <button className="btn" aria-label="Search cities">
                  <Search />
                </button>
              </form>
              <p role="status">{msg}</p>
              {results.map((p, i) => (
                <button key={i} className="cityHit" onClick={() => choose(p)}>
                  {p.name}
                </button>
              ))}
              {place && (
                <button className="link" onClick={() => choose(null)}>
                  Clear location
                </button>
              )}
              <p className="credit">
                Rounded coordinates and city searches use{" "}
                <a href="https://open-meteo.com/" target="_blank">
                  Open-Meteo
                </a>
                . Street tiles use OpenStreetMap. Government shelter records
                cover Delhi only.
              </p>
            </div>
          </dialog>,
          document.body,
        )}
    </>
  );
}

export function Daylight({ login = false }: { login?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [value, V] = useState(0);
  const names = ["Morning", "Afternoon", "Sunset", "Night"];
  useEffect(() => {
    const el = root.current!.parentElement!,
      wrap = el.parentElement!;
    let last = -1;
    const update = () => {
      const length = wrap.offsetHeight - Math.min(el.offsetHeight, innerHeight);
      if (length < 2) return;
      const pos = Math.round(
        100 *
          Math.min(
            1,
            Math.max(
              0,
              -wrap.getBoundingClientRect().top / Math.max(length, 1),
            ),
          ),
      );
      if (pos !== last) {
        last = pos;
        V(pos);
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  const stage = Math.round(value * 0.03);
  const night = Math.max(0, Math.min(1, (value - 63) / 33)),
    gold = Math.max(0, 1 - Math.abs(value - 65) / 32);
  useEffect(() => {
    const el = root.current!.parentElement!;
    el.style.setProperty("--night", String(night));
    el.style.setProperty("--gold", String(gold));
    el.style.setProperty("--morning", String(Math.max(0, 1 - value / 35)));
    el.dataset.time = names[stage];
    const home = el.closest<HTMLElement>(".winterHome");
    if (home) {
      home.dataset.time = names[stage];
      home.style.setProperty("--dusk", String(gold));
      home.style.setProperty("--dark", String(night));
    }
  }, [value]);
  function jump(n: number) {
    V(n);
    const el = root.current!.parentElement!,
      wrap = el.parentElement!;
    const range = wrap.offsetHeight - el.offsetHeight;
    if (range > 0 && el.offsetHeight <= innerHeight + 1)
      window.scrollTo({
        top: scrollY + wrap.getBoundingClientRect().top + (range * n) / 100,
        behavior: "instant",
      });
  }
  const minutes = 390 + Math.round(value * 8.7);
  return (
    <div className="daylight" ref={root}>
      <div className="dusk" />
      <div className="stars" />
      <div
        className="orb"
        style={{
          left: (login ? 47 : 53) + value * 0.06 + "%",
          top: 24 - 8 * Math.sin((value / 100) * Math.PI) + "%",
        }}
      />
      <div className="daybar">
        <div className="dayinfo">
          <span>{names[stage]}</span>
          <time>
            {String(Math.floor(minutes / 60)).padStart(2, "0")}:
            {String(minutes % 60).padStart(2, "0")}
          </time>
          <span className="dayhint">Scroll through the day</span>
        </div>
        <div className="dayicons">
          {[Sunrise, Sun, Sunset, Moon].map((I, i) => (
            <button
              key={i}
              title={names[i]}
              aria-label={names[i]}
              aria-pressed={i === stage}
              onClick={() => jump(Math.round((i * 100) / 3))}
            >
              <I size={17} />
            </button>
          ))}
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={value}
          aria-label="Scene time"
          aria-valuetext={names[stage]}
          onChange={(e) => jump(+e.target.value)}
        />
      </div>
    </div>
  );
}
