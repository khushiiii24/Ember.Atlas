import React, { useRef, useState, useEffect } from "react";
import {
  Warehouse,
  House,
  Truck,
  Plus,
  Minus,
  Maximize,
  Minimize,
  Layers,
  LocateFixed,
} from "lucide-react";
import { Data, active } from "./model";
const x = (lng: number) => (lng - 77.015) * 2320;
const y = (lat: number) => (28.75 - lat) * 1850;
function roads(canvas: HTMLCanvasElement) {
  const c = canvas.getContext("2d")!;
  canvas.width = 2400;
  canvas.height = 1350;
  c.scale(3, 3);
  let seed = 55;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  c.fillStyle = "#171f2e";
  c.fillRect(0, 0, 800, 450);
  function line(path: string, color: string, width: number) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke(new Path2D(path));
  }
  for (let i = 0; i < 145; i++) {
    c.save();
    c.translate(rand() * 800, rand() * 450);
    c.rotate(rand() * 3);
    const w = 25 + rand() * 75,
      h = 20 + rand() * 60;
    c.fillStyle = rand() < 0.12 ? "#173239" : "#1b2535";
    c.fillRect(-w, -h, 2 * w, 2 * h);
    c.strokeStyle = "#293548";
    c.lineWidth = 0.65;
    for (let u = -w; u < w; u += 4 + rand() * 7)
      c.strokeRect(u, -h, 1.2, 2 * h);
    for (let v = -h; v < h; v += 7 + rand() * 9) c.strokeRect(-w, v, 2 * w, 1);
    c.restore();
  }
  for (let i = 0; i < 48; i++) {
    const a = rand() * 800,
      b = rand() * 450;
    line(
      "M" +
        a +
        " " +
        b +
        "l" +
        (rand() * 240 - 120) +
        " " +
        (rand() * 130 - 65) +
        " l" +
        (rand() * 230 - 115) +
        " " +
        (rand() * 175 - 85),
      "#354258",
      1.1,
    );
  }
  const river =
    "M535 -20 Q475 58 528 111 T545 214 C510 270 635 302 610 347 S699 430 690 470";
  line(river, "#193c50", 29);
  line(river, "#245176", 16);
  line(river, "#285b86", 9);
  for (const path of [
    "M-20 75L202 33 319 108 398 124 489 143 651 191 830 163",
    "M245 -20L250 41 307 95 343 162 421 232 471 344 491 465",
    "M-10 231L114 209 181 224 286 208 421 232 509 235 582 220 665 173 820 84",
    "M318 470L340 337 421 232 480 170 448 80 412 -20",
    "M-30 400L102 302 183 276 298 261 421 232 566 296 626 389 725 480",
    "M54 -20L139 68 211 113 193 210 235 283 215 382 230 460",
    "M420 87C299 71 228 164 282 260S431 389 525 300Q561 267 518 195L480 136Z",
    "M353 140C431 104 501 153 493 218S449 324 370 285 280 170 353 140Z",
    "M110 480L112 307 89 165 148 67 257 35 435 51 608 117 632 235 749 282 814 266",
    "M625 -30L609 112 666 177 717 358 790 432",
    "M-30 335L187 330 260 372 426 373 536 314 730 306 810 280",
    "M-10 110L164 174 288 174 421 232 360 406 366 450",
  ]) {
    line(path, "#101b2a", 4);
    line(path, "#465367", 2.1);
  }
}
export function City({
  d,
  onPick,
  expanded,
  setExpanded,
}: {
  d: Data;
  onPick: (kind: string, i: number) => void;
  expanded: boolean;
  setExpanded: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [zoom, Z] = useState(1),
    [pan, P] = useState([0, 0]),
    [layer, L] = useState(false),
    [visible, V] = useState([true, true, true]);
  const drag = useRef<number[]>([]);
  useEffect(() => {
    roads(canvas.current!);
  }, []);
  const labels: [string, number, number][] = [
    ["ROHINI", 162, 41],
    ["PITAMPURA", 280, 97],
    ["CIVIL LINES", 498, 79],
    ["SHAHDARA", 641, 99],
    ["PASCHIM VIHAR", 146, 166],
    ["KAROL BAGH", 359, 158],
    ["OLD DELHI", 504, 183],
    ["NEW DELHI", 410, 256],
    ["DWARKA", 93, 325],
    ["JANAKPURI", 150, 252],
    ["NOIDA", 698, 347],
    ["SAKET", 408, 408],
    ["GURUGRAM", 159, 412],
    ["OKHLA", 666, 406],
    ["EAST DELHI", 660, 249],
  ];
  return (
    <div
      className="map"
      onPointerMove={(e) => {
        if (drag.current.length && e.buttons) {
          P([
            drag.current[2] + e.clientX - drag.current[0],
            drag.current[3] + e.clientY - drag.current[1],
          ]);
        }
      }}
      onPointerDown={(e) => {
        if (!(e.target as Element).closest("button")) {
          drag.current = [e.clientX, e.clientY, ...pan];
          e.currentTarget.setPointerCapture(e.pointerId);
        }
      }}
      onPointerUp={() => (drag.current = [])}
    >
      <div
        className="terrain"
        style={{
          transform:
            "translate(" + pan[0] + "px," + pan[1] + "px) scale(" + zoom + ")",
        }}
      >
        <canvas ref={canvas} />
        <svg viewBox="0 0 800 450" preserveAspectRatio="none">
          {labels.map(([l, a, b]) => (
            <text
              key={l}
              x={a}
              y={b}
              textAnchor="middle"
              fill={l === "NEW DELHI" ? "#d5deec" : "#96a5bb"}
              fontSize={l === "NEW DELHI" ? 18 : 11}
              fontWeight="600"
              letterSpacing="1.6"
            >
              {l}
            </text>
          ))}
          <text
            transform="translate(573,299) rotate(44)"
            fill="#71afd6"
            fontSize="10"
            fontStyle="italic"
          >
            Yamuna
          </text>
          {visible[2] &&
            d.trips.map((t, i) => {
              const a = d.hubs[t.h],
                b = d.sites[t.s];
              return (
                active(t) && (
                  <path
                    key={i}
                    d={
                      "M" +
                      x(a.lng) +
                      " " +
                      y(a.lat) +
                      " L" +
                      (x(a.lng) + x(b.lng)) / 2 +
                      " " +
                      (y(a.lat) + y(b.lat)) / 2 +
                      " L" +
                      x(b.lng) +
                      " " +
                      y(b.lat)
                    }
                    stroke="#ffc27a"
                    strokeWidth="2.5"
                    strokeDasharray="6 4"
                    fill="none"
                  />
                )
              );
            })}
        </svg>
        {[...d.sites, ...d.hubs].map((s, i) => {
          const h = "stock" in s,
            Icon = h ? Warehouse : House;
          return (
            visible[+h] && (
              <button
                key={i}
                title={s.name}
                className={"pin " + (h ? "blue" : s.urgent ? "red" : "orange")}
                style={{ left: x(s.lng) / 8 + "%", top: y(s.lat) / 4.5 + "%" }}
                onClick={() =>
                  onPick(
                    h ? "Inventory" : "Shelters",
                    h ? i - d.sites.length : i,
                  )
                }
              >
                <Icon size={15} />
              </button>
            )
          );
        })}
        {visible[2] &&
          d.trips.map((t, i) => {
            const a = d.hubs[t.h],
              b = d.sites[t.s];
            return (
              active(t) && (
                <button
                  title={"Delivery " + (101 + i)}
                  key={i}
                  className="pin green vehicle"
                  style={{
                    left: x((a.lng + b.lng) / 2) / 8 + "%",
                    top: y((a.lat + b.lat) / 2) / 4.5 + "%",
                  }}
                  onClick={() => onPick("Deliveries", i)}
                >
                  <Truck size={14} />
                </button>
              )
            );
          })}
      </div>
      <div className="maptools">
        {[Plus, Minus, LocateFixed, expanded ? Minimize : Maximize].map(
          (I, i) => (
            <button
              key={i}
              title={
                ["Zoom in", "Zoom out", "Recenter", "Toggle fullscreen"][i]
              }
              onClick={() =>
                i === 3
                  ? setExpanded()
                  : i === 2
                    ? (Z(1), P([0, 0]))
                    : Z(Math.min(2.5, Math.max(1, zoom + (i ? -0.25 : 0.25))))
              }
            >
              <I size={16} />
            </button>
          ),
        )}
      </div>
      <div className="legend">
        {["Shelter", "Hub", "Delivery", "Urgent"].map((l, i) => (
          <span key={l}>
            <i className={["orange", "blue", "green", "red"][i]} />
            {l}
          </span>
        ))}
      </div>
      <button title="Map layers" className="layers" onClick={() => L(!layer)}>
        <Layers size={17} />
      </button>
      {layer && (
        <div className="layerlist">
          {["Shelters", "Supply hubs", "Deliveries"].map((l, i) => (
            <label key={i}>
              <input
                type="checkbox"
                checked={visible[i]}
                onChange={() => V(visible.map((v, j) => (i === j ? !v : v)))}
              />
              {l}
            </label>
          ))}
        </div>
      )}
      <small className="scheme">Schematic map</small>
    </div>
  );
}
