import { useState, useEffect } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  CalendarDays,
  Sparkles,
  AudioLines,
  Clock3,
} from "lucide-react";
import { type Show, stages, clock, dates } from "./planner";
import live from "./live.jpg";
import "@fontsource/anton/400.css";
type Props = { shows: Show[]; open: (s: Show) => void };
function Timer() {
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const t = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.floor(
    (Date.parse("2027-01-16T16:00:00+07:00") - now) / 1000,
  );
  return (
    <div className="timer">
      {left > 0
        ? [
            Math.floor(left / 86400),
            Math.floor(left / 3600) % 24,
            Math.floor(left / 60) % 60,
            left % 60,
          ].map((n, i) => (
            <div key={i}>
              {String(n).padStart(2, "0")}
              <span>{["Ngày", "Giờ", "Phút", "Giây"][i]}</span>
            </div>
          ))
        : "16 — 17.01.2027"}
    </div>
  );
}
export function Explore({
  shows,
  open,
  go,
  plan,
}: { go: () => void; plan: () => void } & Props) {
  const [index, slide] = useState(0),
    [offset, move] = useState(0);
  const pics = [live, "./art/13.jpg", "./art/15.jpg"];
  const artists = [6, 11, 2, 7, 4, 19, 16, 13, 8, 20]
    .map((i) => shows[i - 1])
    .filter(Boolean);
  return (
    <>
      <header className="hero">
        <img className="scene" key={index} src={pics[index]} alt="" />
        <div className="poster">
          <small>
            <AudioLines /> HO CHI MINH CITY &nbsp; / &nbsp; 2027
          </small>
          <h1>
            SÓNG <em>FESTIVAL</em>
          </h1>
          <div className="location">
            <CalendarDays />
            16 – 17.01.2027 <MapPin />
            TP. Hồ Chí Minh
          </div>
          <div className="ctas">
            <button className="accent" onClick={go}>
              Khám phá lịch diễn
              <ArrowRight />
            </button>
            <button onClick={plan}>
              <Sparkles />
              Gợi ý lịch cho tôi
            </button>
          </div>
        </div>
        <Timer />
        <div className="slides">
          {pics.map((_, i) => (
            <button
              key={i}
              aria-label={"Ảnh " + (i + 1)}
              aria-pressed={i === index}
              onClick={() => slide(i)}
            />
          ))}
        </div>
      </header>
      <div className="section-title">
        <h2>Nghệ sĩ nổi bật</h2>
        <button
          aria-label="Nhóm trước"
          onClick={() => move((offset + artists.length - 1) % artists.length)}
        >
          <ChevronLeft />
        </button>
        <button
          aria-label="Nhóm sau"
          onClick={() => move((offset + 1) % artists.length)}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="stars">
        {[...artists.slice(offset), ...artists.slice(0, offset)]
          .slice(0, 5)
          .map((s) => (
            <button key={s.id} onClick={() => open(s)}>
              <img src={"./art/" + s.art + ".jpg"} alt="" />
              <small>{s.genre}</small>
              <strong>{s.artist}</strong>
              <span>
                {s.stage} · {clock(s.start)} ↗
              </span>
            </button>
          ))}
      </div>
      <div className="section-title">
        <h2>Lịch diễn</h2>
        <button className="all" onClick={go}>
          Xem tất cả <ArrowRight />
        </button>
      </div>
      <div className="lineup">
        {stages.map((stage) => {
          const s = shows.find((x) => x.stage === stage);
          return (
            s && (
              <button key={stage} onClick={() => open(s)}>
                <Clock3 />
                {clock(s.start)} · {stage}
                <strong>{s.artist}</strong>
              </button>
            )
          );
        })}
      </div>
    </>
  );
}
export function MapView({ shows, open }: Props) {
  const [at, choose] = useState("Solar"),
    [day, set] = useState(0);
  return (
    <>
      <h2>Bản đồ lễ hội</h2>
      <div className="mapwrap">
        <div className="map">
          <svg viewBox="0 0 600 440" preserveAspectRatio="none" aria-hidden>
            <path
              d="M-40 90 L155 100 Q175 300 295 330 L300 460 M155 100 L445 136 L295 330 L130 386 M445 136 L640 90 M295 330 L490 350 540 460"
              fill="none"
              stroke="#48415f"
              strokeWidth="32"
            />
            <path
              d="M155 100 L445 136 L295 330 L155 100"
              fill="none"
              stroke="#b5baed"
              strokeDasharray="6 8"
              strokeWidth="2"
            />
          </svg>
          {stages.map((s, i) => (
            <button
              key={s}
              style={{
                left: [25, 74, 49][i] + "%",
                top: [23, 31, 75][i] + "%",
              }}
              aria-pressed={s === at}
              onClick={() => choose(s)}
            >
              <MapPin />
              {s}
            </button>
          ))}
          <span>↑ Cổng vào</span>
          <span>Khu ẩm thực</span>
        </div>
        <div>
          <h3>{at} Stage</h3>
          <div className="days">
            {dates.map((d, i) => (
              <button key={d} onClick={() => set(i)} aria-pressed={i === day}>
                {d.slice(0, 5)}
              </button>
            ))}
          </div>
          {shows
            .filter((s) => s.stage === at && s.day === day)
            .map((s) => (
              <button className="row" key={s.id} onClick={() => open(s)}>
                {clock(s.start)} <strong>{s.artist}</strong>
                <ArrowRight />
              </button>
            ))}
        </div>
      </div>
      <p>Sơ đồ minh họa · Dự kiến 10 phút đi bộ giữa hai sân khấu.</p>
    </>
  );
}
export function Stats({ items }: { items: Show[] }) {
  const genres = [...new Set(items.map((x) => x.genre))]
    .map((name) => ({ name, n: items.filter((x) => x.genre === name).length }))
    .sort((a, b) => b.n - a.n);
  return (
    <div className="stats">
      <div>
        <span>{items.length} suất · Tổng thời lượng</span>
        <h2>{items.reduce((n, x) => n + x.end - x.start, 0)} phút</h2>
      </div>
      <div>
        {genres.map((g) => (
          <div key={g.name}>
            {g.name} <meter value={g.n} max={items.length} />
            {g.n}
          </div>
        ))}
      </div>
    </div>
  );
}
