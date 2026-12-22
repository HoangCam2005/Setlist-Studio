export type Show = {
  art?: number;
  bio?: string;
  songs?: string[];
  id: number;
  artist: string;
  genre: string;
  stage: string;
  day: number;
  start: number;
  end: number;
};
export const stages = ["Solar", "Lunar", "Echo"];
export const dates = ["16/01/2027", "17/01/2027"];
export const clock = (t: number) =>
  String(Math.floor(t / 60)).padStart(2, "0") +
  ":" +
  String(t % 60).padStart(2, "0");
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("đ", "d")
    .trim();
export function clashes(a: Show, b: Show) {
  return a.day === b.day && a.id !== b.id && a.start < b.end && b.start < a.end;
}
export function replaceConflicts(plan: Show[], next: Show) {
  return [
    ...plan.filter((s) => s.id !== next.id && !clashes(s, next)),
    next,
  ].sort((a, b) => a.day - b.day || a.start - b.start);
}
function timestamp(day: number, time: number) {
  return (
    "202701" + (16 + day) + "T" + clock(time - 420).replace(":", "") + "00Z"
  );
}
export function calendar(plan: Show[]) {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Setlist//Song Festival Demo//VI",
    ...plan.flatMap((s) => [
      "BEGIN:VEVENT",
      "UID:song-2027-" + s.id + "@setlist.example",
      "DTSTAMP:" +
        new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, ""),
      "DTSTART:" + timestamp(s.day, s.start),
      "DTEND:" + timestamp(s.day, s.end),
      "SUMMARY:" + s.artist + " - Song Festival (Demo)",
      "LOCATION:" + s.stage,
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

// Each best path ends at a particular show. Walk time depends on both stages.
export function recommend(
  shows: Show[],
  likes: number[],
  fixed: Show[],
  walk = 0,
) {
  function fits(a: Show, b: Show) {
    return (
      a.day !== b.day ||
      Math.min(a.end, b.end) + (a.stage === b.stage ? 0 : walk) <=
        Math.max(a.start, b.start)
    );
  }
  const options = shows
    .filter((x) => fixed.every((y) => x.id !== y.id && fits(x, y)))
    .sort((a, b) => a.day - b.day || a.end - b.end);
  type Path = { score: number; items: Show[] };
  const paths: Path[] = [];
  const empty: Path = { score: 0, items: [] };
  let best = empty;
  options.forEach((s, i) => {
    let prev = empty;
    for (let j = 0; j < i; j++)
      if (fits(options[j], s) && paths[j].score > prev.score) prev = paths[j];
    // Tie breaker rotates the preferred stage by day and time slot.
    const bonus =
      stages[(Math.floor((s.start - 960) / 85) + s.day) % 3] === s.stage
        ? 1
        : 0;
    const n = shows.length + 1;
    const current = {
      score: prev.score + n + (likes.includes(s.id) ? n * n : 0) + bonus,
      items: [...prev.items, s],
    };
    paths.push(current);
    if (current.score > best.score) best = current;
  });
  return [...fixed, ...best.items].sort(
    (a, b) => a.day - b.day || a.start - b.start,
  );
}
export function filterShows(
  rows: Show[],
  day: number,
  genre: string,
  stage: string,
  query: string,
) {
  const text = normalize(query);
  return rows.filter(
    (s) =>
      s.day === day &&
      (!genre || genre === s.genre) &&
      (!stage || stage === s.stage) &&
      normalize(s.artist).includes(text),
  );
}
export function validShows(rows: unknown): rows is Show[] {
  if (!Array.isArray(rows)) return false;
  const ids = new Set<number>();
  return rows.every((s) => {
    if (!s || !Number.isInteger(s.id) || ids.has(s.id)) return false;
    ids.add(s.id);
    return (
      Number.isInteger(s.day) &&
      !!dates[s.day] &&
      stages.includes(s.stage) &&
      typeof s.artist === "string" &&
      typeof s.genre === "string" &&
      Number.isInteger(s.art) &&
      Number.isInteger(s.start) &&
      Number.isInteger(s.end) &&
      s.start >= 960 &&
      s.end <= 1440 &&
      s.end > s.start
    );
  });
}
