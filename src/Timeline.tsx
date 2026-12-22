import { clock, stages, type Show } from "./planner";
const start = 16 * 60;
const duration = 8 * 60;
const percent = (minutes: number) => (100 * minutes) / duration + "%";
export function Timeline({
  visible,
  ids,
  open,
}: {
  visible: Show[];
  ids: number[];
  open: (s: Show) => void;
}) {
  return (
    <div className="scroll">
      <div className="timeline">
        <div className="hours">
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i}>{16 + i}:00</span>
          ))}
        </div>
        {stages
          .filter((stage) => visible.some((x) => x.stage === stage))
          .map((stage) => (
            <section key={stage} data-stage={stage}>
              <h3>{stage}</h3>
              <div className="track">
                {visible
                  .filter((x) => x.stage === stage)
                  .map((s) => (
                    <button
                      key={s.id}
                      onClick={() => open(s)}
                      className={ids.includes(s.id) ? "marked" : ""}
                      style={{
                        left: percent(s.start - start),
                        width: percent(s.end - s.start),
                      }}
                    >
                      {clock(s.start)}
                      {ids.includes(s.id) ? " ✓" : ""}
                      <strong>{s.artist}</strong>
                    </button>
                  ))}
              </div>
            </section>
          ))}
      </div>
    </div>
  );
}
