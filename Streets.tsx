import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Data, active } from "./model";
export default function Streets({
  d,
  pick,
}: {
  d: Data;
  pick: (k: string, i: number) => void;
}) {
  const box = useRef<HTMLDivElement>(null),
    [failed, F] = useState(false);
  useEffect(() => {
    const map = L.map(box.current!).fitBounds(
      d.sites.map((s) => [s.lat, s.lng]),
      { padding: [20, 20] },
    );
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    })
      .on("tileerror", () => F(true))
      .addTo(map);
    function pin(
      lat: number,
      lng: number,
      text: string,
      color: string,
      key: string,
      i: number,
    ) {
      L.circleMarker([lat, lng], {
        radius: 10,
        weight: 2,
        color: "white",
        fillColor: color,
        fillOpacity: 1,
      })
        .bindTooltip(text)
        .on("click", () => pick(key, i))
        .addTo(map);
    }
    d.sites.forEach((s, i) =>
      pin(
        s.lat,
        s.lng,
        s.name,
        s.urgent ? "#ff6262" : "#ff9744",
        "Shelters",
        i,
      ),
    );
    d.hubs.forEach((h, i) =>
      pin(h.lat, h.lng, h.name, "#428cfa", "Inventory", i),
    );
    d.trips.forEach((t, i) => {
      if (active(t)) {
        const a = d.hubs[t.h],
          b = d.sites[t.s];
        L.polyline(
          [
            [a.lat, a.lng],
            [b.lat, b.lng],
          ],
          { dashArray: "5 6", color: "#24775e" },
        ).addTo(map);
        pin(
          (a.lat + b.lat) / 2,
          (a.lng + b.lng) / 2,
          "Delivery " + (i + 101),
          "#21be8d",
          "Deliveries",
          i,
        );
      }
    });
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(box.current!);
    return () => {
      observer.disconnect();
      map.remove();
    };
  }, [d.version]);
  return (
    <div className="relative grow">
      <div ref={box} className="absolute inset-0" />
      {failed && (
        <div className="toast" style={{ position: "absolute", zIndex: 1000 }}>
          Street tiles unavailable. Switch to schematic.
        </div>
      )}
    </div>
  );
}
