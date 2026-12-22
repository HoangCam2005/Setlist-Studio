import { useState, useEffect } from "react";
import { Timeline } from "./Timeline";
import { Modal, Conflict } from "./Dialogs";
import { filterShows, validShows } from "./planner";
import {
  AudioLines,
  Plus,
  Check,
  Search,
  Download,
  X,
  Sun,
  Moon,
  Orbit,
} from "lucide-react";
import {
  type Show,
  clock,
  dates,
  stages,
  calendar,
  clashes,
  replaceConflicts,
} from "./planner.ts";
import "./style.css";

import {
  Heart,
  Sparkles,
  ListMusic,
  ChartGantt,
  ArrowRight,
  CalendarPlus,
} from "lucide-react";
import { recommend } from "./planner.ts";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/800.css";
import "@fontsource-variable/space-grotesk";
import "./festival.css";

import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setPlan, setHearts, type Schedule } from "./store";
import { Account } from "./Account";
import { Explore, MapView, Stats } from "./Explore";
import "./studio.css";
const pages = ["Khám phá", "Lịch diễn", "Bản đồ", "Yêu thích", "Lịch của tôi"];
const routes = ["/", "/shows", "/map", "/favorites", "/plan"];
const pic = (s: Show) => "./art/" + s.art + ".jpg";
export function App() {
  const [loading, setLoading] = useState(true);
  const [shows, load] = useState<Show[]>([]);
  const [error, fail] = useState(false);
  const [warn, setWarn] = useState(false);
  const [day, setDay] = useState(0);
  const [query, search] = useState("");
  const [stage, setStage] = useState("");
  const [genre, filter] = useState("");
  const { pathname, state } = useLocation();
  const navigate = useNavigate();
  const page = pages[routes.indexOf(pathname)] || pages[0];
  function view(name: string) {
    navigate(routes[pages.indexOf(name)]);
  }
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  const [walk, walking] = useState(10);
  const [allDays, both] = useState(true);
  const [mode, setMode] = useState(false);
  const { ids, likes } = useSelector((s: Schedule) => s);
  const dispatch = useDispatch();
  const setIds = (a: number[]) => dispatch(setPlan(a));
  const setLikes = (a: number[]) => dispatch(setHearts(a));
  const [candidate, ask] = useState<Show | null>(null);
  const detail = shows.find((s) => pathname === "/artist/" + s.id);
  function open(s: Show | null) {
    if (s) navigate("/artist/" + s.id, { state: { inside: true } });
    else if (detail) {
      if (state?.inside) navigate(-1);
      else view("Lịch diễn");
    }
  }
  const [preview, suggest] = useState(false);
  const [before, undo] = useState<number[] | null>(null);
  useEffect(() => {
    if (before) {
      const timer = setTimeout(() => undo(null), 5500);
      return () => clearTimeout(timer);
    }
  }, [before]);
  useEffect(() => {
    fetch("./shows.json")
      .then((res) => {
        if (!res.ok) throw Error();
        return res.json();
      })
      .then((data) => {
        if (!validShows(data)) throw Error("Lịch không hợp lệ");
        load(data);
      })
      .catch(() => fail(true))
      .finally(() => setLoading(false));
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("setlist-v1", JSON.stringify(ids));
      localStorage.setItem("likes-v1", JSON.stringify(likes));
    } catch {
      setWarn(true);
    }
  }, [ids, likes]);
  const plan = shows
    .filter((s) => ids.includes(s.id))
    .sort((a, b) => a.day - b.day || a.start - b.start);
  function commit(newIds: number[]) {
    undo(ids);
    setIds(newIds);
  }
  function add(s: Show) {
    commit(replaceConflicts(plan, s).map((x) => x.id));
    ask(null);
  }
  function toggle(s: Show) {
    if (ids.includes(s.id)) commit(ids.filter((id) => id !== s.id));
    else if (plan.some((x) => clashes(s, x))) ask(s);
    else add(s);
  }
  function exportPlan() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([calendar(plan)], { type: "text/calendar;charset=utf-8" }),
    );
    a.download = "Setlist.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function like(s: Show) {
    const on = likes.includes(s.id);
    return (
      <button
        className={"like " + (on ? "on" : "")}
        aria-label={"Yêu thích " + s.artist}
        aria-pressed={on}
        onClick={() =>
          setLikes(on ? likes.filter((i) => i !== s.id) : [...likes, s.id])
        }
      >
        <Heart fill={on ? "currentColor" : "none"} />
      </button>
    );
  }
  function plus(s: Show, full = false) {
    const on = ids.includes(s.id);
    return (
      <button
        className={"plus " + (on ? "chosen" : "")}
        aria-label={(on ? "Bỏ " : "Thêm ") + s.artist}
        title={on ? "Bỏ khỏi lịch" : "Thêm vào lịch"}
        onClick={() => toggle(s)}
      >
        {on ? <Check /> : <Plus />}
        {full && (on ? "Bỏ khỏi lịch" : "Thêm vào lịch")}
      </button>
    );
  }
  function card(s: Show) {
    return (
      <article className={ids.includes(s.id) ? "saved" : ""} key={s.id}>
        <button className="show" onClick={() => open(s)}>
          <img src={pic(s)} alt="" />
          <div>
            <small>
              {clock(s.start)} – {clock(s.end)}
            </small>
            <h4>{s.artist}</h4>
            <span>{s.genre}</span>
          </div>
        </button>
        <div className="actions">
          {like(s)}
          {plus(s)}
        </div>
      </article>
    );
  }
  const visible = filterShows(shows, day, genre, stage, query);
  const other = filterShows(shows, 1 - day, genre, stage, query);
  const filtered = page === "Lịch diễn";
  const pool = filtered ? (allDays ? [...visible, ...other] : visible) : shows;
  const proposed = preview ? recommend(pool, likes, plan, walk) : [];
  function startPreview() {
    both(!filtered);
    suggest(true);
  }

  const mine = page === "Lịch của tôi";
  const favourites = page === "Yêu thích";
  const items = mine ? plan : shows.filter((s) => likes.includes(s.id));
  return (
    <main>
      <nav>
        <button className="brand" onClick={() => view(pages[0])}>
          <AudioLines />
          setlist
        </button>
        <div className="links">
          {pages.map((p) => (
            <button
              key={p}
              className={page === p && !detail ? "active" : ""}
              aria-current={page === p && !detail ? "page" : undefined}
              onClick={() => view(p)}
            >
              {p}
              {p === "Lịch của tôi" && <b>{plan.length}</b>}
            </button>
          ))}
        </div>
        <Account
          plan={plan.map((s) => s.id)}
          likes={likes}
          restore={(p, l) => {
            undo(null);
            setIds(p);
            setLikes(l);
            view("Lịch của tôi");
          }}
        />
      </nav>
      {warn && (
        <p>Trình duyệt không cho phép lưu lịch. Hãy tải lịch trước khi đóng.</p>
      )}
      {error ? (
        <p>
          Không tải được lịch.{" "}
          <button onClick={() => location.reload()}>Thử lại</button>
        </p>
      ) : loading ? (
        <div role="status" className="skeleton">
          Đang tải lịch…
        </div>
      ) : !shows.length ? (
        <aside>Chưa có lịch biểu diễn.</aside>
      ) : detail ? (
        <div className="profile">
          <button onClick={() => open(null)}>← Quay lại</button>
          <div>
            <img src={pic(detail)} alt="" />
            <section>
              <small>
                {detail.genre} · {detail.stage} Stage
              </small>
              <h2>{detail.artist}</h2>
              <p>{detail.bio}</p>
              <h3>Ca khúc dự kiến</h3>
              {detail.songs?.map((song, i) => (
                <p className="trackname" key={song}>
                  0{i + 1}　{song}
                </p>
              ))}
              <p>
                {dates[detail.day]} · {clock(detail.start)} –{" "}
                {clock(detail.end)}
              </p>
              {plan
                .filter((x) => clashes(x, detail))
                .map((x) => (
                  <p key={x.id}>Trùng lịch với {x.artist}</p>
                ))}
              <footer>
                {like(detail)}
                {plus(detail, true)}
              </footer>
            </section>
          </div>
        </div>
      ) : page === pages[0] ? (
        <Explore
          shows={shows}
          open={open}
          go={() => view("Lịch diễn")}
          plan={startPreview}
        />
      ) : page === "Bản đồ" ? (
        <MapView shows={shows} open={open} />
      ) : mine || favourites ? (
        <>
          <div className="tools">
            <h2>{page}</h2>
            {mine && (
              <button disabled={!plan.length} onClick={exportPlan}>
                <Download />
                Tải lịch .ics
              </button>
            )}
            <button className="accent" onClick={startPreview}>
              <Sparkles />
              Gợi ý lịch
            </button>
          </div>
          {items.length > 0 && <Stats items={items} />}
          {!items.length ? (
            <aside>
              {mine
                ? "Chưa có suất diễn nào trong lịch."
                : "Nhấn biểu tượng trái tim để lưu nghệ sĩ."}
              <button onClick={() => view("Lịch diễn")}>
                Xem lịch diễn <ArrowRight />
              </button>
            </aside>
          ) : (
            <div className="mydays">
              {dates.map((d, i) => {
                const group = items
                  .filter((s) => s.day === i)
                  .sort((a, b) => a.start - b.start);
                return (
                  group.length > 0 && (
                    <section key={d}>
                      <h3>
                        {d} · {group.reduce((a, b) => a + b.end - b.start, 0)}{" "}
                        phút
                      </h3>
                      {group.map((s, j) => (
                        <div key={s.id}>
                          <div className="gap">
                            {s.stage} Stage{" "}
                            {mine && j > 0
                              ? " · Nghỉ " +
                                (s.start - group[j - 1].end) +
                                " phút" +
                                (s.stage !== group[j - 1].stage &&
                                s.start - group[j - 1].end < 10
                                  ? " · Gấp khi đổi sân"
                                  : "")
                              : ""}
                          </div>
                          {card(s)}
                        </div>
                      ))}
                    </section>
                  )
                );
              })}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="section-title">
            <h2>Lịch diễn</h2>
            <button className="accent" onClick={startPreview}>
              <Sparkles />
              Gợi ý lịch
            </button>
          </div>
          <div className="tools">
            <div className="days">
              {dates.map((d, i) => (
                <button
                  key={d}
                  aria-pressed={day === i}
                  onClick={() => setDay(i)}
                >
                  {i ? "Chủ nhật" : "Thứ bảy"} · {d.slice(0, 5)}
                </button>
              ))}
            </div>
            <label>
              <Search />
              <input
                aria-label="Tìm nghệ sĩ"
                placeholder="Tìm nghệ sĩ"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
              {query && (
                <button aria-label="Xóa tìm kiếm" onClick={() => search("")}>
                  <X />
                </button>
              )}
            </label>
            <select
              aria-label="Thể loại"
              value={genre}
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">Tất cả thể loại</option>
              {[...new Set(shows.map((s) => s.genre))].map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
            <select
              aria-label="Sân khấu"
              value={stage}
              onChange={(e) => setStage(e.target.value)}
            >
              <option value="">Tất cả sân khấu</option>
              {stages.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
            <div className="modes">
              <button
                title="Danh sách"
                aria-label="Danh sách"
                aria-pressed={!mode}
                onClick={() => setMode(false)}
              >
                <ListMusic />
              </button>
              <button
                title="Trục thời gian"
                aria-label="Trục thời gian"
                aria-pressed={mode}
                onClick={() => setMode(true)}
              >
                <ChartGantt />
              </button>
            </div>
          </div>
          {query.trim() && other.length > 0 && (
            <button className="hint" onClick={() => setDay(1 - day)}>
              Có {other.length} kết quả ngày {dates[1 - day]} →
            </button>
          )}
          {!visible.length ? (
            <aside>
              Không có suất phù hợp.{" "}
              <button
                onClick={() => {
                  search("");
                  filter("");
                  setStage("");
                }}
              >
                Xóa bộ lọc
              </button>
            </aside>
          ) : mode ? (
            <Timeline visible={visible} ids={ids} open={open} />
          ) : (
            <div className={stage ? "grid single" : "grid"}>
              {stages.map((name, i) => {
                if (stage && stage !== name) return null;
                const Icon = [Sun, Moon, Orbit][i];
                const group = visible.filter((s) => s.stage === name);
                return (
                  <section key={name} data-stage={name}>
                    <h3>
                      <Icon />
                      {name} Stage <span>{group.length} suất</span>
                    </h3>
                    {group.length === 0 && <p>Không có suất phù hợp</p>}
                    {group.map(card)}
                  </section>
                );
              })}
            </div>
          )}
        </>
      )}
      {candidate && (
        <Conflict
          show={candidate}
          others={plan.filter((x) => clashes(candidate, x))}
          close={() => ask(null)}
          swap={() => add(candidate)}
        />
      )}
      {preview && (
        <Modal close={() => suggest(false)}>
          <Sparkles />
          <h2 id="modal-title">Lịch gợi ý · {proposed.length} suất</h2>
          <p>
            Giữ các suất đã lưu, ưu tiên nghệ sĩ bạn thích rồi lấp khoảng trống
            bằng các suất không trùng giờ.{" "}
            {filtered && "Chỉ thêm suất phù hợp bộ lọc hiện tại."}
          </p>
          <div className="choices">
            {filtered && (
              <select
                aria-label="Ngày gợi ý"
                value={Number(allDays)}
                onChange={(e) => both(e.target.value === "1")}
              >
                <option value="0">{dates[day]}</option>
                <option value="1">Cả hai ngày</option>
              </select>
            )}
            <select
              aria-label="Di chuyển"
              value={walk}
              onChange={(e) => walking(Number(e.target.value))}
            >
              {[0, 5, 10, 15].map((t) => (
                <option key={t} value={t}>
                  Đổi sân · {t} phút
                </option>
              ))}
            </select>
          </div>
          {proposed.length === plan.length && (
            <p>Không còn suất phù hợp để thêm.</p>
          )}
          {dates.map((d, i) => (
            <div key={d}>
              <h3>{d}</h3>
              {proposed
                .filter((s) => s.day === i)
                .map((s) => (
                  <p className="slot" key={s.id}>
                    {clock(s.start)} · {s.artist}
                    {likes.includes(s.id) ? " ♥" : ""}
                    <span>
                      {ids.includes(s.id) ? "✓ " : ""}
                      {s.stage}
                    </span>
                  </p>
                ))}
            </div>
          ))}
          <footer>
            <button onClick={() => suggest(false)}>Đóng</button>
            <button
              disabled={proposed.length === plan.length}
              className="accent"
              onClick={() => {
                commit(proposed.map((s) => s.id));
                view("Lịch của tôi");
                suggest(false);
              }}
            >
              <CalendarPlus />
              Dùng lịch này
            </button>
          </footer>
        </Modal>
      )}
      {before && (
        <div className="undo" role="status">
          Đã cập nhật lịch
          <button
            onClick={() => {
              setIds(before);
              undo(null);
            }}
          >
            Hoàn tác
          </button>
          <button aria-label="Ẩn thông báo" onClick={() => undo(null)}>
            <X />
          </button>
        </div>
      )}
      <p className="note">
        Lễ hội giả lập · Giờ Việt Nam (UTC+7) · Lịch cá nhân lưu trên trình
        duyệt
      </p>
    </main>
  );
}
