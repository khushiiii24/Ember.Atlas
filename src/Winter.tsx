import { SupplyGuide } from "./Relief";
import { Daylight, Locality } from "./Daylight";
import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  HandHelping,
  Snowflake,
  Pause,
  Play,
  ChevronDown,
  MapPin,
  PackageCheck,
  Truck,
  House,
  Users,
  Menu,
  X,
} from "lucide-react";
import "@fontsource-variable/unbounded";
import "@fontsource-variable/geist-mono";
import "./styles/winter.css";
const motion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  localStorage.getItem("ember-atlas-still") === "1";
export function Logo() {
  return (
    <span className="atlasLogo">
      <svg viewBox="0 0 42 42" width="38" height="38" fill="none" aria-hidden>
        <path
          d="M21 1C18 9 4 16 4 26a17 16 0 0 0 34 0c0-6-4-12-8-15 0 3-1 5-3 6C29 11 25 4 21 1Z"
          fill="currentColor"
        />
        <g stroke="white" strokeLinecap="round" strokeWidth="2.3">
          {[0, 60, 120].map((a) => (
            <path
              key={a}
              transform={"rotate(" + a + " 21 26)"}
              d="M21 16v20m-3-18 3 3 3-3m-6 16 3-3 3 3"
            />
          ))}
        </g>
      </svg>
      EmberAtlas
    </span>
  );
}
export function Journey() {
  return (
    <div className="journey" aria-hidden>
      <svg viewBox="0 0 116 64" width="110" height="64">
        <path
          stroke="#bf6f48"
          strokeWidth="3"
          strokeLinecap="round"
          d="M4 28h16M10 36h9M1 43h16"
        />
        <rect x="25" y="7" width="53" height="42" rx="6" fill="#144fc4" />
        <rect x="25" y="6" width="53" height="6" rx="3" fill="white" />
        <path fill="#163a78" d="M79 19h14l14 15v16H79Z" />
        <path fill="#b2e2ff" d="M82 22h10l10 11H82Z" />
        <path fill="white" d="M51 38C28 24 48 18 51 25 57 17 72 25 51 38" />
        {[40, 91].map((x) => (
          <circle
            key={x}
            cx={x}
            cy={50}
            r={7}
            fill="#c6e6ff"
            stroke="#13274f"
            strokeWidth={5}
          />
        ))}
      </svg>
    </div>
  );
}
function Sparkles({ dense }: { dense: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const can = ref.current!,
      ctx = can.getContext("2d")!;
    let w = 0,
      h = 0,
      t = 0,
      id = 0;
    const resize = () => {
      w = innerWidth;
      h = innerHeight;
      can.width = w;
      can.height = h;
    };
    resize();
    const snow = Array.from({ length: dense ? 128 : 30 }, () => ({
      x: Math.random(),
      y: Math.random(),
      s: 0.5 + Math.random() * 2.2,
      v: 0.018 + Math.random() * 0.06,
    }));
    const glitter: { x: number; y: number; life: number; r: number }[] = [];
    let last = 0;
    const pointer = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && performance.now() - last > 22) {
        last = performance.now();
        glitter.push({
          x: e.clientX + (Math.random() - 0.5) * 17,
          y: e.clientY + (Math.random() - 0.5) * 17,
          life: 1,
          r: 3 + Math.random() * 6,
        });
      }
    };
    function frame(now: number) {
      id = requestAnimationFrame(frame);
      if (now - t < 27) return;
      t = now;
      ctx.clearRect(0, 0, w, h);
      for (const f of snow) {
        const x = (f.x * w + Math.sin(now * 0.00055 + f.y * 14) * 32 + w) % w,
          y = (f.y * h + now * f.v) % h;
        ctx.beginPath();
        ctx.fillStyle = "rgba(255,255,255," + (dense ? 0.74 : 0.32) + ")";
        ctx.arc(x, y, f.s, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let j = glitter.length - 1; j >= 0; j--) {
        const g = glitter[j];
        g.life -= 0.052;
        g.y += 0.72;
        if (g.life <= 0) {
          glitter.splice(j, 1);
          continue;
        }
        ctx.save();
        ctx.translate(g.x, g.y);
        ctx.rotate(g.life * 0.75);
        ctx.globalAlpha = g.life;
        ctx.shadowBlur = 6;
        ctx.shadowColor = "#89bfff";
        ctx.fillStyle = j % 3 ? "#ffffff" : "#bedafa";
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4,
            r = g.r * g.life * (k % 2 ? 0.28 : 1);
          ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
    frame(0);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", pointer);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", pointer);
    };
  }, [dense]);
  return <canvas ref={ref} className="snowfall" aria-hidden />;
}
export function WeatherFX({ dense = false }: { dense?: boolean }) {
  const [paused, P] = useState(motion);
  useEffect(() => {
    document.documentElement.classList.toggle("quiet", paused);
    window.dispatchEvent(new Event("atlas-motion"));
  }, [paused]);
  return (
    <>
      {!paused && <Sparkles dense={dense} />}
      <button
        className={"motionToggle " + (dense ? "" : "mini")}
        title={paused ? "Resume winter effects" : "Pause winter effects"}
        aria-label={paused ? "Resume winter effects" : "Pause winter effects"}
        onClick={() => {
          localStorage.setItem("ember-atlas-still", paused ? "0" : "1");
          P(!paused);
        }}
      >
        {paused ? <Play size={15} /> : <Pause size={15} />}
      </button>
    </>
  );
}
function Village({
  focus,
  look,
}: {
  focus: number;
  look: (i: number) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let cleanup: (() => void) | undefined,
      cancelled = false;
    let run = 0;
    const load = async () => {
      const version = ++run;
      const el = ref.current!;
      cleanup?.();
      el.style.opacity = "0";
      if (motion()) return;
      try {
        const { mount } = await import("./village");
        if (cancelled || motion() || version !== run) return;
        cleanup = mount(el, false, look);
        el.style.opacity = "1";
      } catch {
        el.style.opacity = "0";
      }
    };
    load();
    window.addEventListener("atlas-motion", load);
    return () => {
      cancelled = true;
      cleanup?.();
      window.removeEventListener("atlas-motion", load);
    };
  }, []);
  return (
    <div
      className="village"
      role="img"
      aria-label="A smiling snowman in a wool hat and coral scarf beside an ice igloo, pine trees and a blanket delivery truck"
    >
      <canvas ref={ref} data-focus={focus} />
    </div>
  );
}
function Alps() {
  return (
    <svg
      className="alps"
      viewBox="0 0 1600 600"
      preserveAspectRatio="none"
      aria-hidden
    >
      <defs>
        <linearGradient id="mountains" x2="0" y2="1">
          <stop stopColor="#f5faff" />
          <stop offset="1" stopColor="#89bfff" />
        </linearGradient>
        <linearGradient id="hill" x2=".4" y2="1">
          <stop stopColor="#e1f2ff" />
          <stop offset=".65" stopColor="#f5faff" />
          <stop offset="1" stopColor="white" />
        </linearGradient>
        <g id="fir">
          <path
            fill="currentColor"
            d="M0 0L-10 30 -5 28 -17 52 -10 49 -23 74 -13 71 -28 100H28L13 71 23 74 10 49 17 52 5 28 10 30Z"
          />
          <path
            fill="#f5faff"
            d="M0 0L-10 30 -1 24 -17 52 -3 43 -23 74 -3 66 -28 99 4 83 16 87 5 65 14 69 3 42 11 48 2 23 8 26Z"
          />
        </g>
      </defs>
      <path
        fill="#bedafa"
        d="M0 165L81 211 178 152 269 212 375 183 460 238 646 132 730 168 885 79 1034 171 1203 87 1327 115 1497 20 1600 89V600H0Z"
      />
      <path
        fill="url(#mountains)"
        d="M0 125L185 267 285 242 439 313 587 244 705 195 748 211 858 132 955 215 1074 151 1208 180 1270 111 1314 127 1420 38 1519 147 1600 105V590H0Z"
      />
      <path
        fill="#bedafa"
        d="M0 125L185 267 130 251 68 208 40 204ZM858 132L955 215 929 211 888 186 894 215 850 177ZM1420 38L1519 147 1461 125 1447 95 1424 74 1435 118 1395 92Z"
      />
      <path
        fill="#fff"
        d="M1314 127L1420 38 1466 89 1430 70 1431 83 1411 68 1373 105 1384 80ZM759 204L858 132 907 175 855 153 819 193 828 171Z"
      />
      {[0, 1].map((k) => (
        <g key={k} color={k ? "#397bd3" : "#89bfff"}>
          {Array.from({ length: 100 }, (_, i) => {
            const x = i * 17 - 30,
              scale =
                (0.28 + 0.82 * (0.5 + 0.5 * Math.sin(i * 357.3 + 21 * k))) *
                (k ? 1.35 : 0.86);
            return (
              <use
                key={i}
                href="#fir"
                transform={
                  "translate(" +
                  x +
                  " " +
                  (302 + k * 64 + Math.sin(i / 13) * 52 - scale * 97) +
                  ") scale(" +
                  scale +
                  ")"
                }
              />
            );
          })}
          <path
            fill="currentColor"
            d={
              k
                ? "M0 358Q262 460 595 361T1203 360T1600 336V600H0Z"
                : "M0 293Q272 397 595 293T1203 294T1600 282V600H0Z"
            }
          />
        </g>
      ))}
      <path
        fill="#e1f2ff"
        d="M0 334Q272 424 540 364T1112 295Q1412 354 1600 259V600H0Z"
      />
      <path
        fill="url(#hill)"
        d="M0 301Q262 446 568 351T1192 321Q1412 353 1600 296V600H0Z"
      />
      <path
        fill="#fff"
        opacity=".63"
        d="M0 417Q224 360 488 450T1090 524Q1312 517 1600 448V600H0Z"
      />
    </svg>
  );
}
export function Landing({
  enter,
}: {
  enter: (role: string, login?: boolean) => void;
}) {
  const [menu, B] = useState(false);
  const [focus, look] = useState(-1);
  const stops = [
    {
      name: "Snowman",
      role: "Donor",
      action: "Pledge blankets",
      text: "Choose a collection hub and tell the team how many blankets you can bring.",
    },
    {
      name: "Igloo",
      role: "Shelter",
      action: "Join as a shelter",
      text: "Report a shortage, flag urgent needs and confirm a delivery with your handover code.",
    },
    {
      name: "Truck",
      role: "Volunteer",
      action: "Join as a volunteer",
      text: "Pick a delivery that fits your vehicle and share your route while you travel.",
    },
  ];
  const stop = stops[focus];
  return (
    <div className="winterHome" id="home">
      <div className="dayTrack heroTrack">
        <div className="snowHero">
          <Daylight />
          <Alps />
          <Village focus={focus} look={look} />
          <div
            className="villageTour"
            onKeyDown={(e) => {
              if (e.key === "Escape") look(-1);
            }}
          >
            <div
              className="tourControls"
              role="group"
              aria-label="Explore the village"
            >
              <span>Explore</span>
              {stops.map((s, i) => (
                <button
                  key={s.name}
                  aria-pressed={i === focus}
                  onClick={() => look(i === focus ? -1 : i)}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
          <nav className="mast">
            <Logo />
            <div className={"anchors " + (menu ? "opened" : "")}>
              {["Home", "How it works", "Get involved"].map((name, i) => (
                <a
                  key={name}
                  href={["#home", "#how", "#join"][i]}
                  onClick={() => {
                    B(false);
                    look(-1);
                  }}
                >
                  {name}
                </a>
              ))}
            </div>
            <button className="navlogin" onClick={() => enter("NGO", true)}>
              Sign in <ArrowUpRight size={17} />
            </button>
            <button
              className="menubtn"
              aria-label="Menu"
              onClick={() => B(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </nav>
          <div className="heroText">
            <div className="location">
              <Snowflake size={17} /> Winter relief <i /> <Locality />
            </div>
            {stop ? (
              <div key={stop.name} className="tourStory" aria-live="polite">
                <h1>
                  {["Give a", "Open the", "Drive the"][focus]}
                  <br />
                  <span>{["blanket.", "doors.", "route."][focus]}</span>
                </h1>
                <p>{stop.text}</p>
                <div className="heroBtns">
                  <button className="donate" onClick={() => enter(stop.role)}>
                    {stop.action}
                    <ArrowRight size={16} />
                  </button>
                  <button
                    aria-label="Close village guide"
                    onClick={() => look(-1)}
                  >
                    Back <X size={15} />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h1>
                  Delivering
                  <br />
                  <span>warmth.</span>
                </h1>
                <p>
                  Give a blanket, drive a delivery, or connect your shelter with
                  people ready to help.
                </p>
                <div className="heroBtns">
                  <button className="donate" onClick={() => enter("Donor")}>
                    <Heart size={19} fill="currentColor" /> Donate blankets
                  </button>
                  <button onClick={() => enter("Volunteer")}>
                    Volunteer <ArrowRight size={19} />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="snowValley">
        <div className="how" id="how">
          <div className="location">
            <Snowflake size={17} /> How it works
          </div>
          <h2>From a pledge to a doorstep.</h2>
          <div className="steps">
            {[House, PackageCheck, Truck].map((I, i) => (
              <div key={i}>
                <span className="stepNo">0{i + 1}</span>
                <I size={30} />
                <h3>
                  {
                    [
                      "Shelters report a need",
                      "Donations reach a hub",
                      "Volunteers deliver",
                    ][i]
                  }
                </h3>
                <p>
                  {
                    [
                      "Shelter teams share their blanket shortage and flag urgent requests.",
                      "Donors choose a collection hub. Coordinators count each drop-off before adding it to stock.",
                      "A volunteer claims a pickup and verifies delivery with a code from the shelter.",
                    ][i]
                  }
                </p>
              </div>
            ))}
          </div>
        </div>
        <SupplyGuide enter={enter} />
        <div id="join" className="how">
          <h2>Choose your role</h2>
          <div className="rolegrid">
            {["Donor", "Volunteer", "Shelter", "NGO"].map((r, i) => {
              const I = [Heart, HandHelping, House, Users][i];
              return (
                <button key={r} onClick={() => enter(r)}>
                  <I />
                  <span>
                    {r}
                    <small>
                      {
                        [
                          "Pledge blankets",
                          "Claim a pickup",
                          "Report a shortage",
                          "Coordinate relief",
                        ][i]
                      }
                    </small>
                  </span>
                  <ArrowUpRight />
                </button>
              );
            })}
          </div>
        </div>
        <footer>
          <Logo />
          <a href="#home">Back to top ↑</a>
        </footer>
      </div>
    </div>
  );
}
