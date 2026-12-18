export type Site = {
  name: string;
  lat: number;
  lng: number;
  need: number;
  urgent: boolean;
  updated: number;
};
export type Hub = { name: string; lat: number; lng: number; stock: number };
export type Person = { name: string; cap: number; active: boolean };
export type Trip = {
  h: number;
  s: number;
  p: number;
  q: number;
  status: string;
  code: string;
};
export type Data = {
  version: number;
  sites: Site[];
  hubs: Hub[];
  people: Person[];
  trips: Trip[];
  delivered: number;
  events: { kind: string; title: string; detail: string; time: number }[];
};
export const active = (t: Trip) =>
  ["In transit", "Assigned"].includes(t.status);
export const free = (d: Data) =>
  d.people
    .map((p, i) => ({ ...p, i }))
    .filter((p) => p.active && !d.trips.some((t) => active(t) && t.p === p.i));
export const sum = (x: number[]) => x.reduce((a, b) => a + b, 0);
export const demand = (d: Data) => sum(d.sites.map((s) => s.need));
export const supply = (d: Data) => sum(d.hubs.map((s) => s.stock));
type Point = { lat: number; lng: number };
export function distance(a: Point, b: Point) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((a.lat - b.lat) * rad) / 2) ** 2 +
    Math.cos(a.lat * rad) *
      Math.cos(b.lat * rad) *
      Math.sin(((a.lng - b.lng) * rad) / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
}
export const strategies = ["Balanced", "First come", "Proportional"];
export function plan(d: Data, mode = 0, minimum = 60) {
  const needs = d.sites.map((s) => s.need),
    total = demand(d);
  const people = free(d).sort((a, b) => b.cap - a.cap);
  const capacity = sum(people.map((p) => p.cap));
  const budget = Math.min(total, supply(d), capacity);
  const goal = needs.map(() => 0);
  const order = needs
    .map((_, i) => i)
    .sort((i, j) => d.sites[i].updated - d.sites[j].updated);
  let left = budget;
  if (mode === 1) {
    for (const i of order) {
      goal[i] = Math.min(left, needs[i]);
      left -= goal[i];
    }
  } else if (total) {
    const fraction = Math.min(budget / total, mode === 2 ? 1 : minimum / 100);
    needs.forEach((n, i) => {
      goal[i] = Math.floor(n * fraction);
      left -= goal[i];
    });
    const base = goal.slice();
    while (left > 0) {
      const score = (i: number) =>
        mode === 2 || fraction === budget / total
          ? (needs[i] * budget) / total - goal[i]
          : (d.sites[i].urgent ? 2 : 1) / (1 + goal[i] - base[i]);
      const i = order
        .filter((i) => needs[i] > goal[i])
        .sort((i, j) => score(j) - score(i))[0];
      goal[i]++;
      left--;
    }
  }
  // Split each driver's load by nearest available hub and outstanding target.
  const stock = d.hubs.map((h) => h.stock),
    waiting = goal.slice();
  const routes: { p: number; h: number; s: number; q: number; km: number }[] =
    [];
  for (const p of people) {
    let space = p.cap;
    while (space && sum(waiting)) {
      const options = d.hubs
        .flatMap((h, i) =>
          d.sites.map((s, j) => ({ h: i, s: j, km: distance(h, s) })),
        )
        .filter((x) => stock[x.h] && waiting[x.s]);
      const r = options.sort((a, b) => a.km - b.km)[0];
      const q = Math.min(space, stock[r.h], waiting[r.s]);
      routes.push({ ...r, q, p: p.i });
      space -= q;
      stock[r.h] -= q;
      waiting[r.s] -= q;
    }
  }
  const served = goal.filter(Boolean).length;
  const floor = total
    ? Math.min(...goal.map((q, i) => (needs[i] ? q / needs[i] : 1)))
    : 1;
  return {
    routes,
    goal,
    capacity,
    budget,
    served,
    floor,
    short: total - budget,
    km: sum(routes.map((r) => r.q * r.km)),
  };
}
